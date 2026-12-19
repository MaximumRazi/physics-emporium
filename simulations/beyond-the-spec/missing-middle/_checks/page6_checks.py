# Check log for page 6, "Listening for them" (dissertation 6.3)
import math
G=6.674e-11; c=2.998e8; Ms=1.989e30
T=G*Ms/c**3  # seconds per solar mass
print(f"GM_sun/c^3 = {T:.4e} s")
fisco=lambda M: 1/(6**1.5*math.pi*M*T)
print(f"eq 6.6: f_ISCO = {fisco(1):.0f} Hz x (Msun/M); c^3/(GM) = {1/T:.3e} Hz")
for M in (65,151,240,440,1000,4400,1e4,1e5,1e6):
    print(f"  M={M:g}: f_ISCO = {fisco(M):.3g} Hz")
def Mc(m1,m2): return (m1*m2)**0.6/(m1+m2)**0.2
def tau(f,mc): return 5/256*(mc*T)**(-5/3)*(math.pi*f)**(-8/3)
def cycles(f,mc): return 1/(32*math.pi**(8/3))*(mc*T)**(-5/3)*f**(-5/3)
for name,m1,m2,f0 in (("GW150914",36,29,35),("GW150914 from 10 Hz",36,29,10),("GW190521",85,66,10),("1000+1000",1e3,1e3,10),("1000+1000 LISA 1mHz",1e3,1e3,1e-3),("1e3 into 1e6",1e3,1e6,1e-4),("1e5+1e5 from 1e-4",1e5,1e5,1e-4)):
    mc=Mc(m1,m2); M=m1+m2
    print(f"{name}: Mc = {mc:.1f}, f_ISCO = {fisco(M):.3g} Hz, time from {f0} Hz to merger = {tau(f0,mc):.3g} s = {tau(f0,mc)/3.156e7:.3g} yr, cycles = {cycles(f0,mc):.3g}")
print(f"GW150914 radiated 3.0/65 = {3/65*100:.1f}% ; energy = {3*Ms*c*c:.2e} J")
print(f"LIGO arm 4 km, h = 1e-21: dL = hL/2 = {1e-21*4000/2:.1e} m; proton diameter ~1.7e-15 m -> ratio {1.7e-15/(1e-21*4000/2):.0f}")
print(f"f_ISCO reaches 10 Hz at M = {fisco(1)/10:.0f} Msun; reaches 1 Hz at {fisco(1):.0f} Msun")
