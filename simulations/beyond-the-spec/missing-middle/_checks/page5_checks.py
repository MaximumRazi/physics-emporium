# Check log for page 5, "Dark matter and the first light" (dissertation 6.1, 6.2, 6.4)
import math
G=6.674e-11; c=2.998e8; Ms=1.989e30; Gpc=3.086e25; rad2mas=206265e3
def thetaE(M,D): return math.sqrt(4*G*M*Ms/c**2/(D*Gpc))*rad2mas  # D = DL*DS/DLS in Gpc
for M in (1,100,200,5.5e4,1e6):
    print(f"theta_E (M={M:g}, D=1 Gpc) = {thetaE(M,1)*1e3:.2f} microarcsec")
print(f"eq 6.9 coefficient check: 0.03 mas for 100 Msun -> {thetaE(100,1):.3f} mas")
# point-lens time delay, Paynter: (1+z_l)M = 5.5e4
tM=4*G*5.5e4*Ms/c**3; print(f"4G(1+z)M/c^3 for 5.5e4 Msun = {tM:.3f} s")
for y in (0.2,0.5,1.0):
    s=math.sqrt(y*y+4); dt=tM*(0.5*y*s+math.log((s+y)/(s-y))); mu=( (y*y+2)/(y*s)+1)/((y*y+2)/(y*s)-1)
    print(f"  y={y}: delay {dt:.3f} s, flux ratio {mu:.2f}")
# deflection
print(f"light deflection at Sun's limb: 4GM/(c^2 R) = {4*G*Ms/(c*c*6.96e8)*206265:.2f} arcsec (Newtonian half = {2*G*Ms/(c*c*6.96e8)*206265:.2f})")
# Zhao-Silk profile slope
for r in (0.1,1,10,100):
    x=(r/8)**(1/3); print(f"r/rc={r}: dlnrho/dlnr = {-4*x/(x+0.5):.2f}")
# Planck densities
h=0.674; print(f"Omega_c = 0.120/h^2 = {0.120/h**2:.3f}; Omega_b = 0.0224/h^2 = {0.0224/h**2:.3f}; Omega_m = {(0.120+0.0224)/h**2+0.0014:.3f}")
# Thomson optical depth for instantaneous reionisation (H + singly ionised He, X=0.76)
H0=67.4e3/3.086e22; Om=0.315; OL=1-Om; ob=0.0224/h**2
rhoc=3*H0**2/(8*math.pi*G); mp=1.6726e-27; X=0.76; nH0=X*ob*rhoc/mp; ne0=nH0*(1+ (1-X)/(4*X))
sT=6.652e-29
def tau(zr,steps=4000):
    s=0
    for i in range(steps):
        z=(i+0.5)*zr/steps; Hz=H0*math.sqrt(Om*(1+z)**3+OL); s+=ne0*sT*c*(1+z)**2/Hz*zr/steps
    return s
for zr in (6,7.7,10,15,17):
    print(f"instantaneous reionisation at z={zr}: tau = {tau(zr):.3f}")
# rho_IMBH limit vs SMBH density
print(f"3.8e4 / SMBH density ~4e5 Msun/Mpc^3 = {3.8e4/4e5:.2f}")
# rotation-curve example: flat 220 km/s at 8 kpc -> enclosed mass
kpc=3.086e19; v=220e3; print(f"M(<8 kpc) from v=220 km/s: {v*v*8*kpc/G/Ms:.2e} Msun; at 50 kpc if flat: {v*v*50*kpc/G/Ms:.2e}")
# Equations 6.2 and 6.3 (from Razi's screenshot of the PDF)
def MN(M,t=10,a=2): return 9e8*(M/1e6)**2*(t/10)**2*(a/2)**-2
for M in (1e4,1e5,1e6):
    f_lin=min(1,3e6/MN(M)); f63=min(1,(M/3e3)**-1)
    print(f"M={M:.0e}: f from 6.2 (linear in f) < {f_lin:.2e};  eq 6.3 gives < {f63:.2e}")
print(f"6.2 linear-f limit crosses f=1 at M = {1e6*math.sqrt(3e6/9e8):.2e} Msun; Carr et al 2021 middle regime (M/4e4)^-2")
