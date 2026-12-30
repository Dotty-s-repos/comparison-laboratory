from clock import *
import random,unittest
class TestTiming(unittest.TestCase):
    def test_schedules(self):
        for n in ('60 Hz','20 Hz','jitter','stall'):
            d=schedule(n)
            self.assertEqual(sum(d),DURATION)
            self.assertTrue(all(x>0 for x in d))
    def test_analytic_oracle(self):
        # 60-degree turn then inverse; straight segments 2+2+2 metres.
        b=oracle();w=pi/6
        self.assertAlmostEqual(b.x,4+2*cos(pi/3)+2*sin(pi/3)/w+2*sin(pi/3)/(2*w))
        self.assertAlmostEqual(b.y,2*sin(pi/3)+2*(1-cos(pi/3))/w+2*(1-cos(pi/3))/(2*w))
        self.assertAlmostEqual(b.angle,0)
    def test_replay(self):
        o=oracle(); baseline,report=simulate(schedule('60 Hz'),'fixed')
        self.assertLess(hypot(baseline.x-o.x,baseline.y-o.y),.05)
        self.assertEqual(baseline.steps,360)
        rng=random.Random(2763)
        for _ in range(512):
            d=list(split_frames([Q(rng.randrange(1,90),600) for _ in range(11)]))
            b,r=simulate(d,'fixed')
            self.assertEqual(b,baseline) # same deterministic operations, exact equality
            self.assertEqual(r,report)
    def test_dropped_time(self):
        b,r=simulate(schedule('stall'),'fixed',Q(1,4))
        self.assertEqual(r['wall'],6);self.assertEqual(r['dropped'],Q(5,4))
        self.assertEqual(r['sim'],Q(19,4));self.assertEqual(b.steps,285)
        self.assertEqual(r['wall'],r['sim']+r['dropped']+r['pending'])
        o=oracle(r['sim']);self.assertLess(hypot(b.x-o.x,b.y-o.y),.05)
    def test_frame_rate_dependence(self):
        a,r=simulate(schedule('60 Hz'),'frame');b,s=simulate(schedule('20 Hz'),'frame')
        self.assertEqual(a.steps,360);self.assertEqual(b.steps,120)
        self.assertEqual(r['sim'],6);self.assertEqual(s['sim'],2)
        self.assertGreater(hypot(a.x-b.x,a.y-b.y),5)
    def test_variable_stall(self):
        b,r=simulate(schedule('stall'),'variable');o=oracle()
        self.assertEqual(r['sim'],6);self.assertEqual(r['dropped'],0)
        self.assertGreater(hypot(b.x-o.x,b.y-o.y),.5)
    def test_remaining_and_invalid(self):
        b,r=simulate([Q(1,100)],'fixed')
        self.assertEqual(b.steps,0);self.assertEqual(r['pending'],Q(1,100))
        for d,m,c in [([0],'fixed',None),([1],'unk',None),([1],'frame',1),([1],'fixed',0)]:
            with self.assertRaises(ValueError):simulate(d,m,c)
if __name__=='__main__':unittest.main()
