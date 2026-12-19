# Check log for page 7, "Sinking to the centre" (Appendix A)
import math
Gk=4.3009e-6   # kpc (km/s)^2 / Msun
U=977.8        # Myr per kpc/(km/s)
b=math.erf(1)-2/math.sqrt(math.pi)*math.exp(-1); print(f"erf(1) - 2/sqrt(pi) e^-1 = {b:.4f}; 1/(2*that) = {1/(2*b):.3f}")
def tfric(M,ri,vc,lnL): return 1/(2*b)*vc*ri**2/(Gk*M*lnL)*U   # Myr
print(f"A.24 coefficient: 1.17 vc ri^2/(G M) for ri=2 kpc, vc=250, M=1e6 = {tfric(1e6,2,250,1)*1e6:.3e} yr (dissertation 2.64e11)")
print(f"exact-coefficient version: {1/(2*b)*250*4/(Gk*1e6)*U*1e6:.4e} yr")
for M,ri,vc in ((1e6,2,220),(1e4,0.1,220),(1e5,0.1,220),(1e7,2,220),(1e6,8,220)):
    lnL=math.log(ri*vc**2/(Gk*M)); print(f"M={M:.0e} ri={ri} kpc vc={vc}: ln(r vc^2/GM) = {lnL:.1f}; t_fric = {tfric(M,ri,vc,lnL)/1e3:.3g} Gyr")
# numerical orbit with Chandrasekhar drag in a singular isothermal sphere (as in the page)
def erf(x): return math.erf(x)
def run(M,ri,vc,lnL,f0=1.0):
    x,y,vx,vy=ri,0.0,0.0,f0*vc; t=0.0
    def acc(x,y,vx,vy):
        r=math.hypot(x,y); v=math.hypot(vx,vy); X=v/vc
        g=-vc*vc/r**2
        br=erf(X)-2*X/math.sqrt(math.pi)*math.exp(-X*X)
        d=-lnL*Gk*M*vc*vc/(r*r*v**3)*br
        return g*x+d*vx, g*y+d*vy
    while True:
        r=math.hypot(x,y)
        if r<0.01*ri: return t*U
        dt=0.004*2*math.pi*r/vc
        k1=(vx,vy,*acc(x,y,vx,vy))
        k2=(vx+dt/2*k1[2],vy+dt/2*k1[3],*acc(x+dt/2*k1[0],y+dt/2*k1[1],vx+dt/2*k1[2],vy+dt/2*k1[3]))
        k3=(vx+dt/2*k2[2],vy+dt/2*k2[3],*acc(x+dt/2*k2[0],y+dt/2*k2[1],vx+dt/2*k2[2],vy+dt/2*k2[3]))
        k4=(vx+dt*k3[2],vy+dt*k3[3],*acc(x+dt*k3[0],y+dt*k3[1],vx+dt*k3[2],vy+dt*k3[3]))
        x+=dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]); y+=dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1])
        vx+=dt/6*(k1[2]+2*k2[2]+2*k3[2]+k4[2]); vy+=dt/6*(k1[3]+2*k2[3]+2*k3[3]+k4[3]); t+=dt
for f0 in (1.0,0.5):
    tn=run(1e7,2,220,8,f0); print(f"numerical (M=1e7, ri=2, vc=220, lnL=8, start {f0} vc): {tn:.0f} Myr vs A.24 {tfric(1e7,2,220,8):.0f} Myr")
