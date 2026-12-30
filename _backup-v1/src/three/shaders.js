// GLSL for the three layers of the scene.

// Background: blue water and light rays through the letters
export const skyVertex = /* glsl */ `
varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}
`;

export const skyFragment = /* glsl */ `
precision highp float;varying vec2 v;uniform float uT,uS,uA,uWide;uniform vec2 uM;uniform sampler2D uTex;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float ink(vec2 p){vec2 q=p*vec2(.5,2.)+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(uTex,q).r;}
    void main(){
      vec2 p=v;p.x*=uA;
      float d=length(p-vec2(0.,.1));
      vec3 c=mix(vec3(.062,.165,.47),vec3(.012,.045,.15),smoothstep(.1,1.9,d+v.y*-.35));
      c+=vec3(.0,.10,.13)*n(p*.9+vec2(uT*.03,2.))*smoothstep(-.4,1.4,v.x);
      float on=1.-smoothstep(.25,.95,uS);
      if(on>.001){
        float w=mix(.93,.62,uWide)*uA*(1.+uS*1.7);
        vec2 q=(p-vec2(0.,.14))/w;               /* letters span q.x -1..1, q.y -.25...25 */
        vec2 L=vec2(sin(uT*.35)*.35+uM.x*.45,uM.y*.12);
        float sum=0.,dec=1.,j=h(gl_FragCoord.xy+fract(uT))*.9;
        for(int i=0;i<44;i++){
          float k=(float(i)+j)/44.;
          vec2 s=mix(q,L,k*.62);
          float ca=n(s*vec2(5.,7.)+vec2(uT*.22,-uT*.15));
          sum+=ink(s)*(.35+1.5*ca*ca)*dec;dec*=.955;}
        sum/=20.;
        float near=exp(-1.6*length(q-L));
        c+=vec3(.20,.42,1.)*sum*(.55+1.5*near)*on;
        float core=ink(q)*(.35+.9*n(q*6.+uT*.25));
        c+=vec3(.26,.52,1.)*core*(.34+.8*near)*on;
      }
      c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022;
      gl_FragColor=vec4(c,1.);}
`;

