"""Original timing benchmark. No third-party game code."""
from fractions import Fraction as Q
from dataclasses import dataclass
from math import cos,sin,pi,hypot
STEP=Q(1,60)
DURATION=Q(6)
SPEED=2.0
# Signed turn rates in degrees/s. Every boundary aligns to fixed simulation ticks.
ORDERS=((Q(0),Q(1),0),(Q(1),Q(3),30),(Q(3),Q(4),0),(Q(4),Q(5),-60),(Q(5),Q(6),0))
@dataclass
class Boat:
    x: float=0
    y: float=0
    angle: float=0
    steps: int=0
    def move(self,dt,rate,exact=False):
        dt=float(dt); w=rate*pi/180
        a=self.angle; b=a+w*dt
        if exact and w:
            self.x+=SPEED*(sin(b)-sin(a))/w
            self.y+=SPEED*(cos(a)-cos(b))/w
        else:
            self.x+=SPEED*cos(a)*dt
            self.y+=SPEED*sin(a)*dt
        self.angle=b; self.steps+=1
def rate(t):
    return next((r for a,b,r in ORDERS if a<=t<b),0)
def oracle(end=DURATION):
    boat=Boat()
    for a,b,r in ORDERS:
        if end>a: boat.move(min(end,b)-a,r,True)
    return boat
def frames(period):
    t=Q(0)
    while t<DURATION:
        d=min(period,DURATION-t);yield d;t+=d
def split_frames(cadence):
    """Repeat a sequence of rational frame intervals to exactly six seconds."""
    assert cadence and all(d>0 for d in cadence)
    t=Q(0);i=0
    while t<DURATION:
        d=min(cadence[i%len(cadence)],DURATION-t);yield d;t+=d;i+=1
def schedule(name):
    return list({
        '60 Hz':lambda:frames(Q(1,60)),
        '20 Hz':lambda:frames(Q(1,20)),
        'jitter':lambda:split_frames([Q(1,120),Q(1,24),Q(1,40),Q(1,15)]),
        'stall':lambda:iter([Q(1,60)]*90+[Q(3,2)]+[Q(1,60)]*180)
    }[name]())
def simulate(deltas,method,cap=None):
    if method not in ('frame','variable','fixed'):raise ValueError(method)
    if cap is not None and (method!='fixed' or cap<=0): raise ValueError('positive fixed-step cap only')
    boat=Boat(); wall=Q(0);sim=Q(0);dropped=Q(0);acc=Q(0)
    for d in deltas:
        if d<=0: raise ValueError('invalid duration')
        if method=='frame':
            # Common faulty pattern: one 1/60 step per rendered frame.
            boat.move(STEP,rate(wall));sim+=STEP
        elif method=='variable':
            # Euler step using wall-clock interval, with frame-start input sampled.
            boat.move(d,rate(wall));sim+=d
        else:
            accepted=d if cap is None else min(d,cap)
            dropped+=d-accepted;acc+=accepted
            # Input ledger is in SIMULATION time, not render time.
            while acc>=STEP:
                boat.move(STEP,rate(sim));acc-=STEP;sim+=STEP
        wall+=d
    return boat,{'wall':wall,'sim':sim,'dropped':dropped,'pending':acc}
def summary():
    o=oracle()
    print('Original six-second sailing benchmark | position error vs exact continuous reference')
    print(f'{"schedule":10} {"method":12} {"steps":>5} {"sim s":>7} {"dropped":>7} {"error m":>10} {"angle°":>8}')
    for name in ('60 Hz','20 Hz','jitter','stall'):
        for method,cap in [('frame',None),('variable',None),('fixed',None),('fixed',Q(1,4))]:
            b,r=simulate(schedule(name),method,cap)
            label=method+(' capped' if cap else '')
            print(f'{name:10} {label:12} {b.steps:5} {float(r["sim"]):7.3f} {float(r["dropped"]):7.3f} {hypot(b.x-o.x,b.y-o.y):10.6f} {b.angle*180/pi:8.2f}')
    print('Fixed capped intentionally loses work; compare to shorter simulated time as well as full wall time.')
if __name__=='__main__':summary()
