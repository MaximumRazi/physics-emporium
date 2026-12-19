# Check log for the Derivations page: every number quoted there
import math
G=6.674e-11; c=2.998e8; Ms=1.989e30; mp=1.6726e-27; me=9.109e-31; sT=6.652e-29; yr=3.156e7; Ls=3.828e26
print(f"R_s(Sun) = {2*G*Ms/c**2:.4e} m")
print(f"S2: 1030^3/16.0^2 = {1030**3/16.0**2:.3e} Msun")
LE=4*math.pi*G*Ms*mp*c/sT; print(f"L_Edd per Msun = {LE:.3e} W = {LE/Ls:.0f} Lsun")
print(f"(mp/me)^2 = {(mp/me)**2:.3e}")
t=sT*c/(4*math.pi*G*mp); print(f"sigma_T c/(4 pi G m_p) = {t:.3e} s = {t/yr:.3e} yr; eps=0.1 -> {0.1/0.9*t/yr:.3e} yr; 18.4 efolds -> {18.42*0.1/0.9*t/yr:.3e} yr")
print(f"ln(1e8) = {math.log(1e8):.2f}; 100^0.25 = {100**0.25:.2f}; 20^1.5 = {20**1.5:.1f}")
Gp=4.301e-3; r=Gp*1e6/40**2; print(f"r_G(1e6, 40 km/s) = {r:.2f} pc = {r/18e6*206265:.3f} arcsec at 18 Mpc")
N=1e6; print(f"t_relax(N=1e6, tcross 0.1 Myr) = {N/(8*math.log(N))*0.1/1e3:.2f} Gyr")
print(f"deflection at Sun's limb = {4*G*Ms/(c*c*6.957e8)*206265:.3f} arcsec")
x=4*G*100*Ms/c**2; th=math.sqrt(x/3.086e25); print(f"4GM/c^2 (100 Msun) = {x:.3e} m; theta_E = {th:.3e} rad = {th*206265e6:.1f} microarcsec")