// Particles: dust() home, jelly() about, grid() work, beam() contact
export const swarmVertex = /* glsl */ `
attribute vec4 s;uniform float uT,uS,uW,uA,uH,uWide;uniform vec2 uM;varying vec3 col;varying float al;
    float g;float lit;
    float r1(float x){return fract(sin(x*91.17)*4373.13);}
    float sp(float x){return log(1.+exp(x*1.5))/1.5;}
    vec3 dust(){vec3 p=(s.xyz-.5)*vec3(34.,18.,20.);p+=.5*sin(uT*.25+s.yzx*20.);g=s.w>.985?3.2:.75;lit=s.w>.985?.8:(s.w>.7?.5:.12);return p;}
    vec3 jelly(){
      float t=uT*1.5,a=s.x*6.2832,pu=sin(t);vec3 p;
      if(s.w<.46){                                    /* bell */
        float ph=sqrt(s.y)*1.75;
        if(s.z<.45)a=(floor(s.x*20.)+.5+.05*sin(ph*9.))/20.*6.2832;
        float fl=smoothstep(.7,1.75,ph),R=2.35*(1.+.13*pu*fl);
        p=vec3(R*sin(ph)*cos(a),1.9*cos(ph)*(1.-.08*pu)+.08*sin(a*10.)*fl,R*sin(ph)*sin(a));
        lit=.28+.75*pow(ph/1.75,5.)+(s.z<.45?.25:0.);g=1.;
      }else if(s.w<.60){                              /* ruffled arms */
        float id=floor(s.x*5.),d=pow(s.y,.8)*4.4,b=id/5.*6.2832;
        float ru=.42*exp(-d*.25);
        p=vec3(cos(b)*.45,.9-d,sin(b)*.45);
        p.xz+=ru*vec2(cos(s.z*6.28+d*4.),sin(s.z*6.28+d*3.))*(.4+.6*abs(sin(d*5.+id)));
        p.x+=sin(d*.9-t*.7+id)*.12*d;p.z+=cos(d*.8-t*.6+id)*.1*d;lit=.62*exp(-d*.22);g=1.05;
      }else if(s.w<.86){                              /* tentacles */
        float id=floor(s.x*34.),d=s.y*7.6,b=id/34.*6.2832,q=1.-d*.045;
        float R=2.3*(1.+.13*sin(t-d*.45))*q;
        p=vec3(cos(b)*R,-.35-d,sin(b)*R);
        p.x+=sin(d*.75-t*.8+id*1.7)*.09*d+(s.z-.5)*.05;p.z+=cos(d*.7-t*.7+id)*.09*d;
        lit=(.75-d*.075)*(.6+.6*step(.9,fract(d*.5-uT*.25+r1(id))));g=.85;
      }else{return dust();}
      p*=mix(.72,.92,uWide);
      float tz=-.34,ty=uT*.16;p.xz=mat2(cos(ty),sin(ty),-sin(ty),cos(ty))*p.xz;
      p.xy=mat2(cos(tz),sin(tz),-sin(tz),cos(tz))*p.xy;
      p+=mix(vec3(.1,2.6,-1.),vec3(3.1,1.7,0.),uWide);p.y+=.18*sin(t-.8);return p;}
    vec3 grid(){
      float z=s.x*72.;vec3 p;
      float X=(floor(s.y*6.)-2.5)*5.2,Y=(floor(s.z*5.)-2.)*4.2;
      if(s.w<.42)p=vec3(X,Y,z);
      else if(s.w<.62)p=vec3((s.y-.5)*28.,Y,floor(s.x*9.)*8.);
      else if(s.w<.8)p=vec3(X,(s.z-.5)*18.,floor(s.x*9.)*8.);
      else p=vec3((s.y-.5)*30.,(s.z-.5)*18.,z);
      p.z=mod(p.z+uW*8.+uT*.25,72.)-62.;
      float e=r1(s.x+s.y);lit=e>.9?.95:.3;lit*=smoothstep(-62.,-20.,p.z);g=e>.985?2.4:.8;return p;}
    vec3 beam(){
      float id=floor(s.x*96.),r=r1(id),b=r1(id+7.)*6.2832;
      float q=mix(-13.,19.,fract(s.y+uT*(.018+.03*r1(id+3.))));
      float R=.3+r*2.1+sp(q)*1.05,y=sp(-q);b+=.16*y;
      vec3 p=vec3(cos(b)*R,-3.1+y,sin(b)*R-1.5);p.xz+=(s.zw-.5)*.03*R;
      float tw=step(.86,fract(s.w*7.+uT*.2));
      lit=.5+.7*tw+.35*exp(-abs(q)*.4);lit*=1.-smoothstep(9.,19.,q);g=.85+.5*tw;
      if(s.z>.95)return dust();return p;}
    void main(){
      vec3 p0,p1;float g0,l0,k=clamp(uS,0.,2.9999),f=fract(k);
      if(k<1.){p0=dust();g0=g;l0=lit;p1=jelly();}
      else if(k<2.){p0=jelly();g0=g;l0=lit;p1=grid();}
      else{p0=grid();g0=g;l0=lit;p1=beam();}
      float m=smoothstep(s.z*.35,.65+s.z*.35,f);
      vec3 p=mix(p0,p1,m);float arc=sin(m*3.1416);
      p+=arc*1.4*vec3(sin(s.x*40.+p.y),cos(s.y*40.+p.x),sin(s.w*40.));
      g=mix(g0,g,m);lit=mix(l0,lit,m);
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      vec2 nd=gl_Position.xy/gl_Position.w-uM;nd.x*=uA;       /* the pointer parts the water */
      float push=exp(-dot(nd,nd)*26.)*.055*uWide;vec2 dir=normalize(nd+1e-4);dir.x/=uA;
      gl_Position.xy+=dir*push*gl_Position.w;
      float px=uH*.0032*g*9./max(.6,-mv.z);
      gl_PointSize=clamp(px,1.3,uH*.018);
      lit*=.75+.25*sin(uT*2.+s.x*90.);
      col=mix(vec3(.09,.25,.95),vec3(.62,.88,1.),smoothstep(.25,1.,lit));
      al=lit*smoothstep(.5,3.,-mv.z);}
`;

export const swarmFragment = /* glsl */ `
precision mediump float;varying vec3 col;varying float al;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,al*smoothstep(.5,.12,d));}
`;

// Floating project pictures
export const cardVertex = /* glsl */ `
varying vec2 v;uniform float uT;void main(){v=uv;vec3 p=position;p.z+=.16*sin(p.x*.9+uT*.8)+.08*sin(p.y*1.6-uT);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
`;

export const cardFragment = /* glsl */ `
precision mediump float;varying vec2 v;uniform sampler2D t;uniform float o,b;void main(){
        vec2 e=min(v,1.-v)*vec2(1.6,1.);float a=smoothstep(0.,.02+b*.3,min(e.x,e.y));
        vec3 c=vec3(0.);float w=b*.03;c+=texture2D(t,v).rgb*2.;c+=texture2D(t,v+vec2(w,0.)).rgb;c+=texture2D(t,v-vec2(w,0.)).rgb;c+=texture2D(t,v+vec2(0.,w)).rgb;c+=texture2D(t,v-vec2(0.,w)).rgb;c/=6.;
        c=mix(c,vec3(.1,.24,.7)*(.4+dot(c,vec3(.5))),min(.75,b*.8));gl_FragColor=vec4(c,a*o);}
`;

