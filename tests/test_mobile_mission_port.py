import os
import unittest
from unittest.mock import patch

os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")

import pygame

import app as game


class MobileMissionPortTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        pygame.init()

    @classmethod
    def tearDownClass(cls):
        pygame.quit()

    def setUp(self):
        self.save_progress = patch.object(game, "save_progress")
        self.save_progress.start()
        game.completed.clear()
        game.current_page = "missions"
        game.mission = None
        game.mission_outcome = ""
        game.mission_deadline = 0
        game.mission_started_at = 0
        game.pause_remaining = 0
        game.mission_timer_enabled = True
        game.mission_decisions = []
        game.academy_mission_mode = "practice"
        game.quiet_login_timer_enabled = False
        game.active_academy_mode = "practice"
        game.active_quiet_login_timer = False
        game.options["NOVA VOICE"] = False
        game.player_xp = 0
        game.store_credits = 250
        game.hints_used = 0
        game.mistakes = 0
        game.red_score = 0
        game.blue_score = 0
        game.phase_idx = 0
        game.step_idx = 0
        game.console_lines.clear()
        game.stats["no_hint_wins"] = 0

    def tearDown(self):
        self.save_progress.stop()

    def complete_quiet_login(self, choices, check_bad_timeline=False):
        choice_iter = iter(choices)
        game.process_command(f"choose {next(choice_iter)}")
        for command in (
            "collect failed-two",
            "collect quiet-login",
            "correlate failed-two quiet-login",
        ):
            game.process_command(command)
        if check_bad_timeline:
            game.process_command("timeline baseline failed-two failed-one quiet-login settings-view")
            self.assertEqual((game.phase_idx, game.step_idx), (0, 4))
        game.process_command("timeline baseline failed-one failed-two quiet-login settings-view")
        for choice in choice_iter:
            game.process_command(f"choose {choice}")

    def test_subdomain_lesson_requires_fixed_commands_and_assessment(self):
        mission = game.track_missions("academy")[0]
        game.deploy_mission(mission)
        self.assertFalse(game.mission_timer_enabled)

        game.process_command("scope")
        self.assertEqual((game.phase_idx, game.step_idx), (0, 0))

        for command in (
            "help", "scope", "discover", "inspect", "verify-owner",
            "evidence", "correlate", "timeline", "recommend", "report",
        ):
            game.process_command(command)

        self.assertEqual((game.phase_idx, game.step_idx), (1, 5))
        self.assertTrue(any("CHOOSE A: Preserve evidence" in line for line in game.console_lines))
        game.process_command("choose")
        game.process_command("choose z")
        self.assertEqual((game.phase_idx, game.step_idx), (1, 5))
        game.process_command("choose b")
        self.assertEqual(game.mission_outcome, "")
        self.assertEqual((game.phase_idx, game.step_idx), (1, 5))
        game.process_command("choose a")

        self.assertEqual(game.mission_outcome, "complete")
        self.assertIn("A01", game.completed)
        self.assertEqual((game.player_xp, game.store_credits), (250, 305))
        self.assertTrue(any("compromise is not proven" in line for line in game.console_lines))

    def test_academy_controls_render_and_update_selected_modes(self):
        pygame.display.set_mode((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        game.current_page = "missions"
        game.mission_track = "hack"
        game.selected_index = 0
        surface = pygame.Surface((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        fonts = game.make_fonts()

        game.draw_page(surface, game.build_backdrop(), fonts)
        self.assertIn("track:academy", game.ui_rects)
        game.click_target("track:academy")
        self.assertEqual(game.mission_track, "academy")
        game.draw_page(surface, game.build_backdrop(), fonts)
        self.assertIn("academy_mode:practice", game.ui_rects)
        self.assertIn("academy_mode:challenge", game.ui_rects)

        game.click_target("academy_mode:challenge")
        self.assertEqual(game.academy_mission_mode, "challenge")
        game.selected_index = 1
        game.draw_page(surface, game.build_backdrop(), fonts)
        self.assertIn("quiet_login_timer_toggle", game.ui_rects)
        game.click_target("quiet_login_timer_toggle")
        self.assertTrue(game.quiet_login_timer_enabled)

    def test_both_ported_missions_render_in_the_existing_gameplay_screen(self):
        pygame.display.set_mode((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        surface = pygame.Surface((game.SCREEN_WIDTH, game.SCREEN_HEIGHT))
        background = game.build_backdrop()
        fonts = game.make_fonts()

        for mission in game.track_missions("academy"):
            game.current_page = "missions"
            game.deploy_mission(mission)
            game.draw_page(surface, background, fonts)
            self.assertIn("command_input", game.ui_rects)
            self.assertIn("hint", game.ui_rects)

    def test_challenge_enforces_three_minute_timer_and_disables_hints(self):
        game.academy_mission_mode = "challenge"
        game.deploy_mission(game.track_missions("academy")[0])
        self.assertTrue(game.mission_timer_enabled)

        game.process_command("hint")
        self.assertEqual(game.hints_used, 0)
        self.assertTrue(any("HINTS DISABLED" in line for line in game.console_lines))

        game.mission_deadline = pygame.time.get_ticks() - 1
        game.check_mission_timer()
        self.assertEqual(game.mission_outcome, "failed")
        self.assertEqual(game.last_result["outcome"], "failed")
        self.assertNotIn("A01", game.completed)
        self.assertEqual(game.store_credits, 250)

    def test_quiet_login_awards_xp_for_each_correct_decision(self):
        game.deploy_mission(game.track_missions("academy")[1])
        self.assertTrue(any("CHOOSE A: Investigate the 03:14 sign-in" in line for line in game.console_lines))
        self.complete_quiet_login(("a", "a", "a", "a"), check_bad_timeline=True)

        self.assertEqual(game.mission_outcome, "complete")
        self.assertEqual(game.last_result["correct_decisions"], 4)
        self.assertEqual(game.last_result["total_decisions"], 4)
        self.assertEqual(game.player_xp, 90)
        self.assertEqual(game.store_credits, 295)

    def test_quiet_login_optional_target_does_not_end_the_mission(self):
        game.quiet_login_timer_enabled = True
        game.deploy_mission(game.track_missions("academy")[1])
        self.assertFalse(game.mission_timer_enabled)

        game.mission_deadline = pygame.time.get_ticks() - 1
        game.check_mission_timer()
        self.assertEqual(game.mission_outcome, "")
        self.assertEqual(game.current_page, "gameplay")

        self.complete_quiet_login(("b", "a", "a", "a"))
        self.assertEqual(game.last_result["correct_decisions"], 3)
        self.assertEqual(game.player_xp, 70)


if __name__ == "__main__":
    unittest.main()
