import unittest
from report import classify, scope


class Replay(unittest.TestCase):
    def test_events(self):
        good = {'regression':'success'}
        self.assertEqual(classify(good,good,True,True),'candidate only')
        for pr,tree,base in [(None,True,True),(good,False,True),(good,True,False),
                             ({},True,True),({'extra':'success'},True,True)]:
            self.assertEqual(classify(good,pr,tree,base),'separate')
        for status in ('failure','pending','cancelled','skipped'):
            job = {'regression':status}
            self.assertEqual(classify(job,job,True,True),'separate')

    def test_paths(self):
        self.assertIn('mandatory',scope(['docs/note.md']))
        for path in ('assets/x.png','offline-files.js','sw.js','android/app/build.gradle',
                     'package-lock.json','other','tests/check.cjs'):
            self.assertIn('full',scope(['README.md',path]))
        self.assertIn('full',scope([]))
