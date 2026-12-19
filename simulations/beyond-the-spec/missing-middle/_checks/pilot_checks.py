# Check log for page 3, "Too bright to be small" (dissertation chapter 4)
import math
G=6.674e-11; c=2.998e8; mp=1.6726e-27; me=9.109e-31; sT=6.652e-29; Ms=1.989e30; sig=5.670e-8; k=1.381e-23; keV=1.602e-16
ERG=1e-7
LE1 = 4*math.pi*G*Ms*mp*c/sT
print(f"L_Edd per solar mass = {LE1:.3e} W = {LE1/ERG:.3e} erg/s   (diss eq 4.1: 1.3e38)")
for M in (1e2,1e5): print(f"  M={M:.0e}: {M*LE1/ERG:.1e} erg/s")
for L in (2e39,1e41): print(f"  ULX {L:.0e} erg/s -> M at Eddington = {L*ERG/LE1:.0f} Msun")
for L in (2.4e40,16e40): print(f"  M82 X-1 {L:.1e} -> {L*ERG/LE1:.0f} Msun")
print(f"  beaming needed for 1e41 from 10 Msun: {1e41*ERG/(10*LE1):.0f}  (diss: ~70)")
print(f"  M82 X-2 1.8e40 vs 1.4 Msun: {1.8e40*ERG/(1.4*LE1):.0f} x L_Edd")
print(f"  HLX-1 1.2e42 vs 20 Msun: {1.2e42*ERG/(20*LE1):.0f} x L_Edd; mass at Eddington {1.2e42*ERG/LE1:.0f} Msun")
print(f"  NGC5907 ~1000 x L_Edd(1.4) = {1000*1.4*LE1:.2e} W = {1000*1.4*LE1/ERG:.1e} erg/s")
print(f"  M82 X-1 at 415 Msun: L_Edd = {415*LE1/ERG:.2e} erg/s; average 5e40 -> ratio {5e40*ERG/(415*LE1):.2f}")
# opacity
print(f"kappa_es = sigma_T/m_p = {sT/mp:.4f} m^2/kg;  0.02(1+X) for X=0.7: {0.02*1.7:.3f}")
print(f"  L_Edd(X=0.7)/L_Edd(X=1) = {2/1.7:.3f}")
# force on electron vs gravity on proton at some r, show r cancels
for r in (1e5,1e9):
    L=LE1*10; I=L/(4*math.pi*r*r); Frad=sT*I/c; Fg=G*10*Ms*mp/r**2; print(f"  r={r:.0e} m: Frad/Fg = {Frad/Fg:.3f}")
# gravity on electron vs proton (why proton)
print(f"  m_e/m_p = {me/mp:.2e}; Thomson on proton = sT*(me/mp)^2 = {sT*(me/mp)**2:.1e}")
# A-level temperature estimate
for M in (10,100,1000,1e4):
    rg=G*M*Ms/c**2; r=6*rg; A=4*math.pi*r*r; L=M*LE1; T=(L/(sig*A))**0.25
    print(f"  M={M:>6.0f}: r_isco={r/1e3:.0f} km, T={T:.2e} K, kT={k*T/keV:.2f} keV, Wien peak {2.898e-3/T*1e9:.2f} nm;  eq4.2 kTin = {1.2*(M/10)**-0.25:.2f} keV")
print(f"  1 keV = {keV/k:.3e} K")
# efficiency
print(f"accretion to r=6GM/c^2: GMm/r per kg = c^2/6 -> {1/6:.3f}; half radiated (virial) -> {1/12:.3f}; GR Schwarzschild 1-sqrt(8/9) = {1-math.sqrt(8/9):.4f}; fusion H->He 0.007")
eta=0.1; Mdot=LE1/(eta*c*c); yr=3.156e7
print(f"Eddington accretion rate per Msun (eta=0.1): {Mdot:.2e} kg/s = {Mdot*yr/Ms:.2e} Msun/yr")
print(f"Salpeter (e-folding) time eta=0.1: {eta*c*sT/(4*math.pi*G*mp*(1-eta))/yr:.2e} yr  (diss ch5: 4e7)")
# inverse square, M82
d=3.6e6*3.086e16; L=1e40*ERG; print(f"flux of 1e40 erg/s at 3.6 Mpc = {L/(4*math.pi*d*d):.2e} W/m^2")
# B field
print(f"1e13 G = {1e13*1e-4:.0e} T")
# 62 day orbit, Kepler: separation for M=1000 Msun + 25
P=62*86400; Mt=(1000+25)*Ms; a=(G*Mt*P*P/(4*math.pi**2))**(1/3); print(f"62 d orbit around 1025 Msun: a = {a:.2e} m = {a/1.496e11:.2f} AU")
P=62*86400; Mt=(20+25)*Ms; a=(G*Mt*P*P/(4*math.pi**2))**(1/3); print(f"62 d orbit around 45 Msun: a = {a:.2e} m = {a/1.496e11:.2f} AU")
# QPO 3.32 Hz vs stellar 3:2 QPOs at ~ (e.g. 300 Hz for 10 Msun)
print(f"Rs per solar mass = {2*G*Ms/c**2/1e3:.2f} km")
