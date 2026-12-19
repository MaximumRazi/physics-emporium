# Check log for page 1, "Born big: the first stars" (dissertation chapter 2)
import math
G=6.674e-11; c=2.998e8; mp=1.6726e-27; me=9.109e-31; sT=6.652e-29; Ms=1.989e30; Ls=3.828e26; k=1.381e-23; h=6.626e-34; mH=1.674e-27; MeV=1.602e-13
LE=4*math.pi*G*Ms*mp*c/sT/Ls; print(f"L_Edd per Msun (pure H) = {LE:.0f} Lsun; for X=0.7 (x{2/1.7:.3f}) = {LE*2/1.7:.0f} Lsun")
print(f"L = M^3.5 meets L_Edd (pure H) at M = {LE**(1/2.5):.0f} Msun")
L=10**6.67; print(f"R136a1: L={L:.2e} Lsun, M=196 -> L/L_Edd(X=0.7) = {L/(196*LE*2/1.7):.2f}")
print(f"Poisson: expected 18, saw 0 -> P = e^-18 = {math.exp(-18):.1e}")
# H2 and CO lowest transitions
print(f"H2 J=2-0 at 28.22 um: dE/k = {h*c/28.22e-6/k:.0f} K;  CO J=1-0 at 2.60 mm: dE/k = {h*c/2.60e-3/k:.1f} K")
# Bonnor-Ebert mass scaling and values
def MBE(T,mu,Pk):  # Pk in K cm^-3
    cs=math.sqrt(k*T/(mu*mH)); P=Pk*1e6*k
    return 1.18*cs**4/(G**1.5*P**0.5)/Ms
for Pk in (1e5,1e6,1e7):
    print(f"P/k={Pk:.0e} K/cm3: M_BE(10 K, mu=2.33) = {MBE(10,2.33,Pk):.2f} Msun; M_BE(100 K, mu=1.22) = {MBE(100,1.22,Pk):.0f}; (200 K) = {MBE(200,1.22,Pk):.0f}")
print(f"M_BE ratio 100K/10K at fixed P (same mu) = {(100/10)**2:.0f}; with mu 2.33->1.22 = {(100/10)**2*(2.33/1.22)**2:.0f}")
# Jeans mass A-level form: M_J = (5kT/(G mu mH))^1.5 (3/(4 pi rho))^0.5
def MJ(T,mu,n): rho=n*1e6*mu*mH; return (5*k*T/(G*mu*mH))**1.5*(3/(4*math.pi*rho))**0.5/Ms
print(f"Jeans: 10 K, n=1e4 cm-3, mu=2.33: {MJ(10,2.33,1e4):.1f} Msun;  200 K, n=1e4, mu=1.22: {MJ(200,1.22,1e4):.0f} Msun")
# pair production
print(f"2 m_e c^2 = {2*me*c*c/MeV:.3f} MeV; kT at 1e9 K = {k*1e9/MeV*1e3:.0f} keV")
x=2*me*c*c/(k*1e9); frac=math.exp(-x)*(x*x+2*x+2)/(2*1.2021); print(f"fraction of photons above 1.022 MeV at 1e9 K ~ {frac:.1e} (1 in {1/frac:.0f})")
# PISN energy vs Sun's lifetime output
Esun=Ls*1e10*3.156e7; print(f"Sun over 10 Gyr: {Esun:.1e} J; 1e52-1e53 erg = 1e45-1e46 J = {1e45/Esun:.0f}-{1e46/Esun:.0f} solar lifetimes")
# eq 2.2 and 2.3
for obh2 in (0.019,0.0224):
    print(f"Omega_b h^2={obh2}: f_mbh = 0.003*150 h^3/(3e5*{obh2}) = {0.003*150/(3e5*obh2):.1e} h^3")
rc=2.775e11; print(f"rho_crit Omega_b (Obh2=0.019) = {rc*0.019:.2e} Msun/Mpc3; f_smbh = 6e5 h/that = {6e5/(rc*0.019):.1e} h")
from math import erfc, sqrt
p3=0.5*erfc(3/sqrt(2)); print(f"P(>3 sigma) = {p3:.5f}; Press-Schechter x2 = {2*p3:.4f}")
# wind scaling
for Z in (1e-2,1e-4):
    print(f"Z={Z} Zsun: wind rate factor (Z)^0.5..0.8 = {Z**0.5:.0e} .. {Z**0.8:.0e}")
