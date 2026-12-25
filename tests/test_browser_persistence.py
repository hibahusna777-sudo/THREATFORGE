"""Regression tests for THREATFORGE browser persistence."""

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT / "browser-build" / "main.py"

spec = importlib.util.spec_from_file_location("browser_game_test", MODULE_PATH)
browser = importlib.util.module_from_spec(spec)
spec.loader.exec_module(browser)


class FakeStorage:
    def __init__(self, values=None, fail_reads=False):
        self.values = dict(values or {})
        self.fail_reads = fail_reads

    def getItem(self, key):
        if self.fail_reads:
            raise RuntimeError("Simulated storage read failure")
        return self.values.get(key)

    def setItem(self, key, value):
        self.values[key] = value


class BrowserPersistenceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        root = Path(self.temp.name)

        browser.SAVE_PATH = str(root / "threatforge_save.json")
        browser.PROFILE_INDEX_PATH = str(root / "threatforge_profiles.json")
        browser.PROFILE_SAVE_DIR = str(root / "player_saves")

        browser.browser_persistence_error = ""
        browser.browser_persistence_pending_keys.clear()

        self.platform_patch = patch.object(browser.sys, "platform", "emscripten")
        self.platform_patch.start()

        self.notify_patch = patch.object(
            browser, "notify_browser_persistence_error"
        )
        self.notify_patch.start()

    def tearDown(self):
        self.notify_patch.stop()
        self.platform_patch.stop()
        self.temp.cleanup()

    def restore(self, storage):
        with patch.object(browser, "get_browser_storage", return_value=storage):
            return browser.restore_browser_saves()

    def test_empty_storage_allows_first_time_player(self):
        self.assertTrue(self.restore(FakeStorage()))

    def test_valid_save_is_restored(self):
        payload = {"completed": ["L01"], "xp": 250, "credits": 40}
        storage = FakeStorage({
            browser.BROWSER_SAVE_KEY: json.dumps(payload)
        })

        self.assertTrue(self.restore(storage))

        with open(browser.SAVE_PATH, encoding="utf-8") as handle:
            self.assertEqual(json.load(handle), payload)

    def test_corrupt_save_fails_and_preserves_original(self):
        corrupt = "{not valid json"
        storage = FakeStorage({
            browser.BROWSER_SAVE_KEY: corrupt
        })

        self.assertFalse(self.restore(storage))
        self.assertEqual(storage.values[browser.BROWSER_SAVE_KEY], corrupt)

        backups = [
            key for key in storage.values
            if key.startswith(browser.BROWSER_CORRUPT_KEY_PREFIX)
        ]
        self.assertEqual(len(backups), 1)
        self.assertEqual(storage.values[backups[0]], corrupt)

    def test_storage_read_failure_returns_false(self):
        self.assertFalse(self.restore(FakeStorage(fail_reads=True)))

    def test_missing_profile_save_is_allowed(self):
        registry = {"profiles": {"husna": "Husna"}}
        storage = FakeStorage({
            browser.BROWSER_PROFILES_KEY: json.dumps(registry)
        })

        self.assertTrue(self.restore(storage))

        with open(browser.PROFILE_INDEX_PATH, encoding="utf-8") as handle:
            self.assertEqual(json.load(handle), registry)

        self.assertFalse(
            Path(browser.profile_save_path("husna")).exists()
        )


    def test_save_progress_reports_browser_mirror_failure(self):
        browser.active_profile_id = None
        browser.completed.clear()
        browser.player_xp = 100
        browser.store_credits = 200

        with patch.object(browser, "mirror_browser_save", return_value=False):
            self.assertFalse(browser.save_progress())

    def test_mission_rewards_roll_back_when_save_fails(self):
        browser.mission = next(
            item for item in browser.MISSIONS if item["id"] == "L01"
        )
        browser.mission_outcome = ""
        browser.current_page = "gameplay"
        browser.page_history.clear()
        browser.console_lines.clear()

        browser.player_xp = 100
        browser.store_credits = 200
        browser.completed.clear()
        browser.stats["no_hint_wins"] = 0
        browser.hints_used = 0
        browser.mission_decisions = []
        browser.mission_timer_enabled = True
        browser.mission_deadline = 0
        browser.last_result = {"previous": "result"}

        with patch.object(browser, "save_progress", return_value=False):
            browser.finish_mission("complete")

        self.assertEqual(browser.player_xp, 100)
        self.assertEqual(browser.store_credits, 200)
        self.assertNotIn("L01", browser.completed)
        self.assertEqual(browser.stats["no_hint_wins"], 0)
        self.assertEqual(browser.last_result, {"previous": "result"})
        self.assertEqual(browser.mission_outcome, "")
        self.assertEqual(browser.current_page, "missions")


class ProfileInputDisplayTests(unittest.TestCase):
    class FakeFont:
        def size(self, text):
            return (len(text) * 10, 20)

    def test_long_input_shows_latest_characters_within_width(self):
        original = "ABCDEFGHIJKLMNOPQRST"
        displayed = browser.profile_input_display_text(
            original, self.FakeFont(), 100
        )

        self.assertTrue(displayed.startswith("..."))
        self.assertTrue(original.endswith(displayed[3:]))
        self.assertLessEqual(self.FakeFont().size(displayed)[0], 100)

    def test_short_input_remains_unchanged(self):
        original = "Husna123"
        displayed = browser.profile_input_display_text(
            original, self.FakeFont(), 100
        )

        self.assertEqual(displayed, original)


if __name__ == "__main__":
    unittest.main()
