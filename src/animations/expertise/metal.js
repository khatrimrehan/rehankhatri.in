// Parametric surfaces. Each entry has its own mesh and initial viewing angle.
const {sin, cos, PI, abs, sign, pow, hypot} = Math;
const tau=2*PI;
const scale=(v,s)=>v.map(x=>x*s);
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=a=>scale(a,1/(hypot(...a)||1));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const rz=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
const rx=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
const ry=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
const sp=(a,b)=>sign(a)*pow(abs(a),b);
const cache=new Map();
function model(kind){
  if(cache.has(kind)) return cache.get(kind);
  const vertices=[],faces=[];
  let radius=0;
  function surface(m,n,fn){
    const start=vertices.length/6;
    for(let i=0;i<=m;i++){
      const u=i*tau/m;
      for(let j=0;j<=n;j++){
        const v=j*tau/n;
        const p=fn(u,v),e=.0001;
        const normal=unit(cross(sub(fn(u+e,v),fn(u-e,v)),sub(fn(u,v+e),fn(u,v-e))));
        radius=Math.max(radius,hypot(...p));
        vertices.push(...p,...normal);
        const a=start+i*(n+1)+j,b=a+n+1;
        if(i<m&&j<n)faces.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  if(kind===0){
    // A single closed trefoil tube.
    const curve=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
    surface(220,46,(u,v)=>{
      const dir=unit(sub(curve(u+.001),curve(u-.001)));
      const x=unit(cross(dir,[0,0,1])),y=cross(x,dir);
      return add(curve(u),scale(add(scale(x,cos(v)),scale(y,sin(v))),.66));
    });
  }else if(kind===1){
    for(let i=-2;i<=2;i++)surface(56,28,(u,v)=>{
      const edge=sp(cos(v/2-PI/2),.16);
      return rz([edge*sp(cos(u),.18),edge*sp(sin(u),.18),.34*i+.087*sp(sin(v/2-PI/2),.24)],i*.1);
    });
  }else if(kind===2){
    for(let i=0;i<3;i++)surface(144,24,(u,v)=>{
      const radial=1+.19*cos(3*u)+.17*cos(v);
      return rz([radial*cos(u),radial*sin(u),.55*sin(2*u)+.09*sin(v)],i*tau/3);
    });
  }else if(kind===3){
    for(let i=0;i<5;i++)surface(96,20,(u,v)=>{
      const r=.28+.217*i+.061*cos(v);
      return ry([r*sp(cos(u),.34),r*sp(sin(u),.34),.083*sin(v)],(i-2)*.42);
    });
  }else if(kind===4){
    function ball(center,r){surface(30,16,(u,v)=>add(center,scale([cos(u)*sin(v/2),sin(u)*sin(v/2),cos(v/2)],r)))}
    ball([0,0,0],.48);
    for(let i=0;i<3;i++){
      const pos=(u,z=0,r=1.22)=>rz(rx([cos(u)*r,sin(u)*r,z],1.12),i*PI/3);
      surface(84,12,(u,v)=>pos(u,.028*sin(v),1.22+.028*cos(v)));
      ball(pos(.58+i*2.65),.13)
    }
  }else if(kind===5){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      if(i*j*k===0 && i*i+j*j+k*k===1)continue;
      surface(24,14,(u,v)=>{
        const f=sp(sin(v/2),.37);
        return [.78*i+.35*f*sp(cos(u),.37),.78*j+.35*f*sp(sin(u),.37),.78*k+.35*sp(cos(v/2),.37)];
      });
    }
  }else{
    for(let i=0;i<24;i++)surface(32,18,(u,v)=>{
      const f=sp(sin(v/2),.45);
      return rz(add([.99,0,0],rx([.58*f*cos(u),.081*f*sin(u),.42*sp(cos(v/2),.52)],.68)),i*tau/24);
    });
  }
  const data={v:new Float32Array(vertices),f:new Uint16Array(faces),scale:.95/radius};
  cache.set(kind,data);
  return data;
}
const vs=`
attribute vec3 point, normal;
uniform mat3 rotation;
uniform float fit;
varying vec3 N,P;
void main(){
  N=rotation*normal;
  P=rotation*point*fit;
  gl_Position=vec4(P.xy,-P.z,1.);
}`;
const fs=`
precision mediump float;
varying vec3 N,P;
float soft(float a,float b,float x){return 1.-smoothstep(a,b,abs(x));}
void main(){
  vec3 n=normalize(N);
  vec3 r=reflect(normalize(vec3(P.xy*.17,-1.)),n);
  float strip=soft(.09,.35,r.y+.34*r.x-.5);
  float side=soft(.045,.18,r.x+.57+r.y*.29);
  float band=soft(.025,.068,r.y+.18+.26*r.x);
  float rim=pow(1.-abs(n.z),3.);
  float floorLight=smoothstep(.27,.94,-r.y);
  float value=.048+.094*(r.x+.9)+.12*abs(n.y)+.9*strip+.68*side+.41*band+.55*floorLight+.3*rim;
  value*=.64+.36*smoothstep(-.65,.42,P.z);
  value+=.15*soft(.01,.05,r.x-.84);
  gl_FragColor=vec4(vec3(1.,.998,.977)*value,1.);
}`;
const view=[[.19,.17,.24],[.98,-.14,-.48],[.55,.32,.43],[.15,.54,-.4],[.11,.45,.18],[.56,-.56,.11],[.51,.26,-.16]];
export function renderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null;
   gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const matrix=gl.getUniformLocation(program,'rotation'),fit=gl.getUniformLocation(program,'fit');
 const vbo=gl.createBuffer(),ibo=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
 ['point','normal'].forEach((name,i)=>{
   const a=gl.getAttribLocation(program,name);
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12);
 });
 let current=-1,count=0;
 return {
   paint(kind,t,x,y){
     if(current!==kind){
       const data=model(kind);
       gl.bufferData(gl.ARRAY_BUFFER,data.v,gl.STATIC_DRAW);
       gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.f,gl.STATIC_DRAW);
       count=data.f.length;gl.uniform1f(fit,data.scale);current=kind;
     }
     const [a,b,c]=view[kind];
     const turn=v=>rz(ry(rx(v,a+.22*sin(t*.85)+y*.42),b+.36*sin(t*.65)+x*.53),c+t*(kind===6?.35:.15));
     gl.uniformMatrix3fv(matrix,false,[...turn([1,0,0]),...turn([0,1,0]),...turn([0,0,1])]);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
   },
   release(){gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteProgram(program)}
 };
}
