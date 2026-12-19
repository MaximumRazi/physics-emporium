# Check log for page 4, "Weighing the invisible" (dissertation chapter 5)
import math
Gp=4.301e-3  # pc (km/s)^2 / Msun
rad=206265
def rG(M,s): return Gp*M/s**2
for M,s,D,name in ((1e6,40,17e6,"1e6 Msun, 40 km/s, Virgo 17 Mpc"),(2e4,25,780e3,"G1 2e4, 25 km/s, M31 780 kpc"),(4.5e4,20,5.43e3,"Omega Cen 4.5e4, ~20 km/s, 5.43 kpc"),(8200,20,5.43e3,"Omega Cen 8200"),(4.3e6,100,8.2e3,"Sgr A* 4.3e6, 100 km/s, 8.2 kpc")):
    r=rG(M,s); print(f"{name}: r_G = {r:.3f} pc = {r/D*rad:.3f} arcsec")
print(f"distance at which 1e6/40 km/s r_G subtends 0.03 arcsec: {rG(1e6,40)/(0.03/rad)/1e6:.1f} Mpc")
# Plummer model of Omega Cen-like cluster
M,a=3.5e6,5.3; print(f"Plummer M={M:.1e}, a={a}: sigma0 = sqrt(GM/6a) = {math.sqrt(Gp*M/(6*a)):.1f} km/s; r_half = {1.305*a:.1f} pc")
# Salpeter / e-folding
sT=6.652e-29; c=2.998e8; G=6.674e-11; mp=1.6726e-27; yr=3.156e7
tE=sT*c/(4*math.pi*G*mp)/yr; print(f"sigma_T c/(4 pi G m_p) = {tE:.3e} yr")
for eps in (0.1,):
    print(f"eps=0.1: eps*tE = {eps*tE:.2e} yr; eps/(1-eps)*tE = {eps/(1-eps)*tE:.2e} yr")
print(f"ln(1e9/10) = {math.log(1e8):.1f}; x4e7 = {math.log(1e8)*4e7:.2e}; x5e7 = {math.log(1e8)*5.0e7:.2e}")
# cosmology (flat LCDM, Planck-like)
H0=67.7; Om=0.31; OL=1-Om; tH=977.8/H0  # Gyr
def age(z): return 2/(3*tH**-1*math.sqrt(OL))*math.asinh(math.sqrt(OL/Om)*(1+z)**-1.5)
for z in (30,20,10.1,7.64,6,5.8,0):
    print(f"age at z={z}: {age(z)*1000:.0f} Myr")
# J0313: 1.6e9 at z=7.64 from seeds formed at z=30, Eddington, eps=0.1
tS=0.1/0.9*tE
for seed in (10,100,1e3,1e4,1e5):
    need=math.log(1.6e9/seed)*tS/1e6; have=(age(7.64)-age(30))*1000
    print(f"seed {seed:.0e}: needs {need:.0f} Myr; available z30->7.64 {have:.0f} Myr; {'OK' if need<have else 'TOO SLOW'}")
for seed in (100,1e4,1e5):
    need=math.log(4e7/seed)*tS/1e6; have=(age(10.1)-age(30))*1000
    print(f"UHZ1 4e7 at z=10.1 from {seed:.0e}: needs {need:.0f} Myr, available {have:.0f}")
# M-sigma (Kormendy & Ho 2013: M = 0.309e9 (sigma/200)^4.38; Gultekin 2009: log M = 8.12 + 4.24 log(s/200))
for s in (25,20,40,100,200):
    print(f"sigma={s}: KH13 {0.309e9*(s/200)**4.38:.1e}; G09 {10**(8.12+4.24*math.log10(s/200)):.1e}")
# virial BLR estimate eq 5.2 example: v=1000 km/s, R=10 light-days
v=1e6; R=10*86400*c; Mv=0.75*v**2*R/G/1.989e30; print(f"eq 5.2: v_FWHM 1000 km/s, R_BLR 10 light-days: M = {Mv:.1e} Msun")
