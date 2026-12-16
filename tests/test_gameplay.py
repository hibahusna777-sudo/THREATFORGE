"""Regression checks for the current desktop Pygame game."""

import json
import os
import tempfile
import unittest
from unittest.mock import patch

os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")

import pygame

import app as game


class GameplayTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        pygame.init()
        pygame.display.set_mode((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        cls.canvas = pygame.Surface((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        cls.background = game.build_backdrop()
        cls.fonts = game.make_fonts()

    @classmethod
    def tearDownClass(cls):
        pygame.quit()

    def setUp(self):
        self.save_patch = patch.object(game, "save_progress")
        self.save_patch.start()
        game.current_page = "home"
        game.active_profile_id = None
        game.PLAYER_NAME = game.DEFAULT_PLAYER_NAME
        game.profiles.clear()
        game.profile_registry_error = False
        game.profile_input = ""
        game.profile_error = ""
        game.page_history.clear()
        game.mission_track = "hack"
        game.selected_index = 0
        game.academy_index = next(i for i, item in enumerate(game.MISSIONS)
                                  if item["id"] == "A01")
        game.mission = None
        game.mission_outcome = ""
        game.last_result = {}
        game.phase_idx = 0
        game.step_idx = 0
        game.mission_deadline = 0
        game.mission_timer_enabled = True
        game.pause_remaining = 0
        game.mission_decisions = []
        game.player_xp = 0
        game.store_credits = 250
        game.completed.clear()
        game.store_owned.clear()
        game.equipment.update({"VISOR": 0, "SUIT": 0, "INSIGNIA": 0, "TOOLKIT": 0})
        game.options.update({"MUSIC": True, "SOUND FX": True, "MOTION": True,
                             "SCANLINES": True, "NOVA ROMAN URDU": False,
                             "NOVA VOICE": True})
        game.nova_help_failures = 0
        game.stats["no_hint_wins"] = 0
        game.quit_confirmation_open = False
        game.game_running = True
        game.transition_started = -10_000
        game.ui_rects.clear()
        game.mouse_pos = (0, 0)
        game.console_lines.clear()
        game.command_text = ""
        game.command_history.clear()
        game.focused_command = False

    def tearDown(self):
        self.save_patch.stop()

    def test_ambient_music_is_soft_and_contains_audible_variation(self):
        rate = 22050
        samples = list(game.ambient_loop(rate))
        center = len(samples) // 2
        audible = samples[rate:rate * 2]

        self.assertEqual(len(samples), rate * 16)
        self.assertGreater(max(abs(value) for value in audible), 0.01)
        self.assertLessEqual(max(abs(value) for value in samples), 0.12)
        self.assertGreater(max(audible) - min(audible), 0.01)

    def test_gameplay_decorative_motion_is_slightly_faster_without_affecting_other_pages(self):
        game.current_page = "gameplay"
        self.assertEqual(game.gameplay_motion_ticks(1000), 1200)

        game.current_page = "home"
        self.assertEqual(game.gameplay_motion_ticks(1000), 1000)

        game.current_page = "gameplay"
        game.options["MOTION"] = False
        self.assertEqual(game.gameplay_motion_ticks(1000), 1000)

    def test_result_trophy_spins_on_win_and_cries_on_loss(self):
        def render(outcome, ticks):
            surface = pygame.Surface((96, 96), pygame.SRCALPHA)
            game.draw_result_trophy(surface, (48, 48), ticks, outcome)
            return surface

        game.options["MOTION"] = True
        win_start = render("complete", 0)
        win_turn = render("complete", 300)
        self.assertNotEqual(
            pygame.image.tobytes(win_start, "RGBA"),
            pygame.image.tobytes(win_turn, "RGBA"),
        )

        loss_frame = render("failed", 0)
        self.assertTrue(any(
            loss_frame.get_at((x, y))[:3] == game.CYAN
            for x in range(loss_frame.get_width())
            for y in range(loss_frame.get_height())
        ))

        game.options["MOTION"] = False
        still_start = render("complete", 0)
        still_later = render("complete", 300)
        self.assertEqual(
            pygame.image.tobytes(still_start, "RGBA"),
            pygame.image.tobytes(still_later, "RGBA"),
        )

    def test_result_and_recent_home_footers_show_the_outcome_trophy(self):
        for page, outcome in (("completion", "complete"), ("mission_failed", "failed")):
            with self.subTest(page=page):
                game.current_page = page
                game.last_result = {"outcome": outcome, "finished_at": 1000}
                with patch.object(game, "draw_result_trophy") as draw_trophy:
                    game.draw_footer_strip(self.canvas, self.fonts, 1200)
                draw_trophy.assert_called_once_with(
                    self.canvas, (1120, 860), 1200, outcome)

        game.current_page = "home"
        game.last_result = {"outcome": "complete", "finished_at": 1000}
        with patch.object(game, "draw_result_trophy") as draw_trophy:
            game.draw_home_footer(self.canvas, self.fonts, 2000)
        draw_trophy.assert_called_once_with(
            self.canvas, (62, 856), 2000, "complete")

        with patch.object(game, "draw_result_trophy") as draw_trophy, \
                patch.object(game, "draw_icon", wraps=game.draw_icon) as draw_icon:
            game.draw_home_footer(self.canvas, self.fonts, 7000)
        draw_trophy.assert_not_called()
        draw_icon.assert_any_call(self.canvas, "achievements", 62, 856, game.GOLD, 24, 3)

    def test_ctrl_v_pastes_and_runs_zphisher_only_in_the_simulated_mission(self):
        lesson = next(item for item in game.MISSIONS if item["id"] == "L02")
        game.deploy_mission(lesson)
        game.focused_command = True

        with patch.object(game.pygame.scrap, "get_text",
                          return_value="zphisher --list\r\nignored extra line"):
            game.handle_keydown(pygame.event.Event(
                pygame.KEYDOWN, key=pygame.K_v, mod=pygame.KMOD_CTRL))

        self.assertEqual(game.command_text, "zphisher --list")
        game.handle_keydown(pygame.event.Event(
            pygame.KEYDOWN, key=pygame.K_RETURN, mod=0))
        self.assertEqual(game.step_idx, 1)
        self.assertTrue(any("[sim] Templates:" in line for line in game.console_lines))
        self.assertIn("No network activity is performed.", " ".join(game.console_lines))

    def test_nova_speaks_after_two_incorrect_commands(self):
        lesson = next(item for item in game.MISSIONS if item["id"] == "L02")
        game.deploy_mission(lesson)

        with patch.object(game, "speak_nova") as speak:
            game.process_command("not-the-command")
            speak.assert_not_called()
            game.process_command("still-wrong")

        speak.assert_called_once_with("Need help? Type 'hint' to see the next command.")
        self.assertTrue(any(line.startswith("NOVA: Need help?") for line in game.console_lines))

    def test_nova_next_tip_speaks_the_new_guidance(self):
        game.current_page = "home"
        game.nova_state.update({"tip": 0, "since": 0, "hover": "nova_next", "type": {}})
        expected = game.NOVA_GUIDE["home"][1][game.urdu()].replace("{name}", game.PLAYER_NAME)

        with patch.object(game, "speak_nova") as speak:
            game.click_target("nova_next")

        speak.assert_called_once_with(expected)
        self.assertEqual(game.nova_state["hover"], "nova_next")

    def test_nova_idle_drift_is_visible_when_motion_is_enabled(self):
        sprite = pygame.Surface((40, 80), pygame.SRCALPHA)
        sprite.fill((255, 0, 255, 255))
        centers = []
        with patch.object(game, "nova_scaled", return_value=sprite), \
                patch.object(game, "radial_glow", return_value=pygame.Surface((1, 1), pygame.SRCALPHA)), \
                patch.object(game, "draw_scan_beam"), \
                patch.object(game, "draw_cosmetics"):
            for ticks in (0, 1200):
                surface = pygame.Surface((800, 600), pygame.SRCALPHA)
                game.draw_nova(surface, self.fonts, ticks, target_height=80, center_x=300)
                sprite_pixels = [
                    x for x in range(surface.get_width())
                    if surface.get_at((x, 190)) == (255, 0, 255, 255)
                ]
                self.assertTrue(sprite_pixels)
                centers.append((min(sprite_pixels) + max(sprite_pixels)) // 2)

        self.assertGreaterEqual(abs(centers[1] - centers[0]), 10)

    def test_local_profiles_keep_player_progress_separate(self):
        self.save_patch.stop()
        original_paths = (game.PROFILE_INDEX_PATH, game.PROFILE_SAVE_DIR, game.SAVE_PATH)
        try:
            with tempfile.TemporaryDirectory() as folder:
                game.PROFILE_INDEX_PATH = os.path.join(folder, "players.json")
                game.PROFILE_SAVE_DIR = os.path.join(folder, "player_saves")
                game.SAVE_PATH = os.path.join(folder, "legacy.json")
                game.profiles.clear()
                game.active_profile_id = None

                game.profile_input = "Alpha_1"
                game.click_target("profile:create")
                self.assertEqual(game.active_profile_id, "alpha_1")
                self.assertEqual(game.current_page, "home")
                game.player_xp = 420
                game.completed.add("L01")
                self.assertTrue(game.save_progress())

                game.profile_input = "alpha_1"
                self.assertFalse(game.create_profile())
                self.assertIn("already exists", game.profile_error)

                game.profile_input = "Beta_2"
                self.assertTrue(game.create_profile())
                self.assertEqual(game.player_xp, 0)
                game.player_xp = 90
                self.assertTrue(game.save_progress())

                game.profiles.clear()
                self.assertTrue(game.load_profiles())
                game.click_target("profile_select:alpha_1")
                game.click_target("profile:start")
                self.assertEqual(game.player_xp, 420)
                self.assertIn("L01", game.completed)

                game.click_target("profile_select:beta_2")
                game.click_target("profile:start")
                self.assertEqual(game.player_xp, 90)
                self.assertNotIn("L01", game.completed)

                game.profile_input = "../unsafe"
                self.assertFalse(game.create_profile())
                self.assertIn("letters, numbers, or underscores", game.profile_error)
        finally:
            game.active_profile_id = None
            game.profiles.clear()
            game.profile_registry_error = False
            game.PLAYER_NAME = game.DEFAULT_PLAYER_NAME
            game.reset_profile_state()
            game.PROFILE_INDEX_PATH, game.PROFILE_SAVE_DIR, game.SAVE_PATH = original_paths
            self.save_patch.start()

    def test_legacy_progress_is_migrated_to_the_default_local_profile(self):
        self.save_patch.stop()
        original_paths = (game.PROFILE_INDEX_PATH, game.PROFILE_SAVE_DIR, game.SAVE_PATH)
        try:
            with tempfile.TemporaryDirectory() as folder:
                game.PROFILE_INDEX_PATH = os.path.join(folder, "players.json")
                game.PROFILE_SAVE_DIR = os.path.join(folder, "player_saves")
                game.SAVE_PATH = os.path.join(folder, "legacy.json")
                with open(game.SAVE_PATH, "w", encoding="utf-8") as handle:
                    json.dump({"xp": 420, "completed": ["L01"]}, handle)

                self.assertTrue(game.load_profiles())
                self.assertEqual(game.profiles, {"husna": "Husna"})
                game.profile_input = "Husna"
                self.assertTrue(game.start_profile())
                self.assertEqual(game.player_xp, 420)
                self.assertIn("L01", game.completed)
        finally:
            game.active_profile_id = None
            game.profiles.clear()
            game.profile_registry_error = False
            game.PLAYER_NAME = game.DEFAULT_PLAYER_NAME
            game.reset_profile_state()
            game.PROFILE_INDEX_PATH, game.PROFILE_SAVE_DIR, game.SAVE_PATH = original_paths
            self.save_patch.start()

    def test_campaign_mission_uses_fixed_safe_lab_sequence(self):
        mission = game.track_missions("hack")[0]
        game.deploy_mission(mission)
        self.assertEqual(game.current_page, "gameplay")
        self.assertIn("No network activity is performed.", " ".join(game.console_lines))

        for command in (game.hidden_word, "cd red_team", "ls", "cd ..",
                        "cd blue_team", "ls"):
            game.process_command(command)

        self.assertEqual(game.mission_outcome, "complete")
        self.assertIn(mission["id"], game.completed)
        self.assertGreater(game.player_xp, 0)
        self.assertEqual(game.last_result["outcome"], "complete")

    def test_mission_registry_has_unique_ids_and_complete_steps(self):
        mission_ids = [mission.get("id") for mission in game.MISSIONS]
        self.assertEqual(len(mission_ids), len(set(mission_ids)))
        for mission in game.MISSIONS:
            with self.subTest(mission=mission.get("id")):
                self.assertIn(mission.get("track"), {"hack", "forensics", "academy"})
                self.assertTrue(mission.get("title"))
                self.assertTrue(mission.get("tool"))
                self.assertTrue(mission.get("brief"))
                self.assertTrue(mission.get("phases"))
                for phase in mission["phases"]:
                    self.assertTrue(phase.get("name"))
                    self.assertTrue(phase.get("team"))
                    self.assertTrue(phase.get("steps"))
                    for step in phase["steps"]:
                        self.assertTrue(step.get("goal"))
                        self.assertIsInstance(step.get("need"), list)
                        if "choices" in step:
                            self.assertTrue(step["choices"])

    def test_shortcut_buttons_open_the_right_beginner_tracks(self):
        screen = pygame.display.get_surface()
        for name, page, track in (
            ("shortcut:learn", "academy", None),
            ("shortcut:investigate", "missions", "forensics"),
            ("shortcut:defend", "missions", "academy"),
        ):
            with self.subTest(shortcut=name):
                game.current_page = "home"
                game.draw_page(self.canvas, self.background, self.fonts)
                self.assertIn(name, game.ui_rects)
                self.assertTrue(game.dispatch_mouse_click(game.ui_rects[name].center, screen))
                self.assertEqual(game.current_page, page)
                if track:
                    self.assertEqual(game.mission_track, track)
                    self.assertEqual(game.track_missions()[0]["track"], track)
                else:
                    self.assertEqual(game.MISSIONS[game.academy_index]["id"], "A01")
                game.nova_state["hover"] = name
                self.assertIn("ABOUT THIS BUTTON", game.nova_line(game.current_page)[1])

    def test_home_primary_action_starts_with_the_first_academy_lesson(self):
        game.click_target("begin")
        self.assertEqual(game.current_page, "academy")
        self.assertEqual(game.MISSIONS[game.academy_index]["id"], "A01")

        game.current_page = "home"
        game.completed.add("A01")
        game.click_target("begin")
        self.assertEqual(game.current_page, "gameplay")
        self.assertEqual(game.mission["id"], "L01")

    def test_all_current_pages_render_and_have_the_shared_navigation(self):
        pages = ("account", "home", "missions", "academy", "teams", "achievements", "store",
                 "settings", "profile", "loadout", "quicktool", "completion",
                 "mission_failed")
        for page in pages:
            with self.subTest(page=page):
                game.current_page = page
                game.draw_page(self.canvas, self.background, self.fonts)
                self.assertTrue(game.ui_rects)
                if page not in ("completion", "mission_failed", "account"):
                    self.assertTrue(any(name.startswith("nav:") for name in game.ui_rects))
                if page == "account":
                    self.assertIn("profile_input", game.ui_rects)
                    self.assertIn("profile:create", game.ui_rects)
                    self.assertIn("profile:start", game.ui_rects)

        game.deploy_mission(game.track_missions("hack")[0])
        game.draw_page(self.canvas, self.background, self.fonts)
        self.assertIn("command_input", game.ui_rects)

    def test_navigation_back_and_quit_confirmation(self):
        game.set_page("settings")
        game.navigate_back()
        self.assertEqual(game.current_page, "home")
        self.assertFalse(game.quit_confirmation_open)

        game.request_quit()
        game.draw_page(self.canvas, self.background, self.fonts)
        self.assertIn("quit_cancel", game.ui_rects)
        self.assertIn("quit_confirm", game.ui_rects)
        game.resolve_quit(False)
        self.assertTrue(game.game_running)
        game.request_quit()
        game.resolve_quit(True)
        self.assertFalse(game.game_running)

    def test_save_round_trip_and_malformed_save_are_safe(self):
        original_path = game.SAVE_PATH
        self.save_patch.stop()
        with tempfile.TemporaryDirectory() as folder:
            game.SAVE_PATH = os.path.join(folder, "save.json")
            try:
                game.completed.add("L01")
                game.player_xp = 160
                game.store_credits = 90
                game.store_owned.add("AURORA VISOR")
                game.save_progress()
                game.completed.clear()
                game.player_xp = 0
                game.store_credits = 0
                game.store_owned.clear()
                game.load_progress()
                self.assertIn("L01", game.completed)
                self.assertEqual((game.player_xp, game.store_credits), (160, 90))
                self.assertIn("AURORA VISOR", game.store_owned)

                with open(game.SAVE_PATH, "w", encoding="utf-8") as handle:
                    json.dump({"xp": "invalid", "completed": [None, "UNKNOWN"]}, handle)
                game.completed.clear()
                game.player_xp = 160
                game.load_progress()
                self.assertEqual(game.player_xp, 160)
                self.assertFalse(game.completed)
            finally:
                game.SAVE_PATH = original_path
                self.save_patch.start()

    def test_future_transition_timestamp_cannot_crash_fade(self):
        game.current_page = "home"
        game.transition_started = pygame.time.get_ticks() + 10_000
        game.draw_page(self.canvas, self.background, self.fonts)

    def test_save_failure_is_reported_and_quit_keeps_game_open(self):
        original_path = game.SAVE_PATH
        with tempfile.TemporaryDirectory() as folder:
            game.SAVE_PATH = os.path.join(folder, "missing", "save.json")
            try:
                self.save_patch.stop()
                game.request_quit()
                game.resolve_quit(True)
                self.assertTrue(game.game_running)
                self.assertIn("could not be saved", game.toast["text"].lower())
                self.assertFalse(game.quit_confirmation_open)
                item_name = game.STORE_ITEMS[2][0]
                credits_before = game.store_credits
                game.click_target("store_item:2")
                self.assertEqual(game.store_credits, credits_before)
                self.assertNotIn(item_name, game.store_owned)
            finally:
                self.save_patch.start()
                game.SAVE_PATH = original_path


if __name__ == "__main__":
    unittest.main()
