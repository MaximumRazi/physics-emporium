# Check log for page 2, "Grown in a crowd" (dissertation chapter 3)
import math
G=6.674e-8; Ms=1.989e33; yr=3.156e7; k=1.381e-16; mH=1.674e-24; c=2.998e10; pc=3.086e18
def bondi(M,rho,T,mu=0.6,gam=5/3,lam=1.12):  # g/s, standard Bondi with lambda for gamma=1 ~1.12, use lam=0.25 for 5/3
    cs=math.sqrt(gam*k*T/(mu*mH)); return 4*math.pi*lam*G**2*(M*Ms)**2*rho/cs**3
for lam in (0.25,1.12):
    Md=bondi(100,1e-24,1e6,lam=lam)*yr/Ms
    print(f"Bondi (lambda={lam}): 100 Msun, rho=1e-24 g/cc, T=1e6 K: {Md:.1e} Msun/yr; e-fold M/Mdot = {100/Md:.1e} yr")
print("Eq 3.1 as printed: 1e-14 Msun per SECOND would be", f"{1e-14*yr:.1e} Msun/yr -> the formula must be per year")
for rho,T in ((1e-24*1e-2,1e6),(1e-24*1e-3,1e6),(1e-22,1e4)):
    t=100/(1e-14*(rho/1e-24)*(T/1e6)**-1.5); print(f"eq 3.1 (per yr): rho={rho:.0e}, T={T:.0e}: e-fold = {t:.1e} yr (M=100); M=1000: {t/10:.1e}")
# Eddington-limited growth vs this
print(f"Salpeter time 5e7 yr: 100 -> 1e4 Msun takes ln(100)*5e7 = {math.log(100)*5e7:.1e} yr IF fed at Eddington")
# cluster numbers: G in pc (km/s)^2 / Msun
Gp=4.301e-3
for Mc,R,N in ((1e6,3,2e6),(1e5,1,2e5)):
    sig=math.sqrt(Gp*Mc/(2*R)); tc=R*3.086e13/sig/yr; tr=N/(8*math.log(N))*tc
    vesc=math.sqrt(2*Gp*Mc/R)
    print(f"cluster M={Mc:.0e} R={R} pc N={N:.0e}: sigma={sig:.1f} km/s, t_cross={tc/1e6:.2f} Myr, t_relax={tr/1e9:.2f} Gyr, v_esc~{vesc:.0f} km/s; 100 Msun BH sinks in (0.5/100) t_relax = {tr*0.005/1e6:.0f} Myr")
# Kozai
for i in (39.23,50,60,70,80,85,89):
    e=math.sqrt(max(0,1-5/3*math.cos(math.radians(i))**2)); print(f"Kozai i0={i}: e_max={e:.3f}, Peters (1-e^2)^3.5 factor = {(1-e*e)**3.5:.1e}")
print(f"critical angle acos(sqrt(3/5)) = {math.degrees(math.acos(math.sqrt(0.6))):.2f} deg")
# GW capture cross-section eq 3.3 (Quinlan & Shapiro form)
m=10*Ms; M=1000*Ms; v=1e6
sig=2*math.pi*G**2*(85*math.pi/(6*math.sqrt(2)))**(2/7)*m**(2/7)*M**(12/7)/(c**(10/7)*v**(18/7))
print(f"eq 3.3: sigma = {sig:.1e} cm^2 (eq 3.4 says 3e28); = {sig/1.496e13**2:.1f} AU^2")
n=1e6/pc**3; print(f"rate n sigma v with n=1e6 pc^-3: {n*sig*v*yr:.1e} /yr (eq 3.5 says 1e-6)")
# GW energy and recoil
print(f"GW150914: 36+29 -> 62, radiated 3 Msun = {3/65*100:.1f}% of mass-energy")
print("kick vs escape: non-spinning max ~175 km/s; spinning up to ~4000 km/s; globular v_esc ~ 50 km/s")
# toy n-body
N=300; print(f"toy: N={N}, t_relax/t_cross = {N/(8*math.log(N)):.1f}")
