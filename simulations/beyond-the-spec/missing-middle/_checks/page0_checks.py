# Check log for page 0, "The missing middle" (dissertation chapter 1)
import math
G=6.674e-11; c=2.998e8; Ms=1.989e30; AU=1.496e11; yr=3.156e7; mp=1.6726e-27; sT=6.652e-29
Rs=lambda M: 2*G*M*Ms/c**2
print(f"R_s per solar mass = {Rs(1)/1e3:.3f} km")
for name,M in [("1",1),("10",10),("GW150914 remnant",62),("GW190521",142),("GW231123",225),("M82 X-1",430),("Omega Cen min",8200),("1e5",1e5),("Sgr A*",4.3e6),("J0313",1.6e9),("M87*",6.5e9)]:
    R=Rs(M); rho=M*Ms/(4/3*math.pi*R**3); tid=2*G*M*Ms*2/R**3
    print(f"{name:>18}: Rs={R/1e3:.3e} km = {R/AU:.3e} AU; mean density {rho:.2e} kg/m^3; tidal stretch over 2 m at horizon {tid:.2e} m/s^2")
print("Reference radii: London ~22 km, Earth 6371 km, Moon orbit 384400 km, Sun 696000 km, Mercury orbit 5.79e7 km (0.387 AU), Earth orbit 1 AU, Neptune 30.1 AU")
# density equals water
M_w = math.sqrt(3*c**6/(32*math.pi*G**3*1000))/Ms; print(f"mass with mean density of water: {M_w:.2e} Msun")
# S2 orbit Kepler (AU, yr, Msun)
for a,T in [(1000,16),(1030,16.05)]: print(f"S2: a={a} AU T={T} yr -> M = {a**3/T**2:.2e} Msun")
# escape velocity check: v_esc = c at R_s
print(f"v_esc at R_s(1 Msun) = {math.sqrt(2*G*Ms/Rs(1)):.3e} m/s")
# growth by Eddington accretion, eta=0.1
eta=0.1; tS=eta*c*sT/(4*math.pi*G*mp*(1-eta))/yr; print(f"e-folding time = {tS:.2e} yr")
for seed in (10,100,1000,1e4,1e5):
    t=tS*math.log(1.6e9/seed); print(f"  seed {seed:>7.0f} -> 1.6e9 takes {t/1e6:.0f} Myr")
# from z~30 (~100 Myr) to 670 Myr: available ~570 Myr -> needed seed
avail=(670-100)*1e6; print(f"seed needed if growth from 100 Myr to 670 Myr: {1.6e9*math.exp(-avail/tS):.0f} Msun")
# Mass ladder ranges in luminosity distances etc not needed
