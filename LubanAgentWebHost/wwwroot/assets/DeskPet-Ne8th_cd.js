import{D as ed,p as Oa,g as Gr,c as Yi,i as Ae,S as dn,a as Un,s as cn,F as Vh,t as Di,b as ei,o as id,d as so,e as ao,u as bs,f as fa,h as Ie,j as Ka,m as pa,l as nd,k as ro,A as hc,n as uc,q as sd,r as ad,I as dc,v as rd,w as od}from"./index-CqaZP-Ve.js";import{x as Ky,y as Jy,z as Qy}from"./index-CqaZP-Ve.js";const ld={cat:{},dog:{}},cd={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","eat","drink","scratch","chew","yawn"],daze:["sit","lie","yawn"]},hd={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","chew","drink","scratch","sniff","yawn"],daze:["sit","lie","yawn"]},ud={low:{min:2e4,span:2e4},normal:{min:8e3,span:12e3},high:{min:3e3,span:5e3}},dd={groom:3400,scratch:3800,yawn:2500,stretch:2700,knead:4e3,eat:5200,drink:4400,hunt:6e3,ball:5400,chew:4600,bark:1400,wag:2600,sniff:2800,sing:5200,dance:5600};class fd{hooks;options;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;suspended=!1;get isSuspended(){return this.suspended}constructor(t,e=Math.random,i={}){this.hooks=t,this.reroll=e,this.options={autoBehavior:i.autoBehavior??!0,behaviorRate:i.behaviorRate??"normal",idleMinutes:i.idleMinutes??{...ed},species:i.species??"cat"}}start(){if(this.lastActivityAt=Date.now(),this.applyMood("idle"),this.suspended){this.curAction="sit",this.actionUntil=0;return}this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}get asleep(){return this.sleeping}updateOptions(t){const e=this.options;this.options={...e,...t};const i=e.autoBehavior&&t.autoBehavior===!1,n=!e.autoBehavior&&t.autoBehavior===!0,a=t.behaviorRate!==void 0&&t.behaviorRate!==e.behaviorRate;t.species!==void 0&&t.species!==e.species?(this.nextIdleActAt=0,this.suspended||this.playAction("sit",0)):i?(this.nextIdleActAt=0,!this.suspended&&this.curAction!=="sit"&&this.playAction("sit",0)):(n||a)&&(this.nextIdleActAt=0)}setSuspended(t){const e=!!t;e!==this.suspended&&(this.suspended=e,this.lastActivityAt=Date.now(),this.idleTier="active",this.nextIdleActAt=0,this.actionUntil=0,this.sleeping=!1,this.curAction="sit",this.applyMood("idle"),e||this.playAction("sit",0))}restartIdleTimeline(){const t=this.sleeping||this.curAction==="sleep";this.lastActivityAt=Date.now(),this.sleeping=!1,this.idleTier="active",this.nextIdleActAt=0,t&&(this.curAction="sit",this.actionUntil=0,this.applyMood("idle"))}interact(t,e){this.restartIdleTimeline(),e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.restartIdleTimeline(),i&&this.applyMood(i),this.playAction(t,e)}recordActivity(t){this.restartIdleTimeline(),t&&this.applyMood(t)}tick(t=Date.now()){if(this.suspended)return;const e=this.sleeping?"sleep":this.stageFor(t),i=e!==this.idleTier;if(i&&(this.idleTier=e,e!=="active"&&(this.nextIdleActAt=0)),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),!this.options.autoBehavior||(i&&(e==="sleep"?this.playAction("sleep",0):e==="daze"?this.applyMood("idle"):e==="bored"||e==="wander"?this.applyMood("bored"):(this.applyMood("idle"),this.curAction==="sleep"&&(this.curAction="sit",this.actionUntil=0))),e==="sleep"||this.sleeping)||e==="active"||t<this.nextIdleActAt)return;const n=(this.options.species==="dog"?hd:cd)[e],a=n[Math.floor(this.reroll()*n.length)%n.length],r=ud[this.options.behaviorRate];this.nextIdleActAt=t+r.min+this.reroll()*r.span,this.playAction(a,dd[a]??0)}stageFor(t){if(t<this.lastActivityAt)return"active";const e=t-this.lastActivityAt,i=this.options.idleMinutes,n=a=>a*6e4;return e>=n(i.sleep)?"sleep":e>=n(i.daze)?"daze":e>=n(i.bored)?"bored":e>=n(i.wander)?"wander":"active"}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Bl="187",pd=0,fc=1,md=2,Lr=1,gd=2,Ta=3,vs=0,nn=1,tn=2,na=0,Ra=1,pc=2,mc=3,gc=4,vd=5,ta=100,xd=101,yd=102,Md=103,_d=104,Sd=200,bd=201,wd=202,Ad=203,Wh=204,Xh=205,Td=206,Ed=207,Cd=208,Pd=209,Rd=210,Dd=211,Ld=212,Id=213,Fd=214,Wo=0,Xo=1,Yo=2,Ba=3,qo=4,Zo=5,$o=6,Ko=7,Yh=0,Ud=1,Nd=2,es=0,qh=1,Zh=2,$h=3,Kh=4,Jh=5,Qh=6,jh=7,tu=300,aa=301,za=302,oo=303,lo=304,Jo=1e3,ts=1001,Qo=1002,ki=1003,kd=1004,Ja=1005,en=1006,co=1007,ps=1008,fn=1009,eu=1010,iu=1011,Ga=1012,zl=1013,Gn=1014,kn=1015,Hn=1016,Gl=1017,Hl=1018,ra=1020,nu=35902,su=35899,au=1021,ru=1022,On=1023,xs=1026,ms=1027,ou=1028,Vl=1029,Rs=1030,Wl=1031,Xl=1033,Ir=33776,Fr=33777,Ur=33778,Nr=33779,jo=35840,tl=35841,el=35842,il=35843,nl=36196,sl=37492,al=37496,rl=37488,ol=37489,Hr=37490,ll=37491,cl=37808,hl=37809,ul=37810,dl=37811,fl=37812,pl=37813,ml=37814,gl=37815,vl=37816,xl=37817,yl=37818,Ml=37819,_l=37820,Sl=37821,bl=36492,wl=36494,Al=36495,Tl=36283,El=36284,Vr=36285,Cl=36286,Od=3200,vc=0,Bd=1,fs="",Ri="srgb",Wr="srgb-linear",Xr="linear",Ye="srgb",ho=7680,zd=519,Gd=512,Hd=513,Vd=514,lu=515,Wd=516,Xd=517,cu=518,hu=519,uu=35044,xc="300 es",En=2e3,Yr=2001;function Yd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function qr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function qd(){const s=qr("canvas");return s.style.display="block",s}const yc={};function Zr(...s){const t="THREE."+s.shift();console.log(t,...s)}function du(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function oe(...s){s=du(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Re(...s){s=du(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function kr(...s){const t=s.join(" ");t in yc||(yc[t]=!0,oe(...s))}function Zd(s,t,e){return new Promise(function(i,n){function a(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(a,e);break;default:i()}}setTimeout(a,e)})}const $d={[Wo]:Wo,[Yo]:$o,[qo]:qo,[Ba]:Zo,[Xo]:Xo,[$o]:Yo,[Ko]:Ko,[Zo]:Ba};class Ls{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const a=n.indexOf(e);a!==-1&&n.splice(a,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let a=0,r=n.length;a<r;a++)n[a].call(this,t);t.target=null}}}const Bi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Mc=1234567;const Da=Math.PI/180,Ha=180/Math.PI;function ss(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Bi[s&255]+Bi[s>>8&255]+Bi[s>>16&255]+Bi[s>>24&255]+"-"+Bi[t&255]+Bi[t>>8&255]+"-"+Bi[t>>16&15|64]+Bi[t>>24&255]+"-"+Bi[e&63|128]+Bi[e>>8&255]+"-"+Bi[e>>16&255]+Bi[e>>24&255]+Bi[i&255]+Bi[i>>8&255]+Bi[i>>16&255]+Bi[i>>24&255]).toLowerCase()}function Me(s,t,e){return Math.max(t,Math.min(e,s))}function Yl(s,t){return(s%t+t)%t}function Kd(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function Jd(s,t,e){return s!==t?(e-s)/(t-s):0}function La(s,t,e){return(1-e)*s+e*t}function Qd(s,t,e,i){return La(s,t,1-Math.exp(-e*i))}function jd(s,t=1){return t-Math.abs(Yl(s,t*2)-t)}function tf(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function ef(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function nf(s,t){return s+Math.floor(Math.random()*(t-s+1))}function sf(s,t){return s+Math.random()*(t-s)}function af(s){return s*(.5-Math.random())}function rf(s){s!==void 0&&(Mc=s);let t=Mc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function of(s){return s*Da}function lf(s){return s*Ha}function cf(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function hf(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function fu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function uf(s,t,e,i,n){const a=Math.cos,r=Math.sin,o=a(e/2),l=r(e/2),c=a((t+i)/2),u=r((t+i)/2),h=a((t-i)/2),d=r((t-i)/2),f=a((i-t)/2),p=r((i-t)/2);switch(n){case"XYX":s.set(o*u,l*h,l*d,o*c);break;case"YZY":s.set(l*d,o*u,l*h,o*c);break;case"ZXZ":s.set(l*h,l*d,o*u,o*c);break;case"XZX":s.set(o*u,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*u,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*u,o*c);break;default:oe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Qr(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ql(s,t){if(t.constructor===Float32Array)return s;const e=Qr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Zl(s,t){if(t.constructor===Float32Array)return s;const e=Qr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const df={DEG2RAD:Da,RAD2DEG:Ha,generateUUID:ss,clamp:Me,euclideanModulo:Yl,mapLinear:Kd,inverseLerp:Jd,lerp:La,damp:Qd,pingpong:jd,smoothstep:tf,smootherstep:ef,randInt:nf,randFloat:sf,randFloatSpread:af,seededRandom:rf,degToRad:of,radToDeg:lf,isPowerOfTwo:cf,ceilPowerOfTwo:hf,floorPowerOfTwo:fu,setQuaternionFromProperEuler:uf,normalize:Zl,denormalize:ql};class Ct{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),a=this.x-t.x,r=this.y-t.y;return this.x=a*i-r*n+t.x,this.y=a*n+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Bn{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,a,r,o){let l=i[n+0],c=i[n+1],u=i[n+2],h=i[n+3],d=a[r+0],f=a[r+1],p=a[r+2],x=a[r+3];if(h!==x||l!==d||c!==f||u!==p){let m=l*d+c*f+u*p+h*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const M=Math.acos(m),S=Math.sin(M);g=Math.sin(g*M)/S,o=Math.sin(o*M)/S,l=l*g+d*o,c=c*g+f*o,u=u*g+p*o,h=h*g+x*o}else{l=l*g+d*o,c=c*g+f*o,u=u*g+p*o,h=h*g+x*o;const M=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=M,c*=M,u*=M,h*=M}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,n,a,r){const o=i[n],l=i[n+1],c=i[n+2],u=i[n+3],h=a[r],d=a[r+1],f=a[r+2],p=a[r+3];return t[e]=o*p+u*h+l*f-c*d,t[e+1]=l*p+u*d+c*h-o*f,t[e+2]=c*p+u*f+o*d-l*h,t[e+3]=u*p-o*h-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,a=t._z,r=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(n/2),h=o(a/2),d=l(i/2),f=l(n/2),p=l(a/2);switch(r){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:oe("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],a=e[8],r=e[1],o=e[5],l=e[9],c=e[2],u=e[6],h=e[10],d=i+o+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(a-c)*f,this._z=(r-n)*f}else if(i>o&&i>h){const f=2*Math.sqrt(1+i-o-h);this._w=(u-l)/f,this._x=.25*f,this._y=(n+r)/f,this._z=(a+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-i-h);this._w=(a-c)/f,this._x=(n+r)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-i-o);this._w=(r-n)/f,this._x=(a+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,a=t._z,r=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+r*o+n*c-a*l,this._y=n*u+r*l+a*o-i*c,this._z=a*u+r*c+i*l-n*o,this._w=r*u-i*o-n*l-a*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,a=t._z,r=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,a=-a,r=-r,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),a=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class E{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(_c.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(_c.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,a=t.elements;return this.x=a[0]*e+a[3]*i+a[6]*n,this.y=a[1]*e+a[4]*i+a[7]*n,this.z=a[2]*e+a[5]*i+a[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,a=t.elements,r=1/(a[3]*e+a[7]*i+a[11]*n+a[15]);return this.x=(a[0]*e+a[4]*i+a[8]*n+a[12])*r,this.y=(a[1]*e+a[5]*i+a[9]*n+a[13])*r,this.z=(a[2]*e+a[6]*i+a[10]*n+a[14])*r,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,a=t.x,r=t.y,o=t.z,l=t.w,c=2*(r*n-o*i),u=2*(o*e-a*n),h=2*(a*i-r*e);return this.x=e+l*c+r*h-o*u,this.y=i+l*u+o*c-a*h,this.z=n+l*h+a*u-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n,this.y=a[1]*e+a[5]*i+a[9]*n,this.z=a[2]*e+a[6]*i+a[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,a=t.z,r=e.x,o=e.y,l=e.z;return this.x=n*l-a*o,this.y=a*r-i*l,this.z=i*o-n*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return uo.copy(this).projectOnVector(t),this.sub(uo)}reflect(t){return this.sub(uo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const uo=new E,_c=new Bn;class me{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,a,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,a,r,o,l,c)}set(t,e,i,n,a,r,o,l,c){const u=this.elements;return u[0]=t,u[1]=n,u[2]=o,u[3]=e,u[4]=a,u[5]=l,u[6]=i,u[7]=r,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,a=this.elements,r=i[0],o=i[3],l=i[6],c=i[1],u=i[4],h=i[7],d=i[2],f=i[5],p=i[8],x=n[0],m=n[3],g=n[6],M=n[1],S=n[4],y=n[7],w=n[2],T=n[5],v=n[8];return a[0]=r*x+o*M+l*w,a[3]=r*m+o*S+l*T,a[6]=r*g+o*y+l*v,a[1]=c*x+u*M+h*w,a[4]=c*m+u*S+h*T,a[7]=c*g+u*y+h*v,a[2]=d*x+f*M+p*w,a[5]=d*m+f*S+p*T,a[8]=d*g+f*y+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*r*u-e*o*c-i*a*u+i*o*l+n*a*c-n*r*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=u*r-o*c,d=o*l-u*a,f=c*a-r*l,p=e*h+i*d+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=h*x,t[1]=(n*c-u*i)*x,t[2]=(o*i-n*r)*x,t[3]=d*x,t[4]=(u*e-n*l)*x,t[5]=(n*a-o*e)*x,t[6]=f*x,t[7]=(i*l-c*e)*x,t[8]=(r*e-i*a)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(i*l,i*c,-i*(l*r+c*o)+r+t,-n*c,n*l,-n*(-c*r+l*o)+o+e,0,0,1),this}scale(t,e){return kr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(fo.makeScale(t,e)),this}rotate(t){return kr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(fo.makeRotation(-t)),this}translate(t,e){return kr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(fo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const fo=new me,Sc=new me().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bc=new me().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ff(){const s={enabled:!0,workingColorSpace:Wr,spaces:{},convert:function(n,a,r){return this.enabled===!1||a===r||!a||!r||(this.spaces[a].transfer===Ye&&(n.r=is(n.r),n.g=is(n.g),n.b=is(n.b)),this.spaces[a].primaries!==this.spaces[r].primaries&&(n.applyMatrix3(this.spaces[a].toXYZ),n.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Ye&&(n.r=sa(n.r),n.g=sa(n.g),n.b=sa(n.b))),n},workingToColorSpace:function(n,a){return this.convert(n,this.workingColorSpace,a)},colorSpaceToWorking:function(n,a){return this.convert(n,a,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===fs?Xr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,a=this.workingColorSpace){return n.fromArray(this.spaces[a].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,a,r){return n.copy(this.spaces[r].fromXYZ).multiply(this.spaces[a].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Wr]:{primaries:t,whitePoint:i,transfer:Xr,toXYZ:Sc,fromXYZ:bc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ri},outputColorSpaceConfig:{drawingBufferColorSpace:Ri}},[Ri]:{primaries:t,whitePoint:i,transfer:Ye,toXYZ:Sc,fromXYZ:bc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ri}}}),s}const Ce=ff();function is(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function sa(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Us;class pf{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Us===void 0&&(Us=qr("canvas")),Us.width=t.width,Us.height=t.height;const n=Us.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Us}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=qr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),a=n.data;for(let r=0;r<a.length;r++)a[r]=is(a[r]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(is(e[i]/255)*255):e[i]=is(e[i]);return{data:e,width:t.width,height:t.height}}else return oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let mf=0;class $l{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=ss(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let a;if(Array.isArray(n)){a=[];for(let r=0,o=n.length;r<o;r++)n[r].isDataTexture?a.push(po(n[r].image)):a.push(po(n[r]))}else a=po(n);i.url=a}return e||(t.images[this.uuid]=i),i}}function po(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?pf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(oe("Texture: Unable to serialize Texture."),{})}let gf=0;const mo=new E;class Gi extends Ls{constructor(t=Gi.DEFAULT_IMAGE,e=Gi.DEFAULT_MAPPING,i=ts,n=ts,a=en,r=ps,o=On,l=fn,c=Gi.DEFAULT_ANISOTROPY,u=fs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gf++}),this.uuid=ss(),this.name="",this.source=new $l(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ct(0,0),this.repeat=new Ct(1,1),this.center=new Ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new me,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(mo).x}get height(){return this.source.getSize(mo).y}get depth(){return this.source.getSize(mo).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){oe(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){oe(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==tu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Jo:t.x=t.x-Math.floor(t.x);break;case ts:t.x=t.x<0?0:1;break;case Qo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Jo:t.y=t.y-Math.floor(t.y);break;case ts:t.y=t.y<0?0:1;break;case Qo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Gi.DEFAULT_IMAGE=null;Gi.DEFAULT_MAPPING=tu;Gi.DEFAULT_ANISOTROPY=1;class ai{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,a=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n+r[12]*a,this.y=r[1]*e+r[5]*i+r[9]*n+r[13]*a,this.z=r[2]*e+r[6]*i+r[10]*n+r[14]*a,this.w=r[3]*e+r[7]*i+r[11]*n+r[15]*a,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,a;const l=t.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,y=(f+1)/2,w=(g+1)/2,T=(u+d)/4,v=(h+x)/4,_=(p+m)/4;return S>y&&S>w?S<.01?(i=0,n=.707106781,a=.707106781):(i=Math.sqrt(S),n=T/i,a=v/i):y>w?y<.01?(i=.707106781,n=0,a=.707106781):(n=Math.sqrt(y),i=T/n,a=_/n):w<.01?(i=.707106781,n=.707106781,a=0):(a=Math.sqrt(w),i=v/a,n=_/a),this.set(i,n,a,e),this}let M=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(M)<.001&&(M=1),this.x=(m-p)/M,this.y=(h-x)/M,this.z=(d-u)/M,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this.w=Me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this.w=Me(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class vf extends Ls{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ai(0,0,t,e),this.scissorTest=!1,this.viewport=new ai(0,0,t,e),this.textures=[];const n=i.count;for(let a=0;a<n;a++)this.textures[a]=new Gi({width:t,height:e,depth:i.depth}),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:en,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,a=this.textures.length;n<a;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new $l(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zn extends vf{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class pu extends Gi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ki,this.minFilter=ki,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class xf extends Gi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ki,this.minFilter=ki,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Ke{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m)}set(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=a,g[5]=r,g[9]=o,g[13]=l,g[2]=c,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ke().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,n=1/Ns.setFromMatrixColumn(t,0).length(),a=1/Ns.setFromMatrixColumn(t,1).length(),r=1/Ns.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*a,e[5]=i[5]*a,e[6]=i[6]*a,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,a=t.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),u=Math.cos(a),h=Math.sin(a);if(t.order==="XYZ"){const d=r*u,f=r*h,p=o*u,x=o*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=r*l}else if(t.order==="YXZ"){const d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d+x*o,e[4]=p*o-f,e[8]=r*c,e[1]=r*h,e[5]=r*u,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=r*l}else if(t.order==="ZXY"){const d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d-x*o,e[4]=-r*h,e[8]=p+f*o,e[1]=f+p*o,e[5]=r*u,e[9]=x-d*o,e[2]=-r*c,e[6]=o,e[10]=r*l}else if(t.order==="ZYX"){const d=r*u,f=r*h,p=o*u,x=o*h;e[0]=l*u,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*h,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=r*l}else if(t.order==="YZX"){const d=r*l,f=r*c,p=o*l,x=o*c;e[0]=l*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=r*u,e[9]=-o*u,e[2]=-c*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){const d=r*l,f=r*c,p=o*l,x=o*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=d*h+x,e[5]=r*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=o*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yf,t,Mf)}lookAt(t,e,i){const n=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),as.crossVectors(i,on),as.lengthSq()===0&&(Math.abs(i.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),as.crossVectors(i,on)),as.normalize(),Qa.crossVectors(on,as),n[0]=as.x,n[4]=Qa.x,n[8]=on.x,n[1]=as.y,n[5]=Qa.y,n[9]=on.y,n[2]=as.z,n[6]=Qa.z,n[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,a=this.elements,r=i[0],o=i[4],l=i[8],c=i[12],u=i[1],h=i[5],d=i[9],f=i[13],p=i[2],x=i[6],m=i[10],g=i[14],M=i[3],S=i[7],y=i[11],w=i[15],T=n[0],v=n[4],_=n[8],I=n[12],D=n[1],N=n[5],k=n[9],U=n[13],P=n[2],q=n[6],J=n[10],z=n[14],Q=n[3],V=n[7],G=n[11],$=n[15];return a[0]=r*T+o*D+l*P+c*Q,a[4]=r*v+o*N+l*q+c*V,a[8]=r*_+o*k+l*J+c*G,a[12]=r*I+o*U+l*z+c*$,a[1]=u*T+h*D+d*P+f*Q,a[5]=u*v+h*N+d*q+f*V,a[9]=u*_+h*k+d*J+f*G,a[13]=u*I+h*U+d*z+f*$,a[2]=p*T+x*D+m*P+g*Q,a[6]=p*v+x*N+m*q+g*V,a[10]=p*_+x*k+m*J+g*G,a[14]=p*I+x*U+m*z+g*$,a[3]=M*T+S*D+y*P+w*Q,a[7]=M*v+S*N+y*q+w*V,a[11]=M*_+S*k+y*J+w*G,a[15]=M*I+S*U+y*z+w*$,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],a=t[12],r=t[1],o=t[5],l=t[9],c=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],m=t[11],g=t[15],M=l*f-c*d,S=o*f-c*h,y=o*d-l*h,w=r*f-c*u,T=r*d-l*u,v=r*h-o*u;return e*(x*M-m*S+g*y)-i*(p*M-m*w+g*T)+n*(p*S-x*w+g*v)-a*(p*y-x*T+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],n=t[8],a=t[1],r=t[5],o=t[9],l=t[2],c=t[6],u=t[10];return e*(r*u-o*c)-i*(a*u-o*l)+n*(a*c-r*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],m=t[14],g=t[15],M=e*o-i*r,S=e*l-n*r,y=e*c-a*r,w=i*l-n*o,T=i*c-a*o,v=n*c-a*l,_=u*x-h*p,I=u*m-d*p,D=u*g-f*p,N=h*m-d*x,k=h*g-f*x,U=d*g-f*m,P=M*U-S*k+y*N+w*D-T*I+v*_;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const q=1/P;return t[0]=(o*U-l*k+c*N)*q,t[1]=(n*k-i*U-a*N)*q,t[2]=(x*v-m*T+g*w)*q,t[3]=(d*T-h*v-f*w)*q,t[4]=(l*D-r*U-c*I)*q,t[5]=(e*U-n*D+a*I)*q,t[6]=(m*y-p*v-g*S)*q,t[7]=(u*v-d*y+f*S)*q,t[8]=(r*k-o*D+c*_)*q,t[9]=(i*D-e*k-a*_)*q,t[10]=(p*T-x*y+g*M)*q,t[11]=(h*y-u*T-f*M)*q,t[12]=(o*I-r*N-l*_)*q,t[13]=(e*N-i*I+n*_)*q,t[14]=(x*S-p*w-m*M)*q,t[15]=(u*w-h*S+d*M)*q,this}scale(t){const e=this.elements,i=t.x,n=t.y,a=t.z;return e[0]*=i,e[4]*=n,e[8]*=a,e[1]*=i,e[5]*=n,e[9]*=a,e[2]*=i,e[6]*=n,e[10]*=a,e[3]*=i,e[7]*=n,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),a=1-i,r=t.x,o=t.y,l=t.z,c=a*r,u=a*o;return this.set(c*r+i,c*o-n*l,c*l+n*o,0,c*o+n*l,u*o+i,u*l-n*r,0,c*l-n*o,u*l+n*r,a*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,a,r){return this.set(1,i,a,0,t,1,r,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,a=e._x,r=e._y,o=e._z,l=e._w,c=a+a,u=r+r,h=o+o,d=a*c,f=a*u,p=a*h,x=r*u,m=r*h,g=o*h,M=l*c,S=l*u,y=l*h,w=i.x,T=i.y,v=i.z;return n[0]=(1-(x+g))*w,n[1]=(f+y)*w,n[2]=(p-S)*w,n[3]=0,n[4]=(f-y)*T,n[5]=(1-(d+g))*T,n[6]=(m+M)*T,n[7]=0,n[8]=(p+S)*v,n[9]=(m-M)*v,n[10]=(1-(d+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];const a=this.determinantAffine();if(a===0)return i.set(1,1,1),e.identity(),this;let r=Ns.set(n[0],n[1],n[2]).length();const o=Ns.set(n[4],n[5],n[6]).length(),l=Ns.set(n[8],n[9],n[10]).length();a<0&&(r=-r),Mn.copy(this);const c=1/r,u=1/o,h=1/l;return Mn.elements[0]*=c,Mn.elements[1]*=c,Mn.elements[2]*=c,Mn.elements[4]*=u,Mn.elements[5]*=u,Mn.elements[6]*=u,Mn.elements[8]*=h,Mn.elements[9]*=h,Mn.elements[10]*=h,e.setFromRotationMatrix(Mn),i.x=r,i.y=o,i.z=l,this}makePerspective(t,e,i,n,a,r,o=En,l=!1){const c=this.elements,u=2*a/(e-t),h=2*a/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n);let p,x;if(l)p=a/(r-a),x=r*a/(r-a);else if(o===En)p=-(r+a)/(r-a),x=-2*r*a/(r-a);else if(o===Yr)p=-r/(r-a),x=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,a,r,o=En,l=!1){const c=this.elements,u=2/(e-t),h=2/(i-n),d=-(e+t)/(e-t),f=-(i+n)/(i-n);let p,x;if(l)p=1/(r-a),x=r/(r-a);else if(o===En)p=-2/(r-a),x=-(r+a)/(r-a);else if(o===Yr)p=-1/(r-a),x=-a/(r-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Ns=new E,Mn=new Ke,yf=new E(0,0,0),Mf=new E(1,1,1),as=new E,Qa=new E,on=new E,wc=new Ke,Ac=new Bn;class ns{constructor(t=0,e=0,i=0,n=ns.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,a=n[0],r=n[4],o=n[8],l=n[1],c=n[5],u=n[9],h=n[2],d=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,a),this._z=0);break;case"ZXY":this._x=Math.asin(Me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(Me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,a)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Me(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-u,f),this._y=0);break;default:oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return wc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(wc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ac.setFromEuler(this),this.setFromQuaternion(Ac,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ns.DEFAULT_ORDER="XYZ";class Kl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let _f=0;const Tc=new E,ks=new Bn,qn=new Ke,ja=new E,ma=new E,Sf=new E,bf=new Bn,Ec=new E(1,0,0),Cc=new E(0,1,0),Pc=new E(0,0,1),Rc={type:"added"},wf={type:"removed"},Os={type:"childadded",child:null},go={type:"childremoved",child:null};class sn extends Ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_f++}),this.uuid=ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=sn.DEFAULT_UP.clone();const t=new E,e=new ns,i=new Bn,n=new E(1,1,1);function a(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(a),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Ke},normalMatrix:{value:new me}}),this.matrix=new Ke,this.matrixWorld=new Ke,this.matrixAutoUpdate=sn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ks.setFromAxisAngle(t,e),this.quaternion.multiply(ks),this}rotateOnWorldAxis(t,e){return ks.setFromAxisAngle(t,e),this.quaternion.premultiply(ks),this}rotateX(t){return this.rotateOnAxis(Ec,t)}rotateY(t){return this.rotateOnAxis(Cc,t)}rotateZ(t){return this.rotateOnAxis(Pc,t)}translateOnAxis(t,e){return Tc.copy(t).applyQuaternion(this.quaternion),this.position.add(Tc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ec,t)}translateY(t){return this.translateOnAxis(Cc,t)}translateZ(t){return this.translateOnAxis(Pc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(qn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ja.copy(t):ja.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),ma.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qn.lookAt(ma,ja,this.up):qn.lookAt(ja,ma,this.up),this.quaternion.setFromRotationMatrix(qn),n&&(qn.extractRotation(n.matrixWorld),ks.setFromRotationMatrix(qn),this.quaternion.premultiply(ks.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Re("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Rc),Os.child=t,this.dispatchEvent(Os),Os.child=null):Re("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wf),go.child=t,this.dispatchEvent(go),go.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),qn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),qn.multiply(t.parent.matrixWorld)),t.applyMatrix4(qn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Rc),Os.child=t,this.dispatchEvent(Os),Os.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let a=0,r=n.length;a<r;a++)n[a].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ma,t,Sf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ma,bf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,n=t.z,a=this.matrix.elements;a[12]+=e-a[0]*e-a[4]*i-a[8]*n,a[13]+=i-a[1]*e-a[5]*i-a[9]*n,a[14]+=n-a[2]*e-a[6]*i-a[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const a=this.children;for(let r=0,o=a.length;r<o;r++)a[r].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=a(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];a(t.shapes,h)}else a(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(t.materials,this.material[l]));n.material=o}else n.material=a(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];n.animations.push(a(t.animations,l))}}if(e){const o=r(t.geometries),l=r(t.materials),c=r(t.textures),u=r(t.images),h=r(t.shapes),d=r(t.skeletons),f=r(t.animations),p=r(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function r(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}sn.DEFAULT_UP=new E(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Ee extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Af={type:"move"};class vo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,i),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&a!==null&&(n=a),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Af)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ee;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const mu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},rs={h:0,s:0,l:0},tr={h:0,s:0,l:0};function xo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Yt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ri){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ce.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,Ce.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Ce.workingColorSpace){if(t=Yl(t,1),e=Me(e,0,1),i=Me(i,0,1),e===0)this.r=this.g=this.b=i;else{const a=i<=.5?i*(1+e):i+e-i*e,r=2*i-a;this.r=xo(r,a,t+1/3),this.g=xo(r,a,t),this.b=xo(r,a,t-1/3)}return Ce.colorSpaceToWorking(this,n),this}setStyle(t,e=Ri){function i(a){a!==void 0&&parseFloat(a)<1&&oe("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let a;const r=n[1],o=n[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(100,parseFloat(a[1]))/100,Math.min(100,parseFloat(a[2]))/100,Math.min(100,parseFloat(a[3]))/100,e);break;case"hsl":case"hsla":if(a=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:oe("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const a=n[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(a,16),e);oe("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ri){const i=mu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):oe("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=is(t.r),this.g=is(t.g),this.b=is(t.b),this}copyLinearToSRGB(t){return this.r=sa(t.r),this.g=sa(t.g),this.b=sa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ri){return Ce.workingToColorSpace(zi.copy(this),t),Math.round(Me(zi.r*255,0,255))*65536+Math.round(Me(zi.g*255,0,255))*256+Math.round(Me(zi.b*255,0,255))}getHexString(t=Ri){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ce.workingColorSpace){Ce.workingToColorSpace(zi.copy(this),e);const i=zi.r,n=zi.g,a=zi.b,r=Math.max(i,n,a),o=Math.min(i,n,a);let l,c;const u=(o+r)/2;if(o===r)l=0,c=0;else{const h=r-o;switch(c=u<=.5?h/(r+o):h/(2-r-o),r){case i:l=(n-a)/h+(n<a?6:0);break;case n:l=(a-i)/h+2;break;case a:l=(i-n)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Ce.workingColorSpace){return Ce.workingToColorSpace(zi.copy(this),e),t.r=zi.r,t.g=zi.g,t.b=zi.b,t}getStyle(t=Ri){Ce.workingToColorSpace(zi.copy(this),t);const e=zi.r,i=zi.g,n=zi.b;return t!==Ri?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(rs),this.setHSL(rs.h+t,rs.s+e,rs.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(rs),t.getHSL(tr);const i=La(rs.h,tr.h,e),n=La(rs.s,tr.s,e),a=La(rs.l,tr.l,e);return this.setHSL(i,n,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,a=t.elements;return this.r=a[0]*e+a[3]*i+a[6]*n,this.g=a[1]*e+a[4]*i+a[7]*n,this.b=a[2]*e+a[5]*i+a[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const zi=new Yt;Yt.NAMES=mu;class Tf extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ns,this.environmentIntensity=1,this.environmentRotation=new ns,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const _n=new E,Zn=new E,yo=new E,$n=new E,Bs=new E,zs=new E,Dc=new E,Mo=new E,_o=new E,So=new E,bo=new ai,wo=new ai,Ao=new ai;class pn{constructor(t=new E,e=new E,i=new E){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),_n.subVectors(t,e),n.cross(_n);const a=n.lengthSq();return a>0?n.multiplyScalar(1/Math.sqrt(a)):n.set(0,0,0)}static getBarycoord(t,e,i,n,a){_n.subVectors(n,e),Zn.subVectors(i,e),yo.subVectors(t,e);const r=_n.dot(_n),o=_n.dot(Zn),l=_n.dot(yo),c=Zn.dot(Zn),u=Zn.dot(yo),h=r*c-o*o;if(h===0)return a.set(0,0,0),null;const d=1/h,f=(c*l-o*u)*d,p=(r*u-o*l)*d;return a.set(1-f-p,p,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(t,e,i,n,a,r,o,l){return this.getBarycoord(t,e,i,n,$n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,$n.x),l.addScaledVector(r,$n.y),l.addScaledVector(o,$n.z),l)}static getInterpolatedAttribute(t,e,i,n,a,r){return bo.setScalar(0),wo.setScalar(0),Ao.setScalar(0),bo.fromBufferAttribute(t,e),wo.fromBufferAttribute(t,i),Ao.fromBufferAttribute(t,n),r.setScalar(0),r.addScaledVector(bo,a.x),r.addScaledVector(wo,a.y),r.addScaledVector(Ao,a.z),r}static isFrontFacing(t,e,i,n){return _n.subVectors(i,e),Zn.subVectors(t,e),_n.cross(Zn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return _n.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),_n.cross(Zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return pn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return pn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,a){return pn.getInterpolation(t,this.a,this.b,this.c,e,i,n,a)}containsPoint(t){return pn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return pn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,a=this.c;let r,o;Bs.subVectors(n,i),zs.subVectors(a,i),Mo.subVectors(t,i);const l=Bs.dot(Mo),c=zs.dot(Mo);if(l<=0&&c<=0)return e.copy(i);_o.subVectors(t,n);const u=Bs.dot(_o),h=zs.dot(_o);if(u>=0&&h<=u)return e.copy(n);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return r=l/(l-u),e.copy(i).addScaledVector(Bs,r);So.subVectors(t,a);const f=Bs.dot(So),p=zs.dot(So);if(p>=0&&f<=p)return e.copy(a);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(zs,o);const m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return Dc.subVectors(a,n),o=(h-u)/(h-u+(f-p)),e.copy(n).addScaledVector(Dc,o);const g=1/(m+x+d);return r=x*g,o=d*g,e.copy(i).addScaledVector(Bs,r).addScaledVector(zs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class ha{constructor(t=new E(1/0,1/0,1/0),e=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const a=i.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,o=a.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Sn):Sn.fromBufferAttribute(a,r),Sn.applyMatrix4(t.matrixWorld),this.expandByPoint(Sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),er.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),er.copy(i.boundingBox)),er.applyMatrix4(t.matrixWorld),this.union(er)}const n=t.children;for(let a=0,r=n.length;a<r;a++)this.expandByObject(n[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Sn),Sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ga),ir.subVectors(this.max,ga),Gs.subVectors(t.a,ga),Hs.subVectors(t.b,ga),Vs.subVectors(t.c,ga),os.subVectors(Hs,Gs),ls.subVectors(Vs,Hs),ws.subVectors(Gs,Vs);let e=[0,-os.z,os.y,0,-ls.z,ls.y,0,-ws.z,ws.y,os.z,0,-os.x,ls.z,0,-ls.x,ws.z,0,-ws.x,-os.y,os.x,0,-ls.y,ls.x,0,-ws.y,ws.x,0];return!To(e,Gs,Hs,Vs,ir)||(e=[1,0,0,0,1,0,0,0,1],!To(e,Gs,Hs,Vs,ir))?!1:(nr.crossVectors(os,ls),e=[nr.x,nr.y,nr.z],To(e,Gs,Hs,Vs,ir))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Kn=[new E,new E,new E,new E,new E,new E,new E,new E],Sn=new E,er=new ha,Gs=new E,Hs=new E,Vs=new E,os=new E,ls=new E,ws=new E,ga=new E,ir=new E,nr=new E,As=new E;function To(s,t,e,i,n){for(let a=0,r=s.length-3;a<=r;a+=3){As.fromArray(s,a);const o=n.x*Math.abs(As.x)+n.y*Math.abs(As.y)+n.z*Math.abs(As.z),l=t.dot(As),c=e.dot(As),u=i.dot(As);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const vi=new E,sr=new Ct;let Ef=0;class ui extends Ls{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ef++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=uu,this.updateRanges=[],this.gpuType=kn,this.version=0,this._normalizationScale=t!==void 0?Qr(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,a=this.itemSize;n<a;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)sr.fromBufferAttribute(this,e),sr.applyMatrix3(t),this.setXY(e,sr.x,sr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)vi.fromBufferAttribute(this,e),vi.applyMatrix3(t),this.setXYZ(e,vi.x,vi.y,vi.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)vi.fromBufferAttribute(this,e),vi.applyMatrix4(t),this.setXYZ(e,vi.x,vi.y,vi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)vi.fromBufferAttribute(this,e),vi.applyNormalMatrix(t),this.setXYZ(e,vi.x,vi.y,vi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)vi.fromBufferAttribute(this,e),vi.transformDirection(t),this.setXYZ(e,vi.x,vi.y,vi.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,a){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),a=this._normalize(a)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ql(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Zl(t,this.array)}}class gu extends ui{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class vu extends ui{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class We extends ui{constructor(t,e,i){super(new Float32Array(t),e,i)}}const Cf=new ha,va=new E,Eo=new E;class Jl{constructor(t=new E,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Cf.setFromPoints(t).getCenter(i);let n=0;for(let a=0,r=t.length;a<r;a++)n=Math.max(n,i.distanceToSquared(t[a]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;va.subVectors(t,this.center);const e=va.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(va,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Eo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(va.copy(t.center).add(Eo)),this.expandByPoint(va.copy(t.center).sub(Eo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Pf=0;const un=new Ke,Co=new sn,Ws=new E,ln=new ha,xa=new ha,Pi=new E;class yi extends Ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pf++}),this.uuid=ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Yd(t)?vu:gu)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const a=new me().getNormalMatrix(t);i.applyNormalMatrix(a),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,i){return un.makeTranslation(t,e,i),this.applyMatrix4(un),this}scale(t,e,i){return un.makeScale(t,e,i),this.applyMatrix4(un),this}lookAt(t){return Co.lookAt(t),Co.updateMatrix(),this.applyMatrix4(Co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ws).negate(),this.translate(Ws.x,Ws.y,Ws.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,a=t.length;n<a;n++){const r=t[n];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new We(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const a=t[n];e.setXYZ(n,a.x,a.y,a.z||0)}t.length>e.count&&oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ha);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const a=e[i];ln.setFromBufferAttribute(a),this.morphTargetsRelative?(Pi.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Pi),Pi.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Pi)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Re('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Jl);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(t){const i=this.boundingSphere.center;if(ln.setFromBufferAttribute(t),e)for(let a=0,r=e.length;a<r;a++){const o=e[a];xa.setFromBufferAttribute(o),this.morphTargetsRelative?(Pi.addVectors(ln.min,xa.min),ln.expandByPoint(Pi),Pi.addVectors(ln.max,xa.max),ln.expandByPoint(Pi)):(ln.expandByPoint(xa.min),ln.expandByPoint(xa.max))}ln.getCenter(i);let n=0;for(let a=0,r=t.count;a<r;a++)Pi.fromBufferAttribute(t,a),n=Math.max(n,i.distanceToSquared(Pi));if(e)for(let a=0,r=e.length;a<r;a++){const o=e[a],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Pi.fromBufferAttribute(o,c),l&&(Ws.fromBufferAttribute(t,c),Pi.add(Ws)),n=Math.max(n,i.distanceToSquared(Pi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Re('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Re("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,a=e.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new ui(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));const o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new E,l[I]=new E;const u=new E,h=new E,d=new E,f=new Ct,p=new Ct,x=new Ct,m=new E,g=new E;function M(I,D,N){c[I]=c[D]=c[N]=1,u.fromBufferAttribute(i,I),h.fromBufferAttribute(i,D),d.fromBufferAttribute(i,N),f.fromBufferAttribute(a,I),p.fromBufferAttribute(a,D),x.fromBufferAttribute(a,N),h.sub(u),d.sub(u),p.sub(f),x.sub(f);const k=1/(p.x*x.y-x.x*p.y);isFinite(k)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(k),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(k),o[I].add(m),o[D].add(m),o[N].add(m),l[I].add(g),l[D].add(g),l[N].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let I=0,D=S.length;I<D;++I){const N=S[I],k=N.start,U=N.count;for(let P=k,q=k+U;P<q;P+=3)M(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const y=new E,w=new E,T=new E,v=new E;function _(I){T.fromBufferAttribute(n,I),v.copy(T);const D=o[I];y.copy(D),y.sub(T.multiplyScalar(T.dot(D))).normalize(),w.crossVectors(v,D);const k=w.dot(l[I])<0?-1:1;r.setXYZW(I,y.x,y.y,y.z,k)}for(let I=0,D=i.count;I<D;++I)c[I]&&_(I);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ui(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const n=new E,a=new E,r=new E,o=new E,l=new E,c=new E,u=new E,h=new E;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);n.fromBufferAttribute(e,p),a.fromBufferAttribute(e,x),r.fromBufferAttribute(e,m),u.subVectors(r,a),h.subVectors(n,a),u.cross(h),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)n.fromBufferAttribute(e,d+0),a.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),u.subVectors(r,a),h.subVectors(n,a),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Pi.fromBufferAttribute(t,e),Pi.normalize(),t.setXYZ(e,Pi.x,Pi.y,Pi.z)}toNonIndexed(){function t(o,l){const c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u);let f=0,p=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*u;for(let g=0;g<u;g++)d[p++]=c[f++]}return new ui(d,u,h)}if(this.index===null)return oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new yi,i=this.index.array,n=this.attributes;for(const o in n){const l=n[o],c=t(l,i);e.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(t.data))}u.length>0&&(n[l]=u,a=!0)}a&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const n=t.attributes;for(const c in n){const u=n[c];this.setAttribute(c,u.clone(e))}const a=t.morphAttributes;for(const c in a){const u=[],h=a[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,u=r.length;c<u;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Rf{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=uu,this.updateRanges=[],this.version=0,this.uuid=ss()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,a=this.stride;n<a;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Lc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Lc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function Lc(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=ss()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const Xi=new E;class $r{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?Qr(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.applyMatrix4(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.applyNormalMatrix(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.transformDirection(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,a){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),a=this._normalize(a)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=a,this}clone(t){if(t===void 0){Zr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[n+a])}return new ui(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new $r(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Zr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[n+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ql(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Zl(t,this.data.array)}}const Po=new E,Df=new E,Lf=new me;class us{constructor(t=new E(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=Po.subVectors(i,e).cross(Df.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const n=t.delta(Po),a=this.normal.dot(n);if(a===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/a;return i===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Lf.getNormalMatrix(t),n=this.coplanarPoint(Po).applyMatrix4(t),a=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let If=0;class Ya extends Ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:If++}),this.uuid=ss(),this.name="",this.type="Material",this.blending=Ra,this.side=vs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wh,this.blendDst=Xh,this.blendEquation=ta,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Yt(0,0,0),this.blendAlpha=0,this.depthFunc=Ba,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ho,this.stencilZFail=ho,this.stencilZPass=ho,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){oe(`Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){oe(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(a=>a.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(e){const a=n(t.textures),r=n(t.images);a.length>0&&(i.textures=a),r.length>0&&(i.images=r)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Yt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new us().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ct().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ct().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let a=0;a!==n;++a)i[a]=e[a].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ea extends Ya{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Yt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Xs;const ya=new E,Ys=new E,qs=new E,Zs=new Ct,Ma=new Ct,xu=new Ke,ar=new E,_a=new E,rr=new E,Ic=new Ct,Ro=new Ct,Fc=new Ct;class or extends sn{constructor(t=new Ea){if(super(),this.isSprite=!0,this.type="Sprite",Xs===void 0){Xs=new yi;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Rf(e,5);Xs.setIndex([0,1,2,0,2,3]),Xs.setAttribute("position",new $r(i,3,0,!1)),Xs.setAttribute("uv",new $r(i,2,3,!1))}this.geometry=Xs,this.material=t,this.center=new Ct(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Re('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ys.setFromMatrixScale(this.matrixWorld),xu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),qs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ys.multiplyScalar(-qs.z);const i=this.material.rotation;let n,a;i!==0&&(a=Math.cos(i),n=Math.sin(i));const r=this.center;lr(ar.set(-.5,-.5,0),qs,r,Ys,n,a),lr(_a.set(.5,-.5,0),qs,r,Ys,n,a),lr(rr.set(.5,.5,0),qs,r,Ys,n,a),Ic.set(0,0),Ro.set(1,0),Fc.set(1,1);let o=t.ray.intersectTriangle(ar,_a,rr,!1,ya);if(o===null&&(lr(_a.set(-.5,.5,0),qs,r,Ys,n,a),Ro.set(0,1),o=t.ray.intersectTriangle(ar,rr,_a,!1,ya),o===null))return;const l=t.ray.origin.distanceTo(ya);l<t.near||l>t.far||e.push({distance:l,point:ya.clone(),uv:pn.getInterpolation(ya,ar,_a,rr,Ic,Ro,Fc,new Ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function lr(s,t,e,i,n,a){Zs.subVectors(s,e).addScalar(.5).multiply(i),n!==void 0?(Ma.x=a*Zs.x-n*Zs.y,Ma.y=n*Zs.x+a*Zs.y):Ma.copy(Zs),s.copy(t),s.x+=Ma.x,s.y+=Ma.y,s.applyMatrix4(xu)}const Jn=new E,Do=new E,cr=new E,hr=new E;class yu{constructor(t=new E,e=new E(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Jn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Jn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Jn.copy(this.origin).addScaledVector(this.direction,e),Jn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Do.copy(t).add(e).multiplyScalar(.5),cr.copy(e).sub(t).normalize(),hr.copy(this.origin).sub(Do);const a=t.distanceTo(e)*.5,r=-this.direction.dot(cr),o=hr.dot(this.direction),l=-hr.dot(cr),c=hr.lengthSq(),u=Math.abs(1-r*r);let h,d,f,p;if(u>0)if(h=r*l-o,d=r*o-l,p=a*u,h>=0)if(d>=-p)if(d<=p){const x=1/u;h*=x,d*=x,f=h*(h+r*d+2*o)+d*(r*h+d+2*l)+c}else d=a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;else d=-a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-r*a+o)),d=h>0?-a:Math.min(Math.max(-a,-l),a),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-a,-l),a),f=d*(d+2*l)+c):(h=Math.max(0,-(r*a+o)),d=h>0?a:Math.min(Math.max(-a,-l),a),f=-h*h+d*(d+2*l)+c);else d=r>0?-a:a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),n&&n.copy(Do).addScaledVector(cr,d),f}intersectSphere(t,e){if(t.radius<0)return null;Jn.subVectors(t.center,this.origin);const i=Jn.dot(this.direction),n=Jn.dot(Jn)-i*i,a=t.radius*t.radius;if(n>a)return null;const r=Math.sqrt(a-n),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,a,r,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),u>=0?(a=(t.min.y-d.y)*u,r=(t.max.y-d.y)*u):(a=(t.max.y-d.y)*u,r=(t.min.y-d.y)*u),i>r||a>n||((a>i||isNaN(i))&&(i=a),(r<n||isNaN(n))&&(n=r),h>=0?(o=(t.min.z-d.z)*h,l=(t.max.z-d.z)*h):(o=(t.max.z-d.z)*h,l=(t.min.z-d.z)*h),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Jn)!==null}intersectTriangle(t,e,i,n,a){const r=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,h=t.x-r.x,d=t.y-r.y,f=t.z-r.z,p=e.x-r.x,x=e.y-r.y,m=e.z-r.z,g=i.x-r.x,M=i.y-r.y,S=i.z-r.z,y=Math.abs(l),w=Math.abs(c),T=Math.abs(u);let v,_,I,D,N,k,U,P,q,J,z,Q;if(y>=w&&y>=T?(I=l,k=h,q=p,Q=g,l>=0?(v=c,_=u,D=d,N=f,U=x,P=m,J=M,z=S):(v=u,_=c,D=f,N=d,U=m,P=x,J=S,z=M)):w>=T?(I=c,k=d,q=x,Q=M,c>=0?(v=u,_=l,D=f,N=h,U=m,P=p,J=S,z=g):(v=l,_=u,D=h,N=f,U=p,P=m,J=g,z=S)):(I=u,k=f,q=m,Q=S,u>=0?(v=l,_=c,D=h,N=d,U=p,P=x,J=g,z=M):(v=c,_=l,D=d,N=h,U=x,P=p,J=M,z=g)),I===0)return null;const V=v/I,G=_/I,$=1/I,ft=D-V*k,Ht=N-G*k,Z=U-V*q,vt=P-G*q,_t=J-V*Q,Ut=z-G*Q,bt=_t*vt-Ut*Z,Xt=ft*Ut-Ht*_t,Fe=Z*Ht-vt*ft;if(n){if(bt<0||Xt<0||Fe<0)return null}else if((bt<0||Xt<0||Fe<0)&&(bt>0||Xt>0||Fe>0))return null;const Et=bt+Xt+Fe;if(Et===0)return null;const fe=$*(bt*k+Xt*q+Fe*Q);return(Et>0?fe<0:fe>0)?null:this.at(fe/Et,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class qt extends Ya{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Yt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ns,this.combine=Yh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Uc=new Ke,Ts=new yu,ur=new Jl,Nc=new E,dr=new E,fr=new E,pr=new E,Lo=new E,mr=new E,kc=new E,gr=new E;class wt extends sn{constructor(t=new yi,e=new qt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=n.length;a<r;a++){const o=n[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,a=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const o=this.morphTargetInfluences;if(a&&o){mr.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const u=o[l],h=a[l];u!==0&&(Lo.fromBufferAttribute(h,t),r?mr.addScaledVector(Lo,u):mr.addScaledVector(Lo.sub(e),u))}e.add(mr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,n=this.material,a=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ur.copy(i.boundingSphere),ur.applyMatrix4(a),Ts.copy(t.ray).recast(t.near),!(ur.containsPoint(Ts.origin)===!1&&(Ts.intersectSphere(ur,Nc)===null||Ts.origin.distanceToSquared(Nc)>(t.far-t.near)**2))&&(Uc.copy(a).invert(),Ts.copy(t.ray).applyMatrix4(Uc),!(i.boundingBox!==null&&Ts.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Ts)))}_computeIntersections(t,e,i){let n;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,u=a.attributes.uv1,h=a.attributes.normal,d=a.groups,f=a.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=r[m.materialIndex],M=Math.max(m.start,f.start),S=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,w=S;y<w;y+=3){const T=o.getX(y),v=o.getX(y+1),_=o.getX(y+2);n=vr(this,g,t,i,c,u,h,T,v,_),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=o.getX(m),S=o.getX(m+1),y=o.getX(m+2);n=vr(this,r,t,i,c,u,h,M,S,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(r))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=r[m.materialIndex],M=Math.max(m.start,f.start),S=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,w=S;y<w;y+=3){const T=y,v=y+1,_=y+2;n=vr(this,g,t,i,c,u,h,T,v,_),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=m,S=m+1,y=m+2;n=vr(this,r,t,i,c,u,h,M,S,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}}function Ff(s,t,e,i,n,a,r,o){let l;if(t.side===nn?l=i.intersectTriangle(r,a,n,!0,o):l=i.intersectTriangle(n,a,r,t.side===vs,o),l===null)return null;gr.copy(o),gr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(gr);return c<e.near||c>e.far?null:{distance:c,point:gr.clone(),object:s}}function vr(s,t,e,i,n,a,r,o,l,c){s.getVertexPosition(o,dr),s.getVertexPosition(l,fr),s.getVertexPosition(c,pr);const u=Ff(s,t,e,i,dr,fr,pr,kc);if(u){const h=new E;pn.getBarycoord(kc,dr,fr,pr,h),n&&(u.uv=pn.getInterpolatedAttribute(n,o,l,c,h,new Ct)),a&&(u.uv1=pn.getInterpolatedAttribute(a,o,l,c,h,new Ct)),r&&(u.normal=pn.getInterpolatedAttribute(r,o,l,c,h,new E),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new E,materialIndex:0};pn.getNormal(dr,fr,pr,d.normal),u.face=d,u.barycoord=h}return u}class Uf extends Gi{constructor(t=null,e=1,i=1,n,a,r,o,l,c=ki,u=ki,h,d){super(null,r,o,l,c,u,n,a,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Es=new Jl,Nf=new Ct(.5,.5),xr=new E;class Kr{constructor(t=new us,e=new us,i=new us,n=new us,a=new us,r=new us){this.planes=[t,e,i,n,a,r]}set(t,e,i,n,a,r){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(a),o[5].copy(r),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=En,i=!1){const n=this.planes,a=t.elements,r=a[0],o=a[1],l=a[2],c=a[3],u=a[4],h=a[5],d=a[6],f=a[7],p=a[8],x=a[9],m=a[10],g=a[11],M=a[12],S=a[13],y=a[14],w=a[15];if(n[0].setComponents(c-r,f-u,g-p,w-M).normalize(),n[1].setComponents(c+r,f+u,g+p,w+M).normalize(),n[2].setComponents(c+o,f+h,g+x,w+S).normalize(),n[3].setComponents(c-o,f-h,g-x,w-S).normalize(),i)n[4].setComponents(l,d,m,y).normalize(),n[5].setComponents(c-l,f-d,g-m,w-y).normalize();else if(n[4].setComponents(c-l,f-d,g-m,w-y).normalize(),e===En)n[5].setComponents(c+l,f+d,g+m,w+y).normalize();else if(e===Yr)n[5].setComponents(l,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Es)}intersectsSprite(t){Es.center.set(0,0,0);const e=Nf.distanceTo(t.center);return Es.radius=.7071067811865476+e,Es.applyMatrix4(t.matrixWorld),this.intersectsSphere(Es)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(xr.x=n.normal.x>0?t.max.x:t.min.x,xr.y=n.normal.y>0?t.max.y:t.min.y,xr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(xr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Oc=new Ke;class Ql{constructor(){this.coordinateSystem=En,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){const a=e[n];Oc.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),i[n]===void 0&&(i[n]=new Kr),i[n].setFromProjectionMatrix(Oc,a.coordinateSystem,a.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Kr),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new Ql().copy(this)}}class Mu extends Gi{constructor(t=[],e=aa,i,n,a,r,o,l,c,u){super(t,e,i,n,a,r,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class qa extends Gi{constructor(t,e,i,n,a,r,o,l,c){super(t,e,i,n,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class oa extends Gi{constructor(t,e,i=Gn,n,a,r,o=ki,l=ki,c,u=xs,h=1){if(u!==xs&&u!==ms)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:h};super(d,n,a,r,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new $l(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class _u extends oa{constructor(t,e=Gn,i=aa,n,a,r=ki,o=ki,l,c=xs){const u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,i,n,a,r,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Su extends Gi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class mn extends yi{constructor(t=1,e=1,i=1,n=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:a,depthSegments:r};const o=this;n=Math.floor(n),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],u=[],h=[];let d=0,f=0;p("z","y","x",-1,-1,i,e,t,r,a,0),p("z","y","x",1,-1,i,e,-t,r,a,1),p("x","z","y",1,1,t,i,e,n,r,2),p("x","z","y",1,-1,t,i,-e,n,r,3),p("x","y","z",1,-1,t,e,i,n,a,4),p("x","y","z",-1,-1,t,e,-i,n,a,5),this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(u,3)),this.setAttribute("uv",new We(h,2));function p(x,m,g,M,S,y,w,T,v,_,I){const D=y/v,N=w/_,k=y/2,U=w/2,P=T/2,q=v+1,J=_+1;let z=0,Q=0;const V=new E;for(let G=0;G<J;G++){const $=G*N-U;for(let ft=0;ft<q;ft++){const Ht=ft*D-k;V[x]=Ht*M,V[m]=$*S,V[g]=P,c.push(V.x,V.y,V.z),V[x]=0,V[m]=0,V[g]=T>0?1:-1,u.push(V.x,V.y,V.z),h.push(ft/v),h.push(1-G/_),z+=1}}for(let G=0;G<_;G++)for(let $=0;$<v;$++){const ft=d+$+q*G,Ht=d+$+q*(G+1),Z=d+($+1)+q*(G+1),vt=d+($+1)+q*G;l.push(ft,Ht,vt),l.push(Ht,Z,vt),Q+=6}o.addGroup(f,Q,I),f+=Q,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class gs extends yi{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const a=[],r=[],o=[],l=[],c=new E,u=new Ct;r.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){const f=i+h/e*n;c.x=t*Math.cos(f),c.y=t*Math.sin(f),r.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(r[d]/t+1)/2,u.y=(r[d+1]/t+1)/2,l.push(u.x,u.y)}for(let h=1;h<=e;h++)a.push(h,h+1,0);this.setIndex(a),this.setAttribute("position",new We(r,3)),this.setAttribute("normal",new We(o,3)),this.setAttribute("uv",new We(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class xi extends yi{constructor(t=1,e=1,i=1,n=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;n=Math.floor(n),a=Math.floor(a);const u=[],h=[],d=[],f=[];let p=0;const x=[],m=i/2;let g=0;M(),r===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(u),this.setAttribute("position",new We(h,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function M(){const y=new E,w=new E;let T=0;const v=(e-t)/i;for(let _=0;_<=a;_++){const I=[],D=_/a,N=D*(e-t)+t;for(let k=0;k<=n;k++){const U=k/n,P=U*l+o,q=Math.sin(P),J=Math.cos(P);w.x=N*q,w.y=-D*i+m,w.z=N*J,h.push(w.x,w.y,w.z),y.set(q,v,J).normalize(),d.push(y.x,y.y,y.z),f.push(U,1-D),I.push(p++)}x.push(I)}for(let _=0;_<n;_++)for(let I=0;I<a;I++){const D=x[I][_],N=x[I+1][_],k=x[I+1][_+1],U=x[I][_+1];(t>0||I!==0)&&(u.push(D,N,U),T+=3),(e>0||I!==a-1)&&(u.push(N,k,U),T+=3)}c.addGroup(g,T,0),g+=T}function S(y){const w=p,T=new Ct,v=new E;let _=0;const I=y===!0?t:e,D=y===!0?1:-1;for(let k=1;k<=n;k++)h.push(0,m*D,0),d.push(0,D,0),f.push(.5,.5),p++;const N=p;for(let k=0;k<=n;k++){const P=k/n*l+o,q=Math.cos(P),J=Math.sin(P);v.x=I*J,v.y=m*D,v.z=I*q,h.push(v.x,v.y,v.z),d.push(0,D,0),T.x=q*.5+.5,T.y=J*.5*D+.5,f.push(T.x,T.y),p++}for(let k=0;k<n;k++){const U=w+k,P=N+k;y===!0?u.push(P,P+1,U):u.push(P+1,P,U),_+=3}c.addGroup(g,_,y===!0?1:2),g+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class jl extends xi{constructor(t=1,e=1,i=32,n=1,a=!1,r=0,o=Math.PI*2){super(0,t,e,i,n,a,r,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(t){return new jl(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Wn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){oe("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,n=this.getPoint(0),a=0;e.push(0);for(let r=1;r<=t;r++)i=this.getPoint(r/t),a+=i.distanceTo(n),e.push(a),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let n=0;const a=i.length;let r;e?r=e:r=t*i[a-1];let o=0,l=a-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-r,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===r)return n/(a-1);const u=i[n],d=i[n+1]-u,f=(r-u)/d;return(n+f)/(a-1)}getTangent(t,e){let n=t-1e-4,a=t+1e-4;n<0&&(n=0),a>1&&(a=1);const r=this.getPoint(n),o=this.getPoint(a),l=e||(r.isVector2?new Ct:new E);return l.copy(o).sub(r).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new E,n=[],a=[],r=[],o=new E,l=new Ke;for(let f=0;f<=t;f++){const p=f/t;n[f]=this.getTangentAt(p,new E)}a[0]=new E,r[0]=new E;let c=Number.MAX_VALUE;const u=Math.abs(n[0].x),h=Math.abs(n[0].y),d=Math.abs(n[0].z);u<=c&&(c=u,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),a[0].crossVectors(n[0],o),r[0].crossVectors(n[0],a[0]);for(let f=1;f<=t;f++){if(a[f]=a[f-1].clone(),r[f]=r[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(Me(n[f-1].dot(n[f]),-1,1));a[f].applyMatrix4(l.makeRotationAxis(o,p))}r[f].crossVectors(n[f],a[f])}if(e===!0){let f=Math.acos(Me(a[0].dot(a[t]),-1,1));f/=t,n[0].dot(o.crossVectors(a[0],a[t]))>0&&(f=-f);for(let p=1;p<=t;p++)a[p].applyMatrix4(l.makeRotationAxis(n[p],f*p)),r[p].crossVectors(n[p],a[p])}return{tangents:n,normals:a,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class tc extends Wn{constructor(t=0,e=0,i=1,n=1,a=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=a,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Ct){const i=e,n=Math.PI*2;let a=this.aEndAngle-this.aStartAngle;const r=Math.abs(a)<Number.EPSILON;for(;a<0;)a+=n;for(;a>n;)a-=n;a<Number.EPSILON&&(r?a=0:a=n),this.aClockwise===!0&&!r&&(a===n?a=-n:a=a-n);const o=this.aStartAngle+t*a;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class kf extends tc{constructor(t,e,i,n,a,r){super(t,e,i,i,n,a,r),this.isArcCurve=!0,this.type="ArcCurve"}}function ec(){let s=0,t=0,e=0,i=0;function n(a,r,o,l){s=a,t=o,e=-3*a+3*r-2*o-l,i=2*a-2*r+o+l}return{initCatmullRom:function(a,r,o,l,c){n(r,o,c*(o-a),c*(l-r))},initNonuniformCatmullRom:function(a,r,o,l,c,u,h){let d=(r-a)/c-(o-a)/(c+u)+(o-r)/u,f=(o-r)/u-(l-r)/(u+h)+(l-o)/h;d*=u,f*=u,n(r,o,d,f)},calc:function(a){const r=a*a,o=r*a;return s+t*a+e*r+i*o}}}const Bc=new E,zc=new E,Io=new ec,Fo=new ec,Uo=new ec;class bn extends Wn{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new E){const i=e,n=this.points,a=n.length,r=(a-(this.closed?0:1))*t;let o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/a)+1)*a:l===0&&o===a-1&&(o=a-2,l=1);let c,u;this.closed||o>0?c=n[(o-1)%a]:(zc.subVectors(n[0],n[1]).add(n[0]),c=zc);const h=n[o%a],d=n[(o+1)%a];if(this.closed||o+2<a?u=n[(o+2)%a]:(Bc.subVectors(n[a-1],n[a-2]).add(n[a-1]),u=Bc),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),Io.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,p,x,m),Fo.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,p,x,m),Uo.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,p,x,m)}else this.curveType==="catmullrom"&&(Io.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),Fo.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Uo.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return i.set(Io.calc(l),Fo.calc(l),Uo.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new E().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Gc(s,t,e,i,n){const a=(i-t)*.5,r=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+a+r)*l+(-3*e+3*i-2*a-r)*o+a*s+e}function Of(s,t){const e=1-s;return e*e*t}function Bf(s,t){return 2*(1-s)*s*t}function zf(s,t){return s*s*t}function Ia(s,t,e,i){return Of(s,t)+Bf(s,e)+zf(s,i)}function Gf(s,t){const e=1-s;return e*e*e*t}function Hf(s,t){const e=1-s;return 3*e*e*s*t}function Vf(s,t){return 3*(1-s)*s*s*t}function Wf(s,t){return s*s*s*t}function Fa(s,t,e,i,n){return Gf(s,t)+Hf(s,e)+Vf(s,i)+Wf(s,n)}class bu extends Wn{constructor(t=new Ct,e=new Ct,i=new Ct,n=new Ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new Ct){const i=e,n=this.v0,a=this.v1,r=this.v2,o=this.v3;return i.set(Fa(t,n.x,a.x,r.x,o.x),Fa(t,n.y,a.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Xf extends Wn{constructor(t=new E,e=new E,i=new E,n=new E){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new E){const i=e,n=this.v0,a=this.v1,r=this.v2,o=this.v3;return i.set(Fa(t,n.x,a.x,r.x,o.x),Fa(t,n.y,a.y,r.y,o.y),Fa(t,n.z,a.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class wu extends Wn{constructor(t=new Ct,e=new Ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ct){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Yf extends Wn{constructor(t=new E,e=new E){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new E){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new E){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Au extends Wn{constructor(t=new Ct,e=new Ct,i=new Ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Ct){const i=e,n=this.v0,a=this.v1,r=this.v2;return i.set(Ia(t,n.x,a.x,r.x),Ia(t,n.y,a.y,r.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Tu extends Wn{constructor(t=new E,e=new E,i=new E){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new E){const i=e,n=this.v0,a=this.v1,r=this.v2;return i.set(Ia(t,n.x,a.x,r.x),Ia(t,n.y,a.y,r.y),Ia(t,n.z,a.z,r.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ic extends Wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ct){const i=e,n=this.points,a=(n.length-1)*t,r=Math.floor(a),o=a-r,l=n[r===0?r:r-1],c=n[r],u=n[r>n.length-2?n.length-1:r+1],h=n[r>n.length-3?n.length-1:r+2];return i.set(Gc(o,l.x,c.x,u.x,h.x),Gc(o,l.y,c.y,u.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new Ct().fromArray(n))}return this}}var Pl=Object.freeze({__proto__:null,ArcCurve:kf,CatmullRomCurve3:bn,CubicBezierCurve:bu,CubicBezierCurve3:Xf,EllipseCurve:tc,LineCurve:wu,LineCurve3:Yf,QuadraticBezierCurve:Au,QuadraticBezierCurve3:Tu,SplineCurve:ic});class qf extends Wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Pl[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),n=this.getCurveLengths();let a=0;for(;a<n.length;){if(n[a]>=i){const r=n[a]-i,o=this.curves[a],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,e)}a++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let n=0,a=this.curves;n<a.length;n++){const r=a[n],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(new Pl[n.type]().fromJSON(n))}return this.cacheLengths=null,this}}class Hc extends qf{constructor(t){super(),this.type="Path",this.currentPoint=new Ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new wu(this.currentPoint.clone(),new Ct(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){const a=new Au(this.currentPoint.clone(),new Ct(t,e),new Ct(i,n));return this.curves.push(a),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,a,r){const o=new bu(this.currentPoint.clone(),new Ct(t,e),new Ct(i,n),new Ct(a,r));return this.curves.push(o),this.currentPoint.set(a,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new ic(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,a,r){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,a,r),this}absarc(t,e,i,n,a,r){return this.absellipse(t,e,i,i,n,a,r),this}ellipse(t,e,i,n,a,r,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,i,n,a,r,o,l),this}absellipse(t,e,i,n,a,r,o,l){const c=new tc(t,e,i,n,a,r,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Ps extends Hc{constructor(t){super(t),this.uuid=ss(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(new Hc().fromJSON(n))}return this}}function Zf(s,t,e=2){const i=t&&t.length,n=i?t[0]*e:s.length;let a=Eu(s,0,n,e,!0);const r=[];if(!a||a.next===a.prev)return r;let o,l,c;if(i&&(a=jf(s,t,a,e)),s.length>80*e){o=s[0],l=s[1];let u=o,h=l;for(let d=e;d<n;d+=e){const f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>u&&(u=f),p>h&&(h=p)}c=Math.max(u-o,h-l),c=c!==0?32767/c:0}return Va(a,r,e,o,l,c,0),r}function Eu(s,t,e,i,n){let a;if(n===hp(s,t,e,i)>0)for(let r=t;r<e;r+=i)a=Vc(r/i|0,s[r],s[r+1],a);else for(let r=e-i;r>=t;r-=i)a=Vc(r/i|0,s[r],s[r+1],a);return a&&la(a,a.next)&&(Xa(a),a=a.next),a}function Ds(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(la(e,e.next)||hi(e.prev,e,e.next)===0)){if(Xa(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Va(s,t,e,i,n,a,r){if(!s)return;!r&&a&&sp(s,i,n,a);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(a?Kf(s,i,n,a):$f(s)){t.push(l.i,s.i,c.i),Xa(s),s=c.next,o=c.next;continue}if(s=c,s===o){r?r===1?(s=Jf(Ds(s),t),Va(s,t,e,i,n,a,2)):r===2&&Qf(s,t,e,i,n,a):Va(Ds(s),t,e,i,n,a,1);break}}}function $f(s){const t=s.prev,e=s,i=s.next;if(hi(t,e,i)>=0)return!1;const n=t.x,a=e.x,r=i.x,o=t.y,l=e.y,c=i.y,u=Math.min(n,a,r),h=Math.min(o,l,c),d=Math.max(n,a,r),f=Math.max(o,l,c);let p=i.next;for(;p!==t;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&Ca(n,o,a,l,r,c,p.x,p.y)&&hi(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Kf(s,t,e,i){const n=s.prev,a=s,r=s.next;if(hi(n,a,r)>=0)return!1;const o=n.x,l=a.x,c=r.x,u=n.y,h=a.y,d=r.y,f=Math.min(o,l,c),p=Math.min(u,h,d),x=Math.max(o,l,c),m=Math.max(u,h,d),g=Rl(f,p,t,e,i),M=Rl(x,m,t,e,i);let S=s.prevZ,y=s.nextZ;for(;S&&S.z>=g&&y&&y.z<=M;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=m&&S!==n&&S!==r&&Ca(o,u,l,h,c,d,S.x,S.y)&&hi(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==n&&y!==r&&Ca(o,u,l,h,c,d,y.x,y.y)&&hi(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=g;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=m&&S!==n&&S!==r&&Ca(o,u,l,h,c,d,S.x,S.y)&&hi(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=m&&y!==n&&y!==r&&Ca(o,u,l,h,c,d,y.x,y.y)&&hi(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Jf(s,t){let e=s;do{const i=e.prev,n=e.next.next;!la(i,n)&&Pu(i,e,e.next,n)&&Wa(i,n)&&Wa(n,i)&&(t.push(i.i,e.i,n.i),Xa(e),Xa(e.next),e=s=n),e=e.next}while(e!==s);return Ds(e)}function Qf(s,t,e,i,n,a){let r=s;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&op(r,o)){let l=Ru(r,o);r=Ds(r,r.next),l=Ds(l,l.next),Va(r,t,e,i,n,a,0),Va(l,t,e,i,n,a,0);return}o=o.next}r=r.next}while(r!==s)}function jf(s,t,e,i){const n=[];for(let a=0,r=t.length;a<r;a++){const o=t[a]*i,l=a<r-1?t[a+1]*i:s.length,c=Eu(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(rp(c))}n.sort(tp);for(let a=0;a<n.length;a++)e=ep(n[a],e);return e}function tp(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function ep(s,t){const e=ip(s,t);if(!e)return t;const i=Ru(e,s);return Ds(i,i.next),Ds(e,e.next)}function ip(s,t){let e=t;const i=s.x,n=s.y;let a=-1/0,r;if(la(s,e))return e;do{if(la(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){const h=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=i&&h>a&&(a=h,r=e.x<e.next.x?e:e.next,h===i))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,l=r.x,c=r.y;let u=1/0;e=r;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Cu(n<c?i:a,n,l,c,n<c?a:i,n,e.x,e.y)){const h=Math.abs(n-e.y)/(i-e.x);Wa(e,s)&&(h<u||h===u&&(e.x>r.x||e.x===r.x&&np(r,e)))&&(r=e,u=h)}e=e.next}while(e!==o);return r}function np(s,t){return hi(s.prev,s,t.prev)<0&&hi(t.next,s,s.next)<0}function sp(s,t,e,i){let n=s;do n.z===0&&(n.z=Rl(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,ap(n)}function ap(s){let t,e=1;do{let i=s,n;s=null;let a=null;for(t=0;i;){t++;let r=i,o=0;for(let c=0;c<e&&(o++,r=r.nextZ,!!r);c++);let l=e;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||i.z<=r.z)?(n=i,i=i.nextZ,o--):(n=r,r=r.nextZ,l--),a?a.nextZ=n:s=n,n.prevZ=a,a=n;i=r}a.nextZ=null,e*=2}while(t>1);return s}function Rl(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function rp(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Cu(s,t,e,i,n,a,r,o){return(n-r)*(t-o)>=(s-r)*(a-o)&&(s-r)*(i-o)>=(e-r)*(t-o)&&(e-r)*(a-o)>=(n-r)*(i-o)}function Ca(s,t,e,i,n,a,r,o){return!(s===r&&t===o)&&Cu(s,t,e,i,n,a,r,o)}function op(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!lp(s,t)&&(Wa(s,t)&&Wa(t,s)&&cp(s,t)&&(hi(s.prev,s,t.prev)||hi(s,t.prev,t))||la(s,t)&&hi(s.prev,s,s.next)>0&&hi(t.prev,t,t.next)>0)}function hi(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function la(s,t){return s.x===t.x&&s.y===t.y}function Pu(s,t,e,i){const n=Mr(hi(s,t,e)),a=Mr(hi(s,t,i)),r=Mr(hi(e,i,s)),o=Mr(hi(e,i,t));return!!(n!==a&&r!==o||n===0&&yr(s,e,t)||a===0&&yr(s,i,t)||r===0&&yr(e,s,i)||o===0&&yr(e,t,i))}function yr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Mr(s){return s>0?1:s<0?-1:0}function lp(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Pu(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Wa(s,t){return hi(s.prev,s,s.next)<0?hi(s,t,s.next)>=0&&hi(s,s.prev,t)>=0:hi(s,t,s.prev)<0||hi(s,s.next,t)<0}function cp(s,t){let e=s,i=!1;const n=(s.x+t.x)/2,a=(s.y+t.y)/2;do e.y>a!=e.next.y>a&&e.next.y!==e.y&&n<(e.next.x-e.x)*(a-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Ru(s,t){const e=Dl(s.i,s.x,s.y),i=Dl(t.i,t.x,t.y),n=s.next,a=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,a.next=i,i.prev=a,i}function Vc(s,t,e,i){const n=Dl(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Xa(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Dl(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function hp(s,t,e,i){let n=0;for(let a=t,r=e-i;a<e;a+=i)n+=(s[r]-s[a])*(s[a+1]+s[r+1]),r=a;return n}class up{static triangulate(t,e,i=2){return Zf(t,e,i)}}class Ua{static area(t){const e=t.length;let i=0;for(let n=e-1,a=0;a<e;n=a++)i+=t[n].x*t[a].y-t[a].x*t[n].y;return i*.5}static isClockWise(t){return Ua.area(t)<0}static triangulateShape(t,e){const i=[],n=[],a=[];Wc(t),Xc(i,t);let r=t.length;e.forEach(Wc);for(let l=0;l<e.length;l++)n.push(r),r+=e[l].length,Xc(i,e[l]);const o=up.triangulate(i,n);for(let l=0;l<o.length;l+=3)a.push(o.slice(l,l+3));return a}}function Wc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Xc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Na extends yi{constructor(t=[new Ct(0,-.5),new Ct(.5,0),new Ct(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=Me(n,0,Math.PI*2);const a=[],r=[],o=[],l=[],c=[],u=1/e,h=new E,d=new Ct,f=new E,p=new E,x=new E;let m=0,g=0;for(let M=0;M<=t.length-1;M++)switch(M){case 0:m=t[M+1].x-t[M].x,g=t[M+1].y-t[M].y,f.x=g*1,f.y=-m,f.z=g*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=t[M+1].x-t[M].x,g=t[M+1].y-t[M].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let M=0;M<=e;M++){const S=i+M*u*n,y=Math.sin(S),w=Math.cos(S);for(let T=0;T<=t.length-1;T++){h.x=t[T].x*y,h.y=t[T].y,h.z=t[T].x*w,r.push(h.x,h.y,h.z),d.x=M/e,d.y=T/(t.length-1),o.push(d.x,d.y);const v=l[3*T+0]*y,_=l[3*T+1],I=l[3*T+0]*w;c.push(v,_,I)}}for(let M=0;M<e;M++)for(let S=0;S<t.length-1;S++){const y=S+M*t.length,w=y,T=y+t.length,v=y+t.length+1,_=y+1;a.push(w,T,_),a.push(v,_,T)}this.setIndex(a),this.setAttribute("position",new We(r,3)),this.setAttribute("uv",new We(o,2)),this.setAttribute("normal",new We(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Na(t.points,t.segments,t.phiStart,t.phiLength)}}class jn extends yi{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const a=t/2,r=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,u=l+1,h=t/o,d=e/l,f=[],p=[],x=[],m=[];for(let g=0;g<u;g++){const M=g*d-r;for(let S=0;S<c;S++){const y=S*h-a;p.push(y,-M,0),x.push(0,0,1),m.push(S/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let M=0;M<o;M++){const S=M+c*g,y=M+c*(g+1),w=M+1+c*(g+1),T=M+1+c*g;f.push(S,y,T),f.push(y,w,T)}this.setIndex(f),this.setAttribute("position",new We(p,3)),this.setAttribute("normal",new We(x,3)),this.setAttribute("uv",new We(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jn(t.width,t.height,t.widthSegments,t.heightSegments)}}class ds extends yi{constructor(t=new Ps([new Ct(0,.5),new Ct(-.5,-.5),new Ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],n=[],a=[],r=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new We(n,3)),this.setAttribute("normal",new We(a,3)),this.setAttribute("uv",new We(r,2));function c(u){const h=n.length/3,d=u.extractPoints(e);let f=d.shape;const p=d.holes;Ua.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const M=p[m];Ua.isClockWise(M)===!0&&(p[m]=M.reverse())}const x=Ua.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const M=p[m];f=f.concat(M)}for(let m=0,g=f.length;m<g;m++){const M=f[m];n.push(M.x,M.y,0),a.push(0,0,1),r.push(M.x,M.y)}for(let m=0,g=x.length;m<g;m++){const M=x[m],S=M[0]+h,y=M[1]+h,w=M[2]+h;i.push(S,y,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return dp(e,t)}static fromJSON(t,e){const i=[];for(let n=0,a=t.shapes.length;n<a;n++){const r=e[t.shapes[n]];i.push(r)}return new ds(i,t.curveSegments)}}function dp(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){const n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}class ze extends yi{constructor(t=1,e=32,i=16,n=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:a,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(r+o,Math.PI);let c=0;const u=[],h=new E,d=new E,f=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const M=[],S=g/i,y=r+S*o,w=t*Math.cos(y),T=Math.sqrt(t*t-w*w);let v=0;g===0&&r===0?v=.5/e:g===i&&l===Math.PI&&(v=-.5/e);for(let _=0;_<=e;_++){const I=_/e,D=n+I*a;h.x=-T*Math.cos(D),h.y=w,h.z=T*Math.sin(D),p.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),m.push(I+v,1-S),M.push(c++)}u.push(M)}for(let g=0;g<i;g++)for(let M=0;M<e;M++){const S=u[g][M+1],y=u[g][M],w=u[g+1][M],T=u[g+1][M+1];(g!==0||r>0)&&f.push(S,y,T),(g!==i-1||l<Math.PI)&&f.push(y,w,T)}this.setIndex(f),this.setAttribute("position",new We(p,3)),this.setAttribute("normal",new We(x,3)),this.setAttribute("uv",new We(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class An extends yi{constructor(t=1,e=.4,i=12,n=48,a=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:a,thetaStart:r,thetaLength:o},i=Math.floor(i),n=Math.floor(n);const l=[],c=[],u=[],h=[],d=new E,f=new E,p=new E;for(let x=0;x<=i;x++){const m=r+x/i*o;for(let g=0;g<=n;g++){const M=g/n*a;f.x=(t+e*Math.cos(m))*Math.cos(M),f.y=(t+e*Math.cos(m))*Math.sin(M),f.z=e*Math.sin(m),c.push(f.x,f.y,f.z),d.x=t*Math.cos(M),d.y=t*Math.sin(M),p.subVectors(f,d).normalize(),u.push(p.x,p.y,p.z),h.push(g/n),h.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=n;m++){const g=(n+1)*x+m-1,M=(n+1)*(x-1)+m-1,S=(n+1)*(x-1)+m,y=(n+1)*x+m;l.push(g,M,y),l.push(M,S,y)}this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(u,3)),this.setAttribute("uv",new We(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class ia extends yi{constructor(t=new Tu(new E(-1,-1,0),new E(-1,1,0),new E(1,1,0)),e=64,i=1,n=8,a=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:a};const r=t.computeFrenetFrames(e,a);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const o=new E,l=new E,c=new Ct;let u=new E;const h=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new We(h,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function x(){for(let S=0;S<e;S++)m(S);m(a===!1?e:0),M(),g()}function m(S){u=t.getPointAt(S/e,u);const y=r.normals[S],w=r.binormals[S];for(let T=0;T<=n;T++){const v=T/n*Math.PI*2,_=Math.sin(v),I=-Math.cos(v);l.x=I*y.x+_*w.x,l.y=I*y.y+_*w.y,l.z=I*y.z+_*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=u.x+i*l.x,o.y=u.y+i*l.y,o.z=u.z+i*l.z,h.push(o.x,o.y,o.z)}}function g(){for(let S=1;S<=e;S++)for(let y=1;y<=n;y++){const w=(n+1)*(S-1)+(y-1),T=(n+1)*S+(y-1),v=(n+1)*S+y,_=(n+1)*(S-1)+y;p.push(w,T,_),p.push(T,v,_)}}function M(){for(let S=0;S<=e;S++)for(let y=0;y<=n;y++)c.x=S/e,c.y=y/n,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new ia(new Pl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function ca(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];if(Yc(n))n.isRenderTargetTexture?(oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Yc(n[0])){const a=[];for(let r=0,o=n.length;r<o;r++)a[r]=n[r].clone();t[e][i]=a}else t[e][i]=n.slice();else t[e][i]=n}}return t}function qi(s){const t={};for(let e=0;e<s.length;e++){const i=ca(s[e]);for(const n in i)t[n]=i[n]}return t}function Yc(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function fp(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Du(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ce.workingColorSpace}const pp={clone:ca,merge:qi};var mp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Vn extends Ya{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mp,this.fragmentShader=gp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ca(t.uniforms),this.uniformsGroups=fp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const r=this.uniforms[n].value;r&&r.isTexture?e.uniforms[n]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[n]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[n]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[n]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[n]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[n]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[n]={type:"m4",value:r.toArray()}:e.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Yt().setHex(n.value);break;case"v2":this.uniforms[i].value=new Ct().fromArray(n.value);break;case"v3":this.uniforms[i].value=new E().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ai().fromArray(n.value);break;case"m3":this.uniforms[i].value=new me().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Ke().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class vp extends Vn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class xp extends Ya{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Od,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class yp extends Ya{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const _r=new E,Sr=new Bn,Ln=new E;class Lu extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ke,this.projectionMatrix=new Ke,this.projectionMatrixInverse=new Ke,this.coordinateSystem=En,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(_r,Sr,Ln),Ln.x===1&&Ln.y===1&&Ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_r,Sr,Ln.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(_r,Sr,Ln),Ln.x===1&&Ln.y===1&&Ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_r,Sr,Ln.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const cs=new E,qc=new Ct,Zc=new Ct;class Tn extends Lu{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ha*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Da*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ha*2*Math.atan(Math.tan(Da*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){cs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(cs.x,cs.y).multiplyScalar(-t/cs.z),cs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(cs.x,cs.y).multiplyScalar(-t/cs.z)}getViewSize(t,e){return this.getViewBounds(t,qc,Zc),e.subVectors(Zc,qc)}setViewOffset(t,e,i,n,a,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Da*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,a=-.5*n;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*n/l,e-=r.offsetY*i/c,n*=r.width/l,i*=r.height/c}const o=this.filmOffset;o!==0&&(a+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Mp extends Lu{constructor(t=-1,e=1,i=1,n=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let a=i-t,r=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const $s=-90,Ks=1;class Ll extends sn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new Tn($s,Ks,t,e);n.layers=this.layers,this.add(n);const a=new Tn($s,Ks,t,e);a.layers=this.layers,this.add(a);const r=new Tn($s,Ks,t,e);r.layers=this.layers,this.add(r);const o=new Tn($s,Ks,t,e);o.layers=this.layers,this.add(o);const l=new Tn($s,Ks,t,e);l.layers=this.layers,this.add(l);const c=new Tn($s,Ks,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,a,r,o,l]=e;for(const c of e)this.remove(c);if(t===En)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Yr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class _p extends Tn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const $c=new Ke;class Sp{constructor(t,e,i=0,n=1/0){this.ray=new yu(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Kl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Re("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return $c.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4($c),this}intersectObject(t,e=!0,i=[]){return Il(t,this,i,e),i.sort(Kc),i}intersectObjects(t,e=!0,i=[]){for(let n=0,a=t.length;n<a;n++)Il(t[n],this,i,e);return i.sort(Kc),i}}function Kc(s,t){return s.distance-t.distance}function Il(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const a=s.children;for(let r=0,o=a.length;r<o;r++)Il(a[r],t,e,!0)}}function Jc(s,t,e,i){const n=bp(i);switch(e){case au:return s*t;case ou:return s*t/n.components*n.byteLength;case Vl:return s*t/n.components*n.byteLength;case Rs:return s*t*2/n.components*n.byteLength;case Wl:return s*t*2/n.components*n.byteLength;case ru:return s*t*3/n.components*n.byteLength;case On:return s*t*4/n.components*n.byteLength;case Xl:return s*t*4/n.components*n.byteLength;case Ir:case Fr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ur:case Nr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case tl:case il:return Math.max(s,16)*Math.max(t,8)/4;case jo:case el:return Math.max(s,8)*Math.max(t,8)/2;case nl:case sl:case rl:case ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case al:case Hr:case ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case cl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case hl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ul:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case dl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case fl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case pl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ml:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case gl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case vl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case xl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case yl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Ml:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case _l:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Sl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case bl:case wl:case Al:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Tl:case El:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Vr:case Cl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function bp(s){switch(s){case fn:case eu:return{byteLength:1,components:1};case Ga:case iu:case Hn:return{byteLength:2,components:1};case Gl:case Hl:return{byteLength:2,components:4};case Gn:case zl:case kn:return{byteLength:4,components:1};case nu:case su:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Bl}}));typeof window<"u"&&(window.__THREE__?oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Bl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Iu(){let s=null,t=!1,e=null,i=null;function n(a,r){i=s.requestAnimationFrame(n),e(a,r)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(a){e=a},setContext:function(a){s=a}}}function wp(s){const t=new WeakMap;function e(o,l){const c=o.array,u=o.usage,h=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){const u=l.array,h=l.updateRanges;if(s.bindBuffer(c,o),h.length===0)s.bufferSubData(c,0,u);else{h.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<h.length;f++){const p=h[d],x=h[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,p=h.length;f<p;f++){const x=h[f];s.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:a,update:r}}var Ap=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ep=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Rp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Dp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ip=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Fp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Up=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Np=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,kp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Op=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Gp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Xp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,qp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Zp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,$p=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Kp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Jp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,t0="gl_FragColor = linearToOutputTexel( gl_FragColor );",e0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,i0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,n0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,s0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,a0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,r0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,o0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,l0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,c0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,h0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,u0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,d0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,f0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,p0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,m0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,g0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,v0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,x0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,M0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,S0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,b0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,w0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,A0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,T0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,E0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,C0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,P0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,D0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,L0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,I0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,F0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,U0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,N0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,k0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,O0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,z0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,G0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,V0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,W0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,X0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Y0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,q0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Z0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,K0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,J0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,j0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,tm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,em=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,im=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,am=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,rm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,om=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,cm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,um=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,pm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ym=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,bm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Am=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Em=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Dm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Im=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Fm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Um=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Om=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Vm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ym=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,$m=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Km=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,jm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,eg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ig=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ng=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ye={alphahash_fragment:Ap,alphahash_pars_fragment:Tp,alphamap_fragment:Ep,alphamap_pars_fragment:Cp,alphatest_fragment:Pp,alphatest_pars_fragment:Rp,aomap_fragment:Dp,aomap_pars_fragment:Lp,batching_pars_vertex:Ip,batching_vertex:Fp,begin_vertex:Up,beginnormal_vertex:Np,bsdfs:kp,iridescence_fragment:Op,bumpmap_pars_fragment:Bp,clipping_planes_fragment:zp,clipping_planes_pars_fragment:Gp,clipping_planes_pars_vertex:Hp,clipping_planes_vertex:Vp,color_fragment:Wp,color_pars_fragment:Xp,color_pars_vertex:Yp,color_vertex:qp,common:Zp,defaultnormal_vertex:$p,displacementmap_pars_vertex:Kp,displacementmap_vertex:Jp,emissivemap_fragment:Qp,emissivemap_pars_fragment:jp,colorspace_fragment:t0,colorspace_pars_fragment:e0,envmap_fragment:i0,envmap_common_pars_fragment:n0,envmap_pars_fragment:s0,envmap_pars_vertex:a0,envmap_physical_pars_fragment:g0,envmap_vertex:r0,fog_vertex:o0,fog_pars_vertex:l0,fog_fragment:c0,fog_pars_fragment:h0,gradientmap_pars_fragment:u0,lightmap_pars_fragment:d0,lights_lambert_fragment:f0,lights_lambert_pars_fragment:p0,lights_pars_begin:m0,lights_toon_fragment:v0,lights_toon_pars_fragment:x0,lights_phong_fragment:y0,lights_phong_pars_fragment:M0,lights_physical_fragment:_0,lights_physical_pars_fragment:S0,lights_fragment_begin:b0,lights_fragment_maps:w0,lights_fragment_end:A0,lightprobes_pars_fragment:T0,logdepthbuf_fragment:E0,logdepthbuf_pars_fragment:C0,logdepthbuf_pars_vertex:P0,logdepthbuf_vertex:R0,map_fragment:D0,map_pars_fragment:L0,map_particle_fragment:I0,map_particle_pars_fragment:F0,metalnessmap_fragment:U0,metalnessmap_pars_fragment:N0,morphinstance_vertex:k0,morphcolor_vertex:O0,morphnormal_vertex:B0,morphtarget_pars_vertex:z0,morphtarget_vertex:G0,normal_fragment_begin:H0,normal_fragment_maps:V0,normal_pars_fragment:W0,normal_pars_vertex:X0,normal_vertex:Y0,normalmap_pars_fragment:q0,clearcoat_normal_fragment_begin:Z0,clearcoat_normal_fragment_maps:$0,clearcoat_pars_fragment:K0,iridescence_pars_fragment:J0,opaque_fragment:Q0,packing:j0,premultiplied_alpha_fragment:tm,project_vertex:em,dithering_fragment:im,dithering_pars_fragment:nm,roughnessmap_fragment:sm,roughnessmap_pars_fragment:am,shadowmap_pars_fragment:rm,shadowmap_pars_vertex:om,shadowmap_vertex:lm,shadowmask_pars_fragment:cm,skinbase_vertex:hm,skinning_pars_vertex:um,skinning_vertex:dm,skinnormal_vertex:fm,specularmap_fragment:pm,specularmap_pars_fragment:mm,tonemapping_fragment:gm,tonemapping_pars_fragment:vm,transmission_fragment:xm,transmission_pars_fragment:ym,uv_pars_fragment:Mm,uv_pars_vertex:_m,uv_vertex:Sm,worldpos_vertex:bm,background_vert:wm,background_frag:Am,backgroundCube_vert:Tm,backgroundCube_frag:Em,cube_vert:Cm,cube_frag:Pm,depth_vert:Rm,depth_frag:Dm,distance_vert:Lm,distance_frag:Im,equirect_vert:Fm,equirect_frag:Um,linedashed_vert:Nm,linedashed_frag:km,meshbasic_vert:Om,meshbasic_frag:Bm,meshlambert_vert:zm,meshlambert_frag:Gm,meshmatcap_vert:Hm,meshmatcap_frag:Vm,meshnormal_vert:Wm,meshnormal_frag:Xm,meshphong_vert:Ym,meshphong_frag:qm,meshphysical_vert:Zm,meshphysical_frag:$m,meshtoon_vert:Km,meshtoon_frag:Jm,points_vert:Qm,points_frag:jm,shadow_vert:tg,shadow_frag:eg,sprite_vert:ig,sprite_frag:ng},Lt={common:{diffuse:{value:new Yt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new me},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new me}},envmap:{envMap:{value:null},envMapRotation:{value:new me},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new me}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new me}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new me},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new me},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new me},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new me}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new me}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new me}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Yt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Yt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0},uvTransform:{value:new me}},sprite:{diffuse:{value:new Yt(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new me},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0}}},Nn={basic:{uniforms:qi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.fog]),vertexShader:ye.meshbasic_vert,fragmentShader:ye.meshbasic_frag},lambert:{uniforms:qi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Yt(0)},envMapIntensity:{value:1}}]),vertexShader:ye.meshlambert_vert,fragmentShader:ye.meshlambert_frag},phong:{uniforms:qi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Yt(0)},specular:{value:new Yt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ye.meshphong_vert,fragmentShader:ye.meshphong_frag},standard:{uniforms:qi([Lt.common,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.roughnessmap,Lt.metalnessmap,Lt.fog,Lt.lights,{emissive:{value:new Yt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag},toon:{uniforms:qi([Lt.common,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.gradientmap,Lt.fog,Lt.lights,{emissive:{value:new Yt(0)}}]),vertexShader:ye.meshtoon_vert,fragmentShader:ye.meshtoon_frag},matcap:{uniforms:qi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,{matcap:{value:null}}]),vertexShader:ye.meshmatcap_vert,fragmentShader:ye.meshmatcap_frag},points:{uniforms:qi([Lt.points,Lt.fog]),vertexShader:ye.points_vert,fragmentShader:ye.points_frag},dashed:{uniforms:qi([Lt.common,Lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ye.linedashed_vert,fragmentShader:ye.linedashed_frag},depth:{uniforms:qi([Lt.common,Lt.displacementmap]),vertexShader:ye.depth_vert,fragmentShader:ye.depth_frag},normal:{uniforms:qi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,{opacity:{value:1}}]),vertexShader:ye.meshnormal_vert,fragmentShader:ye.meshnormal_frag},sprite:{uniforms:qi([Lt.sprite,Lt.fog]),vertexShader:ye.sprite_vert,fragmentShader:ye.sprite_frag},background:{uniforms:{uvTransform:{value:new me},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ye.background_vert,fragmentShader:ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new me}},vertexShader:ye.backgroundCube_vert,fragmentShader:ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ye.cube_vert,fragmentShader:ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ye.equirect_vert,fragmentShader:ye.equirect_frag},distance:{uniforms:qi([Lt.common,Lt.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ye.distance_vert,fragmentShader:ye.distance_frag},shadow:{uniforms:qi([Lt.lights,Lt.fog,{color:{value:new Yt(0)},opacity:{value:1}}]),vertexShader:ye.shadow_vert,fragmentShader:ye.shadow_frag}};Nn.physical={uniforms:qi([Nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new me},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new me},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new me},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new me},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new me},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new me},sheen:{value:0},sheenColor:{value:new Yt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new me},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new me},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new me},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new me},attenuationDistance:{value:0},attenuationColor:{value:new Yt(0)},specularColor:{value:new Yt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new me},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new me},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new me}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag};const br={r:0,b:0,g:0},sg=new Ke,Fu=new me;Fu.set(-1,0,0,0,1,0,0,0,1);function ag(s,t,e,i,n,a){const r=new Yt(0);let o=n===!0?0:1,l,c,u=null,h=0,d=null;function f(M){let S=M.isScene===!0?M.background:null;if(S&&S.isTexture){const y=M.backgroundBlurriness>0;S=t.get(S,y)}return S}function p(M){let S=!1;const y=f(M);y===null?m(r,o):y&&y.isColor&&(m(y,1),S=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,a),(s.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(M,S){const y=f(S);y&&y.isCubeTexture?(c===void 0&&(c=new wt(new mn(1,1,1),new Vn({name:"BackgroundCubeMaterial",uniforms:ca(Nn.backgroundCube.uniforms),vertexShader:Nn.backgroundCube.vertexShader,fragmentShader:Nn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,T,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(sg.makeRotationFromEuler(S.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Fu),c.material.toneMapped=Ce.getTransfer(y.colorSpace)!==Ye,(u!==y||h!==y.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=y,h=y.version,d=s.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new wt(new jn(2,2),new Vn({name:"BackgroundMaterial",uniforms:ca(Nn.background.uniforms),vertexShader:Nn.background.vertexShader,fragmentShader:Nn.background.fragmentShader,side:vs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Ce.getTransfer(y.colorSpace)!==Ye,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||h!==y.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,u=y,h=y.version,d=s.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function m(M,S){M.getRGB(br,Du(s)),e.buffers.color.setClear(br.r,br.g,br.b,S,a)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(M,S=1){r.set(M),o=S,m(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(M){o=M,m(r,o)},render:p,addToRenderList:x,dispose:g}}function rg(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null);let a=n,r=!1;function o(N,k,U,P,q){let J=!1;const z=h(N,P,U,k);a!==z&&(a=z,c(a.object)),J=f(N,P,U,q),J&&p(N,P,U,q),q!==null&&t.update(q,s.ELEMENT_ARRAY_BUFFER),(J||r)&&(r=!1,y(N,k,U,P),q!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(q).buffer))}function l(){return s.createVertexArray()}function c(N){return s.bindVertexArray(N)}function u(N){return s.deleteVertexArray(N)}function h(N,k,U,P){const q=P.wireframe===!0;let J=i[k.id];J===void 0&&(J={},i[k.id]=J);const z=N.isInstancedMesh===!0?N.id:0;let Q=J[z];Q===void 0&&(Q={},J[z]=Q);let V=Q[U.id];V===void 0&&(V={},Q[U.id]=V);let G=V[q];return G===void 0&&(G=d(l()),V[q]=G),G}function d(N){const k=[],U=[],P=[];for(let q=0;q<e;q++)k[q]=0,U[q]=0,P[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:U,attributeDivisors:P,object:N,attributes:{},index:null}}function f(N,k,U,P){const q=a.attributes,J=k.attributes;let z=0;const Q=U.getAttributes();for(const V in Q)if(Q[V].location>=0){const $=q[V];let ft=J[V];if(ft===void 0&&(V==="instanceMatrix"&&N.instanceMatrix&&(ft=N.instanceMatrix),V==="instanceColor"&&N.instanceColor&&(ft=N.instanceColor)),$===void 0||$.attribute!==ft||ft&&$.data!==ft.data)return!0;z++}return a.attributesNum!==z||a.index!==P}function p(N,k,U,P){const q={},J=k.attributes;let z=0;const Q=U.getAttributes();for(const V in Q)if(Q[V].location>=0){let $=J[V];$===void 0&&(V==="instanceMatrix"&&N.instanceMatrix&&($=N.instanceMatrix),V==="instanceColor"&&N.instanceColor&&($=N.instanceColor));const ft={};ft.attribute=$,$&&$.data&&(ft.data=$.data),q[V]=ft,z++}a.attributes=q,a.attributesNum=z,a.index=P}function x(){const N=a.newAttributes;for(let k=0,U=N.length;k<U;k++)N[k]=0}function m(N){g(N,0)}function g(N,k){const U=a.newAttributes,P=a.enabledAttributes,q=a.attributeDivisors;U[N]=1,P[N]===0&&(s.enableVertexAttribArray(N),P[N]=1),q[N]!==k&&(s.vertexAttribDivisor(N,k),q[N]=k)}function M(){const N=a.newAttributes,k=a.enabledAttributes;for(let U=0,P=k.length;U<P;U++)k[U]!==N[U]&&(s.disableVertexAttribArray(U),k[U]=0)}function S(N,k,U,P,q,J,z){z===!0?s.vertexAttribIPointer(N,k,U,q,J):s.vertexAttribPointer(N,k,U,P,q,J)}function y(N,k,U,P){x();const q=P.attributes,J=U.getAttributes(),z=k.defaultAttributeValues;for(const Q in J){const V=J[Q];if(V.location>=0){let G=q[Q];if(G===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(G=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(G=N.instanceColor)),G!==void 0){const $=G.normalized,ft=G.itemSize,Ht=t.get(G);if(Ht===void 0)continue;const Z=Ht.buffer,vt=Ht.type,_t=Ht.bytesPerElement,Ut=vt===s.INT||vt===s.UNSIGNED_INT||G.gpuType===zl;if(G.isInterleavedBufferAttribute){const bt=G.data,Xt=bt.isInterleavedBuffer===!0?bt.stride:bt.itemSize,Fe=G.offset;if(bt.isInstancedInterleavedBuffer||bt.isInstancedBufferAttribute){for(let Et=0;Et<V.locationSize;Et++)g(V.location+Et,bt.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=bt.meshPerAttribute*bt.count)}else for(let Et=0;Et<V.locationSize;Et++)m(V.location+Et);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let Et=0;Et<V.locationSize;Et++)S(V.location+Et,ft/V.locationSize,vt,$,Xt*_t,(Fe+ft/V.locationSize*Et)*_t,Ut)}else{if(G.isInstancedBufferAttribute){for(let bt=0;bt<V.locationSize;bt++)g(V.location+bt,G.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let bt=0;bt<V.locationSize;bt++)m(V.location+bt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let bt=0;bt<V.locationSize;bt++)S(V.location+bt,ft/V.locationSize,vt,$,ft*_t,ft/V.locationSize*bt*_t,Ut)}}else if(z!==void 0){const $=z[Q];if($!==void 0)switch($.length){case 2:s.vertexAttrib2fv(V.location,$);break;case 3:s.vertexAttrib3fv(V.location,$);break;case 4:s.vertexAttrib4fv(V.location,$);break;default:s.vertexAttrib1fv(V.location,$)}}}}M()}function w(){I();for(const N in i){const k=i[N];for(const U in k){const P=k[U];for(const q in P){const J=P[q];for(const z in J)u(J[z].object),delete J[z];delete P[q]}}delete i[N]}}function T(N){if(i[N.id]===void 0)return;const k=i[N.id];for(const U in k){const P=k[U];for(const q in P){const J=P[q];for(const z in J)u(J[z].object),delete J[z];delete P[q]}}delete i[N.id]}function v(N){for(const k in i){const U=i[k];for(const P in U){const q=U[P];if(q[N.id]===void 0)continue;const J=q[N.id];for(const z in J)u(J[z].object),delete J[z];delete q[N.id]}}}function _(N){for(const k in i){const U=i[k],P=N.isInstancedMesh===!0?N.id:0,q=U[P];if(q!==void 0){for(const J in q){const z=q[J];for(const Q in z)u(z[Q].object),delete z[Q];delete q[J]}delete U[P],Object.keys(U).length===0&&delete i[k]}}}function I(){D(),r=!0,a!==n&&(a=n,c(a.object))}function D(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:I,resetDefaultState:D,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfObject:_,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:M}}function og(s,t,e){let i;function n(l){i=l}function a(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function r(l,c,u){u!==0&&(s.drawArraysInstanced(i,l,c,u),e.update(c,i,u))}function o(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];e.update(d,i,1)}this.setMode=n,this.render=a,this.renderInstances=r,this.renderMultiDraw=o}function lg(s,t,e,i){let n;function a(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(v){return!(v!==On&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const _=v===Hn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==fn&&v!==kn&&!_&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(oe("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:y,maxSamples:w,samples:T}}function cg(s){const t=this;let e=null,i=0,n=!1,a=!1;const r=new us,o=new me,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||n;return n=d,i=h.length,f},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){const p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=s.get(h);if(!n||p===null||p.length===0||a&&!m)a?u(null):c();else{const M=a?0:i,S=M*4;let y=g.clippingState||null;l.value=y,y=u(p,d,S,f);for(let w=0;w!==S;++w)y[w]=e[w];g.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,f,p){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=l.value,p!==!0||m===null){const g=f+x*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,y=f;S!==x;++S,y+=4)r.copy(h[S]).applyMatrix4(M,o),r.normal.toArray(m,y),m[y+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}class nc extends zn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Mu(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new mn(5,5,5),a=new Vn({name:"CubemapFromEquirect",uniforms:ca(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:na});a.uniforms.tEquirect.value=e;const r=new wt(n,a),o=e.minFilter;return e.minFilter===ps&&(e.minFilter=en),new Ll(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){const a=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,n);t.setRenderTarget(a)}}const Qc=256,hg=3,ug=20,Uu=256,Nu=16,dg=3,fg=new E,pg=new Yt;class Jr{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ll(1,10,null),this._boxMesh=new wt(new mn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,a={}){const{size:r=256,position:o=fg}=a,l=this._renderer;this._setSize(r);const c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);const h=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(pg));const m=new Ll(i,n,u);return m.position.copy(o),m.update(l,t),l.autoClear=h,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=eh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=th(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Qc,fu(t))}_fromTexture(t,e){t.mapping===aa||t.mapping===za?this._setSize(t.image.length===0?Qc:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=jc(t,!1,!1),i=Math.log2(t)-hg;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=jc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const n=this._boxMesh,a=this._cubeCamera;n.material=i,a.renderTarget=t,a.activeMipmapLevel=e;const r=t.width>>e;t.viewport.set(0,0,r,r),a.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===aa||t.mapping===za?(this._cubemapMaterial===null&&(this._cubemapMaterial=eh()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=th()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=mg(),this._integrationMaterial=gg());const e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;const a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(e/Nu);for(let r=0;r<=i;r++){const o=Jr.lodToRoughness(r,i);if(r>i-dg)a.roughness.value=o,this._renderCube(t,r,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(Uu*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=vg());const i=this._blurMaterial,n=i.uniforms,a=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=a.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(a,0,i)}}function jc(s,t,e){return new nc(s,{minFilter:ps,generateMipmaps:t,type:Hn,colorSpace:Wr,depthBuffer:e})}function Za(s,t,e){return new Vn({name:s,uniforms:t,vertexShader:ye.cube_vert,fragmentShader:e,side:nn,blending:na,depthTest:!1,depthWrite:!1})}function mg(){return Za("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Uu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gg(){return Za("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Nu}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function vg(){return Za("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ug}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function th(){return Za("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function eh(){return Za("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function xg(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?r(d):a(d)}function a(d){if(d&&d.isTexture){const f=d.mapping;if(f===oo||f===lo)if(t.has(d)){const p=t.get(d).texture;return o(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const x=new nc(p.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function r(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===oo||f===lo,x=f===aa||f===za;if(p||x){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new Jr(s)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const M=d.image;return p&&M&&M.height>0||x&&M&&l(M)?(i===null&&(i=new Jr(s)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function o(d,f){return f===oo?d.mapping=aa:f===lo&&(d.mapping=za),d}function l(d){let f=0;const p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:h}}function yg(s){const t={};function e(i){if(t[i]!==void 0)return t[i];const n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&kr("WebGLRenderer: "+i+" extension not supported."),n}}}function Mg(s,t,e,i){const n={},a=new WeakMap,r=new FinalizationRegistry(p=>delete n[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete n[p.id],r.unregister(p);const x=a.get(p);x&&(t.remove(x),a.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),r.register(x,x.id,x),e.memory.geometries++),x}function u(p){const x=p.attributes;for(const m in x)t.update(x[m],s.ARRAY_BUFFER)}function h(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const M=x!==null?x.array.length:m.array.length/3-1,S=m.count>=65535?vu:gu,y=new S(Math.ceil(M/3)*6,1),w=y.array;if(x!==null){const v=x.array;g=x.version;for(let _=0,I=0;_<M;_+=3){const D=v[_+0],N=v[_+1],k=v[_+2];w[I++]=D,w[I++]=N,w[I++]=N,w[I++]=k,w[I++]=k,w[I++]=D}}else{g=m.version;for(let v=0,_=0;v<M;v+=3){const I=v+0,D=v+1,N=v+2;w[_++]=I,w[_++]=D,w[_++]=D,w[_++]=N,w[_++]=N,w[_++]=I}}y.version=g;const T=a.get(p);T&&t.remove(T),a.set(p,y)}function d(p){const x=a.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return a.get(p)}function f(){for(const p in n){const x=n[p].deref();x!==void 0&&l(x)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function _g(s,t,e){let i;function n(h){i=h}let a,r;function o(h){a=h.type,r=h.bytesPerElement}function l(h,d){s.drawElements(i,d,a,h*r),e.update(d,i,1)}function c(h,d,f){f!==0&&(s.drawElementsInstanced(i,d,a,h*r,f),e.update(d,i,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,a,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Sg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,r,o){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=o*(a/3);break;case s.LINES:e.lines+=o*(a/2);break;case s.LINE_STRIP:e.lines+=o*(a-1);break;case s.LINE_LOOP:e.lines+=o*a;break;case s.POINTS:e.points+=o*a;break;default:Re("WebGLInfo: Unknown draw mode:",r);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function bg(s,t,e){const i=new WeakMap,n=new ai;function a(r,o,l){const c=r.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(o);if(d===void 0||d.count!==h){let I=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let S=0;f===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let y=o.attributes.position.count*S,w=1;y>t.maxTextureSize&&(w=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const T=new Float32Array(y*w*4*h),v=new pu(T,y,w,h);v.type=kn,v.needsUpdate=!0;const _=S*4;for(let D=0;D<h;D++){const N=m[D],k=g[D],U=M[D],P=y*w*4*D;for(let q=0;q<N.count;q++){const J=q*_;f===!0&&(n.fromBufferAttribute(N,q),T[P+J+0]=n.x,T[P+J+1]=n.y,T[P+J+2]=n.z,T[P+J+3]=0),p===!0&&(n.fromBufferAttribute(k,q),T[P+J+4]=n.x,T[P+J+5]=n.y,T[P+J+6]=n.z,T[P+J+7]=0),x===!0&&(n.fromBufferAttribute(U,q),T[P+J+8]=n.x,T[P+J+9]=n.y,T[P+J+10]=n.z,T[P+J+11]=U.itemSize===4?n.w:1)}}d={count:h,texture:v,size:new Ct(y,w)},i.set(o,d),o.addEventListener("dispose",I)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:a}}function wg(s,t,e,i,n){let a=new WeakMap;function r(c){const u=n.render.frame,h=c.geometry,d=t.get(c,h);if(a.get(d)!==u&&(t.update(d),a.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),a.get(c)!==u&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),a.set(c,u))),c.isSkinnedMesh){const f=c.skeleton;a.get(f)!==u&&(f.update(),a.set(f,u))}return d}function o(){a=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:r,dispose:o}}const Ag={[qh]:"LINEAR_TONE_MAPPING",[Zh]:"REINHARD_TONE_MAPPING",[$h]:"CINEON_TONE_MAPPING",[Kh]:"ACES_FILMIC_TONE_MAPPING",[Qh]:"AGX_TONE_MAPPING",[jh]:"NEUTRAL_TONE_MAPPING",[Jh]:"CUSTOM_TONE_MAPPING"};function Tg(s,t,e,i,n,a){const r=new zn(t,e,{type:s,depthBuffer:n,stencilBuffer:a,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new yi;u.setAttribute("position",new We([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new We([0,2,0,0,2,0],2));const h=new vp({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new wt(u,h),f=new Mp(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,M=null,S=[],y=!1;this.setSize=function(w,T){r.setSize(w,T),o!==null&&o.setSize(w,T),l!==null&&l.setSize(w,T);for(let v=0;v<S.length;v++){const _=S[v];_.setSize&&_.setSize(w,T)}},this.setEffects=function(w){S=w,y=S.length>0&&S[0].isRenderPass===!0;const T=r.width,v=r.height;S.length>0&&o===null&&(o=new zn(T,v,{type:Hn,depthBuffer:!1,stencilBuffer:!1}),l=new zn(T,v,{type:Hn,depthBuffer:!1,stencilBuffer:!1}));const _=n===!0&&S.some(I=>I.needsDepthTexture===!0);_!==(r.depthTexture!==null)&&(_===!0&&c===null&&(c=new oa(T,v),a===!0&&(c.format=ms,c.type=ra)),r.dispose(),r.depthTexture=_?c:null,r.resolveDepthBuffer=_,r.storeMultisampledDepthBuffer=_);for(let I=0;I<S.length;I++){const D=S[I];D.setSize&&D.setSize(T,v),_&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(w,T){if(m||w.toneMapping===es&&S.length===0)return!1;if(M=T,T!==null){const v=T.width,_=T.height;(r.width!==v||r.height!==_)&&this.setSize(v,_)}return y===!1&&w.setRenderTarget(r),g=w.toneMapping,w.toneMapping=es,!0},this.hasRenderPass=function(){return y},this.end=function(w,T){w.toneMapping=g,m=!0;let v=r,_=o;for(let I=0;I<S.length;I++){const D=S[I];D.enabled!==!1&&(D.render(w,_,v,T),D.needsSwap!==!1&&(v=_,_=_===o?l:o))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,h.defines={},Ce.getTransfer(p)===Ye&&(h.defines.SRGB_TRANSFER="");const I=Ag[x];I&&(h.defines[I]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=v.texture,w.setRenderTarget(M),w.render(d,f),M=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const ku=new Gi,Ou=new oa(1,1),Bu=new _u(1),zu=new pu,Gu=new xf,Hu=new Mu,ih=[],nh=[],sh=new Float32Array(16),ah=new Float32Array(9),rh=new Float32Array(4);function ua(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let a=ih[n];if(a===void 0&&(a=new Float32Array(n),ih[n]=a),t!==0){i.toArray(a,0);for(let r=1,o=0;r!==t;++r)o+=e,s[r].toArray(a,o)}return a}function Ai(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ti(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function jr(s,t){let e=nh[t];e===void 0&&(e=new Int32Array(t),nh[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Eg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Cg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ai(e,t))return;s.uniform2fv(this.addr,t),Ti(e,t)}}function Pg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ai(e,t))return;s.uniform3fv(this.addr,t),Ti(e,t)}}function Rg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ai(e,t))return;s.uniform4fv(this.addr,t),Ti(e,t)}}function Dg(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ai(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ti(e,t)}else{if(Ai(e,i))return;rh.set(i),s.uniformMatrix2fv(this.addr,!1,rh),Ti(e,i)}}function Lg(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ai(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ti(e,t)}else{if(Ai(e,i))return;ah.set(i),s.uniformMatrix3fv(this.addr,!1,ah),Ti(e,i)}}function Ig(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ai(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ti(e,t)}else{if(Ai(e,i))return;sh.set(i),s.uniformMatrix4fv(this.addr,!1,sh),Ti(e,i)}}function Fg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Ug(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ai(e,t))return;s.uniform2iv(this.addr,t),Ti(e,t)}}function Ng(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ai(e,t))return;s.uniform3iv(this.addr,t),Ti(e,t)}}function kg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ai(e,t))return;s.uniform4iv(this.addr,t),Ti(e,t)}}function Og(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Bg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ai(e,t))return;s.uniform2uiv(this.addr,t),Ti(e,t)}}function zg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ai(e,t))return;s.uniform3uiv(this.addr,t),Ti(e,t)}}function Gg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ai(e,t))return;s.uniform4uiv(this.addr,t),Ti(e,t)}}function to(s){return s.version===0&&(s.compareFunction=hu,s.needsUpdate=!0),s}function Hg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let a;this.type===s.SAMPLER_2D_SHADOW?a=to(Ou):a=ku,e.setTexture2D(t||a,n)}function Vg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Gu,n)}function Wg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let a;this.type===s.SAMPLER_CUBE_SHADOW?a=to(Bu):a=Hu,e.setTextureCube(t||a,n)}function Xg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||zu,n)}function Yg(s){switch(s){case 5126:return Eg;case 35664:return Cg;case 35665:return Pg;case 35666:return Rg;case 35674:return Dg;case 35675:return Lg;case 35676:return Ig;case 5124:case 35670:return Fg;case 35667:case 35671:return Ug;case 35668:case 35672:return Ng;case 35669:case 35673:return kg;case 5125:return Og;case 36294:return Bg;case 36295:return zg;case 36296:return Gg;case 35678:case 36198:case 36298:case 36306:case 35682:return Hg;case 35679:case 36299:case 36307:return Vg;case 35680:case 36300:case 36308:case 36293:return Wg;case 36289:case 36303:case 36311:case 36292:return Xg}}function qg(s,t){s.uniform1fv(this.addr,t)}function Zg(s,t){const e=ua(t,this.size,2);s.uniform2fv(this.addr,e)}function $g(s,t){const e=ua(t,this.size,3);s.uniform3fv(this.addr,e)}function Kg(s,t){const e=ua(t,this.size,4);s.uniform4fv(this.addr,e)}function Jg(s,t){const e=ua(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Qg(s,t){const e=ua(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function jg(s,t){const e=ua(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function tv(s,t){s.uniform1iv(this.addr,t)}function ev(s,t){s.uniform2iv(this.addr,t)}function iv(s,t){s.uniform3iv(this.addr,t)}function nv(s,t){s.uniform4iv(this.addr,t)}function sv(s,t){s.uniform1uiv(this.addr,t)}function av(s,t){s.uniform2uiv(this.addr,t)}function rv(s,t){s.uniform3uiv(this.addr,t)}function ov(s,t){s.uniform4uiv(this.addr,t)}function lv(s,t,e){const i=this.cache,n=t.length,a=jr(e,n);Ai(i,a)||(s.uniform1iv(this.addr,a),Ti(i,a));let r;this.type===s.SAMPLER_2D_SHADOW?r=to(Ou):r=ku;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||r,a[o])}function cv(s,t,e){const i=this.cache,n=t.length,a=jr(e,n);Ai(i,a)||(s.uniform1iv(this.addr,a),Ti(i,a));for(let r=0;r!==n;++r)e.setTexture3D(t[r]||Gu,a[r])}function hv(s,t,e){const i=this.cache,n=t.length,a=jr(e,n);Ai(i,a)||(s.uniform1iv(this.addr,a),Ti(i,a));let r;this.type===s.SAMPLER_CUBE_SHADOW?r=to(Bu):r=Hu;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||r,a[o])}function uv(s,t,e){const i=this.cache,n=t.length,a=jr(e,n);Ai(i,a)||(s.uniform1iv(this.addr,a),Ti(i,a));for(let r=0;r!==n;++r)e.setTexture2DArray(t[r]||zu,a[r])}function dv(s){switch(s){case 5126:return qg;case 35664:return Zg;case 35665:return $g;case 35666:return Kg;case 35674:return Jg;case 35675:return Qg;case 35676:return jg;case 5124:case 35670:return tv;case 35667:case 35671:return ev;case 35668:case 35672:return iv;case 35669:case 35673:return nv;case 5125:return sv;case 36294:return av;case 36295:return rv;case 36296:return ov;case 35678:case 36198:case 36298:case 36306:case 35682:return lv;case 35679:case 36299:case 36307:return cv;case 35680:case 36300:case 36308:case 36293:return hv;case 36289:case 36303:case 36311:case 36292:return uv}}class fv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Yg(e.type)}}class pv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=dv(e.type)}}class mv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let a=0,r=n.length;a!==r;++a){const o=n[a];o.setValue(t,e[o.id],i)}}}const No=/(\w+)(\])?(\[|\.)?/g;function oh(s,t){s.seq.push(t),s.map[t.id]=t}function gv(s,t,e){const i=s.name,n=i.length;for(No.lastIndex=0;;){const a=No.exec(i),r=No.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===n){oh(e,c===void 0?new fv(o,s,t):new pv(o,s,t));break}else{let h=e.map[o];h===void 0&&(h=new mv(o),oh(e,h)),e=h}}}class Or{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const o=t.getActiveUniform(e,r),l=t.getUniformLocation(e,o.name);gv(o,l,this)}const n=[],a=[];for(const r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(r):a.push(r);n.length>0&&(this.seq=n.concat(a))}setValue(t,e,i,n){const a=this.map[e];a!==void 0&&a.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let a=0,r=e.length;a!==r;++a){const o=e[a],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,a=t.length;n!==a;++n){const r=t[n];r.id in e&&i.push(r)}return i}}function lh(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const vv=37297;let xv=0;function yv(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),a=Math.min(t+6,e.length);for(let r=n;r<a;r++){const o=r+1;i.push(`${o===t?">":" "} ${o}: ${e[r]}`)}return i.join(`
`)}const ch=new me;function Mv(s){Ce._getMatrix(ch,Ce.workingColorSpace,s);const t=`mat3( ${ch.elements.map(e=>e.toFixed(4))} )`;switch(Ce.getTransfer(s)){case Xr:return[t,"LinearTransferOETF"];case Ye:return[t,"sRGBTransferOETF"];default:return oe("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function hh(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),a=(s.getShaderInfoLog(t)||"").trim();if(i&&a==="")return"";const r=/ERROR: 0:(\d+)/.exec(a);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+a+`

`+yv(s.getShaderSource(t),o)}else return a}function _v(s,t){const e=Mv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Sv={[qh]:"Linear",[Zh]:"Reinhard",[$h]:"Cineon",[Kh]:"ACESFilmic",[Qh]:"AgX",[jh]:"Neutral",[Jh]:"Custom"};function bv(s,t){const e=Sv[t];return e===void 0?(oe("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const wr=new E;function wv(){Ce.getLuminanceCoefficients(wr);const s=wr.x.toFixed(4),t=wr.y.toFixed(4),e=wr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Av(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Pa).join(`
`)}function Tv(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Ev(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const a=s.getActiveAttrib(t,n),r=a.name;let o=1;a.type===s.FLOAT_MAT2&&(o=2),a.type===s.FLOAT_MAT3&&(o=3),a.type===s.FLOAT_MAT4&&(o=4),e[r]={type:a.type,location:s.getAttribLocation(t,r),locationSize:o}}return e}function Pa(s){return s!==""}function uh(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function dh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Cv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fl(s){return s.replace(Cv,Pv)}function Pv(s,t){const e=ye[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Fl(e)}const Rv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fh(s){return s.replace(Rv,Dv)}function Dv(s,t,e,i){let n="";for(let a=parseInt(t);a<parseInt(e);a++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return n}function ph(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Lv={[Lr]:"SHADOWMAP_TYPE_PCF",[Ta]:"SHADOWMAP_TYPE_VSM"};function Iv(s){return Lv[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Fv={[za]:"ENVMAP_MODE_REFRACTION"};function Uv(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Fv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Nv={[Yh]:"ENVMAP_BLENDING_MULTIPLY",[Ud]:"ENVMAP_BLENDING_MIX",[Nd]:"ENVMAP_BLENDING_ADD"};function kv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Nv[s.combine]||"ENVMAP_BLENDING_NONE"}function Ov(s,t,e,i){const n=s.getContext(),a=e.defines;let r=e.vertexShader,o=e.fragmentShader;const l=Iv(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Uv(e),h=kv(e),d=Av(e),f=Tv(a),p=n.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Pa).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Pa).join(`
`),m.length>0&&(m+=`
`)):(x=[ph(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Pa).join(`
`),m=[ph(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==es?"#define TONE_MAPPING":"",e.toneMapping!==es?ye.tonemapping_pars_fragment:"",e.toneMapping!==es?bv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ye.colorspace_pars_fragment,_v("linearToOutputTexel",e.outputColorSpace),wv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Pa).join(`
`)),r=Fl(r),r=uh(r,e),r=dh(r,e),o=Fl(o),o=uh(o,e),o=dh(o,e),r=fh(r),o=fh(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===xc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=g+x+r,S=g+m+o,y=lh(n,n.VERTEX_SHADER,M),w=lh(n,n.FRAGMENT_SHADER,S);n.attachShader(p,y),n.attachShader(p,w),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function T(D){if(s.debug.checkShaderErrors){const N=n.getProgramInfoLog(p)||"",k=n.getShaderInfoLog(y)||"",U=n.getShaderInfoLog(w)||"",P=N.trim(),q=k.trim(),J=U.trim();let z=!0,Q=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,y,w);else{const V=hh(n,y,"vertex"),G=hh(n,w,"fragment");Re("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+P+`
`+V+`
`+G)}else P!==""?oe("WebGLProgram: Program Info Log:",P):(q===""||J==="")&&(Q=!1);Q&&(D.diagnostics={runnable:z,programLog:P,vertexShader:{log:q,prefix:x},fragmentShader:{log:J,prefix:m}})}n.deleteShader(y),n.deleteShader(w),v=new Or(n,p),_=Ev(n,p)}let v;this.getUniforms=function(){return v===void 0&&T(this),v};let _;this.getAttributes=function(){return _===void 0&&T(this),_};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(p,vv)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=xv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=w,this}let Bv=0;class zv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Gv(t),e.set(t,i)),i}}class Gv{constructor(t){this.id=Bv++,this.code=t,this.usedTimes=0}}function Hv(s){return s===Rs||s===Hr||s===Vr}function Vv(s,t,e,i,n,a){const r=new Kl,o=new zv,l=new Set,c=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,_,I,D,N,k){const U=D.fog,P=N.geometry,q=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?D.environment:null,J=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,z=t.get(v.envMap||q,J),Q=d[v.type];let V=i.precision;v.precision!==null&&(V=i.getMaxPrecision(v.precision),V!==v.precision&&oe("WebGLProgram.getParameters:",v.precision,"not supported, using",V,"instead."));const G=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,$=G!==void 0?G.length:0;let ft=0;P.morphAttributes.position!==void 0&&(ft=1),P.morphAttributes.normal!==void 0&&(ft=2),P.morphAttributes.color!==void 0&&(ft=3);let Ht,Z,vt,_t;if(Q){const Pt=Nn[Q];Ht=Pt.vertexShader,Z=Pt.fragmentShader}else{Ht=v.vertexShader,Z=v.fragmentShader;const Pt=o.getVertexShaderStage(v),ee=o.getFragmentShaderStage(v);o.update(v,Pt,ee),vt=Pt.id,_t=ee.id}const Ut=s.getRenderTarget(),bt=s.state.buffers.depth.getReversed(),Xt=N.isInstancedMesh===!0,Fe=N.isBatchedMesh===!0,Et=!!v.map,fe=!!v.matcap,ge=!!z,ne=ge&&z.isPMREMTexture===!0,Ge=!!v.aoMap,Pe=!!v.lightMap,Qe=!!v.bumpMap&&v.wireframe===!1,_e=!!v.normalMap,Ei=!!v.displacementMap,je=!!v.emissiveMap,Mi=!!v.metalnessMap,_i=!!v.roughnessMap,Li=v.anisotropy>0,B=v.clearcoat>0,Si=v.diffuseRoughness>0,Xe=v.dispersion>0,jt=v.retroreflectivity>0,ut=v.iridescence>0,De=v.sheen>0,Nt=v.transmission>0,Jt=Li&&!!v.anisotropyMap,R=B&&!!v.clearcoatMap,b=B&&!!v.clearcoatNormalMap,X=B&&!!v.clearcoatRoughnessMap,lt=Si&&!!v.diffuseRoughnessMap,st=ut&&!!v.iridescenceMap,gt=ut&&!!v.iridescenceThicknessMap,St=De&&!!v.sheenColorMap,et=De&&!!v.sheenRoughnessMap,it=!!v.specularMap,pt=!!v.specularColorMap,F=!!v.specularIntensityMap,nt=Nt&&!!v.transmissionMap,j=Nt&&!!v.thicknessMap,dt=!!v.gradientMap,mt=!!v.alphaMap,xt=v.alphaTest>0,Wt=!!v.alphaHash,$t=!!v.extensions;let ct=es;v.toneMapped&&(Ut===null||Ut.isXRRenderTarget===!0)&&(ct=s.toneMapping);const Vt=ne?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,te={shaderID:Q,shaderType:v.type,shaderName:v.name,vertexShader:Ht,fragmentShader:Z,defines:v.defines,customVertexShaderID:vt,customFragmentShaderID:_t,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:V,batching:Fe,batchingColor:Fe&&N._colorsTexture!==null,instancing:Xt,instancingColor:Xt&&N.instanceColor!==null,instancingMorph:Xt&&N.morphTexture!==null,outputColorSpace:Ut===null?s.outputColorSpace:Ut.isXRRenderTarget===!0?Ut.texture.colorSpace:Ce.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Et,matcap:fe,envMap:ge,envMapMode:ge&&z.mapping,envMapPMREM:ne,envMapMaxLod:ne?Vt.length-1:null,envMapSize:ne?Vt[0].width:null,aoMap:Ge,lightMap:Pe,bumpMap:Qe,normalMap:_e,displacementMap:Ei,emissiveMap:je,normalMapObjectSpace:_e&&v.normalMapType===Bd,normalMapTangentSpace:_e&&v.normalMapType===vc,packedNormalMap:_e&&v.normalMapType===vc&&Hv(v.normalMap.format),metalnessMap:Mi,roughnessMap:_i,anisotropy:Li,anisotropyMap:Jt,clearcoat:B,clearcoatMap:R,clearcoatNormalMap:b,clearcoatRoughnessMap:X,diffuseRoughness:Si,diffuseRoughnessMap:lt,dispersion:Xe,retroreflection:jt,iridescence:ut,iridescenceMap:st,iridescenceThicknessMap:gt,sheen:De,sheenColorMap:St,sheenRoughnessMap:et,specularMap:it,specularColorMap:pt,specularIntensityMap:F,transmission:Nt,transmissionMap:nt,thicknessMap:j,gradientMap:dt,opaque:v.transparent===!1&&v.blending===Ra&&v.alphaToCoverage===!1,alphaMap:mt,alphaTest:xt,alphaHash:Wt,combine:v.combine,mapUv:Et&&f(v.map.channel),aoMapUv:Ge&&f(v.aoMap.channel),lightMapUv:Pe&&f(v.lightMap.channel),bumpMapUv:Qe&&f(v.bumpMap.channel),normalMapUv:_e&&f(v.normalMap.channel),displacementMapUv:Ei&&f(v.displacementMap.channel),emissiveMapUv:je&&f(v.emissiveMap.channel),metalnessMapUv:Mi&&f(v.metalnessMap.channel),roughnessMapUv:_i&&f(v.roughnessMap.channel),anisotropyMapUv:Jt&&f(v.anisotropyMap.channel),clearcoatMapUv:R&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:b&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:lt&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:st&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:gt&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:St&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:et&&f(v.sheenRoughnessMap.channel),specularMapUv:it&&f(v.specularMap.channel),specularColorMapUv:pt&&f(v.specularColorMap.channel),specularIntensityMapUv:F&&f(v.specularIntensityMap.channel),transmissionMapUv:nt&&f(v.transmissionMap.channel),thicknessMapUv:j&&f(v.thicknessMap.channel),alphaMapUv:mt&&f(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(_e||Li),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!P.attributes.uv&&(Et||mt),fog:!!U,useFog:v.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&_e===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:bt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:ft,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numLightProbeGrids:k.filter(Pt=>Pt.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:ct,decodeVideoTexture:Et&&v.map.isVideoTexture===!0&&Ce.getTransfer(v.map.colorSpace)===Ye,decodeVideoTextureEmissive:je&&v.emissiveMap.isVideoTexture===!0&&Ce.getTransfer(v.emissiveMap.colorSpace)===Ye,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===tn,flipSided:v.side===nn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:$t&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($t&&v.extensions.multiDraw===!0||Fe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return te.vertexUv1s=l.has(1),te.vertexUv2s=l.has(2),te.vertexUv3s=l.has(3),l.clear(),te}function x(v){const _=[];if(v.shaderID?_.push(v.shaderID):(_.push(v.customVertexShaderID),_.push(v.customFragmentShaderID)),v.defines!==void 0)for(const I in v.defines)_.push(I),_.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(_,v),g(_,v),_.push(s.outputColorSpace)),_.push(v.customProgramCacheKey),_.join()}function m(v,_){v.push(_.precision),v.push(_.outputColorSpace),v.push(_.envMapMode),v.push(_.envMapPMREM),v.push(_.envMapMaxLod),v.push(_.envMapSize),v.push(_.mapUv),v.push(_.alphaMapUv),v.push(_.lightMapUv),v.push(_.aoMapUv),v.push(_.bumpMapUv),v.push(_.normalMapUv),v.push(_.displacementMapUv),v.push(_.emissiveMapUv),v.push(_.metalnessMapUv),v.push(_.roughnessMapUv),v.push(_.anisotropyMapUv),v.push(_.clearcoatMapUv),v.push(_.clearcoatNormalMapUv),v.push(_.clearcoatRoughnessMapUv),v.push(_.diffuseRoughnessMapUv),v.push(_.iridescenceMapUv),v.push(_.iridescenceThicknessMapUv),v.push(_.sheenColorMapUv),v.push(_.sheenRoughnessMapUv),v.push(_.specularMapUv),v.push(_.specularColorMapUv),v.push(_.specularIntensityMapUv),v.push(_.transmissionMapUv),v.push(_.thicknessMapUv),v.push(_.combine),v.push(_.fogExp2),v.push(_.sizeAttenuation),v.push(_.morphTargetsCount),v.push(_.numSunLights),v.push(_.numDirLights),v.push(_.numPointLights),v.push(_.numSpotLights),v.push(_.numSpotLightMaps),v.push(_.numHemiLights),v.push(_.numRectAreaLights),v.push(_.numSunLightShadows),v.push(_.numDirLightShadows),v.push(_.numPointLightShadows),v.push(_.numSpotLightShadows),v.push(_.numSpotLightShadowsWithMaps),v.push(_.numLightProbes),v.push(_.numLightProbeGrids),v.push(_.shadowMapType),v.push(_.toneMapping),v.push(_.numClippingPlanes),v.push(_.numClipIntersection),v.push(_.depthPacking)}function g(v,_){r.disableAll(),_.instancing&&r.enable(0),_.instancingColor&&r.enable(1),_.instancingMorph&&r.enable(2),_.matcap&&r.enable(3),_.envMap&&r.enable(4),_.normalMapObjectSpace&&r.enable(5),_.normalMapTangentSpace&&r.enable(6),_.clearcoat&&r.enable(7),_.iridescence&&r.enable(8),_.alphaTest&&r.enable(9),_.vertexColors&&r.enable(10),_.vertexAlphas&&r.enable(11),_.vertexUv1s&&r.enable(12),_.vertexUv2s&&r.enable(13),_.vertexUv3s&&r.enable(14),_.vertexTangents&&r.enable(15),_.anisotropy&&r.enable(16),_.alphaHash&&r.enable(17),_.batching&&r.enable(18),_.dispersion&&r.enable(19),_.retroreflection&&r.enable(24),_.diffuseRoughness&&r.enable(25),_.batchingColor&&r.enable(20),_.gradientMap&&r.enable(21),_.packedNormalMap&&r.enable(22),_.vertexNormals&&r.enable(23),v.push(r.mask),r.disableAll(),_.fog&&r.enable(0),_.useFog&&r.enable(1),_.flatShading&&r.enable(2),_.logarithmicDepthBuffer&&r.enable(3),_.reversedDepthBuffer&&r.enable(4),_.skinning&&r.enable(5),_.morphTargets&&r.enable(6),_.morphNormals&&r.enable(7),_.morphColors&&r.enable(8),_.premultipliedAlpha&&r.enable(9),_.shadowMapEnabled&&r.enable(10),_.doubleSided&&r.enable(11),_.flipSided&&r.enable(12),_.useDepthPacking&&r.enable(13),_.dithering&&r.enable(14),_.transmission&&r.enable(15),_.sheen&&r.enable(16),_.opaque&&r.enable(17),_.pointsUvs&&r.enable(18),_.decodeVideoTexture&&r.enable(19),_.decodeVideoTextureEmissive&&r.enable(20),_.alphaToCoverage&&r.enable(21),_.numLightProbeGrids>0&&r.enable(22),_.hasPositionAttribute&&r.enable(23),v.push(r.mask)}function M(v){const _=d[v.type];let I;if(_){const D=Nn[_];I=pp.clone(D.uniforms)}else I=v.uniforms;return I}function S(v,_){let I=u.get(_);return I!==void 0?++I.usedTimes:(I=new Ov(s,_,v,n),c.push(I),u.set(_,I)),I}function y(v){if(--v.usedTimes===0){const _=c.indexOf(v);c[_]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function w(v){o.remove(v)}function T(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:M,acquireProgram:S,releaseProgram:y,releaseShaderCache:w,programs:c,dispose:T}}function Wv(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let o=s.get(r);return o===void 0&&(o={},s.set(r,o)),o}function i(r){s.delete(r)}function n(r,o,l){s.get(r)[o]=l}function a(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:a}}function Xv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function mh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function gh(){const s=[];let t=0;const e=[],i=[],n=[];function a(){t=0,e.length=0,i.length=0,n.length=0}function r(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,x,m,g){let M=s[t];return M===void 0?(M={id:d.id,object:d,geometry:f,material:p,materialVariant:r(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},s[t]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=p,M.materialVariant=r(d),M.groupOrder=x,M.renderOrder=d.renderOrder,M.z=m,M.group=g),t++,M}function l(d,f,p,x,m,g,M){M.reversedDepth===!0&&(m=-m);const S=o(d,f,p,x,m,g);p.transmission>0?i.push(S):p.transparent===!0?n.push(S):e.push(S)}function c(d,f,p,x,m,g){const M=o(d,f,p,x,m,g);p.transmission>0?i.unshift(M):p.transparent===!0?n.unshift(M):e.unshift(M)}function u(d,f){e.length>1&&e.sort(d||Xv),i.length>1&&i.sort(f||mh),n.length>1&&n.sort(f||mh)}function h(){for(let d=t,f=s.length;d<f;d++){const p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:a,push:l,unshift:c,finish:h,sort:u}}function Yv(){let s=new WeakMap;function t(i,n){const a=s.get(i);let r;return a===void 0?(r=new gh,s.set(i,[r])):n>=a.length?(r=new gh,a.push(r)):r=a[n],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function qv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new E,color:new Yt};break;case"SpotLight":e={position:new E,direction:new E,color:new Yt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new E,color:new Yt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new E,skyColor:new Yt,groundColor:new Yt};break;case"RectAreaLight":e={color:new Yt,position:new E,halfWidth:new E,halfHeight:new E};break}return s[t.id]=e,e}}}function Zv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let $v=0;function Kv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Jv(s){const t=new qv,e=Zv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new E);const n=new E,a=new Ke,r=new Ke;function o(c){let u=0,h=0,d=0;for(let k=0;k<9;k++)i.probe[k].set(0,0,0);let f=0,p=0,x=0,m=0,g=0,M=0,S=0,y=0,w=0,T=0,v=0,_=0,I=0,D=0;c.sort(Kv);for(let k=0,U=c.length;k<U;k++){const P=c[k],q=P.color,J=P.intensity,z=P.distance;let Q=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Rs?Q=P.shadow.map.texture:Q=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=q.r*J,h+=q.g*J,d+=q.b*J;else if(P.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(P.sh.coefficients[V],J);D++}else if(P.isSunLight){const V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const G=P.shadow,$=e.get(P);$.shadowIntensity=G.intensity,$.shadowBias=G.bias,$.shadowNormalBias=G.normalBias,$.shadowRadius=G.radius,$.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[p]=$,i.sunShadowMap[p]=Q;const ft=G.getViewportCount();for(let Ht=0;Ht<ft;Ht++)i.sunShadowMatrix[x+Ht]=G.getMatrix(Ht),i.sunShadowCascade[x+Ht]=G._cascadeData[Ht];x+=ft,p++}i.sun[f]=V,f++}else if(P.isDirectionalLight){const V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const G=P.shadow,$=e.get(P);$.shadowIntensity=G.intensity,$.shadowBias=G.bias,$.shadowNormalBias=G.normalBias,$.shadowRadius=G.radius,$.shadowMapSize=G.mapSize,i.directionalShadow[m]=$,i.directionalShadowMap[m]=Q,i.directionalShadowMatrix[m]=P.shadow.matrix,w++}i.directional[m]=V,m++}else if(P.isSpotLight){const V=t.get(P);V.position.setFromMatrixPosition(P.matrixWorld),V.color.copy(q).multiplyScalar(J),V.distance=z,V.coneCos=Math.cos(P.angle),V.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),V.decay=P.decay,i.spot[M]=V;const G=P.shadow;if(P.map&&(i.spotLightMap[_]=P.map,_++,G.updateMatrices(P),P.castShadow&&I++),i.spotLightMatrix[M]=G.matrix,P.castShadow){const $=e.get(P);$.shadowIntensity=G.intensity,$.shadowBias=G.bias,$.shadowNormalBias=G.normalBias,$.shadowRadius=G.radius,$.shadowMapSize=G.mapSize,i.spotShadow[M]=$,i.spotShadowMap[M]=Q,v++}M++}else if(P.isRectAreaLight){const V=t.get(P);V.color.copy(q).multiplyScalar(J),V.halfWidth.set(P.width*.5,0,0),V.halfHeight.set(0,P.height*.5,0),i.rectArea[S]=V,S++}else if(P.isPointLight){const V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),V.distance=P.distance,V.decay=P.decay,P.castShadow){const G=P.shadow,$=e.get(P);$.shadowIntensity=G.intensity,$.shadowBias=G.bias,$.shadowNormalBias=G.normalBias,$.shadowRadius=G.radius,$.shadowMapSize=G.mapSize,$.shadowCameraNear=G.camera.near,$.shadowCameraFar=G.camera.far,i.pointShadow[g]=$,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=P.shadow.matrix,T++}i.point[g]=V,g++}else if(P.isHemisphereLight){const V=t.get(P);V.skyColor.copy(P.color).multiplyScalar(J),V.groundColor.copy(P.groundColor).multiplyScalar(J),i.hemi[y]=V,y++}}S>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Lt.LTC_FLOAT_1,i.rectAreaLTC2=Lt.LTC_FLOAT_2):(i.rectAreaLTC1=Lt.LTC_HALF_1,i.rectAreaLTC2=Lt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const N=i.hash;(N.sunLength!==f||N.directionalLength!==m||N.pointLength!==g||N.spotLength!==M||N.rectAreaLength!==S||N.hemiLength!==y||N.numSunShadows!==p||N.numDirectionalShadows!==w||N.numPointShadows!==T||N.numSpotShadows!==v||N.numSpotMaps!==_||N.numLightProbes!==D)&&(i.sun.length=f,i.directional.length=m,i.spot.length=M,i.rectArea.length=S,i.point.length=g,i.hemi.length=y,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+_-I,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=D,N.sunLength=f,N.directionalLength=m,N.pointLength=g,N.spotLength=M,N.rectAreaLength=S,N.hemiLength=y,N.numSunShadows=p,N.numDirectionalShadows=w,N.numPointShadows=T,N.numSpotShadows=v,N.numSpotMaps=_,N.numLightProbes=D,i.version=$v++)}function l(c,u){let h=0,d=0,f=0,p=0,x=0,m=0;const g=u.matrixWorldInverse;for(let M=0,S=c.length;M<S;M++){const y=c[M];if(y.isSunLight){const w=i.sun[h];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),h++}else if(y.isDirectionalLight){const w=i.directional[d];w.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),d++}else if(y.isSpotLight){const w=i.spot[p];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const w=i.rectArea[x];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),r.identity(),a.copy(y.matrixWorld),a.premultiply(g),r.extractRotation(a),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),x++}else if(y.isPointLight){const w=i.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){const w=i.hemi[m];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:i}}function vh(s){const t=new Jv(s),e=[],i=[],n=[];function a(h){u.camera=h,e.length=0,i.length=0,n.length=0}function r(h){h.isLightProbeGrid?n.push(h):e.push(h)}function o(h){i.push(h)}function l(){t.setup(e),n.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){t.setupView(e,h)}const u={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:l,setupLightsView:c,pushLight:r,pushShadow:o}}function Qv(s){let t=new WeakMap;function e(n,a=0){const r=t.get(n);let o;return r===void 0?(o=new vh(s),t.set(n,[o])):a>=r.length?(o=new vh(s),r.push(o)):o=r[a],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const jv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,tx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ex=[new E(1,0,0),new E(-1,0,0),new E(0,1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1)],ix=[new E(0,-1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1),new E(0,-1,0),new E(0,-1,0)],xh=new Ke,Sa=new E,ko=new E;function nx(s,t,e){let i=new Kr;const n=new Ct,a=new Ct,r=new ai,o=new xp,l=new yp,c={},u=e.maxTextureSize,h={[vs]:nn,[nn]:vs,[tn]:tn},d=new Vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:jv,fragmentShader:tx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new yi;p.setAttribute("position",new ui(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new wt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Lr;let g=this.type;this.render=function(T,v,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===gd&&(oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Lr);const I=s.getRenderTarget(),D=s.getActiveCubeFace(),N=s.getActiveMipmapLevel(),k=s.state;k.setBlending(na),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);const U=g!==this.type;U&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(q=>q.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,q=T.length;P<q;P++){const J=T[P],z=J.shadow;if(z===void 0){oe("WebGLShadowMap:",J,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);const Q=z.getFrameExtents();n.multiply(Q),a.copy(z.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(a.x=Math.floor(u/Q.x),n.x=a.x*Q.x,z.mapSize.x=a.x),n.y>u&&(a.y=Math.floor(u/Q.y),n.y=a.y*Q.y,z.mapSize.y=a.y));const V=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=V,z.map===null||U===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Ta){if(J.isPointLight){oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new zn(n.x,n.y,{format:Rs,type:Hn,minFilter:en,magFilter:en,generateMipmaps:!1}),z.map.texture.name=J.name+".shadowMap",z.map.depthTexture=new oa(n.x,n.y,kn),z.map.depthTexture.name=J.name+".shadowMapDepth",z.map.depthTexture.format=xs,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ki,z.map.depthTexture.magFilter=ki}else J.isPointLight?(z.map=new nc(n.x),z.map.depthTexture=new _u(n.x,Gn)):(z.map=new zn(n.x,n.y),z.map.depthTexture=new oa(n.x,n.y,Gn)),z.map.depthTexture.name=J.name+".shadowMap",z.map.depthTexture.format=xs,this.type===Lr?(z.map.depthTexture.compareFunction=V?cu:lu,z.map.depthTexture.minFilter=en,z.map.depthTexture.magFilter=en):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ki,z.map.depthTexture.magFilter=ki);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);const G=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();J.isPointLight!==!0&&z.updateMatrices(J,_);const $=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:_.layers;for(let ft=0;ft<G;ft++){const Ht=z.getCamera(ft);if(J.isPointLight){const Z=z.camera,vt=z.matrix,_t=J.distance||Z.far;_t!==Z.far&&(Z.far=_t,Z.updateProjectionMatrix()),Sa.setFromMatrixPosition(J.matrixWorld),Z.position.copy(Sa),ko.copy(Z.position),ko.add(ex[ft]),Z.up.copy(ix[ft]),Z.lookAt(ko),Z.updateMatrixWorld(),vt.makeTranslation(-Sa.x,-Sa.y,-Sa.z),xh.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),z._frustum.setFromProjectionMatrix(xh,Z.coordinateSystem,Z.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,ft),s.clear();else{ft===0&&(s.setRenderTarget(z.map),s.clear());const Z=z.getViewport(ft);r.set(a.x*Z.x,a.y*Z.y,a.x*Z.z,a.y*Z.w),k.viewport(r)}i=z.getFrustum(ft),y(v,_,Ht,J,$,this.type)}z.isPointLightShadow!==!0&&this.type===Ta&&M(z,_),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(I,D,N)};function M(T,v){const _=t.update(x);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new zn(n.x,n.y,{format:Rs,type:Hn}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(v,null,_,d,x,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(v,null,_,f,x,null)}function S(T,v,_,I){let D=null;const N=_.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(N!==void 0)D=N;else if(D=_.isPointLight===!0?l:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const k=D.uuid,U=v.uuid;let P=c[k];P===void 0&&(P={},c[k]=P);let q=P[U];q===void 0&&(q=D.clone(),P[U]=q,v.addEventListener("dispose",w)),D=q}if(D.visible=v.visible,D.wireframe=v.wireframe,I===Ta?D.side=v.shadowSide!==null?v.shadowSide:v.side:D.side=v.shadowSide!==null?v.shadowSide:h[v.side],D.alphaMap=v.alphaMap,D.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,D.map=v.map,D.clipShadows=v.clipShadows,D.clippingPlanes=v.clippingPlanes,D.clipIntersection=v.clipIntersection,D.displacementMap=v.displacementMap,D.displacementScale=v.displacementScale,D.displacementBias=v.displacementBias,D.wireframeLinewidth=v.wireframeLinewidth,D.linewidth=v.linewidth,_.isPointLight===!0&&D.isMeshDistanceMaterial===!0){const k=s.properties.get(D);k.light=_}return D}function y(T,v,_,I,D,N){if(T.visible===!1)return;if(T.layers.test(D)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&N===Ta)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,T.matrixWorld);const P=t.update(T),q=T.material;if(Array.isArray(q)){const J=P.groups;for(let z=0,Q=J.length;z<Q;z++){const V=J[z],G=q[V.materialIndex];if(G&&G.visible){const $=S(T,G,I,N);T.onBeforeShadow(s,T,v,_,P,$,V),s.renderBufferDirect(_,null,P,$,T,V),T.onAfterShadow(s,T,v,_,P,$,V)}}}else if(q.visible){const J=S(T,q,I,N);T.onBeforeShadow(s,T,v,_,P,J,null),s.renderBufferDirect(_,null,P,J,T,null),T.onAfterShadow(s,T,v,_,P,J,null)}}const U=T.children;for(let P=0,q=U.length;P<q;P++)y(U[P],v,_,I,D,N)}function w(T){T.target.removeEventListener("dispose",w);for(const _ in c){const I=c[_],D=T.target.uuid;D in I&&(I[D].dispose(),delete I[D])}}}function sx(s,t){function e(){let F=!1;const nt=new ai;let j=null;const dt=new ai(0,0,0,0);return{setMask:function(mt){j!==mt&&!F&&(s.colorMask(mt,mt,mt,mt),j=mt)},setLocked:function(mt){F=mt},setClear:function(mt,xt,Wt,$t,ct){ct===!0&&(mt*=$t,xt*=$t,Wt*=$t),nt.set(mt,xt,Wt,$t),dt.equals(nt)===!1&&(s.clearColor(mt,xt,Wt,$t),dt.copy(nt))},reset:function(){F=!1,j=null,dt.set(-1,0,0,0)}}}function i(){let F=!1,nt=!1,j=null,dt=null,mt=null;return{setReversed:function(xt){if(nt!==xt){const Wt=t.get("EXT_clip_control");xt?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT),nt=xt;const $t=mt;mt=null,this.setClear($t)}},getReversed:function(){return nt},setTest:function(xt){xt?bt(s.DEPTH_TEST):Xt(s.DEPTH_TEST)},setMask:function(xt){j!==xt&&!F&&(s.depthMask(xt),j=xt)},setFunc:function(xt){if(nt&&(xt=$d[xt]),dt!==xt){switch(xt){case Wo:s.depthFunc(s.NEVER);break;case Xo:s.depthFunc(s.ALWAYS);break;case Yo:s.depthFunc(s.LESS);break;case Ba:s.depthFunc(s.LEQUAL);break;case qo:s.depthFunc(s.EQUAL);break;case Zo:s.depthFunc(s.GEQUAL);break;case $o:s.depthFunc(s.GREATER);break;case Ko:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}dt=xt}},setLocked:function(xt){F=xt},setClear:function(xt){mt!==xt&&(mt=xt,nt&&(xt=1-xt),s.clearDepth(xt))},reset:function(){F=!1,j=null,dt=null,mt=null,nt=!1}}}function n(){let F=!1,nt=null,j=null,dt=null,mt=null,xt=null,Wt=null,$t=null,ct=null;return{setTest:function(Vt){F||(Vt?bt(s.STENCIL_TEST):Xt(s.STENCIL_TEST))},setMask:function(Vt){nt!==Vt&&!F&&(s.stencilMask(Vt),nt=Vt)},setFunc:function(Vt,te,Pt){(j!==Vt||dt!==te||mt!==Pt)&&(s.stencilFunc(Vt,te,Pt),j=Vt,dt=te,mt=Pt)},setOp:function(Vt,te,Pt){(xt!==Vt||Wt!==te||$t!==Pt)&&(s.stencilOp(Vt,te,Pt),xt=Vt,Wt=te,$t=Pt)},setLocked:function(Vt){F=Vt},setClear:function(Vt){ct!==Vt&&(s.clearStencil(Vt),ct=Vt)},reset:function(){F=!1,nt=null,j=null,dt=null,mt=null,xt=null,Wt=null,$t=null,ct=null}}}const a=new e,r=new i,o=new n;let l={};const c=new WeakMap;let u={},h={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,S=null,y=null,w=null,T=null,v=null,_=new Yt(0,0,0),I=0,D=!1,N=null,k=null,U=null,P=null,q=null;const J=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,Q=0;const V=s.getParameter(s.VERSION);V.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(V)[1]),z=Q>=1):V.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),z=Q>=2);let G=null,$={};const ft=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),Z=new ai().fromArray(ft),vt=new ai().fromArray(Ht);function _t(F,nt,j,dt){const mt=new Uint8Array(4),xt=s.createTexture();s.bindTexture(F,xt),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Wt=0;Wt<j;Wt++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(nt,0,s.RGBA,1,1,dt,0,s.RGBA,s.UNSIGNED_BYTE,mt):s.texImage2D(nt+Wt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,mt);return xt}const Ut={};Ut[s.TEXTURE_2D]=_t(s.TEXTURE_2D,s.TEXTURE_2D,1),Ut[s.TEXTURE_CUBE_MAP]=_t(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ut[s.TEXTURE_2D_ARRAY]=_t(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ut[s.TEXTURE_3D]=_t(s.TEXTURE_3D,s.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),bt(s.DEPTH_TEST),r.setFunc(Ba),Qe(!1),_e(fc),bt(s.CULL_FACE),Ge(na);function bt(F){u[F]!==!0&&(s.enable(F),u[F]=!0)}function Xt(F){u[F]!==!1&&(s.disable(F),u[F]=!1)}function Fe(F,nt){return d[F]!==nt?(s.bindFramebuffer(F,nt),d[F]=nt,F===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=nt),F===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=nt),!0):!1}function Et(F,nt){let j=p,dt=!1;if(F){j=f.get(nt),j===void 0&&(j=[],f.set(nt,j));const mt=F.textures;if(j.length!==mt.length||j[0]!==s.COLOR_ATTACHMENT0){for(let xt=0,Wt=mt.length;xt<Wt;xt++)j[xt]=s.COLOR_ATTACHMENT0+xt;j.length=mt.length,dt=!0}}else j[0]!==s.BACK&&(j[0]=s.BACK,dt=!0);dt&&s.drawBuffers(j)}function fe(F){return x!==F?(s.useProgram(F),x=F,!0):!1}const ge={[ta]:s.FUNC_ADD,[xd]:s.FUNC_SUBTRACT,[yd]:s.FUNC_REVERSE_SUBTRACT};ge[Md]=s.MIN,ge[_d]=s.MAX;const ne={[Sd]:s.ZERO,[bd]:s.ONE,[wd]:s.SRC_COLOR,[Wh]:s.SRC_ALPHA,[Rd]:s.SRC_ALPHA_SATURATE,[Cd]:s.DST_COLOR,[Td]:s.DST_ALPHA,[Ad]:s.ONE_MINUS_SRC_COLOR,[Xh]:s.ONE_MINUS_SRC_ALPHA,[Pd]:s.ONE_MINUS_DST_COLOR,[Ed]:s.ONE_MINUS_DST_ALPHA,[Dd]:s.CONSTANT_COLOR,[Ld]:s.ONE_MINUS_CONSTANT_COLOR,[Id]:s.CONSTANT_ALPHA,[Fd]:s.ONE_MINUS_CONSTANT_ALPHA};function Ge(F,nt,j,dt,mt,xt,Wt,$t,ct,Vt){if(F===na){m===!0&&(Xt(s.BLEND),m=!1);return}if(m===!1&&(bt(s.BLEND),m=!0),F!==vd){if(F!==g||Vt!==D){if((M!==ta||w!==ta)&&(s.blendEquation(s.FUNC_ADD),M=ta,w=ta),Vt)switch(F){case Ra:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pc:s.blendFunc(s.ONE,s.ONE);break;case mc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case gc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Re("WebGLState: Invalid blending: ",F);break}else switch(F){case Ra:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pc:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case mc:Re("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gc:Re("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Re("WebGLState: Invalid blending: ",F);break}S=null,y=null,T=null,v=null,_.set(0,0,0),I=0,g=F,D=Vt}return}mt=mt||nt,xt=xt||j,Wt=Wt||dt,(nt!==M||mt!==w)&&(s.blendEquationSeparate(ge[nt],ge[mt]),M=nt,w=mt),(j!==S||dt!==y||xt!==T||Wt!==v)&&(s.blendFuncSeparate(ne[j],ne[dt],ne[xt],ne[Wt]),S=j,y=dt,T=xt,v=Wt),($t.equals(_)===!1||ct!==I)&&(s.blendColor($t.r,$t.g,$t.b,ct),_.copy($t),I=ct),g=F,D=!1}function Pe(F,nt){F.side===tn?Xt(s.CULL_FACE):bt(s.CULL_FACE);let j=F.side===nn;nt&&(j=!j),Qe(j),F.blending===Ra&&F.transparent===!1?Ge(na):Ge(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),r.setFunc(F.depthFunc),r.setTest(F.depthTest),r.setMask(F.depthWrite),a.setMask(F.colorWrite);const dt=F.stencilWrite;o.setTest(dt),dt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),je(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?bt(s.SAMPLE_ALPHA_TO_COVERAGE):Xt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Qe(F){N!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),N=F)}function _e(F){F!==pd?(bt(s.CULL_FACE),F!==k&&(F===fc?s.cullFace(s.BACK):F===md?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Xt(s.CULL_FACE),k=F}function Ei(F){F!==U&&(z&&s.lineWidth(F),U=F)}function je(F,nt,j){F?(bt(s.POLYGON_OFFSET_FILL),(P!==nt||q!==j)&&(P=nt,q=j,r.getReversed()&&(nt=-nt,j=-j),s.polygonOffset(nt,j))):Xt(s.POLYGON_OFFSET_FILL)}function Mi(F){F?bt(s.SCISSOR_TEST):Xt(s.SCISSOR_TEST)}function _i(F){F===void 0&&(F=s.TEXTURE0+J-1),G!==F&&(s.activeTexture(F),G=F)}function Li(F,nt,j){j===void 0&&(G===null?j=s.TEXTURE0+J-1:j=G);let dt=$[j];dt===void 0&&(dt={type:void 0,texture:void 0},$[j]=dt),(dt.type!==F||dt.texture!==nt)&&(G!==j&&(s.activeTexture(j),G=j),s.bindTexture(F,nt||Ut[F]),dt.type=F,dt.texture=nt)}function B(){const F=$[G];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Si(){try{s.compressedTexImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function Xe(){try{s.compressedTexImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function jt(){try{s.texSubImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function ut(){try{s.texSubImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function De(){try{s.compressedTexSubImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function Nt(){try{s.compressedTexSubImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function Jt(){try{s.texStorage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function R(){try{s.texStorage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function b(){try{s.texImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function X(){try{s.texImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function lt(F){return h[F]!==void 0?h[F]:s.getParameter(F)}function st(F,nt){h[F]!==nt&&(s.pixelStorei(F,nt),h[F]=nt)}function gt(F){Z.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),Z.copy(F))}function St(F){vt.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),vt.copy(F))}function et(F,nt){let j=c.get(nt);j===void 0&&(j=new WeakMap,c.set(nt,j));let dt=j.get(F);dt===void 0&&(dt=s.getUniformBlockIndex(nt,F.name),s.uniformBlockBinding(nt,dt,dt),j.set(F,dt))}function it(F,nt,j){const mt=c.get(nt).get(F);l[mt]!==j&&(s.bindBufferBase(s.UNIFORM_BUFFER,mt,j),l[mt]=j)}function pt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},h={},G=null,$={},d={},l={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,S=null,y=null,w=null,T=null,v=null,_=new Yt(0,0,0),I=0,D=!1,N=null,k=null,U=null,P=null,q=null,Z.set(0,0,s.canvas.width,s.canvas.height),vt.set(0,0,s.canvas.width,s.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:bt,disable:Xt,bindFramebuffer:Fe,drawBuffers:Et,useProgram:fe,setBlending:Ge,setMaterial:Pe,setFlipSided:Qe,setCullFace:_e,setLineWidth:Ei,setPolygonOffset:je,setScissorTest:Mi,activeTexture:_i,bindTexture:Li,unbindTexture:B,compressedTexImage2D:Si,compressedTexImage3D:Xe,texImage2D:b,texImage3D:X,pixelStorei:st,getParameter:lt,updateUBOMapping:et,uniformBlockBinding:it,texStorage2D:Jt,texStorage3D:R,texSubImage2D:jt,texSubImage3D:ut,compressedTexSubImage2D:De,compressedTexSubImage3D:Nt,scissor:gt,viewport:St,reset:pt}}function ax(s,t,e,i,n,a,r){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ct,u=new WeakMap,h=new Set;let d;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(R=>p.delete(R));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,b){return m?new OffscreenCanvas(R,b):qr("canvas")}function M(R,b,X){let lt=1;const st=Jt(R);if((st.width>X||st.height>X)&&(lt=X/Math.max(st.width,st.height)),lt<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const gt=Math.floor(lt*st.width),St=Math.floor(lt*st.height);d===void 0&&(d=g(gt,St));const et=b?g(gt,St):d;return et.width=gt,et.height=St,et.getContext("2d").drawImage(R,0,0,gt,St),oe("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+gt+"x"+St+")."),et}else return"data"in R&&oe("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),R;return R}function S(R){return R.generateMipmaps}function y(R){s.generateMipmap(R)}function w(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function T(R,b,X,lt,st,gt=!1){if(R!==null){if(s[R]!==void 0)return s[R];oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let St;lt&&(St=t.get("EXT_texture_norm16"),St||oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let et=b;if(b===s.RED&&(X===s.FLOAT&&(et=s.R32F),X===s.HALF_FLOAT&&(et=s.R16F),X===s.UNSIGNED_BYTE&&(et=s.R8),X===s.UNSIGNED_SHORT&&St&&(et=St.R16_EXT),X===s.SHORT&&St&&(et=St.R16_SNORM_EXT)),b===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(et=s.R8UI),X===s.UNSIGNED_SHORT&&(et=s.R16UI),X===s.UNSIGNED_INT&&(et=s.R32UI),X===s.BYTE&&(et=s.R8I),X===s.SHORT&&(et=s.R16I),X===s.INT&&(et=s.R32I)),b===s.RG&&(X===s.FLOAT&&(et=s.RG32F),X===s.HALF_FLOAT&&(et=s.RG16F),X===s.UNSIGNED_BYTE&&(et=s.RG8),X===s.UNSIGNED_SHORT&&St&&(et=St.RG16_EXT),X===s.SHORT&&St&&(et=St.RG16_SNORM_EXT)),b===s.RG_INTEGER&&(X===s.UNSIGNED_BYTE&&(et=s.RG8UI),X===s.UNSIGNED_SHORT&&(et=s.RG16UI),X===s.UNSIGNED_INT&&(et=s.RG32UI),X===s.BYTE&&(et=s.RG8I),X===s.SHORT&&(et=s.RG16I),X===s.INT&&(et=s.RG32I)),b===s.RGB_INTEGER&&(X===s.UNSIGNED_BYTE&&(et=s.RGB8UI),X===s.UNSIGNED_SHORT&&(et=s.RGB16UI),X===s.UNSIGNED_INT&&(et=s.RGB32UI),X===s.BYTE&&(et=s.RGB8I),X===s.SHORT&&(et=s.RGB16I),X===s.INT&&(et=s.RGB32I)),b===s.RGBA_INTEGER&&(X===s.UNSIGNED_BYTE&&(et=s.RGBA8UI),X===s.UNSIGNED_SHORT&&(et=s.RGBA16UI),X===s.UNSIGNED_INT&&(et=s.RGBA32UI),X===s.BYTE&&(et=s.RGBA8I),X===s.SHORT&&(et=s.RGBA16I),X===s.INT&&(et=s.RGBA32I)),b===s.RGB&&(X===s.UNSIGNED_SHORT&&St&&(et=St.RGB16_EXT),X===s.SHORT&&St&&(et=St.RGB16_SNORM_EXT),X===s.UNSIGNED_INT_5_9_9_9_REV&&(et=s.RGB9_E5),X===s.UNSIGNED_INT_10F_11F_11F_REV&&(et=s.R11F_G11F_B10F)),b===s.RGBA){const it=gt?Xr:Ce.getTransfer(st);X===s.FLOAT&&(et=s.RGBA32F),X===s.HALF_FLOAT&&(et=s.RGBA16F),X===s.UNSIGNED_BYTE&&(et=it===Ye?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT&&St&&(et=St.RGBA16_EXT),X===s.SHORT&&St&&(et=St.RGBA16_SNORM_EXT),X===s.UNSIGNED_SHORT_4_4_4_4&&(et=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(et=s.RGB5_A1)}return(et===s.R16F||et===s.R32F||et===s.RG16F||et===s.RG32F||et===s.RGBA16F||et===s.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function v(R,b){let X;return R?b===null||b===Gn||b===ra?X=s.DEPTH24_STENCIL8:b===kn?X=s.DEPTH32F_STENCIL8:b===Ga&&(X=s.DEPTH24_STENCIL8,oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Gn||b===ra?X=s.DEPTH_COMPONENT24:b===kn?X=s.DEPTH_COMPONENT32F:b===Ga&&(X=s.DEPTH_COMPONENT16),X}function _(R,b){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==ki&&R.minFilter!==en?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function I(R){const b=new WeakRef(R);i.get(R).__ref=b,p.add(b),x.register(R,b,b)}function D(R){const b=i.get(R).__ref;b!==void 0&&(p.delete(b),x.unregister(b))}function N(R){U(R.target)}function k(R){P(R.target)}function U(R){R.removeEventListener("dispose",N),D(R),J(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&h.delete(R)}function P(R){R.removeEventListener("dispose",k),D(R),Q(R)}function q(){for(const R of p){const b=R.deref();b!==void 0&&(b.isRenderTarget===!0?P(b):U(b))}p.clear(),h.clear()}function J(R){const b=i.get(R);if(b.__webglInit===void 0)return;const X=R.source,lt=f.get(X);if(lt){const st=lt[b.__cacheKey];st.usedTimes--,st.usedTimes===0&&z(R),Object.keys(lt).length===0&&f.delete(X)}i.remove(R)}function z(R){const b=i.get(R);s.deleteTexture(b.__webglTexture);const X=R.source,lt=f.get(X);delete lt[b.__cacheKey],r.memory.textures--}function Q(R){const b=i.get(R);b.__depthDisposeCallback&&b.__depthDisposeCallback();const X=R.depthTexture;if(X&&X.renderTarget===R&&U(X),R.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(b.__webglFramebuffer[st]))for(let gt=0;gt<b.__webglFramebuffer[st].length;gt++)s.deleteFramebuffer(b.__webglFramebuffer[st][gt]);else s.deleteFramebuffer(b.__webglFramebuffer[st]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[st])}else{if(Array.isArray(b.__webglFramebuffer))for(let st=0;st<b.__webglFramebuffer.length;st++)s.deleteFramebuffer(b.__webglFramebuffer[st]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let st=0;st<b.__webglColorRenderbuffer.length;st++)b.__webglColorRenderbuffer[st]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[st]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const lt=R.textures;for(let st=0,gt=lt.length;st<gt;st++){const St=i.get(lt[st]);St.__webglTexture&&(s.deleteTexture(St.__webglTexture),r.memory.textures--),i.remove(lt[st])}i.remove(R)}let V=0;function G(){V=0}function $(){return V}function ft(R){V=R}function Ht(){const R=V;return R>=n.maxTextures&&oe("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),V+=1,R}function Z(R){const b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.mipmapsAutoUpdate),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function vt(R,b){const X=i.get(R);if(R.isVideoTexture&&De(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&X.__version!==R.version){const lt=R.image;if(lt===null)oe("WebGLRenderer: Texture marked for update but no image data found.");else if(lt.complete===!1)oe("WebGLRenderer: Texture marked for update but image is incomplete");else{Pe(X,R,b);return}}else R.isExternalTexture&&(X.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+b)}function _t(R,b){const X=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&X.__version!==R.version){Pe(X,R,b);return}else R.isExternalTexture&&(X.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+b)}function Ut(R,b){const X=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&X.__version!==R.version){Pe(X,R,b);return}e.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+b)}function bt(R,b){const X=i.get(R);if(R.version>0&&X.__version!==R.version){Qe(X,R,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+b)}const Xt={[Jo]:s.REPEAT,[ts]:s.CLAMP_TO_EDGE,[Qo]:s.MIRRORED_REPEAT},Fe={[ki]:s.NEAREST,[kd]:s.NEAREST_MIPMAP_NEAREST,[Ja]:s.NEAREST_MIPMAP_LINEAR,[en]:s.LINEAR,[co]:s.LINEAR_MIPMAP_NEAREST,[ps]:s.LINEAR_MIPMAP_LINEAR},Et={[Gd]:s.NEVER,[hu]:s.ALWAYS,[Hd]:s.LESS,[lu]:s.LEQUAL,[Vd]:s.EQUAL,[cu]:s.GEQUAL,[Wd]:s.GREATER,[Xd]:s.NOTEQUAL};function fe(R,b){if(b.type===kn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===en||b.magFilter===co||b.magFilter===Ja||b.magFilter===ps||b.minFilter===en||b.minFilter===co||b.minFilter===Ja||b.minFilter===ps)&&oe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,Xt[b.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Xt[b.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Xt[b.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,Fe[b.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,Fe[b.minFilter]),b.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Et[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===ki||b.minFilter!==Ja&&b.minFilter!==ps||b.type===kn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,n.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function ge(R,b){let X=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",N),I(b));const lt=b.source;let st=f.get(lt);st===void 0&&(st={},f.set(lt,st));const gt=Z(b);if(gt!==R.__cacheKey){st[gt]===void 0&&(st[gt]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,X=!0),st[gt].usedTimes++;const St=st[R.__cacheKey];St!==void 0&&(st[R.__cacheKey].usedTimes--,St.usedTimes===0&&z(b)),R.__cacheKey=gt,R.__webglTexture=st[gt].texture}return X}function ne(R,b,X){return Math.floor(Math.floor(R/X)/b)}function Ge(R,b,X,lt){const gt=R.updateRanges;if(gt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,b.width,b.height,X,lt,b.data);else{gt.sort((F,nt)=>F.start-nt.start);let St=0;for(let F=1;F<gt.length;F++){const nt=gt[St],j=gt[F],dt=nt.start+nt.count,mt=ne(j.start,b.width,4),xt=ne(nt.start,b.width,4);j.start<=dt+1&&mt===xt&&ne(j.start+j.count-1,b.width,4)===mt?nt.count=Math.max(nt.count,j.start+j.count-nt.start):(++St,gt[St]=j)}gt.length=St+1;const et=e.getParameter(s.UNPACK_ROW_LENGTH),it=e.getParameter(s.UNPACK_SKIP_PIXELS),pt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,b.width);for(let F=0,nt=gt.length;F<nt;F++){const j=gt[F],dt=Math.floor(j.start/4),mt=Math.ceil(j.count/4),xt=dt%b.width,Wt=Math.floor(dt/b.width),$t=mt,ct=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,xt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Wt),e.texSubImage2D(s.TEXTURE_2D,0,xt,Wt,$t,ct,X,lt,b.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,et),e.pixelStorei(s.UNPACK_SKIP_PIXELS,it),e.pixelStorei(s.UNPACK_SKIP_ROWS,pt)}}function Pe(R,b,X){let lt=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(lt=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(lt=s.TEXTURE_3D);const st=ge(R,b),gt=b.source;e.bindTexture(lt,R.__webglTexture,s.TEXTURE0+X);const St=i.get(gt);if(gt.version!==St.__version||st===!0){if(e.activeTexture(s.TEXTURE0+X),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const ct=Ce.getPrimaries(Ce.workingColorSpace),Vt=b.colorSpace===fs?null:Ce.getPrimaries(b.colorSpace),te=b.colorSpace===fs||ct===Vt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,te)}e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment);let it=M(b.image,!1,n.maxTextureSize);it=Nt(b,it);const pt=a.convert(b.format,b.colorSpace),F=a.convert(b.type);let nt=T(b.internalFormat,pt,F,b.normalized,b.colorSpace,b.isVideoTexture);fe(lt,b);let j;const dt=b.mipmaps,mt=b.isVideoTexture!==!0,xt=St.__version===void 0||st===!0,Wt=gt.dataReady,$t=_(b,it);if(b.isDepthTexture)nt=v(b.format===ms,b.type),xt&&(mt?e.texStorage2D(s.TEXTURE_2D,1,nt,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,pt,F,null));else if(b.isDataTexture)if(dt.length>0){mt&&xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,dt[0].width,dt[0].height);for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],mt?Wt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,pt,F,j.data):e.texImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,pt,F,j.data);b.generateMipmaps=!1}else mt?(xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,it.width,it.height),Wt&&Ge(b,it,pt,F)):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,pt,F,it.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){mt&&xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,$t,nt,dt[0].width,dt[0].height,it.depth);for(let ct=0,Vt=dt.length;ct<Vt;ct++)if(j=dt[ct],b.format!==On)if(pt!==null)if(mt){if(Wt)if(b.layerUpdates.size>0){const te=Jc(j.width,j.height,b.format,b.type);for(const Pt of b.layerUpdates){const ee=j.data.subarray(Pt*te/j.data.BYTES_PER_ELEMENT,(Pt+1)*te/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,Pt,j.width,j.height,1,pt,ee)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,0,j.width,j.height,it.depth,pt,j.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ct,nt,j.width,j.height,it.depth,0,j.data,0,0);else oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else mt?Wt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,0,j.width,j.height,it.depth,pt,F,j.data):e.texImage3D(s.TEXTURE_2D_ARRAY,ct,nt,j.width,j.height,it.depth,0,pt,F,j.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{mt&&xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,dt[0].width,dt[0].height);for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],b.format!==On?pt!==null?mt?Wt&&e.compressedTexSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,pt,j.data):e.compressedTexImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,j.data):oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):mt?Wt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,pt,F,j.data):e.texImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,pt,F,j.data)}else if(b.isDataArrayTexture)if(mt){if(xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,$t,nt,it.width,it.height,it.depth),Wt)if(b.layerUpdates.size>0){const ct=Jc(it.width,it.height,b.format,b.type);for(const Vt of b.layerUpdates){const te=it.data.subarray(Vt*ct/it.data.BYTES_PER_ELEMENT,(Vt+1)*ct/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Vt,it.width,it.height,1,pt,F,te)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,pt,F,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,nt,it.width,it.height,it.depth,0,pt,F,it.data);else if(b.isData3DTexture)mt?(xt&&e.texStorage3D(s.TEXTURE_3D,$t,nt,it.width,it.height,it.depth),Wt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,pt,F,it.data)):e.texImage3D(s.TEXTURE_3D,0,nt,it.width,it.height,it.depth,0,pt,F,it.data);else if(b.isFramebufferTexture){if(xt)if(mt)e.texStorage2D(s.TEXTURE_2D,$t,nt,it.width,it.height);else{let ct=it.width,Vt=it.height;for(let te=0;te<$t;te++)e.texImage2D(s.TEXTURE_2D,te,nt,ct,Vt,0,pt,F,null),ct>>=1,Vt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in s){const ct=s.canvas;if(ct.hasAttribute("layoutsubtree")||ct.setAttribute("layoutsubtree","true"),it.parentNode!==ct){ct.appendChild(it),h.add(b),ct.onpaint=Vt=>{const te=Vt.changedElements;for(const Pt of h)te.includes(Pt.image)&&(Pt.needsUpdate=!0)},ct.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,it);else{const te=s.RGBA,Pt=s.RGBA,ee=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,te,Pt,ee,it)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(dt.length>0){if(mt&&xt){const ct=Jt(dt[0]);e.texStorage2D(s.TEXTURE_2D,$t,nt,ct.width,ct.height)}for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],mt?Wt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,pt,F,j):e.texImage2D(s.TEXTURE_2D,ct,nt,pt,F,j);b.generateMipmaps=!1}else if(mt){if(xt){const ct=Jt(it);e.texStorage2D(s.TEXTURE_2D,$t,nt,ct.width,ct.height)}Wt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,pt,F,it)}else e.texImage2D(s.TEXTURE_2D,0,nt,pt,F,it);S(b)&&b.mipmapsAutoUpdate===!0&&y(lt),St.__version=gt.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function Qe(R,b,X){if(b.image.length!==6)return;const lt=ge(R,b),st=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+X);const gt=i.get(st);if(st.version!==gt.__version||lt===!0){e.activeTexture(s.TEXTURE0+X);const St=Ce.getPrimaries(Ce.workingColorSpace),et=b.colorSpace===fs?null:Ce.getPrimaries(b.colorSpace),it=b.colorSpace===fs||St===et?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);const pt=b.isCompressedTexture||b.image[0].isCompressedTexture,F=b.image[0]&&b.image[0].isDataTexture,nt=[];for(let Pt=0;Pt<6;Pt++)!pt&&!F?nt[Pt]=M(b.image[Pt],!0,n.maxCubemapSize):nt[Pt]=F?b.image[Pt].image:b.image[Pt],nt[Pt]=Nt(b,nt[Pt]);const j=nt[0],dt=a.convert(b.format,b.colorSpace),mt=a.convert(b.type);let xt=T(b.internalFormat,dt,mt,b.normalized,b.colorSpace);const Wt=b.isVideoTexture!==!0,$t=gt.__version===void 0||lt===!0,ct=st.dataReady;let Vt=_(b,j);fe(s.TEXTURE_CUBE_MAP,b);let te;if(b.isDepthTexture){if(xt=v(b.format===ms,b.type),$t)if(Wt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,xt,j.width,j.height);else for(let Pt=0;Pt<6;Pt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,xt,j.width,j.height,0,dt,mt,null)}else if(pt){Wt&&$t&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Vt,xt,j.width,j.height);for(let Pt=0;Pt<6;Pt++){te=nt[Pt].mipmaps;for(let ee=0;ee<te.length;ee++){const Se=te[ee];b.format!==On?dt!==null?Wt?ct&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee,0,0,Se.width,Se.height,dt,Se.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee,xt,Se.width,Se.height,0,Se.data):oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee,0,0,Se.width,Se.height,dt,mt,Se.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee,xt,Se.width,Se.height,0,dt,mt,Se.data)}}}else{if(te=b.mipmaps,Wt&&$t){te.length>0&&Vt++;const Pt=Jt(nt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Vt,xt,Pt.width,Pt.height)}for(let Pt=0;Pt<6;Pt++)if(F){Wt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,nt[Pt].width,nt[Pt].height,dt,mt,nt[Pt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,xt,nt[Pt].width,nt[Pt].height,0,dt,mt,nt[Pt].data);for(let ee=0;ee<te.length;ee++){const Zi=te[ee].image[Pt].image;Wt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee+1,0,0,Zi.width,Zi.height,dt,mt,Zi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee+1,xt,Zi.width,Zi.height,0,dt,mt,Zi.data)}}else{Wt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,dt,mt,nt[Pt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,xt,dt,mt,nt[Pt]);for(let ee=0;ee<te.length;ee++){const Se=te[ee];Wt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee+1,0,0,dt,mt,Se.image[Pt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ee+1,xt,dt,mt,Se.image[Pt])}}}S(b)&&b.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),gt.__version=st.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function _e(R,b,X,lt,st,gt){const St=a.convert(X.format,X.colorSpace),et=a.convert(X.type),it=T(X.internalFormat,St,et,X.normalized,X.colorSpace),pt=i.get(b),F=i.get(X);if(F.__renderTarget=b,!pt.__hasExternalTextures){const nt=Math.max(1,b.width>>gt),j=Math.max(1,b.height>>gt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,gt,it,nt,j,b.depth,0,St,et,null):e.texImage2D(st,gt,it,nt,j,0,St,et,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,st,F.__webglTexture,0,jt(b)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,lt,st,F.__webglTexture,gt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ei(R,b,X){if(s.bindRenderbuffer(s.RENDERBUFFER,R),b.depthBuffer){const lt=b.depthTexture,st=lt&&lt.isDepthTexture?lt.type:null,gt=v(b.stencilBuffer,st),St=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ut(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,jt(b),gt,b.width,b.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,jt(b),gt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,gt,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,St,s.RENDERBUFFER,R)}else{const lt=b.textures;for(let st=0;st<lt.length;st++){const gt=lt[st],St=a.convert(gt.format,gt.colorSpace),et=a.convert(gt.type),it=T(gt.internalFormat,St,et,gt.normalized,gt.colorSpace);ut(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,jt(b),it,b.width,b.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,jt(b),it,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,it,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function je(R,b,X){const lt=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const st=i.get(b.depthTexture);st.__renderTarget=b;const gt=lt?b.depthTexture.image[0]:b.depthTexture.image;(!st.__webglTexture||gt.width!==b.width||gt.height!==b.height)&&(gt.width=b.width,gt.height=b.height,b.depthTexture.needsUpdate=!0),lt?bt(b.depthTexture,0):vt(b.depthTexture,0);const St=st.__webglTexture,et=jt(b),it=lt?s.TEXTURE_CUBE_MAP_POSITIVE_X+X:s.TEXTURE_2D,pt=b.depthTexture.format===ms?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(b.depthTexture.format===xs)ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,pt,it,St,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,pt,it,St,0);else if(b.depthTexture.format===ms)ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,pt,it,St,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,pt,it,St,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mi(R){const b=i.get(R),X=R.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==R.depthTexture){const lt=R.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),lt){const st=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,lt.removeEventListener("dispose",st)};lt.addEventListener("dispose",st),b.__depthDisposeCallback=st}b.__boundDepthTexture=lt}if(R.depthTexture&&!b.__autoAllocateDepthBuffer)if(X)for(let lt=0;lt<6;lt++)je(b.__webglFramebuffer[lt],R,lt);else R.texture.mipmaps.length>0?je(b.__webglFramebuffer[0],R,0):je(b.__webglFramebuffer,R,0);else if(X){b.__webglDepthbuffer=[];for(let lt=0;lt<6;lt++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[lt]),b.__webglDepthbuffer[lt]===void 0)b.__webglDepthbuffer[lt]=s.createRenderbuffer(),Ei(b.__webglDepthbuffer[lt],R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=b.__webglDepthbuffer[lt];s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,gt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),Ei(b.__webglDepthbuffer,R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,gt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function _i(R,b,X){const lt=i.get(R);b!==void 0&&_e(lt.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&Mi(R)}function Li(R){const b=R.texture,X=i.get(R),lt=i.get(b);R.addEventListener("dispose",k),I(R);const st=R.textures,gt=R.isWebGLCubeRenderTarget===!0,St=st.length>1;if(St||(lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture()),lt.__version=b.version,r.memory.textures++),gt){X.__webglFramebuffer=[];for(let et=0;et<6;et++)if(b.mipmaps.length>0){X.__webglFramebuffer[et]=[];for(let it=0;it<b.mipmaps.length;it++)X.__webglFramebuffer[et][it]=s.createFramebuffer()}else X.__webglFramebuffer[et]=s.createFramebuffer()}else{if(b.mipmaps.length>0){X.__webglFramebuffer=[];for(let et=0;et<b.mipmaps.length;et++)X.__webglFramebuffer[et]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(St)for(let et=0,it=st.length;et<it;et++){const pt=i.get(st[et]);pt.__webglTexture===void 0&&(pt.__webglTexture=s.createTexture(),r.memory.textures++)}if(R.samples>0&&ut(R)===!1){X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let et=0;et<st.length;et++){const it=st[et];X.__webglColorRenderbuffer[et]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[et]);const pt=a.convert(it.format,it.colorSpace),F=a.convert(it.type),nt=T(it.internalFormat,pt,F,it.normalized,it.colorSpace,R.isXRRenderTarget===!0),j=jt(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,nt,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+et,s.RENDERBUFFER,X.__webglColorRenderbuffer[et])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),Ei(X.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(gt){e.bindTexture(s.TEXTURE_CUBE_MAP,lt.__webglTexture),fe(s.TEXTURE_CUBE_MAP,b);for(let et=0;et<6;et++)if(b.mipmaps.length>0)for(let it=0;it<b.mipmaps.length;it++)_e(X.__webglFramebuffer[et][it],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,it);else _e(X.__webglFramebuffer[et],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0);S(b)?y(s.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}else if(St){for(let et=0,it=st.length;et<it;et++){const pt=st[et],F=i.get(pt);let nt=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(nt=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(nt,F.__webglTexture),fe(nt,pt),_e(X.__webglFramebuffer,R,pt,s.COLOR_ATTACHMENT0+et,nt,0),S(pt)&&y(nt)}e.unbindTexture()}else{let et=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(et=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(et,lt.__webglTexture),fe(et,b),b.mipmaps.length>0)for(let it=0;it<b.mipmaps.length;it++)_e(X.__webglFramebuffer[it],R,b,s.COLOR_ATTACHMENT0,et,it);else _e(X.__webglFramebuffer,R,b,s.COLOR_ATTACHMENT0,et,0);S(b)?y(et):b.mipmaps.length>0&&s.texParameteri(et,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&Mi(R)}function B(R){const b=R.textures;for(let X=0,lt=b.length;X<lt;X++){const st=b[X];if(S(st)&&st.mipmapsAutoUpdate===!0){const gt=w(R),St=i.get(st).__webglTexture;e.bindTexture(gt,St),y(gt),e.unbindTexture()}}}const Si=[];function Xe(R){if(R.samples>0){if(ut(R)===!1){const b=R.textures,X=R.width,lt=R.height;let st=s.COLOR_BUFFER_BIT;const gt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,St=i.get(R),et=b.length>1;if(et)for(let pt=0;pt<b.length;pt++)e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let pt=0;pt<b.length;pt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),et){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,St.__webglColorRenderbuffer[pt]);const F=i.get(b[pt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,F,0)}s.blitFramebuffer(0,0,X,lt,0,0,X,lt,st,s.NEAREST),l===!0&&(Si.length=0,Si.push(s.COLOR_ATTACHMENT0+pt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Si.push(gt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Si))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),et)for(let pt=0;pt<b.length;pt++){e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,St.__webglColorRenderbuffer[pt]);const F=i.get(b[pt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,F,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const b=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function jt(R){return Math.min(n.maxSamples,R.samples)}function ut(R){const b=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function De(R){const b=r.render.frame;u.get(R)!==b&&(u.set(R,b),R.update())}function Nt(R,b){const X=R.colorSpace,lt=R.format,st=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||X!==Wr&&X!==fs&&(Ce.getTransfer(X)===Ye?(lt!==On||st!==fn)&&oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Re("WebGLTextures: Unsupported texture color space:",X)),b}function Jt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ht,this.resetTextureUnits=G,this.getTextureUnits=$,this.setTextureUnits=ft,this.setTexture2D=vt,this.setTexture2DArray=_t,this.setTexture3D=Ut,this.setTextureCube=bt,this.rebindTextures=_i,this.setupRenderTarget=Li,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=Xe,this.setupDepthRenderbuffer=Mi,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=ut,this.dispose=q}function rx(s,t){function e(i,n=fs){let a;const r=Ce.getTransfer(n);if(i===fn)return s.UNSIGNED_BYTE;if(i===Gl)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Hl)return s.UNSIGNED_SHORT_5_5_5_1;if(i===nu)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===su)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===eu)return s.BYTE;if(i===iu)return s.SHORT;if(i===Ga)return s.UNSIGNED_SHORT;if(i===zl)return s.INT;if(i===Gn)return s.UNSIGNED_INT;if(i===kn)return s.FLOAT;if(i===Hn)return s.HALF_FLOAT;if(i===au)return s.ALPHA;if(i===ru)return s.RGB;if(i===On)return s.RGBA;if(i===xs)return s.DEPTH_COMPONENT;if(i===ms)return s.DEPTH_STENCIL;if(i===ou)return s.RED;if(i===Vl)return s.RED_INTEGER;if(i===Rs)return s.RG;if(i===Wl)return s.RG_INTEGER;if(i===Xl)return s.RGBA_INTEGER;if(i===Ir||i===Fr||i===Ur||i===Nr)if(r===Ye)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Ir)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Fr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ur)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Nr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Ir)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Fr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ur)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Nr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===jo||i===tl||i===el||i===il)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===jo)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===tl)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===el)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===il)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===nl||i===sl||i===al||i===rl||i===ol||i===Hr||i===ll)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(i===nl||i===sl)return r===Ye?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===al)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(i===rl)return a.COMPRESSED_R11_EAC;if(i===ol)return a.COMPRESSED_SIGNED_R11_EAC;if(i===Hr)return a.COMPRESSED_RG11_EAC;if(i===ll)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===cl||i===hl||i===ul||i===dl||i===fl||i===pl||i===ml||i===gl||i===vl||i===xl||i===yl||i===Ml||i===_l||i===Sl)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(i===cl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===hl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ul)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===dl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===fl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===pl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ml)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===gl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===vl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===xl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===yl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ml)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===_l)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Sl)return r===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bl||i===wl||i===Al)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(i===bl)return r===Ye?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===wl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Al)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Tl||i===El||i===Vr||i===Cl)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(i===Tl)return a.COMPRESSED_RED_RGTC1_EXT;if(i===El)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Vr)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Cl)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ra?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const ox=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,lx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class cx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new Su(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Vn({vertexShader:ox,fragmentShader:lx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new wt(new jn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class hx extends Ls{constructor(t,e){super();const i=this;let n=null,a=1,r=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new cx,g={},M=e.getContextAttributes();let S=null,y=null;const w=[],T=[],v=new Ct;let _=null,I=null;const D=new Tn;D.viewport=new ai;const N=new Tn;N.viewport=new ai;const k=[D,N],U=new _p;let P=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let vt=w[Z];return vt===void 0&&(vt=new vo,w[Z]=vt),vt.getTargetRaySpace()},this.getControllerGrip=function(Z){let vt=w[Z];return vt===void 0&&(vt=new vo,w[Z]=vt),vt.getGripSpace()},this.getHand=function(Z){let vt=w[Z];return vt===void 0&&(vt=new vo,w[Z]=vt),vt.getHandSpace()};function J(Z){const vt=T.indexOf(Z.inputSource);if(vt===-1)return;const _t=w[vt];_t!==void 0&&(_t.update(Z.inputSource,Z.frame,c||r),_t.dispatchEvent({type:Z.type,data:Z.inputSource}))}function z(){n.removeEventListener("select",J),n.removeEventListener("selectstart",J),n.removeEventListener("selectend",J),n.removeEventListener("squeeze",J),n.removeEventListener("squeezestart",J),n.removeEventListener("squeezeend",J),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",Q);for(let Z=0;Z<w.length;Z++){const vt=T[Z];vt!==null&&(T[Z]=null,w[Z].disconnect(vt))}P=null,q=null,m.reset();for(const Z in g)delete g[Z];if(t.setRenderTarget(S),f=null,d=null,h=null,n=null,y=null,Ht.stop(),i.isPresenting=!1,t.setPixelRatio(_),t.setSize(v.width,v.height,!1),I!==null){const Z=I.camera;Z.fov=I.fov,Z.zoom=I.zoom,Z.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){a=Z,i.isPresenting===!0&&oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(n,e)),h},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(Z){if(n=Z,n!==null){if(S=t.getRenderTarget(),n.addEventListener("select",J),n.addEventListener("selectstart",J),n.addEventListener("selectend",J),n.addEventListener("squeeze",J),n.addEventListener("squeezestart",J),n.addEventListener("squeezeend",J),n.addEventListener("end",z),n.addEventListener("inputsourceschange",Q),M.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,Ut=null,bt=null;M.depth&&(bt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=M.stencil?ms:xs,Ut=M.stencil?ra:Gn);const Xt={colorFormat:e.RGBA8,depthFormat:bt,scaleFactor:a};h=this.getBinding(),d=h.createProjectionLayer(Xt),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new zn(d.textureWidth,d.textureHeight,{format:On,type:fn,depthTexture:new oa(d.textureWidth,d.textureHeight,Ut,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const _t={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:a};f=new XRWebGLLayer(n,e,_t),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new zn(f.framebufferWidth,f.framebufferHeight,{format:On,type:fn,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await n.requestReferenceSpace(o),Ht.setContext(n),Ht.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(Z){for(let vt=0;vt<Z.removed.length;vt++){const _t=Z.removed[vt],Ut=T.indexOf(_t);Ut>=0&&(T[Ut]=null,w[Ut].disconnect(_t))}for(let vt=0;vt<Z.added.length;vt++){const _t=Z.added[vt];let Ut=T.indexOf(_t);if(Ut===-1){for(let Xt=0;Xt<w.length;Xt++)if(Xt>=T.length){T.push(_t),Ut=Xt;break}else if(T[Xt]===null){T[Xt]=_t,Ut=Xt;break}if(Ut===-1)break}const bt=w[Ut];bt&&bt.connect(_t)}}function V(Z,vt){vt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(vt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(n===null)return;let vt=Z.near,_t=Z.far;m.texture!==null&&(m.depthNear>0&&(vt=m.depthNear),m.depthFar>0&&(_t=m.depthFar)),U.near=N.near=D.near=vt,U.far=N.far=D.far=_t,(P!==U.near||q!==U.far)&&(n.updateRenderState({depthNear:U.near,depthFar:U.far}),P=U.near,q=U.far),U.layers.mask=Z.layers.mask|6,D.layers.mask=U.layers.mask&-5,N.layers.mask=U.layers.mask&-3;const Ut=Z.parent,bt=U.cameras;V(U,Ut);for(let Xt=0;Xt<bt.length;Xt++)V(bt[Xt],Ut);U.projectionMatrix.copy(D.projectionMatrix),U.projectionMatrixInverse.copy(D.projectionMatrixInverse),I===null&&Z.isPerspectiveCamera&&(I={camera:Z,fov:Z.fov,zoom:Z.zoom}),G(Z,U,Ut)};function G(Z,vt,_t){_t===null?Z.matrix.copy(vt.matrixWorld):(Z.matrix.copy(_t.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(vt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(vt.projectionMatrix),Z.projectionMatrixInverse.copy(vt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Ha*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(Z){return g[Z]};let $=null;function ft(Z,vt){if(u=vt.getViewerPose(c||r),p=vt,u!==null){const _t=u.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let Ut=!1;_t.length!==U.cameras.length&&(U.cameras.length=0,Ut=!0);for(let Et=0;Et<_t.length;Et++){const fe=_t[Et];let ge=null;if(f!==null)ge=f.getViewport(fe);else{const Ge=h.getViewSubImage(d,fe);ge=Ge.viewport,Et===0&&(t.setRenderTargetTextures(y,Ge.colorTexture,Ge.depthStencilTexture),t.setRenderTarget(y))}let ne=k[Et];ne===void 0&&(ne=new Tn,ne.layers.enable(Et),ne.viewport=new ai,k[Et]=ne),ne.matrix.fromArray(fe.transform.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.projectionMatrix.fromArray(fe.projectionMatrix),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert(),ne.viewport.set(ge.x,ge.y,ge.width,ge.height),Et===0&&(U.matrix.copy(ne.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Ut===!0&&U.cameras.push(ne)}const bt=n.enabledFeatures;if(bt&&bt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const Et=h.getDepthInformation(_t[0]);Et&&Et.isValid&&Et.texture&&m.init(Et,n.renderState)}if(bt&&bt.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let Et=0;Et<_t.length;Et++){const fe=_t[Et].camera;if(fe){let ge=g[fe];ge||(ge=new Su,g[fe]=ge);const ne=h.getCameraImage(fe);ge.sourceTexture=ne}}}}for(let _t=0;_t<w.length;_t++){const Ut=T[_t],bt=w[_t];Ut!==null&&bt!==void 0&&bt.update(Ut,vt,c||r)}$&&$(Z,vt),vt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:vt}),p=null}const Ht=new Iu;Ht.setAnimationLoop(ft),this.setAnimationLoop=function(Z){$=Z},this.dispose=function(){}}}const ux=new Ke,Vu=new me;Vu.set(-1,0,0,0,1,0,0,0,1);function dx(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Du(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,M,S,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?a(m,g):g.isMeshLambertMaterial?(a(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(a(m,g),h(m,g)):g.isMeshPhongMaterial?(a(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(a(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(a(m,g),p(m,g)):g.isMeshDepthMaterial?a(m,g):g.isMeshDistanceMaterial?(a(m,g),x(m,g)):g.isMeshNormalMaterial?a(m,g):g.isLineBasicMaterial?(r(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,M,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function a(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===nn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===nn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const M=t.get(g),S=M.envMap,y=M.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(ux.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Vu),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function r(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,M,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*M,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,M){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===nn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const M=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function fx(s,t,e,i){let n={},a={};function r(M,S){const y=S.program;i.uniformBlockBinding(M,y,n[M.id])}function o(M,S){let y=n[M.id];y===void 0&&(p(M),y=l(M),n[M.id]=y,M.addEventListener("dispose",m));const w=S.program;i.updateUBOMapping(M,w);const T=t.render.frame;a[M.id]!==T&&(c(M),a[M.id]=T)}function l(M){const S=s.createBuffer(),y=M.__size,w=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,y,w),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function c(M){const S=n[M.id],y=M.uniforms,w=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let T=0,v=y.length;T<v;T++){const _=y[T];if(Array.isArray(_))for(let I=0,D=_.length;I<D;I++)u(_[I],T,I,w);else u(_,T,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(M,S,y,w){if(d(M,S,y,w)===!0){const T=M.__offset,v=M.value;if(Array.isArray(v)){let _=0;for(let I=0;I<v.length;I++){const D=v[I],N=x(D,!0);h(D,M.__data,_),_+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,M.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,T,M.__data)}}function h(M,S,y){typeof M=="number"||typeof M=="boolean"?S[y]=M:M.isMatrix3?(S[y]=M.elements[0],S[y+1]=M.elements[1],S[y+2]=M.elements[2],S[y+3]=0,S[y+4]=M.elements[3],S[y+5]=M.elements[4],S[y+6]=M.elements[5],S[y+7]=0,S[y+8]=M.elements[6],S[y+9]=M.elements[7],S[y+10]=M.elements[8],S[y+11]=0):ArrayBuffer.isView(M)?S.set(M.subarray(0,S.length-y),y):M.toArray(S,y)}function d(M,S,y,w){const T=M.value,v=S+"_"+y;if(Array.isArray(T)){w[v]===void 0&&(w[v]=[]);const _=w[v];let I=!1;for(let D=0;D<T.length;D++)f(T[D],_,D)===!0&&(I=!0);return I}return f(T,w,v)}function f(M,S,y){if(S[y]===void 0)return typeof M=="number"||typeof M=="boolean"?S[y]=M:ArrayBuffer.isView(M)?S[y]=M.slice():S[y]=M.clone(),!0;{const w=S[y];if(typeof M=="number"||typeof M=="boolean"){if(w!==M)return S[y]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(w.equals(M)===!1)return w.copy(M),!0}}return!1}function p(M){const S=M.uniforms;let y=0;const w=16;for(let v=0,_=S.length;v<_;v++){const I=Array.isArray(S[v])?S[v]:[S[v]];for(let D=0,N=I.length;D<N;D++){const k=I[D],U=Array.isArray(k.value)?k.value:[k.value],P=Array.isArray(S[v])||Array.isArray(k.value);let q=y;for(let z=0,Q=U.length;z<Q;z++){const V=U[z],G=x(V,P),$=y%w,ft=$%G.boundary,Ht=$+ft;y+=ft,Ht!==0&&w-Ht<G.storage&&(y+=w-Ht),z===0&&(q=y),y+=G.storage}const J=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new J((y-q)/Float32Array.BYTES_PER_ELEMENT),k.__offset=q}}const T=y%w;return T>0&&(y+=w-T),M.__size=y,M.__cache={},this}function x(M,S){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=16,y.storage=48):M.isMatrix4?(y.boundary=16,y.storage=64):M.isTexture?oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(y.boundary=16,y.storage=M.byteLength):oe("WebGLRenderer: Unsupported uniform value type.",M),S===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(M){const S=M.target;S.removeEventListener("dispose",m),s.deleteBuffer(n[S.id]),delete n[S.id],delete a[S.id]}function g(){for(const M in n)s.deleteBuffer(n[M]);n={},a={}}return{bind:r,update:o,dispose:g}}const px=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let In=null;function mx(){return In===null&&(In=new Uf(px,16,16,Rs,Hn),In.name="DFG_LUT",In.minFilter=en,In.magFilter=en,In.wrapS=ts,In.wrapT=ts,In.generateMipmaps=!1,In.needsUpdate=!0),In}class gx{constructor(t={}){const{canvas:e=qd(),context:i=null,depth:n=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=fn}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=r;const x=f,m=new Set([Xl,Wl,Vl]),g=new Set([fn,Gn,Ga,ra,Gl,Hl]),M=new Uint32Array(4),S=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]};let w=null,T=null;const v=[],_=[];let I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=es,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const D=this;let N=!1,k=null,U=null,P=null,q=null;this._outputColorSpace=Ri;let J=0,z=0,Q=null,V=-1,G=null;const $=new ai,ft=new ai;let Ht=null;const Z=new Yt(0);let vt=0,_t=e.width,Ut=e.height,bt=1,Xt=null,Fe=null;const Et=new ai(0,0,_t,Ut),fe=new ai(0,0,_t,Ut);let ge=!1;const ne=new Kr,Ge=new Ql;let Pe=!1,Qe=!1;const _e=new Ke,Ei=new E,je=new ai,Mi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let _i=!1;function Li(){return Q===null?bt:1}let B=i;function Si(A,O){return e.getContext(A,O)}let Xe,jt,ut,De,Nt,Jt,R,b,X,lt,st,gt,St,et,it,pt,F,nt,j,dt,mt,xt,Wt;try{const A={alpha:!0,depth:n,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Bl}`),e.addEventListener("webglcontextlost",Vt,!1),e.addEventListener("webglcontextrestored",te,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),B===null){const O="webgl2";if(B=Si(O,A),B===null)throw Si(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$t()}catch(A){throw e.removeEventListener("webglcontextlost",Vt,!1),e.removeEventListener("webglcontextrestored",te,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),Re("WebGLRenderer: "+A.message),A}function $t(){Xe=new yg(B),Xe.init(),mt=new rx(B,Xe),jt=new lg(B,Xe,t,mt),ut=new sx(B,Xe),jt.reversedDepthBuffer&&d&&ut.buffers.depth.setReversed(!0),U=B.createFramebuffer(),P=B.createFramebuffer(),q=B.createFramebuffer(),De=new Sg(B),Nt=new Wv,Jt=new ax(B,Xe,ut,Nt,jt,mt,De),R=new xg(D),b=new wp(B),xt=new rg(B,b),X=new Mg(B,b,De,xt),lt=new wg(B,X,b,xt,De),nt=new bg(B,jt,Jt),it=new cg(Nt),st=new Vv(D,R,Xe,jt,xt,it),gt=new dx(D,Nt),St=new Yv,et=new Qv(Xe),F=new ag(D,R,ut,lt,p,l),pt=new nx(D,lt,jt),Wt=new fx(B,De,jt,ut),j=new og(B,Xe,De),dt=new _g(B,Xe,De),De.programs=st.programs,D.capabilities=jt,D.extensions=Xe,D.properties=Nt,D.renderLists=St,D.shadowMap=pt,D.state=ut,D.info=De}x!==fn&&(I=new Tg(x,e.width,e.height,o,n,a));const ct=new hx(D,B);this.xr=ct,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const A=Xe.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Xe.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return bt},this.setPixelRatio=function(A){A!==void 0&&(bt=A,this.setSize(_t,Ut,!1))},this.getSize=function(A){return A.set(_t,Ut)},this.setSize=function(A,O,K=!0){if(ct.isPresenting){oe("WebGLRenderer: Can't change size while VR device is presenting.");return}_t=A,Ut=O,e.width=Math.floor(A*bt),e.height=Math.floor(O*bt),K===!0&&(e.style.width=A+"px",e.style.height=O+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(_t*bt,Ut*bt).floor()},this.setDrawingBufferSize=function(A,O,K){_t=A,Ut=O,bt=K,e.width=Math.floor(A*K),e.height=Math.floor(O*K),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(x===fn){Re("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy($)},this.getViewport=function(A){return A.copy(Et)},this.setViewport=function(A,O,K,W){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,O,K,W),ut.viewport($.copy(Et).multiplyScalar(Li()).round())},this.getScissor=function(A){return A.copy(fe)},this.setScissor=function(A,O,K,W){A.isVector4?fe.set(A.x,A.y,A.z,A.w):fe.set(A,O,K,W),ut.scissor(ft.copy(fe).multiplyScalar(Li()).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(A){ut.setScissorTest(ge=A)},this.setOpaqueSort=function(A){Xt=A},this.setTransparentSort=function(A){Fe=A},this.getClearColor=function(A){return A.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,K=!0){let W=0;if(A){let Y=!1;if(Q!==null){const ht=Q.texture.format;Y=m.has(ht)}if(Y){const ht=Q.texture.type,It=g.has(ht),yt=F.getClearColor(),At=F.getClearAlpha(),Bt=yt.r,ae=yt.g,ve=yt.b;It?(M[0]=Bt,M[1]=ae,M[2]=ve,M[3]=At,B.clearBufferuiv(B.COLOR,0,M)):(S[0]=Bt,S[1]=ae,S[2]=ve,S[3]=At,B.clearBufferiv(B.COLOR,0,S))}else W|=B.COLOR_BUFFER_BIT}O&&(W|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(W|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&B.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),k=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Vt,!1),e.removeEventListener("webglcontextrestored",te,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),F.dispose(),St.dispose(),et.dispose(),Jt.dispose(),Nt.dispose(),R.dispose(),lt.dispose(),X.dispose(),xt.dispose(),Wt.dispose(),st.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",qe),ct.removeEventListener("sessionend",Ze),oi.stop()};function Vt(A){A.preventDefault(),Zr("WebGLRenderer: Context Lost."),N=!0}function te(){Zr("WebGLRenderer: Context Restored."),N=!1;const A=De.autoReset,O=pt.enabled,K=pt.autoUpdate,W=pt.needsUpdate,Y=pt.type;$t(),De.autoReset=A,pt.enabled=O,pt.autoUpdate=K,pt.needsUpdate=W,pt.type=Y}function Pt(A){Re("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function ee(A){const O=A.target;O.removeEventListener("dispose",ee),Se(O)}function Se(A){Zi(A),Nt.remove(A)}function Zi(A){const O=Nt.get(A).programs;O!==void 0&&(O.forEach(function(K){st.releaseProgram(K)}),A.isShaderMaterial&&st.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,K,W,Y,ht){O===null&&(O=Mi);const It=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,yt=Pn(A,O,K,W,Y);ut.setMaterial(W,It);let At=K.index,Bt=1;if(W.wireframe===!0){if(At=X.getWireframeAttribute(K),At===void 0)return;Bt=2}const ae=K.drawRange,ve=K.attributes.position;let kt=ae.start*Bt,xe=(ae.start+ae.count)*Bt;ht!==null&&(kt=Math.max(kt,ht.start*Bt),xe=Math.min(xe,(ht.start+ht.count)*Bt)),At!==null?(kt=Math.max(kt,0),xe=Math.min(xe,At.count)):ve!=null&&(kt=Math.max(kt,0),xe=Math.min(xe,ve.count));const $e=xe-kt;if($e<0||$e===1/0)return;xt.setup(Y,W,yt,K,At);let we,Ue=j;if(At!==null&&(we=b.get(At),Ue=dt,Ue.setIndex(we)),Y.isMesh)W.wireframe===!0?(ut.setLineWidth(W.wireframeLinewidth*Li()),Ue.setMode(B.LINES)):Ue.setMode(B.TRIANGLES);else if(Y.isLine){let fi=W.linewidth;fi===void 0&&(fi=1),ut.setLineWidth(fi*Li()),Y.isLineSegments?Ue.setMode(B.LINES):Y.isLineLoop?Ue.setMode(B.LINE_LOOP):Ue.setMode(B.LINE_STRIP)}else Y.isPoints?Ue.setMode(B.POINTS):Y.isSprite&&Ue.setMode(B.TRIANGLES);if(Y.isBatchedMesh)if(Xe.get("WEBGL_multi_draw"))Ue.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const fi=Y._multiDrawStarts,Ot=Y._multiDrawCounts,pi=Y._multiDrawCount,Te=At?b.get(At).bytesPerElement:1,an=Nt.get(W).currentProgram.getUniforms();for(let mi=0;mi<pi;mi++)an.setValue(B,"_gl_DrawID",mi),Ue.render(fi[mi]/Te,Ot[mi])}else if(Y.isInstancedMesh)Ue.renderInstances(kt,$e,Y.count);else if(K.isInstancedBufferGeometry){const fi=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Ot=Math.min(K.instanceCount,fi);Ue.renderInstances(kt,$e,Ot)}else Ue.render(kt,$e)};function ri(A,O,K,W){k!==null&&A.isNodeMaterial&&k.setObject(W,A),Pe===!0&&it.setState(A,K,!1),A.transparent===!0&&A.side===tn&&A.forceSinglePass===!1?(A.side=nn,A.needsUpdate=!0,xn(A,O,W),A.side=vs,A.needsUpdate=!0,xn(A,O,W),A.side=tn):xn(A,O,W)}this.compile=function(A,O,K=null){K===null&&(K=A),k!==null&&k.renderStart(A,O,K),T=et.get(K),T.init(O),_.push(T),K.traverseVisible(function(Y){Y.isLight&&Y.layers.test(O.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),A!==K&&A.traverseVisible(function(Y){Y.isLight&&Y.layers.test(O.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),T.setupLights(),k!==null&&k.updateLights(T.state.lightsArray),Qe=this.localClippingEnabled,Pe=it.init(this.clippingPlanes,Qe),Pe===!0&&it.setGlobalState(this.clippingPlanes,O),k!==null&&pt.render(T.state.shadowsArray,K,O);const W=new Set;return A.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const ht=Y.material;if(ht)if(Array.isArray(ht))for(let It=0;It<ht.length;It++){const yt=ht[It];ri(yt,K,O,Y),W.add(yt)}else ri(ht,K,O,Y),W.add(ht)}),T=_.pop(),k!==null&&k.renderEnd(),W},this.compileAsync=function(A,O,K=null){const W=this.compile(A,O,K);return new Promise(Y=>{function ht(){if(W.forEach(function(It){const At=Nt.get(It).currentProgram;(At===void 0||At.isReady())&&W.delete(It)}),W.size===0){Y(A);return}setTimeout(ht,10)}Xe.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let be=null;function ii(A){be&&be(A)}function qe(){oi.stop()}function Ze(){oi.start()}const oi=new Iu;oi.setAnimationLoop(ii),typeof self<"u"&&oi.setContext(self),this.setAnimationLoop=function(A){be=A,ct.setAnimationLoop(A),A===null?oi.stop():oi.start()},ct.addEventListener("sessionstart",qe),ct.addEventListener("sessionend",Ze),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){Re("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;k!==null&&k.renderStart(A,O);const K=ct.enabled===!0&&ct.isPresenting===!0,W=I!==null&&(Q===null||K)&&I.begin(D,Q);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(O),O=ct.getCamera()),A.isScene===!0&&A.onBeforeRender(D,A,O,Q),T=et.get(A,_.length),T.init(O),T.state.textureUnits=Jt.getTextureUnits(),_.push(T),_e.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Ge.setFromArrayCamera(O):ne.setFromProjectionMatrix(_e,En,O.reversedDepth),Qe=this.localClippingEnabled,Pe=it.init(this.clippingPlanes,Qe),w=St.get(A,v.length),w.init(),v.push(w),this.info.render.frame++,ct.enabled===!0&&ct.isPresenting===!0){const It=D.xr.getDepthSensingMesh();It!==null&&Hi(It,O,-1/0,D.sortObjects)}Hi(A,O,0,D.sortObjects),w.finish(),k!==null&&k.updateLights(T.state.lightsArray),D.sortObjects===!0&&w.sort(Xt,Fe),_i=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,_i&&F.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),Pe===!0&&it.beginShadows();const Y=T.state.shadowsArray;if(pt.render(Y,A,O),Pe===!0&&it.endShadows(),(W&&I.hasRenderPass())===!1){const It=w.opaque,yt=w.transmissive;if(T.setupLights(),O.isArrayCamera){const At=O.cameras;if(yt.length>0)for(let Bt=0,ae=At.length;Bt<ae;Bt++){const ve=At[Bt];Oi(It,yt,A,ve)}_i&&F.render(A);for(let Bt=0,ae=At.length;Bt<ae;Bt++){const ve=At[Bt];ni(w,A,ve,ve.viewport)}}else yt.length>0&&Oi(It,yt,A,O),_i&&F.render(A),ni(w,A,O)}Q!==null&&z===0&&(Jt.updateMultisampleRenderTarget(Q),Jt.updateRenderTargetMipmap(Q)),W&&I.end(D),A.isScene===!0&&A.onAfterRender(D,A,O),xt.resetDefaultState(),V=-1,G=null,_.pop(),_.length>0?(T=_[_.length-1],Jt.setTextureUnits(T.state.textureUnits),Pe===!0&&it.setGlobalState(D.clippingPlanes,T.state.camera)):T=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,k!==null&&k.renderEnd()};function Hi(A,O,K,W){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)K=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)T.pushLight(A),A.castShadow&&T.pushShadow(A);else if(A.isSprite){const It=O.isArrayCamera?Ge:ne;if(!A.frustumCulled||A.intersectsFrustum(It)){W&&je.setFromMatrixPosition(A.matrixWorld).applyMatrix4(_e);const yt=lt.update(A),At=A.material;At.visible&&w.push(A,yt,At,K,je.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){const It=O.isArrayCamera?Ge:ne;if(!A.frustumCulled||A.intersectsFrustum(It)){const yt=lt.update(A),At=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),je.copy(A.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),je.copy(yt.boundingSphere.center)),je.applyMatrix4(A.matrixWorld).applyMatrix4(_e)),Array.isArray(At)){const Bt=yt.groups;for(let ae=0,ve=Bt.length;ae<ve;ae++){const kt=Bt[ae],xe=At[kt.materialIndex];xe&&xe.visible&&w.push(A,yt,xe,K,je.z,kt,O)}}else At.visible&&w.push(A,yt,At,K,je.z,null,O)}}}const ht=A.children;for(let It=0,yt=ht.length;It<yt;It++)Hi(ht[It],O,K,W)}function ni(A,O,K,W){const{opaque:Y,transmissive:ht,transparent:It}=A;T.setupLightsView(K),Pe===!0&&it.setGlobalState(D.clippingPlanes,K),W&&ut.viewport($.copy(W)),Y.length>0&&Vi(Y,O,K),ht.length>0&&Vi(ht,O,K),It.length>0&&Vi(It,O,K),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Oi(A,O,K,W){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[W.id]===void 0){const kt=Xe.has("EXT_color_buffer_half_float")||Xe.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[W.id]=new zn(1,1,{generateMipmaps:!0,type:kt?Hn:fn,minFilter:ps,samples:Math.max(4,jt.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ce.workingColorSpace})}const ht=T.state.transmissionRenderTarget[W.id],It=W.viewport||$;ht.setSize(It.z*D.transmissionResolutionScale,It.w*D.transmissionResolutionScale);const yt=D.getRenderTarget(),At=D.getActiveCubeFace(),Bt=D.getActiveMipmapLevel();D.setRenderTarget(ht),D.getClearColor(Z),vt=D.getClearAlpha(),vt<1&&D.setClearColor(16777215,.5),D.clear(),_i&&F.render(K);const ae=D.toneMapping;D.toneMapping=es;const ve=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),T.setupLightsView(W),Pe===!0&&it.setGlobalState(D.clippingPlanes,W),Vi(A,K,W),Jt.updateMultisampleRenderTarget(ht),Jt.updateRenderTargetMipmap(ht),Xe.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let xe=0,$e=O.length;xe<$e;xe++){const we=O[xe],{object:Ue,geometry:fi,material:Ot,group:pi}=we;if(Ot.side===tn&&Ue.layers.test(W.layers)){const Te=Ot.side;Ot.side=nn,Ot.needsUpdate=!0,Cn(Ue,K,W,fi,Ot,pi),Ot.side=Te,Ot.needsUpdate=!0,kt=!0}}kt===!0&&(Jt.updateMultisampleRenderTarget(ht),Jt.updateRenderTargetMipmap(ht))}D.setRenderTarget(yt,At,Bt),D.setClearColor(Z,vt),ve!==void 0&&(W.viewport=ve),D.toneMapping=ae}function Vi(A,O,K){const W=O.isScene===!0?O.overrideMaterial:null;for(let Y=0,ht=A.length;Y<ht;Y++){const It=A[Y],{object:yt,geometry:At,group:Bt}=It;let ae=It.material;ae.allowOverride===!0&&W!==null&&(ae=W),yt.layers.test(K.layers)&&Cn(yt,O,K,At,ae,Bt)}}function Cn(A,O,K,W,Y,ht){k!==null&&Y.isNodeMaterial&&k.setObject(A,Y),A.onBeforeRender(D,O,K,W,Y,ht),A.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),Y.onBeforeRender(D,O,K,W,A,ht),Y.transparent===!0&&Y.side===tn&&Y.forceSinglePass===!1?(Y.side=nn,Y.needsUpdate=!0,D.renderBufferDirect(K,O,W,Y,A,ht),Y.side=vs,Y.needsUpdate=!0,D.renderBufferDirect(K,O,W,Y,A,ht),Y.side=tn):D.renderBufferDirect(K,O,W,Y,A,ht),A.onAfterRender(D,O,K,W,Y,ht)}function vn(A){let O=0;for(const K of A)K.texture!==null&&O++;return O}function xn(A,O,K){O.isScene!==!0&&(O=Mi);const W=Nt.get(A),Y=T.state.lights,ht=T.state.shadowsArray,It=Y.state.version,yt=st.getParameters(A,Y.state,ht,O,K,T.state.lightProbeGridArray),At=st.getProgramCacheKey(yt);let Bt=W.programs;W.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;const ae=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;W.envMap=R.get(A.envMap||W.environment,ae),W.envMapRotation=W.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Bt===void 0&&(A.addEventListener("dispose",ee),Bt=new Map,W.programs=Bt,W.programVariants=new Map);let ve=Bt.get(At);if(ve!==void 0){if(W.currentProgram===ve&&W.lightsStateVersion===It)return di(A,yt),ve}else yt.uniforms=st.getUniforms(A),k!==null&&A.isNodeMaterial&&k.build(A,K,yt),A.onBeforeCompile(yt,D),ve=st.acquireProgram(yt,At),Bt.set(At,ve),W.uniforms=yt.uniforms;const kt=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(kt.clippingPlanes=it.uniform),di(A,yt),W.needsLights=Is(A),W.lightsStateVersion=It,W.needsLights&&(kt.ambientLightColor.value=Y.state.ambient,kt.lightProbe.value=Y.state.probe,kt.sunLights.value=Y.state.sun,kt.sunLightShadows.value=Y.state.sunShadow,kt.directionalLights.value=Y.state.directional,kt.directionalLightShadows.value=Y.state.directionalShadow,kt.spotLights.value=Y.state.spot,kt.spotLightShadows.value=Y.state.spotShadow,kt.rectAreaLights.value=Y.state.rectArea,kt.ltc_1.value=Y.state.rectAreaLTC1,kt.ltc_2.value=Y.state.rectAreaLTC2,kt.pointLights.value=Y.state.point,kt.pointLightShadows.value=Y.state.pointShadow,kt.hemisphereLights.value=Y.state.hemi,kt.sunShadowMatrix.value=Y.state.sunShadowMatrix,kt.sunShadowCascade.value=Y.state.sunShadowCascade,kt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,kt.spotLightMatrix.value=Y.state.spotLightMatrix,kt.spotLightMap.value=Y.state.spotLightMap,kt.pointShadowMatrix.value=Y.state.pointShadowMatrix),W.numLightProbeGrids=vn(T.state.lightProbeGridArray),W.currentProgram=ve,W.uniformsList=null,ve}function Ii(A,O,K,W,Y){const ht=Nt.get(A),It=ht.currentProgram.id+","+W+","+Y;let yt=ht.programVariants.get(It);return yt===void 0?(yt=xn(A,O,K),ht.programVariants.set(It,yt)):(ht.currentProgram=yt,ht.uniformsList=null,ht.outputColorSpace=W,ht.toneMapping=Y),yt}function ys(A){if(A.uniformsList===null){const O=A.currentProgram.getUniforms();A.uniformsList=Or.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function di(A,O){const K=Nt.get(A);K.outputColorSpace=O.outputColorSpace,K.batching=O.batching,K.batchingColor=O.batchingColor,K.instancing=O.instancing,K.instancingColor=O.instancingColor,K.instancingMorph=O.instancingMorph,K.skinning=O.skinning,K.morphTargets=O.morphTargets,K.morphNormals=O.morphNormals,K.morphColors=O.morphColors,K.morphTargetsCount=O.morphTargetsCount,K.numClippingPlanes=O.numClippingPlanes,K.numIntersection=O.numClipIntersection,K.vertexAlphas=O.vertexAlphas,K.vertexTangents=O.vertexTangents,K.toneMapping=O.toneMapping}function Pn(A,O,K,W,Y){O.isScene!==!0&&(O=Mi),Jt.resetTextureUnits();const ht=O.fog,It=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,yt=Q===null?D.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Ce.workingColorSpace,At=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Bt=R.get(W.envMap||It,At),ae=W.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,ve=!!K.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),kt=!!K.morphAttributes.position,xe=!!K.morphAttributes.normal,$e=!!K.morphAttributes.color;let we=es;W.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(we=D.toneMapping);const Ue=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,fi=Ue!==void 0?Ue.length:0,Ot=Nt.get(W),pi=T.state.lights;if(Pe===!0&&(Qe===!0||A!==G)){const le=A===G&&W.id===V;it.setState(W,A,le)}let Te=!1,an=!1;W.version===Ot.__version?Ot.needsLights&&Ot.lightsStateVersion!==pi.state.version||Y.isBatchedMesh&&Ot.batching===!1||!Y.isBatchedMesh&&Ot.batching===!0||Y.isBatchedMesh&&Ot.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Ot.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Ot.instancing===!1||!Y.isInstancedMesh&&Ot.instancing===!0||Y.isSkinnedMesh&&Ot.skinning===!1||!Y.isSkinnedMesh&&Ot.skinning===!0||Y.isInstancedMesh&&Ot.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ot.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ot.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ot.instancingMorph===!1&&Y.morphTexture!==null||Ot.envMap!==Bt||W.fog===!0&&Ot.fog!==ht||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==it.numPlanes||Ot.numIntersection!==it.numIntersection)||Ot.vertexAlphas!==ae||Ot.vertexTangents!==ve||Ot.morphTargets!==kt||Ot.morphNormals!==xe||Ot.morphColors!==$e||Ot.morphTargetsCount!==fi||Ot.numLightProbeGrids!==vn(T.state.lightProbeGridArray)?Te=!0:(Ot.outputColorSpace!==yt||Ot.toneMapping!==we)&&(an=!0):(Te=!0,Ot.__version=W.version);let mi=Ot.currentProgram;(Te===!0||an===!0)&&(mi=an===!0?Ii(W,O,Y,yt,we):xn(W,O,Y),k&&W.isNodeMaterial&&k.onUpdateProgram(W,mi,Ot));let Xn=!1,Ki=!1,Wi=!1;const Qt=mi.getUniforms(),li=Ot.uniforms;if(ut.useProgram(mi.program)&&(Xn=!0,Ki=!0,Wi=!0),W.id!==V&&(V=W.id,Ki=!0),Xn||G!==A){ut.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Qt.setValue(B,"projectionMatrix",A.projectionMatrix),Qt.setValue(B,"viewMatrix",A.matrixWorldInverse);const ci=Qt.map.cameraPosition;ci!==void 0&&ci.setValue(B,Ei.setFromMatrixPosition(A.matrixWorld)),jt.logarithmicDepthBuffer&&Qt.setValue(B,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Qt.setValue(B,"isOrthographic",A.isOrthographicCamera===!0),G!==A&&(G=A,Ki=!0,Wi=!0)}if(Ot.needsLights&&(pi.state.sunShadowMap.length>0&&Qt.setValue(B,"sunShadowMap",pi.state.sunShadowMap,Jt),pi.state.directionalShadowMap.length>0&&Qt.setValue(B,"directionalShadowMap",pi.state.directionalShadowMap,Jt),pi.state.spotShadowMap.length>0&&Qt.setValue(B,"spotShadowMap",pi.state.spotShadowMap,Jt),pi.state.pointShadowMap.length>0&&Qt.setValue(B,"pointShadowMap",pi.state.pointShadowMap,Jt)),Y.isSkinnedMesh){Qt.setOptional(B,Y,"bindMatrix"),Qt.setOptional(B,Y,"bindMatrixInverse");const le=Y.skeleton;le&&(le.boneTexture===null&&le.computeBoneTexture(),Qt.setValue(B,"boneTexture",le.boneTexture,Jt))}Y.isBatchedMesh&&(Qt.setOptional(B,Y,"batchingTexture"),Qt.setValue(B,"batchingTexture",Y._matricesTexture,Jt),Qt.setOptional(B,Y,"batchingIdTexture"),Qt.setValue(B,"batchingIdTexture",Y._indirectTexture,Jt),Qt.setOptional(B,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Qt.setValue(B,"batchingColorTexture",Y._colorsTexture,Jt));const bi=K.morphAttributes;if((bi.position!==void 0||bi.normal!==void 0||bi.color!==void 0)&&nt.update(Y,K,mi),(Ki||Ot.receiveShadow!==Y.receiveShadow)&&(Ot.receiveShadow=Y.receiveShadow,Qt.setValue(B,"receiveShadow",Y.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(li.envMapIntensity.value=O.environmentIntensity),li.dfgLUT!==void 0&&(li.dfgLUT.value=mx()),Ki){if(Qt.setValue(B,"toneMappingExposure",D.toneMappingExposure),Ot.needsLights&&Ms(li,Wi),ht&&W.fog===!0&&gt.refreshFogUniforms(li,ht),gt.refreshMaterialUniforms(li,W,bt,Ut,T.state.transmissionRenderTarget[A.id]),Ot.needsLights&&Ot.numLightProbeGrids>0){const le=y;let ci=0;for(const Ne of T.state.lightProbeGridArray)Ne.texture!==null&&(le.textures[ci]=Ne.texture,le.min[ci]=Ne.boundingBox.min,le.max[ci]=Ne.boundingBox.max,le.resolution[ci]=Ne.resolution,ci++);for(const Ne in le)le[Ne].length=ci;li.probesSH.value=le.textures,li.probesMin.value=le.min,li.probesMax.value=le.max,li.probesResolution.value=le.resolution}Or.upload(B,ys(Ot),li,Jt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Or.upload(B,ys(Ot),li,Jt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Qt.setValue(B,"center",Y.center),Qt.setValue(B,"modelViewMatrix",Y.modelViewMatrix),Qt.setValue(B,"normalMatrix",Y.normalMatrix),Qt.setValue(B,"modelMatrix",Y.matrixWorld),W.uniformsGroups!==void 0){const le=W.uniformsGroups;for(let ci=0,Ne=le.length;ci<Ne;ci++){const Rn=le[ci];Wt.update(Rn,mi),Wt.bind(Rn,mi)}}return mi}function Ms(A,O){A.ambientLightColor.needsUpdate=O,A.lightProbe.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function Is(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(A,O,K){const W=Nt.get(A);W.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Nt.get(A.texture).__webglTexture=O,Nt.get(A.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:K,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){const K=Nt.get(A);K.__webglFramebuffer=O,K.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,K=0){Q=A,J=O,z=K;let W=null,Y=!1,ht=!1;if(A){const yt=Nt.get(A);if(yt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(B.FRAMEBUFFER,yt.__webglFramebuffer),$.copy(A.viewport),ft.copy(A.scissor),Ht=A.scissorTest,ut.viewport($),ut.scissor(ft),ut.setScissorTest(Ht),V=-1;return}else if(yt.__webglFramebuffer===void 0)Jt.setupRenderTarget(A);else if(yt.__hasExternalTextures)Jt.rebindTextures(A,Nt.get(A.texture).__webglTexture,Nt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const ae=A.depthTexture;if(yt.__boundDepthTexture!==ae){if(ae!==null&&Nt.has(ae)&&(A.width!==ae.image.width||A.height!==ae.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Jt.setupDepthRenderbuffer(A)}}const At=A.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(ht=!0);const Bt=Nt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Bt[O])?W=Bt[O][K]:W=Bt[O],Y=!0):A.samples>0&&Jt.useMultisampledRTT(A)===!1?W=Nt.get(A).__webglMultisampledFramebuffer:Array.isArray(Bt)?W=Bt[K]:W=Bt,$.copy(A.viewport),ft.copy(A.scissor),Ht=A.scissorTest}else $.copy(Et).multiplyScalar(bt).floor(),ft.copy(fe).multiplyScalar(bt).floor(),Ht=ge;if(K!==0&&(W=U),ut.bindFramebuffer(B.FRAMEBUFFER,W)&&ut.drawBuffers(A,W),ut.viewport($),ut.scissor(ft),ut.setScissorTest(Ht),Y){const yt=Nt.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+O,yt.__webglTexture,K)}else if(ht){const yt=O;for(let At=0;At<A.textures.length;At++){const Bt=Nt.get(A.textures[At]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+At,Bt.__webglTexture,K,yt)}}else if(A!==null&&K!==0){const yt=Nt.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,yt.__webglTexture,K)}V=-1};function $i(A){const O=Nt.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=jt.textureFormatReadable(A.format),O.__typeReadable=jt.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,K,W,Y,ht,It,yt=0){if(!(A&&A.isWebGLRenderTarget)){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=Nt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&It!==void 0&&(At=At[It],Array.isArray(At)&&(At=At[0])),At){ut.bindFramebuffer(B.FRAMEBUFFER,At);try{const Bt=A.textures[yt],ae=Bt.format,ve=Bt.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+yt);const kt=$i(Bt);if(kt.__formatReadable===!1){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(kt.__typeReadable===!1){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-W&&K>=0&&K<=A.height-Y&&B.readPixels(O,K,W,Y,mt.convert(ae),mt.convert(ve),ht)}finally{const Bt=Q!==null?Nt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(A,O,K,W,Y,ht,It,yt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=Nt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&It!==void 0&&(At=At[It],Array.isArray(At)&&(At=At[0])),At)if(O>=0&&O<=A.width-W&&K>=0&&K<=A.height-Y){ut.bindFramebuffer(B.FRAMEBUFFER,At);const Bt=A.textures[yt],ae=Bt.format,ve=Bt.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+yt);const kt=$i(Bt);if(kt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(kt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const xe=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,xe),B.bufferData(B.PIXEL_PACK_BUFFER,ht.byteLength,B.STREAM_READ),B.readPixels(O,K,W,Y,mt.convert(ae),mt.convert(ve),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const $e=Q!==null?Nt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,$e);const we=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Zd(B,we,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,xe),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,ht),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(xe),B.deleteSync(we),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,K=0){const W=Math.pow(2,-K),Y=Math.floor(A.image.width*W),ht=Math.floor(A.image.height*W),It=O!==null?O.x:0,yt=O!==null?O.y:0;Jt.setTexture2D(A,0),B.copyTexSubImage2D(B.TEXTURE_2D,K,0,0,It,yt,Y,ht),ut.unbindTexture()},this.copyTextureToTexture=function(A,O,K=null,W=null,Y=0,ht=0){let It,yt,At,Bt,ae,ve,kt,xe,$e;const we=A.isCompressedTexture?A.mipmaps[ht]:A.image;if(K!==null)It=K.max.x-K.min.x,yt=K.max.y-K.min.y,At=K.isBox3?K.max.z-K.min.z:1,Bt=K.min.x,ae=K.min.y,ve=K.isBox3?K.min.z:0;else{const Qt=Math.pow(2,-Y);It=Math.floor(we.width*Qt),yt=Math.floor(we.height*Qt),A.isDataArrayTexture?At=we.depth:A.isData3DTexture?At=Math.floor(we.depth*Qt):At=1,Bt=0,ae=0,ve=0}W!==null?(kt=W.x,xe=W.y,$e=W.z):(kt=0,xe=0,$e=0);const Ue=mt.convert(O.format),fi=mt.convert(O.type);let Ot;O.isData3DTexture?(Jt.setTexture3D(O,0),Ot=B.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Jt.setTexture2DArray(O,0),Ot=B.TEXTURE_2D_ARRAY):(Jt.setTexture2D(O,0),Ot=B.TEXTURE_2D),ut.activeTexture(B.TEXTURE0),ut.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,O.flipY),ut.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ut.pixelStorei(B.UNPACK_ALIGNMENT,O.unpackAlignment);const pi=ut.getParameter(B.UNPACK_ROW_LENGTH),Te=ut.getParameter(B.UNPACK_IMAGE_HEIGHT),an=ut.getParameter(B.UNPACK_SKIP_PIXELS),mi=ut.getParameter(B.UNPACK_SKIP_ROWS),Xn=ut.getParameter(B.UNPACK_SKIP_IMAGES);ut.pixelStorei(B.UNPACK_ROW_LENGTH,we.width),ut.pixelStorei(B.UNPACK_IMAGE_HEIGHT,we.height),ut.pixelStorei(B.UNPACK_SKIP_PIXELS,Bt),ut.pixelStorei(B.UNPACK_SKIP_ROWS,ae),ut.pixelStorei(B.UNPACK_SKIP_IMAGES,ve);const Ki=A.isDataArrayTexture||A.isData3DTexture,Wi=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){const Qt=Nt.get(A),li=Nt.get(O),bi=Nt.get(Qt.__renderTarget),le=Nt.get(li.__renderTarget);ut.bindFramebuffer(B.READ_FRAMEBUFFER,bi.__webglFramebuffer),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ci=0;ci<At;ci++)Ki&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Nt.get(A).__webglTexture,Y,ve+ci),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Nt.get(O).__webglTexture,ht,$e+ci)),B.blitFramebuffer(Bt,ae,Bt+It,ae+yt,kt,xe,kt+It,xe+yt,B.DEPTH_BUFFER_BIT,B.NEAREST);ut.bindFramebuffer(B.READ_FRAMEBUFFER,null),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(Y!==0||A.isRenderTargetTexture||Nt.has(A)){const Qt=Nt.get(A),li=Nt.get(O);ut.bindFramebuffer(B.READ_FRAMEBUFFER,P),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,q);for(let bi=0;bi<At;bi++)Ki?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Qt.__webglTexture,Y,ve+bi):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Qt.__webglTexture,Y),Wi?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,li.__webglTexture,ht,$e+bi):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,li.__webglTexture,ht),Y!==0?B.blitFramebuffer(Bt,ae,Bt+It,ae+yt,kt,xe,kt+It,xe+yt,B.COLOR_BUFFER_BIT,B.NEAREST):Wi?B.copyTexSubImage3D(Ot,ht,kt,xe,$e+bi,Bt,ae,It,yt):B.copyTexSubImage2D(Ot,ht,kt,xe,Bt,ae,It,yt);ut.bindFramebuffer(B.READ_FRAMEBUFFER,null),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Wi?A.isDataTexture||A.isData3DTexture?B.texSubImage3D(Ot,ht,kt,xe,$e,It,yt,At,Ue,fi,we.data):O.isCompressedArrayTexture?B.compressedTexSubImage3D(Ot,ht,kt,xe,$e,It,yt,At,Ue,we.data):B.texSubImage3D(Ot,ht,kt,xe,$e,It,yt,At,Ue,fi,we):A.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,ht,kt,xe,It,yt,Ue,fi,we.data):A.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,ht,kt,xe,we.width,we.height,Ue,we.data):B.texSubImage2D(B.TEXTURE_2D,ht,kt,xe,It,yt,Ue,fi,we);ut.pixelStorei(B.UNPACK_ROW_LENGTH,pi),ut.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Te),ut.pixelStorei(B.UNPACK_SKIP_PIXELS,an),ut.pixelStorei(B.UNPACK_SKIP_ROWS,mi),ut.pixelStorei(B.UNPACK_SKIP_IMAGES,Xn),ht===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&B.generateMipmap(Ot),ut.unbindTexture()},this.initRenderTarget=function(A){Nt.get(A).__webglFramebuffer===void 0&&Jt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Jt.setTextureCube(A,0):A.isData3DTexture?Jt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Jt.setTexture2DArray(A,0):Jt.setTexture2D(A,0),ut.unbindTexture()},this.resetState=function(){J=0,z=0,Q=null,ut.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ce._getUnpackColorSpace()}}function vx(s,t,e){return Math.max(t,Math.min(e,s))}function Ul(s){const t=(s?.faceShape||"round").toLowerCase(),e=t==="square"||t==="wide"||t==="fox"||t==="oval"?t:"round",i=(s?.earShape||"cat").toLowerCase(),n=i==="round"||i==="tall"||i==="small"||i==="wide"||i==="folded"||i==="floppy"||i==="erect"?i:"cat",a=(s?.pupilShape||"oval").toLowerCase(),r=a==="round"||a==="slit"||a==="dot"||a==="star"?a:"oval",o=(s?.noseShape||"cat").toLowerCase(),l=o==="round"||o==="wide"||o==="small"||o==="none"?o:"cat",c=(s?.mouthShape||"w").toLowerCase(),u=c==="smile"||c==="flat"||c==="open"||c==="blep"||c==="none"?c:"w",h=(s?.eyebrowStyle||"none").toLowerCase(),d=h==="soft"||h==="thick"||h==="angry"||h==="worried"?h:"none",f=(m,g,M,S)=>typeof m=="number"&&Number.isFinite(m)?vx(m,g,M):S,p=e==="square"?1.14:e==="wide"?1.12:e==="fox"?.98:e==="oval"?.93:1,x=e==="square"?.88:e==="wide"?.36:0;return{faceShape:e,headWidth:f(s?.headWidth,.78,1.32,p),jawSquareness:f(s?.jawSquareness,0,1,x),earShape:n,earScale:f(s?.earScale,.55,1.55,1),earSpacing:f(s?.earSpacing,.7,1.35,1),earTilt:f(s?.earTilt,-.45,.65,0),eyeSquint:f(s?.eyeSquint,0,.75,0),eyeScale:f(s?.eyeScale,.55,1.45,1),eyeAspect:f(s?.eyeAspect,.6,1.4,1),eyeSpacing:f(s?.eyeSpacing,.72,1.35,1),eyeOffsetY:f(s?.eyeOffsetY,-1,1,0),eyeTilt:f(s?.eyeTilt,-.5,.5,0),pupilShape:r,pupilScale:f(s?.pupilScale,.4,1.45,1),noseShape:l,noseScale:f(s?.noseScale,.5,1.8,1),noseOffsetY:f(s?.noseOffsetY,-1,1,0),mouthShape:u,mouthScale:f(s?.mouthScale,.55,1.7,1),mouthOffsetY:f(s?.mouthOffsetY,-1,1,0),whiskerLength:f(s?.whiskerLength,0,1.6,1),eyebrowStyle:d,blushAlways:!!s?.blushAlways,blushScale:f(s?.blushScale,.5,1.6,1),bodyChubbiness:f(s?.bodyChubbiness,.8,1.25,1)}}function xx(s){const t=s.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!t)return .5;let e=t[1];e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const i=parseInt(e.slice(0,2),16)/255,n=parseInt(e.slice(2,4),16)/255,a=parseInt(e.slice(4,6),16)/255;return .299*i+.587*n+.114*a}function yh(s){return xx(s)>.48}function yx(s){const t=s.furColor||"#f2a452",e=!yh(t),i=s.pattern||"solid",n=e?null:"#524840",a=s.outlineColor!==void 0?s.outlineColor||null:n,r=s.pawColor||(i==="tuxedo"?"#faf9f5":t),o=s.armColor||t,l=yh(r);return{id:s.id,name:s.name||s.id,isDarkBase:e,furColor:t,furSecondaryColor:s.furSecondaryColor||t,outlineColor:a,legLineColor:s.legLineColor||(e?"rgba(214, 218, 224, 0.62)":"rgba(82, 72, 64, 0.62)"),pattern:i,maskColor:s.maskColor||(i==="siamese"?"#4a382c":i==="bicolor"?"#9e8e7f":null),foreheadBridgeColor:s.foreheadBridgeColor||null,flankColor:s.flankColor||null,bellyBibColor:s.bellyBibColor||(i==="tuxedo"?"#faf9f5":null),stripeColor:s.stripeColor||(i==="tabby"?"#9e5318":null),calicoPatchColor:s.calicoPatchColor||(i==="calico"?"#3a3533":null),earOuterColor:s.earOuterColor||s.maskColor||t,earTipColor:s.earTipColor||null,earInnerColor:s.earInnerColor||(e?null:"#efc4c8"),earTuftColor:s.earTuftColor||null,tailColor:s.tailColor||s.earOuterColor||s.maskColor||t,tailTipColor:s.tailTipColor||s.earTipColor||s.tailColor||t,tailFluffy:!!s.tailFluffy,tailStripes:!!(s.tailStripes||i==="tabby"),eyeColorTop:s.eyeColorTop||"#5a94d6",eyeColorBottom:s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",rightEyeColorTop:s.rightEyeColorTop||s.eyeColorTop||"#5a94d6",rightEyeColorBottom:s.rightEyeColorBottom||s.rightEyeColorTop||s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",pupilColor:s.pupilColor||"#10141e",eyeCatchlight:s.eyeCatchlight??!e,eyeRimColor:s.eyeRimColor||(e?null:"rgba(42, 46, 58, 0.78)"),squintColor:s.squintColor||(e?s.eyeColorTop||"#d4f044":"#2c2928"),squintGlowColor:s.squintGlowColor||null,noseColor:s.noseColor!==void 0?s.noseColor||null:e?null:"#ee8e9e",mouthColor:s.mouthColor||(e?null:"rgba(72, 68, 76, 0.78)"),blushColor:s.blushColor||(e?null:"#f492a6"),whiskerColor:s.whiskerColor||(e?"rgba(210, 214, 220, 0.56)":"rgba(84, 76, 70, 0.56)"),eyebrowColor:s.eyebrowColor||(e?"#e8e2d4":a||"#4a3d35"),armColor:o,pawColor:r,pawOutlineColor:s.pawOutlineColor!==void 0?s.pawOutlineColor||null:l?a||"#524840":null,armCreaseColor:s.armCreaseColor!==void 0?s.armCreaseColor||null:l?null:"rgba(216, 218, 222, 0.62)",accentColor:s.accentColor||"#d2f244",accentSideColor:s.accentSideColor||"#8cb014",contour:Ul(s),spots:Array.isArray(s.spots)?s.spots:[]}}const Mx={black:{id:"black",name:"小黑猫",emoji:"🐈‍⬛",furColor:"#141314",eyeColorTop:"#1a1a1a",eyeColorBottom:"#2b2b2b",pupilColor:"#000000",accentColor:"#d2f244",accentSideColor:"#8cb014"},white:{id:"white",name:"白猫",emoji:"🐱",furColor:"#f6f3ea",furSecondaryColor:"#ffffff",earInnerColor:"#f3c9cc",eyeColorTop:"#4c8fd0",eyeColorBottom:"#a8d8f0",noseColor:"#e79aa2",mouthColor:"#b9777e",tailFluffy:!0},tabby:{id:"tabby",name:"狸花猫",emoji:"🐈",furColor:"#9a8562",pattern:"tabby",stripeColor:"#3b3228",bellyBibColor:"#eee2c9",maskColor:"#8a7452",bodyChubbiness:.97,eyeColorTop:"#d9a520",eyeColorBottom:"#f2c94c",noseColor:"#c98d86",tailStripes:!0,tailFluffy:!0},golden:{id:"golden",name:"金渐层",emoji:"🐱",furColor:"#e7c78d",furSecondaryColor:"#f7e7c6",pattern:"tabby",bodyChubbiness:1.08,headWidth:1.03,stripeColor:"#c9a35f",bellyBibColor:"#f8efdc",earTipColor:"#8a6a3a",tailTipColor:"#7a5c30",eyeColorTop:"#7ba843",eyeColorBottom:"#c8e08a",noseColor:"#c58f7c",tailStripes:!0,tailFluffy:!0},calico:{id:"calico",name:"三花猫",emoji:"🐱",furColor:"#f5f0e6",pattern:"calico",calicoPatchColor:"#3a3533",maskColor:"#c8793f",bellyBibColor:"#fffaf0",eyeColorTop:"#c9a13b",eyeColorBottom:"#e8cf82",noseColor:"#e0a0a0",tailFluffy:!0}},Nl="tabby",Mh={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,tailLength:1.15,mane:1,muzzle:.9,tongue:!0,browMask:0},_x={pomeranian:{id:"pomeranian",name:"博美",emoji:"🐶",furColor:"#e8a752",furSecondaryColor:"#f6d49a",bellyBibColor:"#fbeccd",earInnerColor:"#e5b9a4",earTipColor:"#d99a4e",noseColor:"#2a2320",mouthColor:"#8c5f46",eyeColorTop:"#7b4a1e",eyeColorBottom:"#e2b478",pupilColor:"#1d1412",faceShape:"round",earShape:"erect",earScale:.84,earSpacing:.94,earTilt:.2,pupilShape:"round",pupilScale:.95,eyeScale:.98,eyeAspect:.98,eyeSpacing:.98,noseShape:"round",noseScale:1,noseOffsetY:-.18,mouthShape:"smile",mouthScale:1.05,whiskerLength:.14,eyebrowStyle:"none",tailFluffy:!0,dog:{...Mh,legLength:.82,bodyLength:.9,bodyHeight:.92,tailLength:.94,muzzle:.95}},husky:{id:"husky",name:"二哈",emoji:"🐕",furColor:"#3c4147",furSecondaryColor:"#eef2f6",bellyBibColor:"#f7fafc",maskColor:"#f2f5f8",earOuterColor:"#2b2f34",tailColor:"#3c4147",earInnerColor:"#c9b6b3",earTipColor:"#2b2f34",noseColor:"#1f1c1c",mouthColor:"#6f4a4a",eyeColorTop:"#5aa4d6",eyeColorBottom:"#a9d8ef",pupilColor:"#14171a",pattern:"solid",faceShape:"wide",earShape:"erect",earScale:.78,earSpacing:1.04,earTilt:.14,pupilShape:"round",pupilScale:1.1,eyeScale:.94,noseShape:"wide",noseScale:.96,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.06,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{...Mh,tailStyle:"plume",legLength:1.02,bodyLength:1.02,bodyHeight:1,mane:.55,muzzle:1.05,tongue:!1,browMask:1}},golden:{id:"golden",name:"金毛",emoji:"🦮",furColor:"#e0a458",furSecondaryColor:"#f3cf95",bellyBibColor:"#f8e4bf",maskColor:"#eab97a",earInnerColor:"#dfb08c",earTipColor:"#c9903f",noseColor:"#2b2320",mouthColor:"#8a5c40",eyeColorTop:"#4d3419",eyeColorBottom:"#8f6534",pupilColor:"#1d1612",faceShape:"oval",earShape:"floppy",earScale:.82,earSpacing:1,earTilt:0,pupilShape:"round",pupilScale:1.05,eyeScale:.95,noseShape:"round",noseScale:.94,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.08,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{earStyle:"drop",earScale:.82,tailStyle:"plume",tailFluff:1,legLength:1,bodyLength:1.12,bodyHeight:1.04,tailLength:1.15,mane:.7,muzzle:1.15,tongue:!1,browMask:.35}},german:{id:"german",name:"德牧",emoji:"🐕‍🦺",furColor:"#3a2f28",furSecondaryColor:"#c98a3e",bellyBibColor:"#d9a25d",maskColor:"#d19a4d",earOuterColor:"#3a2f28",tailColor:"#3a2f28",earInnerColor:"#c9a084",earTipColor:"#2a211b",noseColor:"#1c1815",mouthColor:"#7a5233",eyeColorTop:"#8a5f2a",eyeColorBottom:"#d2ad6f",pupilColor:"#161110",pattern:"bicolor",faceShape:"square",earShape:"erect",earScale:.8,earSpacing:1,earTilt:.08,pupilShape:"round",pupilScale:1,eyeScale:.92,noseShape:"wide",noseScale:1,noseOffsetY:-.14,mouthShape:"flat",mouthScale:1.1,whiskerLength:.1,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:1.02,tailStyle:"plume",tailFluff:.7,legLength:1.16,bodyLength:1.14,bodyHeight:1.03,tailLength:1.15,mane:.35,muzzle:1.25,tongue:!1,browMask:.7}},tugou:{id:"tugou",name:"中华田园犬",emoji:"🐕",furColor:"#d9a253",furSecondaryColor:"#f2e3c6",bellyBibColor:"#fbf0da",earInnerColor:"#dcae95",earTipColor:"#c08a3e",noseColor:"#2a2320",mouthColor:"#8a5c40",eyeColorTop:"#4a3520",eyeColorBottom:"#8a6636",pupilColor:"#1d1612",faceShape:"oval",earShape:"erect",earScale:.9,earSpacing:1,earTilt:.18,pupilShape:"round",pupilScale:1.08,eyeScale:.96,noseShape:"round",noseScale:.9,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1,whiskerLength:.12,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:.88,tailStyle:"curl",tailFluff:.85,legLength:1,bodyLength:1,bodyHeight:.98,tailLength:1.15,mane:.45,muzzle:1.1,tongue:!1,browMask:.9}}},kl="pomeranian",Wu={cat:{happy:{oneShot:["cat-happy-mew"]},angry:{oneShot:["cat-angry-yowl"]},scared:{oneShot:["cat-scared-mew"]},fight:{oneShot:["cat-fight-yowl"]},sleep:{loop:"cat-sleep-purr"},yawn:{oneShot:["cat-scared-mew"]}},dog:{happy:{oneShot:["dog-happy-bark1","dog-happy-bark2","dog-happy-bark3"]},angry:{oneShot:["dog-angry-growl","dog-angry-grumble"]},scared:{oneShot:["dog-scared-whine"]},fight:{oneShot:["dog-fight-snarl"]},sleep:{loop:"dog-sleep-snore"},yawn:{oneShot:["dog-angry-grumble"]}}},Sx={cat:{"boop-sneeze":"cat-boop-sneeze",hiss:"cat-hiss","soft-land":"cat-soft-land",dizzy:"cat-dizzy","tail-flick":"cat-tail-flick","can-pop":"cat-can-pop"},dog:{"soft-land":"dog-soft-land",dizzy:"dog-dizzy","tail-flick":"dog-tail-flick","can-pop":"dog-can-pop"}};function ea(s,t){return Sx[s][t]??null}function Ni(s,t){const e=Wu[s][t].oneShot;return!e||e.length===0?null:e[Math.floor(Math.random()*e.length)]}function _h(s,t){return Wu[s][t].loop??null}const sc=s=>`/PetAsset/Asset?name=${encodeURIComponent(s)}`,bx=sc("cat-happy-purr"),wx=sc("cat-angry-yowl"),Sh="pet-audio-v1",Ax=360*60*1e3;class wn{ctx=null;enabled=!0;idlePurrEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;gestureUnlockAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;voiceBuffers=new Map;voiceLoads=new Map;voiceRetryAt=new Map;audioFetchInFlight=new Map;loopVoiceName=null;loopVoiceSource=null;loopVoiceGain=null;loopVoiceTarget=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}species="cat";setSpecies(t){this.species=t}playRecordedFirst(t,e,i,n=1){if(!t){i();return}this.playVoice(t,{gain:e,rate:n,onFallback:i})}isPurrToneAllowed(t){return this.enabled?t==="knead"||t==="idle"?this.idlePurrEnabled:!0:!1}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const n=e.currentTime;Number.isFinite(n)?t.gain.setTargetAtTime(i,n,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1;this.isEffectivelyMuted(),this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setMuted(t){const e=!!t;this.isEffectivelyMuted(),this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setEnabled(t){this.enabled=t,t?this.attachGestureUnlock():(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="idle"&&this.currentIntensity>.01&&this.setPurrIntensity(0)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled||(this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const n=t.currentTime;if(!Number.isFinite(n))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=n,!1;const a=e-this.lastHealthRealMs,r=n-this.lastHealthCtxTime;if(a>=700){if(r<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=n}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}attachGestureUnlock(){if(this.gestureUnlockAttached||typeof window>"u")return;this.gestureUnlockAttached=!0;const t=()=>{if(!this.enabled||this.isEffectivelyMuted())return;const e=this.ensureAudioContext();if(e){this.safeResume(e);try{const i=e.createBuffer(1,1,e.sampleRate||44100),n=e.createBufferSource();n.buffer=i,n.connect(e.destination),n.start(0)}catch{}}this.ctx&&this.ctx.state==="running"&&(window.removeEventListener("pointerdown",t,!0),window.removeEventListener("keydown",t,!0),window.removeEventListener("touchstart",t,!0))};window.addEventListener("pointerdown",t,{capture:!0,passive:!0}),window.addEventListener("keydown",t,{capture:!0,passive:!0}),window.addEventListener("touchstart",t,{capture:!0,passive:!0})}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopLoopVoice(),this.voiceBuffers.clear(),this.voiceLoads.clear(),this.voiceRetryAt.clear(),this.graphReady=!1,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=this.isPurrToneAllowed(t)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const n=i.state;(n==="closed"||n==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,n=e.getChannelData(0),a=Math.min(Math.floor(i*.12),Math.floor(n.length*.08)),r=Math.max(1024,n.length-a*2),o=Math.min(Math.floor(i*.55),Math.floor(r*.22)),l=Math.max(512,r-o),c=t.createBuffer(1,l,i),u=c.getChannelData(0);for(let h=0;h<l;h++)u[h]=n[a+h];for(let h=0;h<o;h++){const d=h/o*Math.PI*.5,f=u[h],p=n[a+l+h];u[h]=f*Math.sin(d)+p*Math.cos(d)}return c}static buildSeamlessLoopBuffer(t,e,i=.25){const n=e.sampleRate,a=e.getChannelData(0),r=Math.min(Math.floor(n*.08),Math.floor(a.length*.05)),o=Math.max(1024,a.length-r*2),l=Math.min(Math.floor(n*i),Math.floor(o*.2)),c=Math.max(512,o-l),u=t.createBuffer(1,c,n),h=u.getChannelData(0);for(let d=0;d<c;d++)h[d]=a[r+d];for(let d=0;d<l;d++){const f=d/l*Math.PI*.5;h[d]=h[d]*Math.sin(f)+a[r+c+d]*Math.cos(f)}return u}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,n=i*2,a=Math.max(2048,Math.floor(e*n)),r=new Float32Array(a);let o=0,l=0,c=0,u=0,h=0,d=0,f=0;for(let w=0;w<a;w++){const v=w/e%i/i;let _=.05,I=!1;v<.46?_=Math.pow(Math.sin(v/.46*Math.PI),.65)*.86:v>=.52&&v<.95&&(I=!0,_=Math.pow(Math.sin((v-.52)/.43*Math.PI),.58)),f=f*.9992+(Math.random()*2-1)*.045,o+=((I?27.6:25.2)+f*1.4)/e,o>=1&&(o-=1);let D=0;o<.38?D=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(D=Math.cos(.5*Math.PI*((o-.38)/.16)));const N=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,k=(Math.random()*2-1)*(.07+.14*D)*(I?1.15:.85),U=((D-.28)*1.15+N+k)*_;l+=(U-l)*.065,c+=(l-c)*.11,u+=(U-u)*.24;const P=c*1.55+(u-c)*.48;h=.996*(h+P-d),d=P,r[w]=h}const p=Math.min(Math.floor(e*.35),Math.floor(a*.2)),x=a-p,m=t.createBuffer(1,x,e),g=m.getChannelData(0);let M=0;for(let w=0;w<x;w++){let T=r[w];if(w<p){const v=w/p*Math.PI*.5;T=T*Math.sin(v)+r[x+w]*Math.cos(v)}g[w]=T,M+=T*T}const y=.14/Math.sqrt(M/x+1e-12);for(let w=0;w<x;w++)g[w]=Math.max(-.92,Math.min(.92,g[w]*y));return m}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await wn.fetchAudioArrayBuffer(bx),a=await wn.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.purrBuffer=wn.buildSeamlessPurrBuffer(e,a),this.isPurrToneAllowed(this.currentPurrTone)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=wn.buildGlottalFallbackBuffer(t)),n=t.createBufferSource();n.buffer=i,n.loop=!0;const a=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;n.playbackRate.value=a,n.connect(this.purrFilter);const r=e&&i.duration>.25?Math.random()*(i.duration-.15):0;n.start(0,r),this.purrSource=n}applyPurrParams(t,e,i,n){if(!this.purrGain)return;const a=t.currentTime;if(!Number.isFinite(a))return;const r=i==="chin"?.54:i==="knead"?.28:i==="idle"?.18:.44,o=e>.01?e*r:1e-4;if(this.purrGain.gain.setTargetAtTime(o,a,n),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:i==="idle"?2400:3400;this.purrFilter.frequency.setTargetAtTime(l,a,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"||i==="idle"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,a,.12)}}ensurePurrGraph(){if(!this.enabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}fetchAudioWithCache(t){const e=this.audioFetchInFlight.get(t);if(e)return e;const i=(async()=>{if(typeof caches<"u")try{const o=await(await caches.open(Sh)).match(t);if(o){const l=Number(o.headers.get("x-cached-at")??0);if(l>0&&Date.now()-l<Ax)return await o.arrayBuffer();const c=await o.arrayBuffer();return this.refreshAudioCache(t),c}}catch{}const n=await fetch(t);if(!n.ok)throw new Error(`Audio fetch failed (${n.status})`);const a=await n.clone().arrayBuffer();return this.putAudioCache(t,a,n.headers.get("content-type")),a})().finally(()=>{this.audioFetchInFlight.get(t)===i&&this.audioFetchInFlight.delete(t)});return this.audioFetchInFlight.set(t,i),i}async refreshAudioCache(t){if(!(typeof caches>"u"))try{const e=await fetch(t);if(!e.ok)return;const i=await e.clone().arrayBuffer();await this.putAudioCache(t,i,e.headers.get("content-type"))}catch{}}async putAudioCache(t,e,i){if(!(typeof caches>"u"))try{await(await caches.open(Sh)).put(t,new Response(e,{headers:{"content-type":i??"audio/mpeg","x-cached-at":String(Date.now())}}))}catch{}}static trimLeadingSilence(t,e,i=.06){const n=e.sampleRate,a=e.getChannelData(0),r=Math.min(a.length-64,Math.floor(n*i));let o=0;for(;o<r&&Math.abs(a[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||a.length-o<64)return e;const l=a.length-o,c=t.createBuffer(1,l,n);return c.getChannelData(0).set(a.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,n)=>{try{const a=t.decodeAudioData(e,r=>i(r),r=>n(r??new Error("decodeAudioData failed")));a&&typeof a.then=="function"&&a.then(i,n)}catch(a){n(a)}})}setPurrIntensity(t,e="normal"){const n=this.isPurrToneAllowed(e)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(n<=.01&&!this.graphReady||Math.abs(n-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const a=this.currentIntensity<=.01;if(this.currentIntensity=n,this.currentPurrTone=e,!(n>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){n>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{n>.01?(this.startPurrLoopIfNeeded(this.ctx,a),this.applyPurrParams(this.ctx,n,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(t=1){const e=Math.max(0,Math.min(1,t));this.playRecordedFirst(ea("cat","boop-sneeze"),.55*e,()=>this.playBoopSneezeSynth(e))}playBoopSneezeSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.008,a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(520,n),a.frequency.exponentialRampToValueAtTime(780,n+.045),a.frequency.exponentialRampToValueAtTime(420,n+.11),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.075*i,n+.014),r.gain.exponentialRampToValueAtTime(1e-4,n+.12);const o=this.getMasterOutput(e);a.connect(r),r.connect(o),a.start(n),a.stop(n+.14),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}};const l=n+.3,c=Math.max(1,Math.floor(e.sampleRate*.14)),u=e.createBuffer(1,c,e.sampleRate),h=u.getChannelData(0);for(let x=0;x<c;x++)h[x]=(Math.random()*2-1)*Math.exp(-x/(c*.45));const d=e.createBufferSource();d.buffer=u;const f=e.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(2400,l),f.frequency.exponentialRampToValueAtTime(1100,l+.11),f.Q.value=1.4;const p=e.createGain();p.gain.setValueAtTime(1e-4,l),p.gain.linearRampToValueAtTime(.085*i,l+.015),p.gain.exponentialRampToValueAtTime(1e-4,l+.12),d.connect(f),f.connect(p),p.connect(o),d.start(l),d.stop(l+.14),d.onended=()=>{try{d.disconnect(),f.disconnect(),p.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,n=(async()=>{try{const a=await wn.fetchAudioArrayBuffer(wx),r=await wn.decodeAudioBuffer(i,a);if(this.ctx!==i)return;this.tailYowlBuffer=wn.trimLeadingSilence(i,r,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===n&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=n}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const n=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const a=t.currentTime+.008,r=t.createBufferSource();r.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,a),o.gain.linearRampToValueAtTime(.48,a+.015),o.gain.setValueAtTime(.48,a+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,a+e.duration),r.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=r,this.tailYowlGain=o,r.onended=()=>{this.tailYowlSource===r&&(this.tailYowlSource=null,this.tailYowlGain=null);try{r.disconnect(),o.disconnect()}catch{}},r.start(a),i?.()};if(t.state==="suspended")try{const a=t.resume();if(a&&typeof a.then=="function"){a.then(n).catch(()=>{});return}}catch{}n()}playTailFlick(t=!1,e,i=1,n){const a=this.getReadyContext();if(!a)return;const r=Math.max(0,Math.min(1,i));if(!t){this.prewarmTailPokeYowlBuffer(a),this.playRecordedFirst(ea(n??this.species,"tail-flick"),.5*r,()=>this.playTailFlickChirp(!1,r));return}try{if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(a,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==a||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(a);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===a&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(a,this.tailYowlBuffer,e)});return}}this.playTailFlickChirp(!0,r)}catch{}}playTailFlickChirp(t,e){const i=this.getReadyContext();if(i)try{const n=i.currentTime+.006,a=i.createOscillator(),r=i.createGain();a.type=t?"triangle":"sine",a.frequency.setValueAtTime(t?340:460,n),a.frequency.exponentialRampToValueAtTime(t?210:690,n+.085),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime((t?.09:.06)*e,n+.012),r.gain.exponentialRampToValueAtTime(1e-4,n+.105),a.connect(r),r.connect(this.getMasterOutput(i)),a.start(n),a.stop(n+.12),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}}}catch{}}playBark(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01;for(let n=0;n<2;n++){const a=i+n*.17,r=n===0?330:280,o=t.createOscillator(),l=t.createGain();o.type="square",o.frequency.setValueAtTime(r,a),o.frequency.exponentialRampToValueAtTime(r*.55,a+.11),l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(.05,a+.012),l.gain.exponentialRampToValueAtTime(1e-4,a+.13),o.connect(l),l.connect(e),o.start(a),o.stop(a+.15),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}};const c=Math.max(1,Math.floor(t.sampleRate*.11)),u=t.createBuffer(1,c,t.sampleRate),h=u.getChannelData(0);for(let x=0;x<c;x++)h[x]=(Math.random()*2-1)*Math.exp(-x/(c*.32));const d=t.createBufferSource();d.buffer=u;const f=t.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(900,a),f.Q.setValueAtTime(.9,a);const p=t.createGain();p.gain.setValueAtTime(.055,a),p.gain.exponentialRampToValueAtTime(1e-4,a+.1),d.connect(f),f.connect(p),p.connect(e),d.start(a),d.stop(a+.12),d.onended=()=>{try{d.disconnect(),f.disconnect(),p.disconnect()}catch{}}}}catch{}}playSoftLand(t=1,e){const i=Math.max(0,Math.min(1,t));this.playRecordedFirst(ea(e??this.species,"soft-land"),.55*i,()=>this.playSoftLandSynth(i))}playSoftLandSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.005,a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(165,n),a.frequency.exponentialRampToValueAtTime(88,n+.095),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.08*i,n+.012),r.gain.exponentialRampToValueAtTime(1e-4,n+.11),a.connect(r),r.connect(this.getMasterOutput(e)),a.start(n),a.stop(n+.125),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}}}catch{}}playDizzy(t){this.playRecordedFirst(ea(t??this.species,"dizzy"),.5,()=>this.playDizzySynth())}playDizzySynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,n=t.createOscillator(),a=t.createOscillator(),r=t.createGain(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(610,e),n.frequency.exponentialRampToValueAtTime(410,e+.16),n.frequency.exponentialRampToValueAtTime(490,e+.28),n.frequency.exponentialRampToValueAtTime(320,e+i),a.type="sine",a.frequency.setValueAtTime(12.5,e),r.gain.setValueAtTime(34,e),r.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),a.connect(r),r.connect(n.frequency),n.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),a.start(e),n.stop(e+i+.02),a.stop(e+i+.02),n.onended=()=>{try{a.disconnect(),r.disconnect(),n.disconnect(),o.disconnect()}catch{}}}catch{}}playVoice(t,e={}){const i=this.getReadyContext();if(!i){e.onFallback?.();return}const n=Math.max(0,Math.min(1,e.gain??.55)),a=e.rate&&e.rate>0?e.rate:1;this.loadVoiceBuffer(t,i,!1).then(r=>{if(!r){e.onFallback?.();return}if(!(this.ctx!==i||!this.enabled||this.isEffectivelyMuted()))try{const o=i.currentTime+.01,l=r.duration/a,c=i.createBufferSource();c.buffer=r,c.playbackRate.value=a;const u=i.createGain();u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(n,o+.012),u.gain.setValueAtTime(n,Math.max(o+.02,o+l-.06)),u.gain.linearRampToValueAtTime(1e-4,o+l),c.connect(u),u.connect(this.getMasterOutput(i)),c.onended=()=>{try{c.disconnect(),u.disconnect()}catch{}},c.start(o)}catch{e.onFallback?.()}})}setLoopVoice(t,e,i=.5){const n=t&&this.enabled&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,e)):0;if(!t||n<=.01){if(!this.loopVoiceName&&!this.loopVoiceSource)return;this.fadeOutLoopVoice();return}const a=this.getReadyContext();if(!a){this.stopLoopVoice();return}if(this.loopVoiceName===t){this.loopVoiceTarget=n*i,this.loopVoiceGain&&this.applyLoopGain(a,this.loopVoiceTarget);return}this.stopLoopVoice(),this.loopVoiceTarget=n*i,this.loopVoiceName=t,this.loadVoiceBuffer(t,a,!0).then(r=>{if(this.loopVoiceName===t){if(!r){this.loopVoiceGain||(this.loopVoiceName=null);return}this.startLoopBuffer(a,r)}})}startLoopBuffer(t,e){if(this.ctx===t&&!(!this.enabled||this.isEffectivelyMuted()))try{const i=t.createBufferSource();i.buffer=e,i.loop=!0;const n=t.createGain();n.gain.value=1e-4,i.connect(n),n.connect(this.getMasterOutput(t)),i.start(),this.loopVoiceSource=i,this.loopVoiceGain=n,this.applyLoopGain(t,this.loopVoiceTarget)}catch{}}applyLoopGain(t,e){const i=this.loopVoiceGain;if(i)try{i.gain.setTargetAtTime(Math.max(0,e),t.currentTime,.18)}catch{try{i.gain.value=e}catch{}}}fadeOutLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain,i=this.ctx;if(this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null,!t&&!e)return;try{i&&e&&e.gain.setTargetAtTime(1e-4,i.currentTime,.12)}catch{}const n=()=>{try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}};typeof window<"u"?window.setTimeout(n,420):n()}stopLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain;this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null;try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}}loadVoiceBuffer(t,e,i){const n=`${i?"loop":"one"}:${t}`,a=this.voiceBuffers.get(n);if(a)return Promise.resolve(a);const r=this.voiceLoads.get(n);if(r)return r;const o=typeof performance<"u"?performance.now():Date.now(),l=this.voiceRetryAt.get(n)??0;if(o<l)return Promise.resolve(null);const c=(async()=>{try{const u=await wn.decodeAudioBuffer(e,await this.fetchAudioWithCache(sc(t)));if(this.ctx!==e)return null;const h=i?wn.buildSeamlessLoopBuffer(e,u):u;return this.voiceBuffers.set(n,h),this.voiceRetryAt.delete(n),h}catch{return this.voiceRetryAt.set(n,o+5e3),null}})().finally(()=>{this.voiceLoads.get(n)===c&&this.voiceLoads.delete(n)});return this.voiceLoads.set(n,c),c}playHiss(){this.playRecordedFirst(ea("cat","hiss"),.5,()=>this.playHissSynth())}playHissSynth(){const t=this.getReadyContext();if(t)try{const i=Math.max(1,Math.floor(t.sampleRate*.55)),n=t.createBuffer(1,i,t.sampleRate),a=n.getChannelData(0);for(let c=0;c<i;c++){const u=c/t.sampleRate,h=Math.min(1,u/.04)*Math.exp(-u*3.4);a[c]=(Math.random()*2-1)*h}const r=t.createBufferSource();r.buffer=n;const o=t.createBiquadFilter();o.type="highpass",o.frequency.value=2400;const l=t.createGain();l.gain.value=.32,r.connect(o),o.connect(l),l.connect(this.getMasterOutput(t)),r.onended=()=>{try{r.disconnect(),o.disconnect(),l.disconnect()}catch{}},r.start()}catch{}}playYawn(t="cat"){const e=t==="cat"?.82:.85;this.playRecordedFirst(Ni(t,"yawn"),.35,()=>this.playYawnSynth(t),e)}playYawnSynth(t="cat"){const e=this.getReadyContext();if(e)try{const i=e.currentTime+.01,n=t==="dog"?1.45:1.1,a=t==="dog"?185:520,r=this.getMasterOutput(e),o=e.createOscillator();o.type="sawtooth",o.frequency.setValueAtTime(a,i),o.frequency.linearRampToValueAtTime(a*1.32,i+n*.32),o.frequency.linearRampToValueAtTime(a*.74,i+n);const l=e.createBiquadFilter();l.type="lowpass",l.Q.value=3,l.frequency.setValueAtTime(900,i),l.frequency.linearRampToValueAtTime(1700,i+n*.3),l.frequency.linearRampToValueAtTime(480,i+n);const c=e.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.085,i+.18),c.gain.setValueAtTime(.075,i+n*.62),c.gain.exponentialRampToValueAtTime(1e-4,i+n),o.connect(l),l.connect(c),c.connect(r),o.start(i),o.stop(i+n+.02);const u=Math.max(1,Math.floor(e.sampleRate*n)),h=e.createBuffer(1,u,e.sampleRate),d=h.getChannelData(0);for(let m=0;m<u;m++){const g=m/e.sampleRate,M=Math.sin(g/n*Math.PI)**1.5;d[m]=(Math.random()*2-1)*M*.5}const f=e.createBufferSource();f.buffer=h;const p=e.createBiquadFilter();p.type="bandpass",p.frequency.value=1100,p.Q.value=.7;const x=e.createGain();x.gain.value=.12,f.connect(p),p.connect(x),x.connect(r),f.start(i),o.onended=()=>{try{o.disconnect(),l.disconnect(),c.disconnect(),f.disconnect(),p.disconnect(),x.disconnect()}catch{}}}catch{}}playFightYowl(){this.playRecordedFirst(Ni("cat","fight"),.5,()=>this.playFightYowlSynth())}playFightYowlSynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.01,i=.95,n=t.createOscillator(),a=t.createOscillator(),r=t.createGain(),o=t.createGain(),l=t.createBiquadFilter();n.type="sawtooth",n.frequency.setValueAtTime(520,e),n.frequency.exponentialRampToValueAtTime(980,e+i*.35),n.frequency.exponentialRampToValueAtTime(400,e+i),a.type="sine",a.frequency.value=7.5,r.gain.value=42,a.connect(r),r.connect(n.frequency),l.type="lowpass",l.frequency.value=2200,l.Q.value=1.4,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.1,e+.06),o.gain.setValueAtTime(.09,e+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,e+i),n.connect(l),l.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),a.start(e),n.stop(e+i+.02),a.stop(e+i+.02),n.onended=()=>{try{n.disconnect(),a.disconnect(),r.disconnect(),l.disconnect(),o.disconnect()}catch{}}}catch{}}}const Tx=.96,ba=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],Oo=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function Ex(s){if(s<0||s>=Tx)return{open:0,width:1};const t=s/.04,e=Math.min(ba.length-1,Math.floor(t)),i=Math.min(ba.length-1,e+1),n=t-e;return{open:ba[e]+(ba[i]-ba[e])*n,width:Oo[e]+(Oo[i]-Oo[e])*n}}const Ft=new wn,hs=16,Cx=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function ti(s,t){if(!s)return{hex:t};const e=s.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const n=Math.min(255,parseInt(i[1],10)),a=Math.min(255,parseInt(i[2],10)),r=Math.min(255,parseInt(i[3],10)),o=`#${n.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function Px(s,t){const e=t==="3d",i=s.accentColor||"#d4f044",n=s.accentSideColor||"#92ba12",r=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(s.builtin!==!1)switch(s.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#1a1a1a",eyeBottom:"#2b2b2b",pupil:"#000000",lid:"#2a2a2e",squintLine:"#8f8f96",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:r,accentSide:n};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:r,accentSide:n};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:r,accentSide:n};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:r,accentSide:n};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:r,accentSide:n};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:r,accentSide:n}}{const o=s.pattern||"solid",l=ti(s.furColor,"#f2a452").hex,c=new Yt(l),u=.299*c.r+.587*c.g+.114*c.b<.16,h=ti(s.whiskerColor,u?"#d8dce4":"#7f7268"),d=s.blushColor?ti(s.blushColor,"#f4889e").hex:null;return{id:s.id||"custom",fur:l,light:ti(s.bellyBibColor,"#faf8f2").hex,dark:ti(s.stripeColor||s.furSecondaryColor||l,"#664422").hex,patchA:ti(s.maskColor,"#ea9445").hex,patchB:ti(s.calicoPatchColor,"#2e2927").hex,point:ti(s.maskColor||s.earOuterColor,"#5a4436").hex,earOuter:s.earOuterColor&&s.earOuterColor.toLowerCase()!==l.toLowerCase()?ti(s.earOuterColor,l).hex:null,earTip:s.earTipColor&&s.earTipColor.toLowerCase()!==(s.earOuterColor||l).toLowerCase()?ti(s.earTipColor,l).hex:null,tailBase:s.tailColor&&s.tailColor.toLowerCase()!==l.toLowerCase()?ti(s.tailColor,l).hex:null,tailTip:s.tailTipColor&&s.tailTipColor.toLowerCase()!==l.toLowerCase()?ti(s.tailTipColor,l).hex:null,tailStripes:s.tailStripes||o==="tabby"?1:0,armColor:s.armColor&&s.armColor.toLowerCase()!==l.toLowerCase()?ti(s.armColor,l).hex:null,blush:d,inner:ti(s.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:s.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:s.earInnerColor?.9:0,shade:e?.86:0,paw:ti(s.pawColor||l,"#faf8f2").hex,pawTuckLine:u?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:h.hex,whiskerOpacity:h.opacity??.6,nose:s.noseColor?ti(s.noseColor,"#ee8e9e").hex:u?null:"#ee8e9e",mouth:s.mouthColor?ti(s.mouthColor,"#5e5550").hex:u?null:"#5e5550",eyebrow:ti(s.eyebrowColor,u?"#e8e2d4":s.outlineColor||"#4a3d35").hex,eyeTop:ti(s.eyeColorTop,"#4a88d8").hex,eyeBottom:ti(s.eyeColorBottom||s.eyeColorTop,"#a3d2f2").hex,rightEyeTop:s.rightEyeColorTop?ti(s.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:s.rightEyeColorBottom||s.rightEyeColorTop?ti(s.rightEyeColorBottom||s.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:ti(s.pupilColor,"#10141c").hex,lid:ti(s.squintColor,"#282c36").hex,squintLine:ti(s.squintColor,"#282c36").hex,eyeCatchlight:s.eyeCatchlight!==!1,isDarkFur:u,lightContour:u?null:ti(s.outlineColor,"#6b5e54").hex,accent:i,accentRight:r,accentSide:n}}}class Rx{uniforms;constructor(){this.uniforms={uFur:{value:new Yt("#141315")},uLight:{value:new Yt("#f7f5ee")},uDark:{value:new Yt("#141315")},uPatchA:{value:new Yt("#141315")},uPatchB:{value:new Yt("#141315")},uPoint:{value:new Yt("#141315")},uInner:{value:new Yt("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uRimColor:{value:new Yt("#7fd4e8")},uPawColor:{value:new Yt("#151417")},uEarOuter:{value:new Yt("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new Yt("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new Yt("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new Yt("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new Yt("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uDogMask:{value:0},uDogBrow:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:hs},()=>new ai)},uSpotCol:{value:Array.from({length:hs},()=>new ai)},uSpotMeta:{value:Array.from({length:hs},()=>new ai)},uBend:{value:new ai(0,0,0,0)},uHeadRot:{value:new E(-.04,0,0)},uCatStance:{value:0},uStanceDrop:{value:0},uCatHeadFwd:{value:0},uHeadPivotZ:{value:0},uDogMode:{value:0}}}setBodyDeform(t,e,i,n,a,r,o,l=0,c=0,u=0,h=0,d=0){this.uniforms.uBend.value.set(t,e,i,n),this.uniforms.uHeadRot.value.set(a,r,o),this.uniforms.uCatStance.value=l,this.uniforms.uStanceDrop.value=c,this.uniforms.uCatHeadFwd.value=u,this.uniforms.uHeadPivotZ.value=h,this.uniforms.uDogMode.value=d}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const n=`
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>
      attribute vec3 rest;
      attribute float along;
      #ifdef QUADRUPED
        attribute vec4 quadPart;
        varying vec4 vQuadPart;
      #endif
      #ifdef CAT_BODY
        uniform vec4 uBend;
        uniform vec3 uHeadRot;
        uniform float uCatStance;
        uniform float uStanceDrop;
        uniform float uCatHeadFwd;
        uniform float uHeadPivotZ;
        uniform float uDogMode;
      #endif
      varying vec3 vRest;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying float vAlong;
      void main() {
        #if defined(CAT_BODY) || defined(QUADRUPED) || defined(EAR)
          vRest = rest;
        #else
          vRest = position;
        #endif
        vAlong = along;
        #ifdef QUADRUPED
          vQuadPart = quadPart;
        #endif

        vec3 transformed = position;
        vec3 objectNormal = normal;

        #include <morphnormal_vertex>
        #include <morphtarget_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>

        vec3 localPos = transformed;
        vec3 localNrm = objectNormal;

        #ifdef CAT_BODY
          const float HEAD_CY = 1.56;
          const float BODY_H = 1.98;
          const float W_HEAD = 0.8226517; // pow(smoothstep(0.14, 1.75, 1.56), 1.45)
          const float S_HEAD = 0.8588995; // smoothstep(0.18, 1.98, 1.56)

          float x0 = position.x;
          float y0 = position.y;
          float z0 = position.z;

          float catHeadW = smoothstep(1.14, 1.44, y0);
          // 狗的头壳下段包含脸颊和短吻，坐姿侧转时必须整体跟随 headMount；
          // 若沿用猫的 1.44 上限，低位脸颊会少转，形成右下角缺一块的错位。
          float dogHeadW = smoothstep(1.24, 1.36, y0);
          float headW = mix(catHeadW, dogHeadW, uDogMode);
          float sSpine = smoothstep(0.14, 1.75, y0);
          float wTorso = pow(max(0.0, sSpine), 1.45);
          float w = mix(wTorso, W_HEAD, headW);
          float sw = smoothstep(0.18, BODY_H, y0);
          float headSinkY = HEAD_CY * (1.0 - uBend.z * S_HEAD);
          float swell = 1.0 + uBend.w * smoothstep(1.30, 0.65, y0) * smoothstep(0.0, 0.25, y0);

          vec3 pDef = vec3(x0 * swell, y0, z0 * swell);
          // 站姿：把 y<1.32 的躯干按 smoothstep 收成细支架，四足躯干接管外观；
          // 头部（y≥1.32）完全不受影响，因此换物种/换姿势都不会破坏五官贴合
          if (uCatStance > 0.001) {
            float stanceK = smoothstep(0.86, 1.32, y0);
            float stanceR = mix(1.0, stanceK, uCatStance);
            pDef = vec3(pDef.x * stanceR, pDef.y, pDef.z * stanceR);
          }
          // 站姿时头型随 headMount 一起下沉；权重用与头部旋转相同的 headW，
          // 头骨区域整体平移（不变形），颈段平滑过渡
          pDef.y -= uStanceDrop * headW;
          // 站姿时头型随 headMount 一起前移（探到肩前），权重同 headW；与下沉同理，
          // 头壳与五官必须同量，否则脸会裂开。坐姿 uCatHeadFwd=0，头仍居中。
          pDef.z += uCatHeadFwd * headW;
          float headPivotY = HEAD_CY - uStanceDrop;

          if (headW > 0.001) {
            float ax = uHeadRot.x * headW;
            float ay = uHeadRot.y * headW;
            float az = uHeadRot.z * headW;
            float cx = cos(ax), sx = sin(ax);
            float cy = cos(ay), sy = sin(ay);
            float cz = cos(az), sz = sin(az);
            // Exact column-major R = Ry(ay) * Rx(ax) * Rz(az) matching THREE.Euler(..., 'YXZ')
            mat3 rot = mat3(
              cy * cz + sy * sx * sz,   cx * sz,   -sy * cz + cy * sx * sz,
              -cy * sz + sy * sx * cz,  cx * cz,    sy * sz + cy * sx * cz,
              sy * cx,                 -sx,         cy * cx
            );
            // 绕「前移后的头心」旋转：先减去头心 z 前移量，转完再加回，
            // 与绕自身原点转的 headMount（五官）保持贴合（头壳已前移，绕 z=0 转会裂脸）
            vec3 rel = vec3(pDef.x, pDef.y - headPivotY, pDef.z - uHeadPivotZ * headW);
            rel = rot * rel;
            pDef = vec3(rel.x, rel.y + headPivotY, rel.z + uHeadPivotZ * headW);
            localNrm = rot * localNrm;
          }

          // Subtle analytical normal tilt for torso spine shear + squash
          float torsoFactor = 1.0 - headW;
          if (torsoFactor > 0.001) {
            float dwApprox = 0.68 * torsoFactor;
            localNrm.y -= (uBend.x * localNrm.x + uBend.y * localNrm.z) * dwApprox;
            localNrm.y /= max(0.75, 1.0 - uBend.z * sw * torsoFactor);
          }

          float torsoY = pDef.y * (1.0 - uBend.z * sw);
          float headRigidY = pDef.y - HEAD_CY + headSinkY;
          localPos = vec3(pDef.x + uBend.x * w, mix(torsoY, headRigidY, headW), pDef.z + uBend.y * w);
        #endif

        vNormal = normalize(normalMatrix * localNrm);
        vec4 mv = modelViewMatrix * vec4(localPos, 1.0);
        #ifdef ARM
          ${Cx}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,a=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip, uRimColor;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform float uDogMask, uDogBrow;
      uniform int uSpotCount;
      uniform vec4 uSpotPos[${hs}];
      uniform vec4 uSpotCol[${hs}];
      uniform vec4 uSpotMeta[${hs}];
      varying vec3 vRest;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying float vAlong;
      #ifdef QUADRUPED
        varying vec4 vQuadPart;
      #endif

      float blob(vec2 p, vec2 c, vec2 r) {
        return 1.0 - smoothstep(0.92, 1.0, length((p - c) / r));
      }
      float blob3(vec3 p, vec3 c, float r) {
        return 1.0 - smoothstep(r * 0.92, r, length(p - c));
      }
      float stroke(vec2 p, vec2 a, vec2 b, float w, float taper) {
        vec2 ab = b - a;
        float h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
        float r = w * mix(1.0, taper, h);
        return 1.0 - smoothstep(r * 0.84, r, length(p - a - ab * h));
      }
      float rings(float x, float n, float fill) {
        float f = fract(x * n);
        float d = abs(f - 0.5);
        return 1.0 - smoothstep(fill * 0.5 - 0.03, fill * 0.5, d);
      }

      void main() {
        vec3 col = uFur;
        vec3 p = vRest;
        float light = 0.0, dark = 0.0, inner = 0.0, point = 0.0;
        float pa = 0.0, pb = 0.0;

        #if defined(CAT_BODY) || defined(QUADRUPED)
          // Unified one-piece KuroCat body+head rest coordinates (y: 0.0 desk -> 1.98 crown, head center at y=1.56)
          vec3 hp = vec3(p.x / 0.62, (p.y - 1.56) / 0.44, p.z / 0.50);
          float headZone = smoothstep(1.22, 1.42, p.y);
          float torsoZone = 1.0 - smoothstep(1.18, 1.42, p.y);

          // Uniform-coherent early skips: solid Black Cat skips 100% of procedural pattern ALU ops!
          float hasHeadMark = uPoints + uMuzzle + uTuxedo + uStripes;
          if (hasHeadMark > 0.01 && hp.z > -0.10) {
            vec2 q = hp.xy;
            if (uPoints > 0.01) {
              // Colourpoint face mask (Siamese & Ragdoll upper cap/temples)
              float maskDist = length((q - vec2(0.0, 0.08)) / vec2(0.95, 0.86));
              float facePoint = (1.0 - smoothstep(0.62, 1.04, maskDist)) * smoothstep(-0.35, 0.05, q.y) * smoothstep(-0.08, 0.25, hp.z);
              point = max(point, facePoint * headZone);
            }

            if (uMuzzle > 0.01 || uTuxedo > 0.01) {
              // Soft pale cat muzzle pads & chin
              float m = max(
                max(blob(q, vec2(-0.18, -0.34), vec2(0.28, 0.24)), blob(q, vec2(0.18, -0.34), vec2(0.28, 0.24))),
                blob(q, vec2(0.0, -0.54), vec2(0.32, 0.24))
              );
              light = max(light, m * uMuzzle * headZone);

              if (uTuxedo > 0.01) {
                // Wide fluffy inverted-V Ragdoll / Tuxedo white blaze flowing smoothly down into the chest bib!
                float blazePeak = (1.0 - smoothstep(0.0, 0.14, abs(q.x) - max(0.0, (0.34 - q.y) * 0.72)))
                                * smoothstep(-0.75, -0.25, q.y)
                                * (1.0 - smoothstep(0.26, 0.42, q.y))
                                * smoothstep(0.12, 0.36, hp.z);
                light = max(light, max(m, blazePeak) * uTuxedo * headZone);
              }
            }

            if (uStripes > 0.01) {
              // Tabby forehead "M" & cheek whiskers-line streaks
              float mk = stroke(q, vec2(0.0, 0.36), vec2(0.0, 0.82), 0.072, 0.52);
              mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.16, 0.34), vec2(0.30, 0.80), 0.062, 0.44));
              mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.66, 0.04), vec2(0.96, 0.14), 0.058, 0.42));
              mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.68, -0.18), vec2(0.96, -0.12), 0.052, 0.42));
              dark = max(dark, mk * uStripes * headZone * smoothstep(0.05, 0.30, hp.z));
            }
          }

          if (uDogMask > 0.01 && hp.z > -0.10) {
            // 犬类面罩：浅色口鼻 + 两颊 + 眉点。
            // 用 bellyBib 色上色（二哈=雪白、德牧/田园犬=黄），所以同一套形状按品种换色
            // 就能分别还原二哈的白口罩、德牧的黄脸颊、田园犬的眉上两点。
            float dm = max(
              blob(hp.xy, vec2(-0.20, -0.30), vec2(0.34, 0.30)),
              blob(hp.xy, vec2(0.20, -0.30), vec2(0.34, 0.30))
            );
            dm = max(dm, blob(hp.xy, vec2(0.0, -0.50), vec2(0.38, 0.26)));
            light = max(light, dm * uDogMask * headZone * smoothstep(-0.10, 0.18, hp.z));
            float brow = max(
              blob(hp.xy, vec2(-0.40, 0.42), vec2(0.15, 0.10)),
              blob(hp.xy, vec2(0.40, 0.42), vec2(0.15, 0.10))
            );
            light = max(light, brow * uDogBrow * headZone * smoothstep(0.0, 0.30, hp.z));
          }

          // 2) Seamless chest bib & lower torso markings (skip atan() entirely on solid breeds!)
          float bib = 0.0;
          #ifdef QUADRUPED
            // 犬类腿/爪/尾是独立几何，局部坐标里没有真实躯干高度；直接套胸口白斑会在
            // 每条腿正面刷出一条白竖条纹，因此按部件权重把它们排除在白斑之外。
            float quadTorso = 1.0 - clamp(vQuadPart.x + vQuadPart.y + vQuadPart.z, 0.0, 1.0);
          #else
            float quadTorso = 1.0;
          #endif
          if (uBib > 0.01 || uTuxedo > 0.01 || uStripes > 0.01 || uCalico > 0.01 || (uPoints > 0.5 && uTuxedo > 0.5)) {
            float ang = abs(atan(p.x, p.z));
            if (uBib > 0.01 || uTuxedo > 0.01 || uCalico > 0.01) {
              float bibW = mix(0.46, 0.74, smoothstep(0.45, 1.35, p.y));
              bib = (1.0 - smoothstep(bibW * 0.88, bibW, ang)) * (1.0 - smoothstep(1.30, 1.48, p.y));
              bib *= quadTorso;
              #ifdef QUADRUPED
                // 犬的胸毛是「围兜」，必须停在腿根上方；否则白斑会顺着躯干一路刷到
                // 两条前腿之间，正面看成一条内裤。
                bib *= smoothstep(0.92, 1.12, p.y);
              #endif
              light = max(light, bib * max(uBib, uTuxedo));
            }

            // Ragdoll soft warm taupe flanks along outer thighs
            if (uPoints > 0.5 && uTuxedo > 0.5) {
              float flank = smoothstep(0.75, 1.35, ang) * smoothstep(0.08, 0.45, p.y) * (1.0 - smoothstep(0.85, 1.25, p.y));
              point = max(point, flank * 0.62);
            }

            if (uStripes > 0.01) {
              // Tabby continuous flank & back rings
              float wave = p.y * 0.88 + 0.05 * sin(ang * 3.0);
              float reach = smoothstep(0.55, 1.05, ang);
              float band = rings(wave, 5.2, 0.36 * reach) * step(0.18, p.y) * torsoZone;
              dark = max(dark, band * uStripes);
            }
          }

          if (uCalico > 0.01) {
            // Calico organic head + side flank patches wrapping seamlessly into 3D shoulders!
            pa = max(
              blob3(p, vec3(-0.38, 1.82, 0.14), 0.44),
              blob3(p, vec3(-0.54, 0.76, 0.08), 0.62) * (1.0 - bib * 0.85)
            );
            pb = max(
              blob3(p, vec3(0.44, 1.76, 0.06), 0.40),
              blob3(p, vec3(0.56, 0.72, 0.06), 0.62) * (1.0 - bib * 0.85)
            );
          }
        #endif

        #ifdef EAR
          float earAbsY = abs(p.y);
          point = smoothstep(0.02, 0.15, earAbsY);
          float rMax = mix(0.24, 0.0, clamp((earAbsY + 0.05) / 0.36, 0.0, 1.0));
          inner = (1.0 - smoothstep(0.46, 0.58, abs(p.x) / max(rMax, 0.001)))
                * smoothstep(0.04, 0.08, p.y)
                * (1.0 - smoothstep(0.22, 0.25, p.y))
                * smoothstep(-0.02, 0.04, p.z);
          #ifdef LEFT
            pa = 1.0; pb = 0.0;
          #else
            pa = 0.0; pb = 1.0;
          #endif
        #endif

        #ifdef TAIL
          float tStrip = max(uStripes, uTailStripes);
          dark = max(dark, rings(vAlong, 5.0, 0.40) * step(0.16, vAlong) * tStrip);
          dark = max(dark, smoothstep(0.88, 0.91, vAlong) * tStrip);
          pa = rings(vAlong + 0.14, 1.0, 0.32);
          pb = 1.0 - pa;
          point = smoothstep(0.0, 0.34, vAlong);
          light = max(light, smoothstep(0.85, 0.90, vAlong) * uTuxedo * (1.0 - uPoints));
        #endif

        #ifdef ARM
          dark = max(dark, rings(vAlong, 3.0, 0.34) * step(0.32, vAlong) * uStripes);
          // Calico: upper shoulder flows seamlessly out of left orange / right charcoal flank patch into snow-white kitten mittens!
          #ifdef LEFT
            pa = (1.0 - smoothstep(0.24, 0.48, vAlong));
          #else
            pb = (1.0 - smoothstep(0.24, 0.48, vAlong));
          #endif
          // Siamese (uPoints && !uTuxedo): smooth toasted-cream flank -> chocolate stockings;
          // Ragdoll (uPoints && uTuxedo): snow-white mitten arms + signature warm taupe oval spot on viewer's RIGHT forearm!
          if (uPoints > 0.5 && uTuxedo < 0.5) {
            point = smoothstep(0.20, 0.78, vAlong);
          } else if (uPoints > 0.5 && uTuxedo > 0.5) {
            light = smoothstep(0.18, 0.48, vAlong);
            #ifndef LEFT
              float spotBand = 1.0 - smoothstep(0.05, 0.14, abs(vAlong - 0.62));
              float frontFace = smoothstep(-0.15, 0.45, normalize(vNormal).z);
              point = spotBand * frontFace * 0.82;
              light *= (1.0 - point);
            #endif
          }
        #endif

        #ifdef QUADRUPED
          // Smooth unified quadruped zone blending (legM = x, pawM = y, tailM = z, partAlong = w)
          float qLeg = vQuadPart.x;
          float qPaw = vQuadPart.y;
          float qTail = vQuadPart.z;
          float qAlong = vQuadPart.w;
          if (qLeg > 0.005) {
            float legStripe = rings(qAlong, 3.0, 0.34) * step(0.24, qAlong) * uStripes;
            dark = mix(dark, legStripe, qLeg);
            if (uPoints > 0.5 && uTuxedo < 0.5) {
              // Siamese chocolate stockings
              point = mix(point, smoothstep(0.18, 0.72, qAlong), qLeg);
            } else if (uPoints > 0.5 && uTuxedo > 0.5) {
              // Ragdoll pure snow-white plush legs & mittens
              light = mix(light, smoothstep(0.06, 0.36, qAlong), qLeg);
              point *= (1.0 - qLeg * smoothstep(0.04, 0.30, qAlong));
            }
          }
          if (qTail > 0.005) {
            float tStrip = max(uStripes, uTailStripes);
            float tDark = max(rings(qAlong, 5.0, 0.40) * step(0.16, qAlong) * tStrip, smoothstep(0.88, 0.91, qAlong) * tStrip);
            dark = mix(dark, tDark, qTail);
            pa = mix(pa, rings(qAlong + 0.14, 1.0, 0.32), qTail);
            pb = mix(pb, 1.0 - rings(qAlong + 0.14, 1.0, 0.32), qTail);
            point = mix(point, smoothstep(0.0, 0.34, qAlong), qTail);
            light = mix(light, smoothstep(0.85, 0.90, qAlong) * uTuxedo * (1.0 - uPoints), qTail);
          }
        #endif

        #ifdef PAW
          col = uPawColor;
        #else
          #ifdef EAR
            col = mix(col, uEarOuter, uEarOuterAmt * smoothstep(0.0, 0.12, abs(p.y)));
            col = mix(col, uEarTip, uEarTipAmt * smoothstep(0.16, 0.38, abs(p.y)));
          #endif
          #ifdef ARM
            col = mix(col, uArmColor, uArmColorAmt * smoothstep(0.04, 0.28, vAlong));
          #endif
          #ifdef TAIL
            col = mix(col, uTailBase, uTailBaseAmt * smoothstep(0.0, 0.24, vAlong));
          #endif
          #ifdef QUADRUPED
            col = mix(col, uArmColor, uArmColorAmt * vQuadPart.x * smoothstep(0.04, 0.28, vQuadPart.w));
            col = mix(col, uTailBase, uTailBaseAmt * vQuadPart.z * smoothstep(0.0, 0.24, vQuadPart.w));
          #endif
          col = mix(col, uPatchA, pa * uCalico);
          col = mix(col, uPatchB, pb * uCalico);
          col = mix(col, uPoint, point * uPoints);
          col = mix(col, uDark, dark);
          col = mix(col, uLight, light);
          col = mix(col, uInner, inner * uInnerAmt);
          #ifdef QUADRUPED
            col = mix(col, uTailTip, smoothstep(0.70, 0.90, vQuadPart.w) * uTailTipAmt * vQuadPart.z);
            col = mix(col, uPawColor, vQuadPart.y);
          #endif

          // Full MCP custom spots/birthmarks support on head, body, leftArm, and rightArm!
          if (uSpotCount > 0) {
            for (int si = 0; si < ${hs}; si++) {
              if (si >= uSpotCount) break;
              vec4 spPos = uSpotPos[si];
              vec4 spCol = uSpotCol[si];
              vec4 spMeta = uSpotMeta[si];
              float partCode = spMeta.x;
              float rot = spMeta.y;
              float smask = 0.0;

              #if defined(CAT_BODY) || defined(QUADRUPED)
                if (partCode < 0.5) {
                  // Head spot (matches 2D head spot coordinates: +x right, -y up in 3D)
                  vec2 d = vec2(hp.x - spPos.x, hp.y - spPos.y);
                  float ca = cos(rot), sa = sin(rot);
                  vec2 rd = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
                  float dist = length(rd / max(spPos.zw, vec2(0.04)));
                  smask = (1.0 - smoothstep(0.84, 1.0, dist)) * headZone * smoothstep(-0.05, 0.25, hp.z);
                } else if (partCode < 1.5) {
                  // Body spot (front torso)
                  vec2 bp = vec2(p.x / 0.68, (p.y - 0.66) / 0.56);
                  vec2 d = vec2(bp.x - spPos.x, bp.y - spPos.y);
                  float ca = cos(rot), sa = sin(rot);
                  vec2 rd = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
                  float dist = length(rd / max(spPos.zw, vec2(0.04)));
                  smask = (1.0 - smoothstep(0.84, 1.0, dist)) * torsoZone * smoothstep(-0.05, 0.22, p.z);
                }
              #endif

              #ifdef ARM
                #ifdef LEFT
                  if (partCode > 1.5 && partCode < 2.5) {
                    float dAlong = abs(vAlong - spPos.x) / max(spPos.z, 0.05);
                    float fFace = smoothstep(-0.20, 0.35, normalize(vNormal).z);
                    smask = (1.0 - smoothstep(0.75, 1.0, dAlong)) * fFace;
                  }
                #else
                  if (partCode > 2.5) {
                    float dAlong = abs(vAlong - spPos.x) / max(spPos.z, 0.05);
                    float fFace = smoothstep(-0.20, 0.35, normalize(vNormal).z);
                    smask = (1.0 - smoothstep(0.75, 1.0, dAlong)) * fFace;
                  }
                #endif
              #endif

              if (smask > 0.001) {
                col = mix(col, spCol.rgb, clamp(smask * spCol.a, 0.0, 1.0));
              }
            }
          }
        #endif

        #ifdef TAIL
          // Fluffy tail tip colour (vAlong: 0 at root -> 1 at tip), feathered over the last stretch
          col = mix(col, uTailTip, smoothstep(0.70, 0.90, vAlong) * uTailTipAmt);
        #endif

        // Designer-vinyl / soft matte-velvet 3D studio lighting (inspired by KuroCat app icon — ZERO KeyCat white outline!)
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewDir);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        // Pre-normalized (-0.28, 0.74, 0.62) and (0.58, 0.24, 0.45)
        float keyLit = dot(n, vec3(-0.2785, 0.7361, 0.6167));
        float fillLit = dot(n, vec3(0.7510, 0.3108, 0.5827));

        // Keep crown-to-ear join seamlessly unified in value
        #if defined(CAT_BODY) || defined(QUADRUPED)
          float earJoin = smoothstep(1.66, 1.94, p.y);
          keyLit = mix(keyLit, max(keyLit, 0.56), earJoin * 0.55);
          // Subtle cozy contact AO right at desk base
          float baseAO = mix(0.84, 1.0, smoothstep(0.0, 0.24, p.y));
        #else
          float baseAO = 1.0;
        #endif
        #ifdef EAR
          keyLit = mix(keyLit, 0.56, 0.48);
        #endif

        if (uIsDarkFur > 0.5) {
          // True deep velvety jet-black in linear space (gamma-correct subtle sheen + crisp dark-velvet silhouette rim!)
          float velvetKey = pow(max(0.0, keyLit), 1.65);
          float velvetFill = max(0.0, fillLit) * 0.16;
          vec3 sheen = vec3(0.0115, 0.0125, 0.0165) * (velvetKey + velvetFill);
          vec3 rimGlow = vec3(0.022, 0.025, 0.034) * pow(1.0 - ndv, 2.7);
          col += (sheen + rimGlow) * uShade;
          col *= mix(1.0, baseAO, uShade);
        } else {
          // Soft sculptural plush illumination for Ragdoll, Orange Tabby, Calico & Siamese
          float wrap = keyLit * 0.5 + 0.5;
          float shadeMul = mix(0.84, 1.08, smoothstep(0.12, 0.92, wrap));
          col *= mix(1.0, shadeMul * baseAO, uShade);
          col += vec3(0.036, 0.032, 0.028) * max(0.0, keyLit) * uShade * 0.45;
          // Gentle warm-cool grazing edge softness
          col *= 1.0 - uShade * 0.14 * pow(1.0 - ndv, 2.2);
        }

        // 细而清晰的外缘轮廓：只在法线几乎背对视线的窄带显色，让宠物在任意桌面背景上都有边界。
        float rimBand = pow(1.0 - ndv, 8.0);
        col = mix(col, uRimColor, rimBand * 0.72);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `;return new Vn({uniforms:this.uniforms,vertexShader:n,fragmentShader:a,defines:i})}applyPalette(t,e=[]){const i=(c,u)=>{this.uniforms[c].value.set(u)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,i("uRimColor",t.isDarkFur?"#7fd4e8":"#4a3d35"),t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const n=Array.isArray(e)?e.slice(0,hs):[],a=this.uniforms.uSpotPos.value,r=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new Yt;this.uniforms.uSpotCount.value=n.length;for(let c=0;c<n.length;c++){const u=n[c],h=u.part==="head"?0:u.part==="body"?1:u.part==="leftArm"?2:3;h===0?a[c].set(u.x,-u.y,Math.max(.06,u.rx/55),Math.max(.06,u.ry/45)):h===1?a[c].set(u.x,-u.y,Math.max(.06,u.rx/65),Math.max(.06,u.ry/65)):a[c].set(Math.max(.08,Math.min(.92,u.x)),u.y||0,Math.max(.06,u.rx/95),Math.max(.06,u.ry/30));try{l.set(u.color||"#3c3634")}catch{l.set("#3c3634")}r[c].set(l.r,l.g,l.b,u.opacity??.85),o[c].set(h,-(u.rotation||0),0,0)}}}class wi{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),a=e/n;for(let r=0;r<n;r++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*a,this.x+=this.v*a;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class Dx{x;v=new E;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),a=e/n;for(let r=0;r<n;r++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*a,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*a,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*a,this.x.x+=this.v.x*a,this.x.y+=this.v.y*a,this.x.z+=this.v.z*a;return this.x}}const Zt=(s,t)=>1-Math.exp(-s*t),Dt=(s,t,e)=>Math.max(t,Math.min(e,s)),Rt=(s,t,e)=>s+(t-s)*e,Gt=(s,t,e)=>{const i=Dt((e-s)/(t-s),0,1);return i*i*(3-2*i)};function Cs(s){let t=0,e=0,i=!1;const n=s.map(({geo:f,matrix:p,color:x})=>{const m=f.clone();p&&m.applyMatrix4(p),m.attributes.normal||m.computeVertexNormals(),x!==void 0&&(i=!0);const g=m.attributes.position,M=m.getIndex();return t+=g.count,e+=M?M.count:g.count,{g:m,color:x}}),a=new Float32Array(t*3),r=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new Yt;let u=0,h=0;for(const{g:f,color:p}of n){const x=f.attributes.position,m=f.attributes.normal,g=x.count;for(let S=0;S<g;S++){const y=(u+S)*3;a[y]=x.getX(S),a[y+1]=x.getY(S),a[y+2]=x.getZ(S),r[y]=m.getX(S),r[y+1]=m.getY(S),r[y+2]=m.getZ(S)}if(o){c.set(p??"#ffffff");for(let S=0;S<g;S++){const y=(u+S)*3;o[y]=c.r,o[y+1]=c.g,o[y+2]=c.b}}const M=f.getIndex();if(M)for(let S=0;S<M.count;S++)l[h++]=M.getX(S)+u;else for(let S=0;S<g;S++)l[h++]=u+S;u+=g,f.dispose()}const d=new yi;return d.setAttribute("position",new ui(a,3)),d.setAttribute("normal",new ui(r,3)),o&&d.setAttribute("color",new ui(o,3)),d.setIndex(new ui(l,1)),d}class Qn{mesh;n;m;pts;cosTable;sinTable;T=new E;N=new E;B=new E;tmp=new E;constructor(t,e,i,n=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const a=new yi,r=(t+1)*e;a.setAttribute("position",new ui(new Float32Array(r*3),3)),a.setAttribute("normal",new ui(new Float32Array(r*3),3)),a.setAttribute("along",new ui(Float32Array.from({length:r},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const u=l*e+c,h=l*e+(c+1)%e,d=u+e,f=h+e;o.push(u,h,d,h,f,d)}a.setIndex(o),this.mesh=new wt(a,i),this.mesh.renderOrder=n,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new E)}update(t,e,i=0){const{n,m:a,pts:r,cosTable:o,sinTable:l,T:c,N:u,B:h,tmp:d}=this;for(let m=0;m<=n;m++)t(m/n,r[m]);const f=this.mesh.geometry.attributes.position.array,p=this.mesh.geometry.attributes.normal.array,x=typeof i=="function";for(let m=0;m<=n;m++){c.subVectors(r[Math.min(n,m+1)],r[Math.max(0,m-1)]).normalize(),m===0?(d.set(0,1,0),Math.abs(c.dot(d))>.9&&d.set(1,0,0),u.crossVectors(c,d).normalize()):(h.crossVectors(u,c),u.crossVectors(c,h).normalize()),h.crossVectors(c,u).normalize();const g=m/n,M=x?i(g):i,S=Math.max(8e-4,e(g)+M),y=r[m].x,w=r[m].y,T=r[m].z,v=u.x,_=u.y,I=u.z,D=h.x,N=h.y,k=h.z;for(let U=0;U<a;U++){const P=o[U],q=l[U],J=P*S,z=q*S,Q=(m*a+U)*3;f[Q]=y+v*J+D*z,f[Q+1]=w+_*J+N*z,f[Q+2]=T+I*J+k*z,p[Q]=v*P+D*q,p[Q+1]=_*P+N*q,p[Q+2]=I*P+k*q}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}function Lx(s,t){const e=new Ee,i=new wt(new xi(.165,.135,.02,24),s);i.position.y=.01;const n=new wt(new An(.165,.012,8,24),t);return n.rotation.x=Math.PI/2,n.position.y=.02,e.add(i,n),e.traverse(a=>{a.isMesh&&(a.castShadow=!1,a.receiveShadow=!1)}),e}function Ix(s){const t=new Ee,e=new wt(new xi(.1,.1,.14,20),s);e.position.y=.07;const i=new wt(new xi(.101,.101,.05,20,1,!0),new qt({color:"#d9694a"}));i.position.y=.075;const n=new wt(new xi(.1,.1,.008,20),new qt({color:"#cfcfcf",transparent:!0}));return n.position.y=.144,t.add(e,i,n),t.traverse(a=>{a.isMesh&&(a.castShadow=!1,a.receiveShadow=!1)}),{group:t,lid:n}}function Fx(s,t=.22){const e=new Ee,i=new wt(new xi(.9,.9,t,40,1,!0,-Math.PI/2,Math.PI),s.front);i.position.y=t/2;const n=new wt(new xi(.9,.9,t*.45,40,1,!0,Math.PI/2,Math.PI),s.back);n.position.y=t*.45/2;const a=new wt(new gs(.9,40),s.bottom);a.rotation.x=-Math.PI/2,a.position.y=.004;const r=new wt(new An(.9,.018,8,40),s.rim);r.rotation.x=Math.PI/2,r.position.y=t;const o=new wt(new gs(.84,40),new qt({color:"#8fd0e8",transparent:!0,opacity:.72}));return o.rotation.x=-Math.PI/2,o.position.y=.1,e.add(i,n,a,r,o),e.traverse(l=>{l.isMesh&&(l.castShadow=!1,l.receiveShadow=!1)}),{group:e,water:o}}function Ux(s,t){const e=new wt(new mn(.12,.06,.08),s);if(t){const i=new wt(new mn(.12,.012,.08),t);i.position.y=.036,i.castShadow=!1,i.receiveShadow=!1,e.add(i)}return e.castShadow=!1,e.receiveShadow=!1,e}function Nx(s,t){const e=new wt(new mn(.9,.02,.5),s);if(t)for(const i of[-.25,.25]){const n=new wt(new mn(.1,.021,.5),t);n.position.x=i,n.castShadow=!1,n.receiveShadow=!1,e.add(n)}return e.castShadow=!1,e.receiveShadow=!1,e}function kx(s){const t=new Ee,e=new wt(new xi(.028,.028,1,12),s.pipe);e.position.set(0,2.9,-.3),t.add(e);const i=new wt(new ze(.042,12,10),s.pipe);i.position.set(0,2.44,-.3),t.add(i);const n=new wt(new xi(.022,.022,.4,10),s.pipe);n.rotation.x=Math.PI/2,n.position.set(0,2.44,-.1),t.add(n);const a=new Ee,r=new wt(new xi(.245,.205,.05,30),s.metal),o=new wt(new An(.21,.014,8,30),s.pipe);o.rotation.x=Math.PI/2,o.position.y=-.028,a.add(r,o),a.position.set(0,2.38,.08),a.rotation.x=.16,t.add(a);const l=[],c=new xi(.005,.008,1,8,1,!0);c.translate(0,-.5,0);for(let u=0;u<12;u++){const h=u%4,d=Math.floor(u/4),f=new wt(c,s.water);f.position.set((h-1.5)*.1,2.355,.08+(d-1)*.08),f.scale.y=.36,l.push(f),t.add(f)}return t.traverse(u=>{u.isMesh&&(u.castShadow=!1,u.receiveShadow=!1)}),{group:t,jets:l}}function bh(s){const t=new Ee,e=s.ringRadius??.86,i=s.ballRadius??.15,n=s.lowFx?Math.max(2,Math.round((s.count??4)/2)):s.count??4,a=new Yt(s.color??"#e8f4f8"),r=new Yt(s.highlight??"#ffffff"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Yt,u=new ze(i,12,10),h=u.attributes.position,d=new Float32Array(h.count*3);for(let p=0;p<h.count;p++){l.set(h.getX(p),h.getY(p),h.getZ(p)).normalize();const x=Math.pow(Math.max(0,l.dot(o)),6);c.copy(a).lerp(r,x*.85),d[p*3]=c.r,d[p*3+1]=c.g,d[p*3+2]=c.b}u.setAttribute("color",new ui(d,3));const f=new qt({vertexColors:!0,transparent:!0,opacity:s.opacity??.9});for(let p=0;p<n;p++){const x=p/n*Math.PI*2-Math.PI/2,m=new wt(u,f);m.position.set(Math.cos(x)*e,.22+p%2*.1,Math.sin(x)*e),m.castShadow=!1,m.receiveShadow=!1,t.add(m)}return t}const Ox={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},Br=.175,zr=.16,Js=.82,Ar=1.98,Fn=1.56,Tr=.9,Bx=34.9,zx=8,wh=.42,Ah=.4,Th=1.15,Eh=1.1,ji=2.4,Qs=.66,Gx=.82,Bo=(.032+.115*.62)*ji,Ch=1;function Ph(s){const t=new ze(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new ui(new Float32Array(e).fill(s),1)),t}function zo(s,t){const e=t.order??0,i=new Qn(t.segments,t.radial,t.fill,e);s.add(i.mesh);const n=[],a=[];t.capStart!==!1&&a.push(0),t.capEnd!==!1&&a.push(1);for(let o=0;o<a.length;o++){const l=new wt(a[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,s.add(l),n.push(l)}const r=new E;return{fill:i,caps:n,update(o,l){i.update(o,l),a.forEach((c,u)=>{o(c,r);const h=Math.max(.002,l(c));n[u].position.copy(r),n[u].scale.setScalar(h)})}}}function Er(s,t){return s.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},s}const gn=new Map;function Hx(){for(const s of gn.values())s.tex.dispose();gn.clear()}function Rh(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=gn.get(e);i&&(i.tex.dispose(),gn.delete(e))}function Go(s){const t=`fx:${s}`,e=gn.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const n=i.getContext("2d");if(s==="z")n.font='800 84px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("Z",64,68),n.fillStyle="#f8f8f2",n.fillText("Z",64,68);else if(s==="note")n.font='800 92px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("♪",64,66),n.fillStyle="#ffd76a",n.fillText("♪",64,66);else if(s==="anger"){n.lineCap="round";const r=()=>{for(const[o,l,c,u]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])n.beginPath(),n.arc(o,l,31,c,u),n.stroke()};n.strokeStyle="#14151a",n.lineWidth=28,r(),n.stroke(),n.strokeStyle="#e5483d",n.lineWidth=14,r(),n.stroke()}else if(s==="bang"){n.beginPath();for(let r=0;r<20;r++){const o=r/20*Math.PI*2,l=r%2?26:58;r===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fbfaf3",n.fill(),n.strokeStyle="#1d1d1b",n.lineWidth=7,n.stroke()}else if(s==="heart")n.beginPath(),n.moveTo(64,108),n.bezierCurveTo(6,62,16,12,64,42),n.bezierCurveTo(112,12,122,62,64,108),n.closePath(),n.fillStyle="#ffcb52",n.fill(),n.strokeStyle="#241f1c",n.lineWidth=9,n.lineJoin="round",n.stroke();else if(s==="sparkle"){n.beginPath();for(let r=0;r<8;r++){const o=r/8*Math.PI*2,l=r%2===0?54:15;r===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fff5b8",n.fill(),n.strokeStyle="#332e22",n.lineWidth=6,n.lineJoin="round",n.stroke()}else if(s==="sneeze")n.beginPath(),n.arc(64,64,38,0,Math.PI*2),n.fillStyle="#e7f5ff",n.fill(),n.strokeStyle="#fbfaf3",n.lineWidth=10,n.stroke();else if(s==="sweat")n.beginPath(),n.moveTo(64,14),n.bezierCurveTo(92,54,102,76,94,96),n.bezierCurveTo(86,114,42,114,34,96),n.bezierCurveTo(26,76,36,54,64,14),n.closePath(),n.fillStyle="#58c8ff",n.fill(),n.strokeStyle="#182433",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.ellipse(52,74,8,16,-.22,0,Math.PI*2),n.fillStyle="rgba(255,255,255,0.85)",n.fill();else if(s==="dizzyStar"){n.beginPath();for(let r=0;r<10;r++){const o=r/10*Math.PI*2-Math.PI/2,l=r%2===0?52:23,c=64+Math.cos(o)*l,u=64+Math.sin(o)*l;r===0?n.moveTo(c,u):n.lineTo(c,u)}n.closePath(),n.fillStyle="#ffe14d",n.fill(),n.strokeStyle="#251d14",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.arc(54,52,9,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.78)",n.fill()}else if(s==="clash")n.beginPath(),n.moveTo(74,10),n.lineTo(36,62),n.lineTo(62,62),n.lineTo(48,118),n.lineTo(94,56),n.lineTo(68,56),n.closePath(),n.fillStyle="#ffd63b",n.fill(),n.strokeStyle="#201812",n.lineWidth=10,n.lineJoin="round",n.stroke();else if(s==="bubble")n.beginPath(),n.arc(64,64,42,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.18)",n.fill(),n.strokeStyle="rgba(255, 255, 255, 0.92)",n.lineWidth=7,n.stroke(),n.beginPath(),n.arc(46,44,10,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.95)",n.fill();else if(s==="rainbowBubble"){n.lineWidth=7;for(let o=0;o<7;o++){const l=-Math.PI/2+o/7*Math.PI*2;n.beginPath(),n.arc(64,64,40,l,l+Math.PI*2/7+.03),n.strokeStyle=`hsla(${o*360/7}, 95%, 70%, 0.90)`,n.stroke()}n.beginPath(),n.arc(64,64,40,0,Math.PI*2),n.strokeStyle="rgba(255, 255, 255, 0.38)",n.lineWidth=2,n.stroke(),n.beginPath(),n.arc(64,64,33,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.10)",n.fill(),n.beginPath(),n.ellipse(46,43,8,14,-.62,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.95)",n.fill(),n.beginPath(),n.ellipse(83,86,5,8,.5,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.62)",n.fill()}else s==="waterDrop"?(n.beginPath(),n.moveTo(64,18),n.bezierCurveTo(84,52,88,72,80,88),n.bezierCurveTo(72,106,56,106,48,88),n.bezierCurveTo(40,72,44,52,64,18),n.closePath(),n.fillStyle="rgba(150, 220, 255, 0.85)",n.fill(),n.beginPath(),n.ellipse(56,72,6,12,-.2,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.85)",n.fill()):(n.beginPath(),n.arc(64,64,44,0,Math.PI*2),n.fillStyle="#f4f1e6",n.fill(),n.strokeStyle="#b9b4a4",n.lineWidth=8,n.stroke());const a=new qa(i);return a.colorSpace=Ri,gn.set(t,{tex:a,aspect:1}),a}let wa=null;function Dh(){if(wa)return wa;const s=document.createElement("canvas");s.width=128,s.height=128;const t=s.getContext("2d");if(t){t.clearRect(0,0,128,128),t.shadowColor="rgba(255, 247, 237, 0.55)",t.shadowBlur=8,t.fillStyle="rgba(88, 71, 61, 0.82)",t.beginPath(),t.ellipse(64,82,27,21,0,0,Math.PI*2),t.fill();const e=[[34,52,10,13,-.38],[53,38,10,14,-.15],[75,38,10,14,.15],[94,52,10,13,.38]];for(const[i,n,a,r,o]of e)t.beginPath(),t.ellipse(i,n,a,r,o,0,Math.PI*2),t.fill()}return wa=new qa(s),wa.colorSpace=Ri,wa}function Vx(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=gn.get(e);if(i)return i;const n='700 44px "Segoe UI", system-ui, sans-serif',a=document.createElement("canvas").getContext("2d");a.font=n;const r=Math.ceil(a.measureText(s).width),l=df.ceilPowerOfTwo(r+22*2),c=128,u=document.createElement("canvas");u.width=l,u.height=c;const h=u.getContext("2d"),d=l/2,f=c/2,p=28,x=82,m=(c-x)/2,g=m+x,M=l/2;h.fillStyle="rgba(96, 104, 122, 0.40)",h.beginPath(),h.moveTo(d-M+p,m),h.arcTo(d+M,m,d+M,g,p),h.arcTo(d+M,g,d-M,g,p),h.arcTo(d-M,g,d-M,m,p),h.arcTo(d-M,m,d+M,m,p),h.closePath(),h.fill(),h.font=n,h.textAlign="center",h.textBaseline="middle",h.lineJoin="round",h.lineWidth=8,h.strokeStyle="rgba(0, 0, 0, 0.9)",h.strokeText(s,d,f+2),h.fillStyle="#ffffff",h.fillText(s,d,f+2);const S=new qa(u);S.colorSpace=Ri;const y={tex:S,aspect:l/c};return gn.set(e,y),y}function Wx(){const s="shadow:cat",t=gn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),n=i.createRadialGradient(128,128,28,128,128,122);n.addColorStop(0,"rgba(0, 0, 0, 0.50)"),n.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),n.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=n,i.fillRect(0,0,256,256);const a=new qa(e);return a.colorSpace=Ri,gn.set(s,{tex:a,aspect:1}),a}function Xx(){const s="blush:soft",t=gn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),n=i.createRadialGradient(32,32,4,32,32,30);n.addColorStop(0,"rgba(255, 255, 255, 1)"),n.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),n.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=n,i.fillRect(0,0,64,64);const a=new qa(e);return a.colorSpace=Ri,gn.set(s,{tex:a,aspect:1}),a}function Yx(s){return new Vn({uniforms:{uSide:{value:s},uScale:{value:new Ct(.156/Br,.136/zr)},uTilt:{value:s*-.09},uEyeTop:{value:new Yt("#d7f346")},uEyeBottom:{value:new Yt("#bde62c")},uPupilCol:{value:new Yt("#0c0d0f")},uLashCol:{value:new Yt("#0b0c10")},uPupilCenter:{value:new Ct(0,0)},uPupilRad:{value:new Ct(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:vs,vertexShader:`
      varying vec2 vEye;
      void main() {
        vEye = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uSide;
      uniform vec2 uScale;
      uniform float uTilt;
      uniform vec3 uEyeTop;
      uniform vec3 uEyeBottom;
      uniform vec3 uPupilCol;
      uniform vec3 uLashCol;
      uniform vec2 uPupilCenter;
      uniform vec2 uPupilRad;
      uniform float uPupilShape;
      uniform float uCross;
      uniform float uRestSquint;
      uniform float uCurious;
      uniform float uDizzy;
      uniform float uDizzyPhase;
      uniform float uShineAmt;
      uniform float uIs3D;
      uniform float uLimbalAmt;
      varying vec2 vEye;

      void main() {
        // Apply KuroCat's subtle cheeky outward eye tilt
        float ct = cos(uTilt);
        float st = sin(uTilt);
        vec2 rotEye = vec2(vEye.x * ct - vEye.y * st, vEye.x * st + vEye.y * ct);
        vec2 p = rotEye / max(uScale, vec2(0.05));

        float r = length(p);
        float aa = max(fwidth(r), 0.016);
        float outerMask = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
        if (outerMask < 0.004) discard;

        // Zero-seam upper eyelid (grumpy angled brow + optional Tibetan-fox resting half-lidded squint)
        float lidAlpha = 1.0;
        float lashMask = 0.0;
        float lidShadow = 0.0;
        if (uCross > 0.01 || uRestSquint > 0.01) {
          float crossY = uCross > 0.01 ? (mix(1.18, 0.22, uCross) + uSide * p.x * 0.34 * uCross) : 2.0;
          float restY = uRestSquint > 0.01 ? mix(1.06, -0.08, uRestSquint) : 2.0;
          float lidY = min(crossY, restY);
          float lidAmt = max(uCross, uRestSquint);
          float lashH = 0.105 * smoothstep(0.05, 0.32, lidAmt);
          float lidDist = p.y - lidY;
          if (lidDist > lashH + aa) discard;
          lidAlpha = 1.0 - smoothstep(lashH - aa, lashH + aa, lidDist);
          lashMask = smoothstep(-aa, aa, lidDist);
          lidShadow = smoothstep(-0.24, 0.0, lidDist) * 0.22 * lidAmt;
        }

        // Luminous glass-cabochon iris gradient
        float ty = clamp(0.5 - p.y * 0.5, 0.0, 1.0);
        vec3 col = mix(uEyeTop, uEyeBottom, ty);
        if (uIs3D > 0.5) {
          col *= mix(1.0, 0.88, smoothstep(0.26, 0.94, p.y));
          float crescent = smoothstep(0.08, 0.85, -p.y) * (1.0 - smoothstep(0.68, 0.94, r));
          col = mix(col, min(col * 1.18 + vec3(0.04), vec3(1.0)), crescent * 0.36);
        }
        float limbal = smoothstep(0.84, 0.98, r);
        col = mix(col, col * 0.50 + vec3(0.01), limbal * uLimbalAmt);

        // Crisp analytical pupil strictly clipped inside iris boundary (oval / round / sharp cat slit / dot / star)
        vec2 pd = (p - uPupilCenter) / max(uPupilRad, vec2(0.05));
        float pr;
        if (uPupilShape > 1.5 && uPupilShape < 2.5) {
          // Sharp vertical feline slit
          float pinch = max(0.24, 1.0 - 0.66 * clamp(pd.y * pd.y, 0.0, 1.0));
          pr = length(vec2(pd.x / pinch, pd.y));
        } else {
          pr = length(pd);
        }
        float paa = max(fwidth(pr), 0.032);
        float pupilMask = (1.0 - smoothstep(1.0 - paa, 1.0 + paa, pr)) * (1.0 - smoothstep(0.90, 0.96, r));
        col = mix(col, uPupilCol, pupilMask);

        if (uPupilShape > 3.5) {
          // Sparkling 4-point star highlight inside pupil
          vec2 sp = abs(pd) * 1.18;
          float starR = pow(pow(sp.x, 0.52) + pow(sp.y, 0.52), 1.92);
          float starMask = (1.0 - smoothstep(0.68, 0.84, starR)) * pupilMask;
          col = mix(col, vec3(1.0), starMask * 0.92);
        }

        col *= (1.0 - lidShadow);

        // Specular catchlights (off on calm Black Cat for iconic KuroCat gaze; sparkles in Curious & light breeds!)
        if (uShineAmt > 0.02) {
          float sAmt = clamp(uShineAmt, 0.0, 1.35);
          vec2 d1 = p - (uPupilCenter * 0.42 + vec2(-0.28, 0.32));
          float r1 = 0.205 * sAmt;
          float h1 = 1.0 - smoothstep(r1 - 0.026, r1 + 0.020, length(d1));

          vec2 d2 = p - (uPupilCenter * 0.34 + vec2(0.29, -0.30));
          float r2 = 0.10 * sAmt;
          float h2 = 1.0 - smoothstep(r2 - 0.022, r2 + 0.018, length(d2));

          float h3 = 0.0;
          if (uCurious > 0.15) {
            vec2 d3 = p - (uPupilCenter * 0.30 + vec2(-0.36, -0.17));
            float r3 = 0.085 * uCurious;
            h3 = 1.0 - smoothstep(r3 - 0.020, r3 + 0.016, length(d3));
          }
          float hi = clamp(max(h1, max(h2, h3)), 0.0, 1.0) * (1.0 - smoothstep(0.90, 0.97, r));
          col = mix(col, vec3(1.0), hi * min(1.0, uShineAmt * 1.15));
        }

        // Hypnotic spinning Archimedean spiral eyes (蚊香眼 🌀) when shaken dizzy!
        if (uDizzy > 0.01) {
          float turns = 2.25;
          float ang = atan(p.y, p.x);
          float spiralCoord = r * turns + (uSide * ang - uDizzyPhase) / 6.2831853;
          float dArm = abs(fract(spiralCoord + 0.5) - 0.5);
          float fw = max(fwidth(r) * turns, 0.045);
          float armW = mix(0.24, 0.19, r);
          float armMask = 1.0 - smoothstep(armW - fw, armW + fw, dArm);
          float centerDot = 1.0 - smoothstep(0.06, 0.12, r);
          float spiralMask = max(armMask, centerDot) * (1.0 - smoothstep(0.84, 0.94, r));
          vec3 dizzyBg = min(mix(uEyeTop, uEyeBottom, ty) * 1.08 + vec3(0.03), vec3(1.0));
          dizzyBg = mix(dizzyBg, dizzyBg * 0.50 + vec3(0.01), limbal * uLimbalAmt);
          vec3 dizzyCol = mix(dizzyBg, uPupilCol, spiralMask);
          vec2 glintPos = vec2(cos(uDizzyPhase * 0.45 * uSide), sin(uDizzyPhase * 0.45 * uSide)) * 0.34;
          float glint = (1.0 - smoothstep(0.11, 0.17, length(p - glintPos))) * (1.0 - smoothstep(0.84, 0.94, r));
          dizzyCol = mix(dizzyCol, vec3(1.0), glint * 0.52);
          col = mix(col, dizzyCol, uDizzy);
        }

        col = mix(col, uLashCol, lashMask);

        float alpha = outerMask * lidAlpha;
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `})}function Cr(s,t=.22,e=.24,i="#8ea2c4"){return new Vn({uniforms:{uBase:{value:new Yt(s)},uRim:{value:new Yt(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform vec3 uBase;
      uniform vec3 uRim;
      uniform float uSpec;
      uniform float uRimAmt;
      uniform float uIs3D;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec3 col = uBase;
        if (uIs3D > 0.5) {
          vec3 N = normalize(vNormalV);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.35, 0.72, 0.60));
          float ndl = dot(N, L);
          float wrap = clamp(ndl * 0.52 + 0.58, 0.22, 1.15);
          col = uBase * mix(0.62, 1.18, wrap);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 26.0) * uSpec;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4) * uRimAmt;
          col += vec3(spec) + uRim * fres;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `})}class qx{privacyMode=!1;canvas;renderer;scene=new Tf;camera;furSystem=new Rx;catRoot=new Ee;homePos=new E(.02,0,-.02);capGeoStart=Ph(0);capGeoEnd=Ph(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=Ul(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=Br;eyePatchRy=zr;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;dogSideMouthL;dogSideMouthR;blepMesh;eyebrowMat=new qt({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new qt({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new Ee;yowlGroup=new Ee;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new Ee;headsetGroup=new Ee;headsetShaderMats=[];headsetLedMat=new qt({color:"#d4f53d"});headsetMicLedMat=new qt({color:"#52f7d4"});sHeadset=new wi(0,5.4,.7);headsetOn=!1;collarGroup=new Ee;collarMat;bellGroup=new Ee;collarY=1.32;collarR;ears=[];eyes=[];faceGroup=new Ee;pawMat;toeMat=new qt({color:"#343640",depthTest:!0});lidArcMat=new qt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new qt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new qt({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new qt({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new qt({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new qt({color:"#f4889e",map:Xx(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new qt({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new E(.56,.24,-.14),new E(.84,.16,-.18),new E(1.1,.24,-.2),new E(1.26,.42,-.18),new E(1.36,.56,-.16),new E(1.48,.62,-.14)];tailSleepPts=[new E(.56,.12,-.14),new E(.96,.1,.02),new E(1.14,.1,.3),new E(1.04,.1,.58),new E(.82,.1,.72),new E(.56,.1,.76)];tailThumpPts=[new E(.56,.24,-.14),new E(.84,.12,-.12),new E(1.08,.06,-.02),new E(1.26,.05,.1),new E(1.42,.05,.18),new E(1.56,.06,.22)];tailStretchPts=[new E(.54,.28,-.16),new E(.76,.56,-.24),new E(.92,.92,-.28),new E(.98,1.24,-.26),new E(.9,1.46,-.2),new E(.76,1.54,-.14)];tailScruffPts=[new E(.5,.14,-.16),new E(.68,-.06,-.18),new E(.78,-.26,-.16),new E(.82,-.44,-.12),new E(.76,-.56,-.06),new E(.66,-.62,0)];tailHappyPts=[new E(.52,.26,-.16),new E(.66,.54,-.22),new E(.74,.88,-.26),new E(.74,1.2,-.28),new E(.66,1.46,-.26),new E(.54,1.62,-.22)];tailRecoilPts=[new E(.52,.16,-.12),new E(.68,.12,.04),new E(.72,.1,.22),new E(.62,.1,.36),new E(.46,.1,.42),new E(.32,.1,.42)];angerSprite;dizzyStars=[];fxList=[];petMeshes=[];raycaster=new Sp;torsoBox=new ha;sShift=new wi(0,1.85,.72);sHunch=new wi(0,1.75,.78);sSquash=new wi(0,2.3,.54);sYaw=new wi(0,2.8,.72);sPitch=new wi(-.04,2.6,.7);sRoll=new wi(0,2.4,.62);sGazeX=new wi(0,9.2,.94);sGazeY=new wi(0,9.2,.94);sEars=new wi(0,5.2,.36);sCross=new wi(0,1.8,.88);sCurious=new wi(0,3.6,.74);sScruff=new wi(0,5,.72);sScruffSwing=new wi(0,2.9,.24);sTailRecoil=new wi(0,7.6,.42);sPeek=new wi(0,4.4,.72);sPeekHover=new wi(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new wi(0,4.2,.86);sOrbitEl=new wi(24.5,4.2,.86);camAnchor=new E(.06,.82,.36);currentSkin=null;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;quiet=!1;sfx(t){this.quiet||t()}renderScale=1;bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;idlePacingEnabled=!0;roamFacing=0;roamFacingTarget=0;exitTurn=0;exitTurnTarget=0;catQuadGroup=null;catQuadLegs=[];catQuadHits=[];catQuadTailPivot=null;stanceAmt=0;footprintGroup=null;footprintPool=[];footprintCursor=0;tmpFootprint=new E;tmpFootprintRight=new E;tmpFootprintForward=new E;onFootprint;footprintTextureUrl=null;stanceHeadDrop=0;species="cat";dogBodyGroup=null;dogNeckMesh=null;dogHitMeshes=[];eyesFollowCursor=!0;shadowEnabled=!0;muzzleMesh=null;muzzleAmt=0;faceSnoutZ=0;dogTraits={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,tailLength:Th,muzzle:.9*Eh,tongue:!0,browMask:0};dogSitTarget=0;dogSitAmt=0;dogHeadDrop=0;dogHeadPitch=0;dogWagPhase=0;dogLegs=[];dogTailPivot=null;dogTailLift=0;dogBarkUntil=-100;dogBarkAmt=0;dogBarkPhase=0;dogWagUntil=-100;dogWagAmt=0;dogWagBoost=0;happyCallUntil=-100;nextHappyCallAt=0;happyCallsLeft=0;dogSniffUntil=-100;dogSniffAmt=0;dogBellyUpTarget=0;dogBellyUpAmt=0;dogBellyUpUntil=-100;dogRollStart=-100;dogRollDur=1.6;dogChaseStart=-100;dogChaseDur=2.2;dogShakeStart=-100;dogShakeDur=.9;dogHeadYaw=0;dogHeadRoll=0;dogHeadOffX=0;dogHeadOffY=0;dogHeadOffZ=0;paws;rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;cursorNdc=new Ct(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;sleepPose="curl";sleepRoll=0;sleepVoiceUntil=-100;sleepVoiceArmed=!1;tailRaiseAmt=0;tailRaiseUntil=-100;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;edgeFlickAt=-100;edgeFlickGapMin=40;edgeFlickGapMax=90;powerSave=!1;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;singAmt=0;danceAmt=0;dancePhase=0;singNoteIndex=0;danceBeat=-1;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;scratchAmt=0;scratchAmtL=0;scratchAmtR=0;scratchPhase=0;feedAmt=0;feedLickAmt=0;feedLickPhase=0;feedPhase=0;feedUntil=-100;feedItem="none";feedItemAmt=0;feedGroup=null;feedFishMesh=null;feedBowlMesh=null;feedBoneMesh=null;feedPlateMesh=null;feedCanMesh=null;feedCanLid=null;feedCanLidBaseY=.144;feedSparkleAt=0;feedSparkleCount=0;feedLidSound=!1;bathGroup=null;bathTub=null;bathWater=null;bathRimFoam=null;bathFoam=null;bathSponge=null;bathTowel=null;bathShowerGroup=null;bathShowerJets=[];bathShowerDropAt=0;bathKind="basin";lastBathStyle="bubble";bathAmt=0;bathPhase=0;bathUntil=-100;bathDropAt=0;bathDropCount=0;bathWaterSound=!1;bathTowelSound=!1;bathEndSound=!1;bathShakeFired=!1;bathSparkleFired=!1;bathPurrActive=!1;bathSquint=0;bathPounce=0;bathPounceFired=!1;bathBubbleAt=0;bathBubbleCount=0;lastFeedStyle="can";feedChewAmt=0;feedFinishedFx=!1;feedPurrActive=!1;feedStageActive=!1;lowFx=!1;camPush=0;camLift=0;camShake=0;huntAmt=0;huntPhase=0;huntPounce=0;huntUntil=-100;huntStartAt=-100;huntGroup=null;huntMouseMesh=null;huntBallMesh=null;huntPropKind="mouse";travelAmt=0;travelTarget=0;travelGroup=null;ownNameplate=null;ownName="";nameplateAnchorY=.42;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new E;tmpV2=new E;tmpV3=new E;tmpV4=new E;tmpNeckQuat=new Bn;tmpVec2=new Ct;tmpTailAttached=new E;tmpTailLoose=new E;tmpTailScratch=new E;tmpTailPath=[new E,new E,new E,new E];tmpPawLocal=new E;tmpPawQuatBase=new Bn;tmpPawQuatPriv=new Bn;tmpPawEuler=new ns;tmpArmOff=new E;tmpFxPos=new E;tmpMat4=new Ke;tmpPeekC1=new E;tmpPeekC2=new E;fpsCap=0;dprCap=1.5;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;viewportSize=new Ct;cssViewportH=300;cssViewportW=300;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,this.quiet=!!e?.quiet,this.onFootprint=e?.onFootprint,this.renderer=new gx({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(this.dprCap,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=Ri,this.camera=new Tn(22,1.35,.1,100),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.catRoot.rotation.order="YXZ",this.scene.add(this.catRoot),this.catShadow=new wt(new jn(2.15,1.75),new qt({map:Wx(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new bn([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,Ar]].map(([f,p])=>new E(f,p,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const n=i.getSpacedPoints(48).map(f=>new Ct(Math.max(0,f.x),f.y));n[0].x=0,n[n.length-1].x=0,this.bodyGeo=new Na(n,56);const a=this.bodyGeo.attributes.position;for(let f=0;f<a.count;f++)a.setZ(f,a.getZ(f)*Js);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new wt(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const r=this.makePlushPawGeo();for(const f of[-1,1]){const p=new wt(r,this.pawMat);p.scale.set(.185,.11,.165);const x=f*.56,m=.065,g=.34;p.position.set(x,m,g),p.rotation.y=f*.24,this.catRoot.add(p),this.hindPaws.push({mesh:p,baseX:x,baseY:m,baseZ:g})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=Er(new qt({color:"#d9483b"}),o);const l=Er(new qt({color:"#edb938"}),o);zo(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((f,p)=>{const x=Rt(-1.35,1.35,f);p.set(Math.sin(x)*(this.collarR+.012),.012*(1-Math.cos(x)),Math.cos(x)*(this.collarR+.012)*Js)},f=>.032*(.28+.72*Gt(0,.22,Math.min(f,1-f))));{const p=new wt(new ze(.068,20,14),l),x=y=>Er(new qt({color:y,depthTest:!1}),o+.01),m=new wt(new jn(.068,.012),x("#1d1d1b"));m.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),m.rotation.x=-.33;const g=new wt(new gs(.014,12),x("#fff6d8"));g.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),g.rotation.set(-.35,-.35,0);const M=new wt(new An(.019,.006,8,16),Er(new qt({color:"#1d1d1b"}),o));M.position.y=.068+.009;const S=new Ee;S.position.y=-.084,S.add(p,m,g,M),this.bellGroup.add(S),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*Js)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.headMount.position.set(0,Fn,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const f of[-1,1]){const p=new Ee;p.position.set(f*.295,.255,-.015),p.rotation.set(-.06,0,-f*.06),p.scale.set(1,1.04,1);const x=new wt(this.earGeo,this.furSystem.createMaterial("EAR",f));x.scale.set(1,1,.56),p.add(x),this.headMount.add(p),this.ears.push({group:p,mesh:x,s:f,tilt:.06}),this.petMeshes.push(x)}this.refreshNameplateAnchor();for(const f of[-1,1]){const p=f*.232,x=.105,m=this.makeCurvedFacePatchGeo(p,x,Br,zr,.024,20),g=Yx(f),M=new wt(m,g);M.renderOrder=10;const S=new Qn(18,6,this.lidArcMat,14);S.update((_,I)=>{const D=p+Rt(-.132,.132,_),N=x-.042*Math.sin(_*Math.PI);I.set(D,N,this.surfaceZ(D,N)+.028)},_=>.012+.005*Math.sin(_*Math.PI)),S.mesh.visible=!1;const y=new Qn(18,6,this.squintMat,14);y.update((_,I)=>{const D=p+Rt(-.132,.132,_),N=x-.012*Math.sin(_*Math.PI)-f*(_-.5)*.016;I.set(D,N,this.surfaceZ(D,N)+.028)},_=>.011+.004*Math.sin(_*Math.PI)),y.mesh.visible=!1;const w=new Qn(18,6,this.lidArcMat,14);w.update((_,I)=>{const D=p+Rt(-.128,.128,_),N=x-.014+.05*Math.sin(_*Math.PI);I.set(D,N,this.surfaceZ(D,N)+.028)},_=>.012+.005*Math.sin(_*Math.PI)),w.mesh.visible=!1;const T=this.makeCurvedFacePatchGeo(p+f*.06,x-.155,.1,.056,.016,8),v=new wt(T,this.blushMat);v.renderOrder=9,v.visible=!1,this.headMount.add(v,M,S.mesh,y.mesh,w.mesh),this.eyes.push({s:f,mesh:M,mat:g,closedArc:S.mesh,closedArcTube:S,squintSlit:y.mesh,squintSlitTube:y,happyArc:w.mesh,happyArcTube:w,blush:v})}this.whiskerMesh=new wt(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new wt(new yi,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new wt(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new Qn(24,4,this.mouthMat,12),this.dogSideMouthL=new Qn(16,4,this.mouthMat,12),this.dogSideMouthR=new Qn(16,4,this.mouthMat,12),this.dogSideMouthL.mesh.visible=!1,this.dogSideMouthR.mesh.visible=!1,this.updateMouthTube("w",1,-.042,0);const p=new Ps;p.moveTo(-.024,0),p.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),p.closePath(),this.blepMesh=new wt(new ds(p,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.dogSideMouthL.mesh,this.dogSideMouthR.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const x=-.092,m=Math.max(this.surfaceZ(0,x),this.surfaceZ(0,x-.06))+.03,g=new Ps;g.moveTo(0,-.008),g.quadraticCurveTo(.036,.005,.068,-.014),g.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),g.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),g.quadraticCurveTo(-.036,.005,0,-.008);const M=new wt(new ds(g,18),new qt({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));M.renderOrder=15;const S=new Ps;S.moveTo(-.046,-.064),S.quadraticCurveTo(0,-.045,.046,-.064),S.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const y=new wt(new ds(S,14),new qt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));y.position.set(0,0,.004),y.renderOrder=16,this.yawnGroup.add(M,y),this.yawnGroup.position.set(0,x,m),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const w=new Ps;w.moveTo(0,-.009),w.quadraticCurveTo(.032,.004,.062,-.014),w.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),w.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),w.quadraticCurveTo(-.032,.004,0,-.009);const T=new wt(new ds(w,18),new qt({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));T.renderOrder=16;const v=new Ps;v.moveTo(-.039,-.056),v.quadraticCurveTo(0,-.04,.039,-.056),v.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const _=new wt(new ds(v,14),new qt({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));_.position.set(0,0,.004),_.renderOrder=17,this.yowlGroup.add(T,_),this.yowlGroup.position.set(0,x,m+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new wt(new gs(.04,16),new qt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new bn(this.tailRestPts.map(f=>f.clone()),!1,"catmullrom",.5),this.tailLimb=zo(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const u=new jn(.024,.28);u.rotateX(-Math.PI/2);const h=Cs([{geo:u,matrix:new Ke().makeTranslation(-.28,.68,.7)},{geo:u,matrix:new Ke().makeTranslation(.28,.68,.7)}]);u.dispose();for(const f of[-1,1]){const p=zo(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",f),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),x=new wt(r,this.pawMat);x.renderOrder=20;const m=new wt(h,this.toeMat);m.renderOrder=21,x.add(m);const g=new wt;g.visible=!1,this.scene.add(x),this.arms.push({s:f,limb:p,paw:x,tuckArc:g,shoulderLocal:new E(f*.54,.78,.22),shoulder:new E,c1:new E,c2:new E,hand:new E})}const d=f=>{const p=new E(f*.28,.34,.62);return{side:f,pos:p,from:p.clone(),last:p.clone(),spring:new Dx(p,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:d(-1),R:d(1)},this.angerSprite=new or(new Ea({map:Go("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let f=0;f<3;f++){const p=new or(new Ea({map:Go("dizzyStar"),depthTest:!1,transparent:!0}));p.renderOrder=46,p.visible=!1,this.scene.add(p),this.dizzyStars.push(p)}this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=Cr("#242934",.28,.28,"#8da4c9"),e=Cr("#384050",.12,.16,"#7f8da6"),i=Cr("#a2afc4",.58,.34,"#e6f0ff"),n=Cr("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,n);const a=[],r=[],o=[],l=[],c=[],u=(k,U,P)=>{const q=new Ke,J=new Bn().setFromEuler(new ns(U[0],U[1],U[2]));return q.compose(new E(...k),J,new E(...P)),q},h=new bn([new E(-.675,.09,-.015),new E(-.635,.33,-.068),new E(-.36,.495,-.106),new E(0,.535,-.114),new E(.36,.495,-.106),new E(.635,.33,-.068),new E(.675,.09,-.015)],!1,"centripetal"),d=new ia(h,28,.046,10,!1),f=d.attributes.position;for(let k=0;k<f.count;k++){const U=f.getZ(k),P=f.getY(k),q=Gt(.18,.52,P);f.setZ(k,U-q*.012)}d.computeVertexNormals(),a.push({geo:d}),c.push(d);const p=[];for(let k=0;k<=12;k++){const U=Rt(.24,.76,k/12),P=h.getPoint(U);p.push(new E(P.x*.96,P.y-.036,P.z+.012))}const x=new ia(new bn(p,!1,"centripetal"),16,.032,8,!1);r.push({geo:x}),c.push(x);for(const k of[-1,1]){const U=[h.getPoint(k<0?.02:.98),h.getPoint(k<0?.09:.91),h.getPoint(k<0?.16:.84)],P=new ia(new bn(U),8,.052,8,!1);o.push({geo:P}),c.push(P)}const m=new An(.145,.058,12,20);m.rotateY(Math.PI/2);const g=new ze(.185,16,12),M=new An(.155,.022,10,20);M.rotateY(Math.PI/2);const S=new An(.112,.015,8,22);S.rotateY(Math.PI/2);const y=new xi(.068,.078,.032,14);y.rotateZ(Math.PI/2);const w=new ze(.024,10,8),T=new xi(.036,.042,.09,10);c.push(m,g,M,S,y,w,T);for(const k of[-1,1]){const U=u([k*.652,.045,.012],[0,k*.08,-k*.1],[1,1,1]),P=(q,J,z,Q,V)=>{q.push({geo:J,matrix:U.clone().multiply(u(z,Q,V))})};P(r,m,[0,0,0],[0,0,0],[.95,1.18,.94]),P(a,g,[k*.048,0,0],[0,0,0],[.56,1.12,.9]),P(o,M,[k*.068,0,0],[0,0,0],[.85,1.12,.91]),P(o,y,[k*.132,0,0],[0,0,0],[1,1.08,.92]),P(l,S,[k*.138,0,0],[0,0,0],[1,1.1,.92]),P(l,w,[k*.15,0,0],[0,0,0],[.45,1,1]),P(o,T,[k*.032,.195,-.025],[0,0,k*.16],[1,1,1])}const v=new bn([new E(-.64,-.065,.075),new E(-.585,-.148,.31),new E(-.415,-.168,.495),new E(-.235,-.132,.562)]),_=new wt(new ia(v,16,.017,8,!1),n);this.headsetGroup.add(_);const I=new ze(.032,10,8);o.push({geo:I,matrix:u([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(I);const D=new ze(.044,12,10);r.push({geo:D,matrix:u([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(D),this.headsetGroup.add(new wt(Cs(a),t),new wt(Cs(r),e),new wt(Cs(o),i),new wt(Cs(l),this.headsetLedMat));for(const k of c)k.dispose();const N=new wt(new ze(.014,8,6),this.headsetMicLedMat);N.position.set(-.172,-.118,.588),this.headsetGroup.add(N),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new ze(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const n=e.getX(i),a=e.getY(i),r=e.getZ(i);e.setXYZ(i,n*(1+.1*r),a<0?a*.48:a,r)}return t.computeVertexNormals(),t}radiusAtY(t){const e=Dt(t,0,Ar),i=this.outlineSamplePts;for(let n=0;n<i.length-1;n++){const a=i[n],r=i[n+1];if(e>=a.y&&e<=r.y||e<=a.y&&e>=r.y){const o=r.y-a.y,l=Math.abs(o)>1e-6?Dt((e-a.y)/o,0,1):0;return Rt(a.x,r.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),n=new Ps;return t==="round"?n.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(n.moveTo(-.06*i,.014*i),n.quadraticCurveTo(0,.028*i,.06*i,.014*i),n.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),n.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?n.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(n.moveTo(-.04*i,.011*i),n.quadraticCurveTo(0,.023*i,.04*i,.011*i),n.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),n.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),n.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new ds(n,10)}get showRestTongue(){return this.mouthEnabled&&(this.currentContour.mouthShape==="blep"||this.species==="dog"&&this.dogTraits.tongue)}updateMouthTube(t,e,i,n){const a=Math.max(.5,Math.min(1.8,e)),r=i-.032-n*.048,o=.064*a,l=.005*Math.max(.8,Math.sqrt(a));if(t==="smile")this.mouthTube.update((c,u)=>{const h=Rt(-o*1.05,o*1.05,c),d=r+.006-.034*a*Math.sin(c*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);else if(t==="flat")this.mouthTube.update((c,u)=>{const h=Rt(-o*.95,o*.95,c),d=r-.008+.004*Math.sin(c*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);else if(t==="open"){const c=.03*a,u=.034*a,h=r-.018*a;this.mouthTube.update((d,f)=>{const p=d*Math.PI*2,x=Math.cos(p)*c,m=h+Math.sin(p)*u;f.set(x,m,this.surfaceZ(x,m)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l*1.05)}else this.mouthTube.update((c,u)=>{const h=Rt(-o,o,c),d=r-.02*a*Math.sin(Math.abs(h)/Math.max(.01,o)*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);this.updateDogSideMouth()}updateDogSideMouth(){const t=this.species==="dog"&&this.mouthEnabled;for(const e of[-1,1]){const i=e<0?this.dogSideMouthL:this.dogSideMouthR;if(i.mesh.visible=t,!t)continue;const n=.106,a=.09,r=.092,o=-.062,l=this.surfaceZ(0,o)+.024+this.faceSnoutZ-r;i.update((c,u)=>{const h=Rt(.074,.004,c),d=o-.01-.02*c+.004*Math.sin(c*Math.PI),f=(d-o)/a,p=h/r,x=Math.sqrt(Math.max(.12,1-f*f-p*p));u.set(e*(n*x+.004),d,l+h)},()=>.0042)}}updateDogSideMouthVisibility(){const t=Math.max(this.yawnAmt,this.tailYowlAmt,this.singAmt);if(this.species!=="dog"||!this.mouthEnabled||t>.09){this.dogSideMouthL.mesh.visible=!1,this.dogSideMouthR.mesh.visible=!1;return}const e=this.catRoot.rotation.y+this.headMount.rotation.y,i=Math.abs(Math.sin(e))>.42;this.dogSideMouthL.mesh.visible=i,this.dogSideMouthR.mesh.visible=i}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new yi;const e=[],i=t.eyeScale,n=t.eyeAspect,r=.105-t.eyeOffsetY*.085+.136*i*n+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const u=c*.232*t.eyeSpacing,h=new Qn(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?h.update((d,f)=>{const p=u+c*Rt(-.04,.026,d)*i,x=r+.01*Math.sin(d*Math.PI)+c*(d-.5)*.012;f.set(p,x,this.surfaceZ(p,x)+.028)},d=>(.014+.015*Math.sin(d*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?h.update((d,f)=>{const p=u+c*Rt(-o,o,d),x=r+Rt(-.028,.032,d);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.011+.005*Math.sin(d*Math.PI)):t.eyebrowStyle==="worried"?h.update((d,f)=>{const p=u+c*Rt(-o,o,d),x=r+Rt(.028,-.028,d)+.008*Math.sin(d*Math.PI);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.009+.004*Math.sin(d*Math.PI)):h.update((d,f)=>{const p=u+c*Rt(-o,o,d),x=r-.008+.028*Math.sin(d*Math.PI);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.008+.003*Math.sin(d*Math.PI)),e.push({geo:h.mesh.geometry})}const l=Cs(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"erect":e=[[.3,-.07],[.306,.04],[.292,.15],[.262,.27],[.216,.37],[.158,.445],[.096,.492],[.042,.516],[0,.528]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new Ct(0,e[0][1]),...e.map(([a,r])=>new Ct(a,r))],n=new Na(new ic(i).getSpacedPoints(20),26);if(t==="folded"){const a=n.attributes.position;for(let r=0;r<a.count;r++){const o=a.getX(r),l=a.getY(r),c=a.getZ(r),u=Gt(.06,.29,l),h=l-u*u*.14,d=c+u*.22;a.setXYZ(r,o,h,d)}n.computeVertexNormals()}else if(t==="floppy"){const a=n.attributes.position;for(let r=0;r<a.count;r++){const o=a.getX(r),l=a.getY(r),c=a.getZ(r),u=Gt(.06,-.54,l);a.setXYZ(r,o,l,c*.82+u*.13)}n.computeVertexNormals()}return n.setAttribute("rest",n.attributes.position.clone()),n}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new yi;const i=.38*Rt(1,t,.55),n=[];for(const r of[-1,1])for(let o=0;o<3;o++){const l=new Qn(8,4,this.whiskerMat,12),c=-.085-o*.048,u=r*i,h=this.surfaceZ(u,c)+.012,d=new E(u,c,h),f=new E(r*(i+.1*e),c-(.008+o*.006)*e,h-.03*e),p=new E(r*(i+.2*e),c-(.022+o*.016)*e,h-.09*e);l.update((x,m)=>{const g=1-x;m.set(g*g*d.x+2*g*x*f.x+x*x*p.x,g*g*d.y+2*g*x*f.y+x*x*p.y,g*g*d.z+2*g*x*f.z+x*x*p.z)},x=>.0042*(1-.35*x)),n.push({geo:l.mesh.geometry})}const a=Cs(n);for(const r of n)r.geo.dispose();return a}applyContourGeometry(t){const e=t.contour??Ul(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy,this.headMount.scale.setScalar(this.species==="dog"?Tr:1);const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3),this.species].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i,this.faceSnoutZ=this.species==="dog"?.13*this.dogTraits.muzzle:0;const n=this.faceSnoutZ,a=e.headWidth,r=e.jawSquareness,o=e.bodyChubbiness,l=e.faceShape==="fox",c=e.faceShape==="wide",u=e.faceShape==="oval",h=[[0,0],[.46*Rt(1,o,.65),.006],[.6*o,.06],[.74*o,.19],[.8*o,.43],[.76*o,.67],[.68*o,.91],[.6*Rt(o,a,.25),1.12],[.57*Rt(o,a,.55)*(1+r*.06-(l?.08:0)),1.32],[.65*a*(l?.9:c?1.04:1)*(1+r*.05),1.5],[.61*a*(1+r*.08)*(u?.96:1),1.69],[.52*a*(1+r*.18)*(u?.95:1),1.87],[.34*a*(1+r*.38),1.948-r*.018+(u?.025:0)],[0,Ar-r*.022+(u?.04:0)]],d=new bn((this.species==="dog"?h.map(([z,Q])=>{if(Q>=1.32)return[z*Tr,Fn+(Q-Fn)*Tr];const V=Gt(.86,1.32,Q);return[z*V,Q]}):h).map(([z,Q])=>new E(z,Q,0)),!1,"centripetal");this.outlineSamplePts=d.getSpacedPoints(360);const f=d.getSpacedPoints(48).map(z=>new Ct(Math.max(0,z.x),z.y));f[0].x=0,f[f.length-1].x=0;const p=new Na(f,56),x=p.attributes.position;for(let z=0;z<x.count;z++){let Q=x.getX(z);const V=x.getY(z);let G=x.getZ(z);if(r>.02){const $=Gt(1.24,1.46,V)*(1-Gt(1.9,1.97,V)),ft=r*$;if(ft>.005){const Ht=Math.hypot(Q,G);if(Ht>1e-5){const Z=Math.abs(Q/Ht),vt=Math.abs(G/Ht),_t=Rt(2,4.4,ft),Ut=1/Math.pow(Math.pow(Z,_t)+Math.pow(vt,_t),1/_t);Q*=Rt(1,Ut,.85),G*=Rt(1,Ut,.72)}}}x.setXYZ(z,Q,V,G*Js+this.dogHeadFwd(V))}p.computeVertexNormals(),p.setAttribute("rest",p.attributes.position.clone());const m=this.bodyGeo;this.bodyGeo=p,this.bodyMesh.geometry=p,m.dispose();const g=this.buildEarGeometry(e.earShape),M=this.earGeo;this.earGeo=g,this.earMountX=(e.earShape==="floppy"?.5*a+r*.05:.295*Rt(1,a,.78)+r*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.1+r*.04:.255+r*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(u?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:e.earShape==="erect"?.12:.06)+e.earTilt,this.earBaseScale=e.earScale;const S=this.species==="dog"?e.earShape==="floppy"?.55:.66:1;this.species==="dog"&&e.earShape==="floppy"&&(this.earMountY-=.05,this.earBaseScale*=1.15);for(const z of this.ears)z.mesh.geometry=g,z.tilt=this.earBaseTilt,z.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale*S);M.dispose(),this.refreshNameplateAnchor();const y=e.eyeScale,w=e.eyeAspect;this.eyePatchRx=Br*Math.max(1,y*1.05),this.eyePatchRy=zr*Math.max(1,y*w*1.05);const T=.105-e.eyeOffsetY*.085,v=e.blushScale;for(const z of this.eyes){const Q=z.s*.232*e.eyeSpacing,V=T;z.mat.uniforms.uTilt.value=z.s*(this.species==="dog"?-.02:-.09);const G=z.mesh.geometry;z.mesh.geometry=this.makeCurvedFacePatchGeo(Q,V,this.eyePatchRx,this.eyePatchRy,.024,20),G.dispose();const $=z.blush.geometry;z.blush.geometry=this.makeCurvedFacePatchGeo(Q+z.s*(.06*a),V-.155,.1*v,.056*v,.016,8),$.dispose();const ft=.132*y;z.closedArcTube.update((Z,vt)=>{const _t=Q+Rt(-ft,ft,Z),Ut=V-.042*y*Math.sin(Z*Math.PI);vt.set(_t,Ut,this.surfaceZ(_t,Ut)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI)),z.squintSlitTube.update((Z,vt)=>{const _t=Q+Rt(-ft,ft,Z),Ut=V-.012*y*Math.sin(Z*Math.PI)-z.s*(Z-.5)*.016*y;vt.set(_t,Ut,this.surfaceZ(_t,Ut)+.028)},Z=>.011+.004*Math.sin(Z*Math.PI));const Ht=.128*y;z.happyArcTube.update((Z,vt)=>{const _t=Q+Rt(-Ht,Ht,Z),Ut=V-.014+.05*y*Math.sin(Z*Math.PI);vt.set(_t,Ut,this.surfaceZ(_t,Ut)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI))}const _=-.042-e.noseOffsetY*.055;this.noseBaseY=_;const I=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),I.dispose(),this.noseMesh.position.set(0,_,this.surfaceZ(0,_)+.024+n);const D=this.species==="dog"?1.45:1;this.noseMesh.scale.set(D,D*.94,1);const N=-.092-e.mouthOffsetY*.048,k=Math.max(this.surfaceZ(0,N),this.surfaceZ(0,N-.06))+.03+n;this.yawnGroup.position.set(0,N,k),this.yowlGroup.position.set(0,N,k+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032+n),this.updateMouthTube(e.mouthShape,e.mouthScale,_,e.mouthOffsetY);const U=_-.034-e.mouthOffsetY*.048,P=this.species==="dog"&&this.dogTraits.tongue?Math.max(.6,this.dogTraits.muzzle):0;if(P>0){const z=this.surfaceZ(0,-.062)+.024+n;this.blepMesh.position.set(0,-.062-.082*.62,z-.012),this.blepMesh.scale.set(e.mouthScale*(1+P*1),e.mouthScale*(1+P*.9),1),this.blepMesh.rotation.x=-.28}else this.blepMesh.position.set(0,U,this.surfaceZ(0,U-.02)+.022+n),this.blepMesh.scale.setScalar(e.mouthScale),this.blepMesh.rotation.x=0;const q=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),q.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01&&this.species!=="dog";const J=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),J.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}dogHeadFwd(t){return this.species!=="dog"?0:wh*Gt(1.02,1.42,t)}surfaceZ(t,e){const i=Fn+e;let n=Math.max(.05,this.radiusAtY(i));this.species==="dog"&&i>=1.32&&(n/=Tr);const a=Dt(t/n,-.985,.985),r=this.currentContour.jawSquareness;if(r>.02){const o=Gt(1.24,1.46,i)*(1-Gt(1.9,1.97,i)),l=r*o;if(l>.005){const c=Rt(2,4.4,l),u=Math.pow(Math.max(0,1-Math.pow(Math.abs(a),c)),1/c);return n*Js*u}}return n*Js*Math.sqrt(Math.max(0,1-a*a))}makeCurvedFacePatchGeo(t,e,i,n,a,r=16){const o=new jn(2,2,r,r),l=o.attributes.position;for(let c=0;c<l.count;c++){const u=l.getX(c),h=l.getY(c),d=t+u*i,f=e+h*n;l.setXYZ(c,d,f,this.surfaceZ(d,f)+a)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return Gt(.14,1.75,t)**1.45}sinkWeight(t){return Gt(.18,Ar,t)}attachLocal(t,e){const i=this.spineWeight(t.y),n=1+this.bend.bellySwell*Gt(1.3,.65,t.y)*Gt(0,.25,t.y);return e.set(t.x*n+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*n+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){const t=this.stanceAmt*Ah;this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll,this.species==="cat"?this.stanceAmt:0,this.stanceHeadDrop,this.species==="cat"?t:0,this.species==="cat"?t:wh,this.species==="dog"?1:0)}placeHeadAndCollar(){const t=this.spineWeight(Fn),e=this.sinkWeight(Fn),i=this.species==="dog",n=this.stanceHeadDrop,a=this.species==="cat"?this.stanceAmt*Ah:0;if(this.headMount.position.set(this.bend.x*t+this.dogHeadOffX,Fn*(1-this.bend.squash*e)+(i?this.dogHeadDrop+this.dogHeadOffY:0)-n,this.bend.z*t+this.dogHeadFwd(Fn)+this.dogHeadOffZ+a),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw+this.dogHeadYaw,this.headRot.roll+this.dogHeadRoll,"YXZ"),!this.collarGroup.visible)return;const r=this.collarY-.18*Dt(this.headRot.pitch+.06,0,.45)-n*.55,o=this.radiusAtY(r)/Math.max(.05,this.collarR);this.collarGroup.scale.set(o,1,o);const l=this.spineWeight(r),c=(this.spineWeight(r+.01)-this.spineWeight(r-.01))/.02;this.collarGroup.position.set(this.bend.x*l,r*(1-this.bend.squash*this.sinkWeight(r)),this.bend.z*l+this.dogHeadFwd(r)+a*Gt(1.14,1.44,r));const u=Dt(Math.atan(this.bend.z*c)*.45,-.16,.16),h=Dt(-Math.atan(this.bend.x*c)*.45,-.16,.16);this.collarGroup.rotation.set(u,0,h),this.bellGroup.rotation.set(-u,0,-h)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),n=Math.min(this.dprCap,window.devicePixelRatio||1),a=Math.abs(this.renderer.getPixelRatio()-n)>.001;a&&this.renderer.setPixelRatio(n),this.renderer.getSize(this.viewportSize),(a||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1),this.cssViewportH=i,this.cssViewportW=e,this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.lastCamKey=""}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setDprCap(t){const e=Math.min(1.5,Math.max(.5,t));Math.abs(e-this.dprCap)<1e-4||(this.dprCap=e,this.resize())}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)this.quiet||n.map?.dispose(),n.dispose();else i&&(this.quiet||i.map?.dispose(),i.dispose())}),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),this.quiet?this.ownName&&Rh(this.ownName,!0):Hx(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const h=t-this.directRafMs;h>=2.5&&h<=25&&(this.refreshMs=Math.min(1e3/60,h))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const h=Math.min(2.2,this.refreshMs*.35);if(t+h<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const n=performance.now(),a=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(a),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const r=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.elapsed<this.curiousUntil||this.fxList.some(h=>h.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||r||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const f=performance.now()-n,p=Math.max(8,Math.round(42-f-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},p);return}const h=1e3/(i?30:60),d=this.nextActiveFrameMs;this.nextActiveFrameMs=d>0&&t-d<h?d+h:t+h,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-n,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,u=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},u)};setCatSkin(t){this.currentSkin=t,this.applyContourGeometry(t);const e=Px(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue,e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const n=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,a=e.isDarkFur?"#0b0c10":e.lid;for(const r of this.eyes){const o=r.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=r.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;r.mat.uniforms.uEyeTop.value.set(o),r.mat.uniforms.uEyeBottom.value.set(l),r.mat.uniforms.uPupilCol.value.set(e.pupil),r.mat.uniforms.uLashCol.value.set(a),r.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,r.mat.uniforms.uPupilShape.value=n,r.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,r.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.currentSkin&&this.setCatSkin(this.currentSkin)}setCollar(t){this.collarId=t,t==="none"?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(Ox[t]),this.placeHeadAndCollar())}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new Yt(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=this.shadowEnabled&&Dt(this.peekAmt,0,1)<.35))}setRenderScale(t){const e=Dt(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?20:28}}setPrivacyMode(t){this.privacyMode=t,t&&(this.paws.L.down=!1,this.paws.R.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector()),this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=Dt(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=Dt(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(t=!0){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),t&&this.species!=="dog"&&this.sfx(()=>Ft.playHiss()),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45;const t=["curl","side","sprawl"];this.sleepPose=t[Math.floor(Math.random()*t.length)]??"curl",this.wakeRendering()}setSleepPose(t){this.sleepPose=t==="side"||t==="sprawl"?t:"curl",this.wakeRendering()}playMoodVoice(t,e=.4){if(this.privacyMode)return;const i=Ni(this.species,t);i&&this.sfx(()=>Ft.playVoice(i,{gain:e,rate:.97+Math.random()*.06,onFallback:this.species==="dog"?()=>Ft.playBark():void 0}))}armHappyCalls(t,e){this.happyCallUntil=Math.max(this.happyCallUntil,this.elapsed+t),this.happyCallsLeft=Math.max(this.happyCallsLeft,e),this.nextHappyCallAt<this.elapsed&&(this.nextHappyCallAt=this.elapsed+.7+Math.random()*.4)}tickHappyCalls(t){this.happyCallsLeft<=0||t>=this.happyCallUntil||this.sleepAmt>.45||this.privacyMode||t<this.nextHappyCallAt||(this.happyCallsLeft-=1,this.nextHappyCallAt=t+1.3+Math.random()*.8,this.playMoodVoice("happy",.34))}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.species!=="dog"?(this.sfx(()=>Ft.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})),this.armHappyCalls(t,1)):(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.25,rate:1.04+Math.random()*.05})),this.armHappyCalls(t,2)),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.singAmt=0,this.danceAmt=0,this.singNoteIndex=0,this.danceBeat=-1,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.sleepPose="curl",this.endPropDemos(),this.wakeRendering()}endPropDemos(){this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.feedUntil=-100,this.feedItem="none",this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedGroup&&(this.feedGroup.visible=!1)}cancelIdleAct(){this.idleAct=null,this.singNoteIndex=0,this.danceBeat=-1}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,t==="yawn"&&this.sfx(()=>Ft.playYawn(this.species)),this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}triggerSingDemo(t=5.2){this.privacyMode||(this.singNoteIndex=0,this.startIdleVignette("sing",t))}triggerDanceDemo(t=5.6){this.privacyMode||(this.dancePhase=0,this.danceBeat=-1,this.playMoodVoice("happy",.3),this.startIdleVignette("dance",t))}setDogSit(t){this.dogSitTarget=Dt(t,0,1),this.wakeRendering()}triggerBarkDemo(t=1.4){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","angry")??"dog-angry-growl",{gain:.6,rate:.95+Math.random()*.1,onFallback:()=>Ft.playBark()})),this.wakeRendering())}triggerWagDemo(t=2.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ft.playBark()})),this.armHappyCalls(t,2),this.wakeRendering())}triggerTailRaise(t=2.8){this.species!=="dog"&&(this.tailRaiseUntil=Math.max(this.tailRaiseUntil,this.elapsed+t),this.wakeRendering())}triggerGreetDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.species==="dog"?(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.9),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.45,onFallback:()=>Ft.playBark()})),this.armHappyCalls(t,2)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.sfx(()=>Ft.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})),this.armHappyCalls(t,1),this.triggerTailRaise(t)),this.wakeRendering()}exitGreet(){this.species==="dog"?this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.42,onFallback:()=>Ft.playBark()})):this.sfx(()=>Ft.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.38,rate:.98+Math.random()*.06}))}triggerSniffDemo(t=2.8){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogSniffUntil=Math.max(this.dogSniffUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ft.playBark()})),this.wakeRendering())}setDogBellyUp(t){this.dogBellyUpTarget=this.species==="dog"?Dt(t,0,1):0,this.wakeRendering()}triggerBellyUp(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=Math.max(this.dogBellyUpUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ft.playBark()})),this.wakeRendering())}triggerRoll(t=1.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogRollDur=Math.max(.5,t),this.dogRollStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogRollDur+.8),this.wakeRendering())}triggerTailChase(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogChaseDur=Math.max(.8,t),this.dogChaseStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogChaseDur),this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ft.playBark()})),this.wakeRendering())}triggerShake(t=.9){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogShakeDur=Math.max(.3,t),this.dogShakeStart=this.elapsed,this.wakeRendering())}triggerBathDemo(t,e){if(this.privacyMode)return;const i=t??this.nextBathStyle(),n=e??(i==="bubble"?6.5:6);this.playMoodVoice(this.species==="dog"?"scared":"angry",.25),this.resetStageProps(),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.dogSitTarget=0,this.bathKind=i,this.ensureBathProps(i),this.species==="dog"?this.setDogSit(.35):this.setProne(0),this.species!=="dog"&&(this.sfx(()=>Ft.setPurrIntensity(.6,"normal")),this.bathPurrActive=!0),this.bathPhase=this.elapsed,this.bathUntil=this.elapsed+n,this.bathAmt=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShowerDropAt=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathGroup&&(this.bathGroup.visible=!0,this.bathGroup.position.y=-.15,this.bathGroup.scale.setScalar(.2)),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1,this.bathShowerGroup.position.y=.2),this.nextIdleAct=this.elapsed+n+4,this.wakeRendering()}nextBathStyle(){return this.lastBathStyle=this.lastBathStyle==="basin"?"bubble":"basin",this.lastBathStyle}ensureBathProps(t){if(this.bathGroup||(this.bathGroup=new Ee,this.bathGroup.visible=!1,this.catRoot.add(this.bathGroup)),!this.bathTub){const{group:e,water:i}=Fx({front:new qt({color:"#dceae8",side:tn}),back:new qt({color:"#c4d9d6",side:tn}),bottom:new qt({color:"#f5faf8",side:tn}),rim:new qt({color:"#a8c5c2",side:tn})});e.position.set(0,0,.08),this.bathTub=e,this.bathWater=i,this.bathGroup.add(e)}this.bathSponge||(this.bathSponge=Ux(new qt({color:"#f2d38a"}),new qt({color:"#8fbf7a"})),this.bathSponge.visible=!1,this.bathGroup.add(this.bathSponge)),this.bathTowel||(this.bathTowel=Nx(new qt({color:"#dbe7f2"}),new qt({color:"#ffffff"})),this.bathTowel.visible=!1,this.bathGroup.add(this.bathTowel)),this.bathRimFoam||(this.bathRimFoam=bh({lowFx:this.lowFx,ringRadius:.86,ballRadius:.15,count:4}),this.bathGroup.add(this.bathRimFoam)),this.bathFoam||(this.bathFoam=bh({lowFx:this.lowFx,ringRadius:.9,ballRadius:.18,count:8}),this.bathGroup.add(this.bathFoam)),this.bathRimFoam.visible=t==="basin",this.bathFoam.visible=t==="bubble",this.bathWater&&(this.bathWater.visible=t==="basin"),this.ensureBathShower()}ensureBathShower(){if(this.bathShowerGroup)return;const{group:t,jets:e}=kx({metal:new qt({color:"#c9d5db"}),pipe:new qt({color:"#9fb1bb"}),water:new qt({color:"#9fdcff",transparent:!0,opacity:.48,depthWrite:!1})});t.visible=!1,this.bathShowerGroup=t,this.bathShowerJets=e,this.catRoot.add(t)}resetBathStage(){this.bathGroup&&(this.bathGroup.visible=!1),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathPhase=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShowerDropAt=0,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathPurrActive&&(this.sfx(()=>Ft.setPurrIntensity(0)),this.bathPurrActive=!1),this.setProne(0),this.setDogSit(0)}updateBathStage(t,e){if(this.bathUntil<0)return;const i=this.bathUntil-this.bathPhase,n=e-this.bathPhase,a=i>.001?Dt(n/i,0,1):1;if(a>=1){this.bathEndSound||(this.bathEndSound=!0,this.sfx(()=>Ft.playYawn(this.species==="dog"?"dog":"cat"))),this.bathPurrActive&&(this.sfx(()=>Ft.setPurrIntensity(0)),this.bathPurrActive=!1),this.bathGroup&&(this.bathGroup.visible=!1),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1),this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathSquint=0,this.bathPounce=0,this.camPush=0,this.camLift=0,this.camShake=0,this.setProne(0),this.setDogSit(0);return}const r=a>=.1?1:Gt(0,.1,a);if(this.bathAmt+=(r-this.bathAmt)*Zt(8,t),this.bathGroup&&(this.bathGroup.scale.setScalar(.2+.8*this.bathAmt),this.bathGroup.position.y=-.15*(1-this.bathAmt)),this.bathShowerGroup){const l=Gt(0,.1,a);this.bathShowerGroup.visible=l>.02,this.bathShowerGroup.position.y=(1-l)*.2;for(let u=0;u<this.bathShowerJets.length;u++){const h=this.bathShowerJets[u],d=u*1.37;h.scale.y=.34+.04*Math.sin(e*13+d),h.rotation.z=Math.sin(e*9+d)*.012}const c=this.bathShowerJets[0]?.material;if(c instanceof qt&&(c.opacity=.42+.08*Math.sin(e*7.3)),a>=.1&&e>=this.bathShowerDropAt){this.bathShowerDropAt=e+(this.lowFx?.7:.26),this.catRoot.updateMatrixWorld(!1);const u=new E((Math.random()<.5?-1:1)*(.1+Math.random()*.08),2.33,.14+Math.random()*.08).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("waterDrop",u,new E((Math.random()-.5)*.08,-.85,.02),.04,.5)}}if(this.bathKind==="bubble"){const l=a>=.2&&a<.9?.6:0;this.bathSquint+=(l-this.bathSquint)*Zt(6,t),this.species==="dog"&&a>=.18&&!this.bathPounceFired&&(this.bathPounceFired=!0,this.bathPounce=1,this.lowFx||(this.camShake=.006)),this.bathPounce=Math.max(0,this.bathPounce-t*3.5);const c=a>=.1&&a<.9?6:0;this.camLift+=(c-this.camLift)*Zt(6,t)}else this.bathSquint=0,this.bathPounce=0;if(a>=.15&&a<.92&&e>=this.bathBubbleAt&&this.bathBubbleCount<(this.lowFx?10:30)){this.bathBubbleAt=e+(this.lowFx?.42:.18),this.bathBubbleCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()*Math.PI*2,c=.9+Math.random()*.2,u=new E(Math.cos(l)*c,.26+Math.random()*.3,Math.sin(l)*c).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("rainbowBubble",u,new E(0,.32+Math.random()*.2,0),.16+Math.random()*.14,1.6+Math.random()*.8)}if(this.bathKind==="basin"&&a>=.22&&a<.55){if(this.bathWaterSound||(this.bathWaterSound=!0,this.sfx(()=>Ft.playSoftLand(.5,this.species))),!this.lowFx&&this.bathSponge){const c=(a-.22)/.33*2%1;this.bathSponge.visible=!0,this.bathSponge.position.set(0,1.02,.3-.6*c),this.bathSponge.rotation.z=Math.sin(c*Math.PI)*.35}if(this.bathDropCount<(this.lowFx?2:999)&&e>=this.bathDropAt){this.bathDropAt=e+.16,this.bathDropCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()<.5?-1:1,c=new E(l*(.12+Math.random()*.24),1.25+Math.random()*.2,-.05+Math.random()*.3).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sweat",c,new E(l*.05,-.45,.03),.12,.55)}}else this.bathSponge&&(this.bathSponge.visible=!1);if(a>=.55&&a<.7&&!this.bathShakeFired&&(this.bathShakeFired=!0,this.species==="dog"?this.triggerShake(.7):(this.sSquash.kick(.9),this.sYaw.kick(1.1)),this.lowFx||(this.camShake=.01)),this.camShake>0&&(this.camShake=Math.max(0,this.camShake-t*.06)),this.bathKind==="basin"&&a>=.7&&a<.88&&!this.lowFx){if(this.bathTowelSound||(this.bathTowelSound=!0,this.sfx(()=>Ft.playTailFlick(!1,void 0,.4,this.species))),this.bathTowel){const c=(a-.7)/.18*2%1;this.bathTowel.visible=!0,this.bathTowel.position.set(0,1.05,.32-.64*c)}}else this.bathTowel&&(this.bathTowel.visible=!1);if(a>=.88&&!this.bathSparkleFired&&!this.lowFx){this.bathSparkleFired=!0,this.catRoot.updateMatrixWorld(!1);for(let l=0;l<3;l++){const c=new E(-.3+l*.3,.9,.2).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",c,new E(0,.2,0),.16,.7)}}const o=a<.1?.06:a>=.22&&a<.55?-.06:0;this.camPush+=(o-this.camPush)*Zt(6,t)}triggerScratchDemo(){this.startIdleVignette("scratch",3.8)}triggerEatFishDemo(t=5.2){this.startFeed("fish",t)}triggerDrinkDemo(t=4.4){this.startFeed("water",t)}triggerChewDemo(t=4.6){this.startFeed("bone",t)}triggerHuntDemo(t=6){this.startHunt("mouse",t)}triggerBallDemo(t=5.4){this.privacyMode||(this.playMoodVoice("happy",.3),this.startHunt("ball",t))}startHunt(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.huntPropKind=t,this.ensureHuntProp(),this.huntUntil=this.elapsed+e,this.huntStartAt=this.elapsed,this.huntPounce=0,this.nextIdleAct=this.elapsed+e+3.4+Math.random()*3,this.wakeRendering())}setTravel(t){this.travelTarget=Dt(t,0,1),this.travelTarget>.001&&this.ensureTravelProp()}setOwnName(t){const e=(t??"").trim();if(e!==this.ownName){if(this.quiet&&this.ownName&&Rh(this.ownName,!0),this.ownName=e,!e){this.ownNameplate&&(this.ownNameplate.visible=!1);return}this.ownNameplate||(this.ownNameplate=new or(new Ea({transparent:!0,depthTest:!1})),this.ownNameplate.renderOrder=45,this.scene.add(this.ownNameplate)),this.applyNameplate(this.ownNameplate,e)}}applyNameplate(t,e){const{tex:i,aspect:n}=Vx(e,this.quiet),a=t.material;a.map=i,a.needsUpdate=!0,t.userData.nameAspect=n,t.scale.set(.2*n,.2,1),t.visible=!0}refreshNameplateAnchor(){this.earGeo.computeBoundingBox();const t=(this.earGeo.boundingBox?.max.y??0)*this.earBaseScale*1.04+this.earMountY;this.nameplateAnchorY=Math.max(.42,t)}nameplateWorldPerPx(t){const e=this.camera.getWorldDirection(this.tmpV2),i=Math.max(.25,this.tmpV1.copy(t).sub(this.camera.position).dot(e)),n=Math.tan(this.camera.fov*Math.PI/360);return 2*i*n/Math.max(1,this.cssViewportH)}placeNameplate(t,e){const i=this.nameplateWorldPerPx(e),n=typeof t.userData.nameAspect=="number"?t.userData.nameAspect:1,a=Bx,r=a*n,o=a*i;t.scale.set(o*n,o,1),this.camera.updateMatrixWorld();const l=this.tmpV3.setFromMatrixColumn(this.camera.matrixWorld,1).normalize();t.position.copy(e).addScaledVector(l,(zx+a/2)*i);const c=this.tmpV4.copy(t.position).project(this.camera),u=(c.x+1)*.5*this.cssViewportW,h=(1-c.y)*.5*this.cssViewportH,d=2;let f=0,p=0;if(u-r/2<d?f=d-(u-r/2):u+r/2>this.cssViewportW-d&&(f=this.cssViewportW-d-(u+r/2)),h-a/2<d?p=d-(h-a/2):h+a/2>this.cssViewportH-d&&(p=this.cssViewportH-d-(h+a/2)),f!==0||p!==0){const x=this.tmpV1.setFromMatrixColumn(this.camera.matrixWorld,0).normalize();t.position.addScaledVector(x,f*i).addScaledVector(l,-p*i)}}ensureTravelProp(){if(this.travelGroup)return;const t=new Ee,e=new qt({color:"#c4683f"}),i=new qt({color:"#5a3722"}),n=new mn(.15,.185,.075),a=new wt(n,e),r=new An(.03,.0085,8,14,Math.PI),o=new wt(r,i);o.position.set(0,.096,0);const l=new wt(new mn(.151,.022,.077),i);l.position.set(0,.032,0);const c=new wt(new mn(.151,.022,.077),i);c.position.set(0,-.032,0);const u=new ze(.017,10,8),h=new wt(u,i);h.position.set(-.058,-.1,.02);const d=new wt(u,i);d.position.set(.058,-.1,.02),t.add(a,o,l,c,h,d),t.position.set(0,-.235,this.surfaceZ(0,-.2)+.055),t.rotation.x=.18,t.visible=!1,this.headMount.add(t),this.travelGroup=t}ensureHuntProp(){if(this.huntGroup)return;const t=new Ee;t.visible=!1,this.catRoot.add(t),this.huntGroup=t;const e=new Ee,i=new qt({color:"#9aa3ab"}),n=new qt({color:"#e8b4b8"}),a=new ze(1,16,12);a.scale(1.55,.86,.92);const r=new wt(a,i);r.scale.setScalar(.055);const o=new ze(1,10,8);o.scale(.86,1,.42);const l=new wt(o,n);l.position.set(-.018,.052,.008),l.scale.setScalar(.03);const c=new wt(o,n);c.position.set(.018,.052,.008),c.scale.setScalar(.03);const u=new xi(.0045,.0022,.115,8);u.rotateZ(Math.PI/2);const h=new wt(u,n);h.position.set(-.1,.012,0),h.rotation.y=.34;const d=new ze(.006,8,6),f=new qt({color:"#2a2a2a"}),p=new wt(d,f);p.position.set(.042,.012,.045),e.add(r,l,c,h,p),e.scale.setScalar(ji),t.add(e),this.huntMouseMesh=e;const x=this.buildBallProp();x.scale.setScalar(ji),t.add(x),this.huntBallMesh=x}buildBallProp(){const t=new Ee,e=new ze(.082,24,18),i=e.attributes.position,n=new Float32Array(i.count*3),a=new Yt("#e5533d"),r=new Yt("#f3e7cf"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Yt;for(let p=0;p<i.count;p++){l.set(i.getX(p),i.getY(p),i.getZ(p)).normalize();const x=Math.sin(Math.atan2(l.x,l.z)*2+Math.PI/2)>0?a:r,m=.55+.45*Math.max(0,l.dot(o));c.copy(x).multiplyScalar(m),n[p*3]=c.r,n[p*3+1]=c.g,n[p*3+2]=c.b}e.setAttribute("color",new ui(n,3));const u=new wt(e,new qt({vertexColors:!0})),h=new qt({color:"#f7f1e3"}),d=new An(.0825,.011,8,28),f=new wt(d,h);return f.rotation.set(Math.PI/2,0,.42),t.add(u,f),t}triggerFeedDemo(t){if(this.privacyMode)return;const e=t??this.nextFeedStyle();this.resetStageProps(),this.feedStageActive=!0,this.startFeed(e,e==="can"?5:4.5)}nextFeedStyle(){return this.lastFeedStyle=this.lastFeedStyle==="fish"?"can":"fish",this.lastFeedStyle}setLowFx(t){this.lowFx=t,this.wakeRendering()}resetStageProps(){this.feedItem="none",this.feedUntil=-100,this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedStageActive=!1,this.feedGroup&&(this.feedGroup.visible=!1),this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.camPush=0,this.camLift=0,this.camShake=0,this.feedPurrActive&&(this.sfx(()=>Ft.setPurrIntensity(0)),this.feedPurrActive=!1),this.resetBathStage()}startFeed(t,e){this.privacyMode||(this.species==="dog"&&t==="fish"&&(t="bone"),this.playMoodVoice("happy",.25),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.feedItem=t,this.ensureFeedProp(t),this.feedFishMesh&&(this.feedFishMesh.visible=t==="fish"),this.feedBowlMesh&&(this.feedBowlMesh.visible=t==="water"),this.feedBoneMesh&&(this.feedBoneMesh.visible=t==="bone"),this.feedPlateMesh&&(this.feedPlateMesh.visible=t==="fish"),this.feedFishMesh&&(this.feedFishMesh.position.y=Bo),this.feedCanMesh&&(this.feedCanMesh.visible=t==="can"),this.feedCanLid&&(this.feedCanLid.visible=!0,this.feedCanLid.position.y=this.feedCanLidBaseY,this.feedCanLid.rotation.y=0,this.feedCanLid.material.opacity=1),this.feedSparkleAt=0,this.feedSparkleCount=0,this.feedLidSound=!1,this.feedChewAmt=0,this.feedFinishedFx=!1,this.feedStageActive&&this.species!=="dog"&&(this.sfx(()=>Ft.setPurrIntensity(.5,"normal")),this.feedPurrActive=!0),this.feedUntil=this.elapsed+e,this.feedPhase=this.elapsed,this.nextIdleAct=this.elapsed+e+3.6+Math.random()*3,this.wakeRendering())}onFeedFinished(){if(this.feedPurrActive&&(this.sfx(()=>Ft.setPurrIntensity(0)),this.feedPurrActive=!1),!!this.feedStageActive&&(this.species==="dog"?(this.sfx(()=>Ft.playSoftLand(.45,this.species)),this.triggerWagDemo(1.2)):this.triggerGroomDemo(),!this.lowFx)){if(this.feedItem==="can"&&this.species==="dog"){this.catRoot.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.16-t*.12,.18*ji,Qs-.1).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("dust",e,new E(t===0?.06:-.06,.12,0),.18,.8)}}this.headMount.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.06+t*.02,.02,.24).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("sparkle",e,new E(.04,.18,.02),.16,.7)}}}updateCanLid(t){const e=this.feedCanLid;if(!e)return;const i=Gt(.12,.2,t);if(i>.01&&!this.feedLidSound){this.feedLidSound=!0;const n=ea(this.species,"can-pop");n?this.sfx(()=>Ft.playVoice(n,{gain:.5,onFallback:()=>Ft.playBoopSneezeSynth(.5)})):this.sfx(()=>Ft.playBoopSneezeSynth(.5))}e.visible=i<1,e.position.y=this.feedCanLidBaseY+.25*i,e.rotation.y=Math.PI*i,e.material.opacity=1-i}spawnCanSparkle(t,e){if(this.lowFx||this.feedSparkleCount>=3||e<=.22||e>=.82||(this.feedSparkleAt===0&&(this.feedSparkleAt=t),t<this.feedSparkleAt))return;this.feedSparkleAt=t+.7,this.feedSparkleCount++,this.catRoot.updateMatrixWorld(!1);const i=new E(.02,.16*ji,Qs).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",i,new E(0,.25,0),.14,1.2)}ensureFeedProp(t){if(this.feedGroup||(this.feedGroup=new Ee,this.feedGroup.visible=!1,this.catRoot.add(this.feedGroup)),t==="fish"&&!this.feedFishMesh){const e=new ze(1,18,12),i=e.attributes.position;for(let c=0;c<i.count;c++){const u=i.getX(c),h=i.getY(c),d=i.getZ(c);i.setXYZ(c,u*2.05,h*.62,d*(u>0?.72:.52))}e.computeVertexNormals();const n=new wt(e,new qt({color:"#c9cdd2"}));n.scale.setScalar(.115);const a=new jl(1,1,3);a.scale(.045,.1,.016);const r=new wt(a,new qt({color:"#bfc5cb"}));r.position.set(-.28,0,0),r.rotation.z=-Math.PI/2;const o=new wt(new ze(.045,8,6),new qt({color:"#4a4f55"}));o.position.set(.9,.22,.58),n.add(o);const l=new wt;l.add(n),l.add(r),l.position.set(.02,Bo,Qs),l.scale.setScalar(ji),l.rotation.y=.22,this.feedFishMesh=l,this.feedGroup.add(l)}if(t==="fish"&&!this.feedPlateMesh){const e=Lx(new qt({color:"#f4efe4"}),new qt({color:"#c9d6d3"}));e.position.set(.02,0,Qs),e.scale.setScalar(ji),this.feedPlateMesh=e,this.feedGroup.add(e)}if(t==="can"&&!this.feedCanMesh){const{group:e,lid:i}=Ix(new qt({color:"#b9bcc2"}));e.position.set(.02,0,Qs),e.scale.setScalar(ji),this.feedCanMesh=e,this.feedCanLid=i,this.feedGroup.add(e)}if(t==="water"&&!this.feedBowlMesh){const e=new Ee,i=new xi(.15,.116,.085,22,1,!0),n=new qt({color:"#dce6e0",side:tn}),a=new wt(i,n);a.position.y=.0425;const r=new gs(.116,22);r.rotateX(-Math.PI/2);const o=new wt(r,n),l=new gs(.132,22);l.rotateX(-Math.PI/2);const c=new qt({color:"#8fd0e8",transparent:!0,opacity:.86}),u=new wt(l,c);u.position.y=.068,e.add(a,o,u),e.position.set(.02,.006,Qs),e.scale.setScalar(ji),this.feedBowlMesh=e,this.feedGroup.add(e)}if(t==="bone"&&!this.feedBoneMesh){const e=new Ee,i=new qt({color:"#efe6d0"}),n=new qt({color:"#ddd2b8"}),a=new xi(.026,.026,.205,12);a.rotateZ(Math.PI/2);const r=new wt(a,i);e.add(r);const o=new ze(.04,12,10);for(const l of[-1,1])for(const c of[-1,1]){const u=new wt(o,n);u.position.set(l*.102,c*.026,0),e.add(u)}e.position.set(.02,.075*ji,Gx),e.scale.setScalar(ji),e.rotation.y=.22,e.rotation.z=.1,this.feedBoneMesh=e,this.feedGroup.add(e)}}setGait(t,e=1.6){this.gait.amt=Dt(t,0,1),this.gait.speed=Dt(e,0,6),this.gait.amt>.02&&this.asleep&&this.wake("gentle"),this.gait.amt<=.001&&(this.roamFacingTarget=0)}setIdlePacingEnabled(t){this.idlePacingEnabled=!!t,!t&&(this.idleAct=null,this.asleep=!1,this.dozeDoneThisIdle=!1,this.yawnDoneThisIdle=!1)}setRoamFacing(t){this.roamFacingTarget=Dt(t,-1,1)}setExitTurn(t){this.exitTurnTarget=Dt(t,0,1)}setProne(t){this.proneAmt=Dt(t,0,1)}setMuzzle(t){this.muzzleAmt=Dt(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=this.faceSnoutZ,e=.106,i=.09,n=.092,a=-.062,r=new ze(1,20,14),o=r.attributes.position;for(let u=0;u<o.count;u++){const h=o.getZ(u);h<0&&o.setZ(u,h*.55)}r.computeVertexNormals();const l=this.furSystem.createMaterial("PAW"),c=new wt(r,l);c.renderOrder=10,c.position.set(0,a,this.surfaceZ(0,a)+.024+t-n),c.scale.set(e,i,n),this.muzzleMesh=c,this.headMount.add(c)}setSpecies(t){if(this.quiet||Ft.setSpecies(t),this.species===t)return;this.species=t,this.furSystem.uniforms.uDogMask.value=t==="dog"?1:0,this.furSystem.uniforms.uDogBrow.value=t==="dog"?this.dogTraits.browMask:0,this.dogSitTarget=0,this.dogSitAmt=0,this.dogBarkUntil=-100,this.dogWagUntil=-100,this.dogSniffUntil=-100,this.dogBellyUpTarget=0,this.dogBellyUpAmt=0,this.dogBellyUpUntil=-100,this.dogRollStart=-100,this.dogChaseStart=-100,this.dogShakeStart=-100,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogBodyGroup||this.buildDogBody(),this.dogBodyGroup&&(this.dogBodyGroup.visible=t==="dog");const e=this.dogHitMeshes;for(const i of e){const n=this.petMeshes.indexOf(i);t==="dog"?n<0&&this.petMeshes.push(i):n>=0&&this.petMeshes.splice(n,1)}this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.wakeRendering()}setEyesFollowCursor(t){this.eyesFollowCursor=!!t,this.eyesFollowCursor||(this.cursorNdc.set(0,0),this.cursorActiveAt=-100),this.wakeRendering()}setPowerSave(t){this.powerSave=!!t,this.wakeRendering()}setEdgeFlickGap(t,e){const i=Math.max(.5,Number(t)||40),n=Math.max(i,Number(e)||90);this.edgeFlickGapMin=i,this.edgeFlickGapMax=n,this.edgeFlickAt=this.elapsed+i+Math.random()*(n-i),this.wakeRendering()}setShadowEnabled(t){this.shadowEnabled=!!t,this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&this.peekAmt<.35,this.wakeRendering()}buildCatQuadBody(){const t=1.2266666666666666,e=.96,i=new Ee;i.name="catQuadBody";const n=this.furSystem.createMaterial("QUADRUPED"),a=(g,M,S,y=[0,0,0,0],w)=>{const T=M.attributes.position.count;M.setAttribute("rest",M.attributes.position.clone());const v=new Float32Array(T),_=new Float32Array(T*4);for(let D=0;D<T;D++)v[D]=0,_[D*4]=y[0]??0,_[D*4+1]=y[1]??0,_[D*4+2]=y[2]??0,_[D*4+3]=y[3]??0;M.setAttribute("along",new ui(v,1)),M.setAttribute("quadPart",new ui(_,4));const I=new wt(M,n);return I.position.set(S[0],S[1],S[2]),w&&I.scale.set(w[0],w[1],w[2]),I.frustumCulled=!1,g.add(I),this.catQuadHits.push(I),I},r=new ze(1,40,26);{const g=r.attributes.position,M=.52*t,S=1*t;for(let y=0;y<g.count;y++){const w=g.getX(y),T=g.getY(y),v=g.getZ(y),_=(v+1)*.5,I=Math.exp(-(((_-.78)/.3)**2)),D=Math.exp(-(((_-.16)/.28)**2)),k=Math.max(.95,.8+.2*Math.max(I,D*.98)),U=v<0?v*S:v*M;g.setX(y,w*k*.52*e),g.setY(y,T*k*.44*e+.94*e),g.setZ(y,U)}g.needsUpdate=!0,r.computeVertexNormals()}a(i,r,[0,0,0]);const o=new ze(1,20,14);a(i,o,[0,1.38,.32],[0,0,0],[.15,.24,.26]);const l=.155,c=(g,M)=>{const S=.9*e,y=new Ee,w=M?.18:-.7*t;y.position.set(g*(M?.235:.255),S,w),i.add(y);const T=S*.92,v=new xi(l*.86,l,T,12);v.translate(0,-T/2,0),a(y,v,[0,0,0],[1,0,0,0]);const _=new ze(1,14,10);a(y,_,[0,-.02,0],[1,0,0,0],[l*1.35,.22,l*1.4]);const I=new ze(1,14,10),D=a(y,I,[0,-T+.045,.03],[0,1,0,0],[l*1.28,.115,l*1.42]);this.catQuadLegs.push({pivot:y,paw:D,side:g,front:M,baseY:S})};for(const g of[-1,1])c(g,!0),c(g,!1);const u=new Ee,h=-.98*t;u.position.set(0,.9*e,h),i.add(u);const d=[[0,.02,-.02,.09],[0,.16,-.2,.086],[0,.34,-.36,.078],[0,.54,-.4,.07],[0,.72,-.34,.062],[0,.84,-.22,.052]],f=new bn(d.map(([g,M,S])=>new E(g,M,S))),p=d.map(g=>g[3]),x=g=>{const M=g*(p.length-1),S=Math.min(p.length-2,Math.floor(M));return Rt(p[S],p[S+1],M-S)},m=16;for(let g=0;g<m;g++){const M=g/(m-1),S=f.getPoint(M),y=x(M),w=new ze(1,12,9),T=a(u,w,[S.x,S.y,S.z],[0,0,1,M],[y*1.05,y*.98,y*1.05]),v=w.attributes.position.count,_=w.attributes.quadPart,I=w.attributes.along;for(let D=0;D<v;D++)_.setW(D,M),I.setX(D,M);_.needsUpdate=!0,I.needsUpdate=!0,T.renderOrder=1}this.catQuadTailPivot=u,i.visible=!1,this.catRoot.add(i),this.catQuadGroup=i}buildDogBody(){const t=this.dogTraits,e=t.bodyLength,i=t.bodyHeight,n=new Ee;n.name="dogBody";const a=this.furSystem.createMaterial("QUADRUPED"),r=(w,T,v,_=[0,0,0,0],I)=>{const D=T.attributes.position.count;T.setAttribute("rest",T.attributes.position.clone());const N=new Float32Array(D),k=new Float32Array(D*4);for(let P=0;P<D;P++)N[P]=0,k[P*4]=_[0]??0,k[P*4+1]=_[1]??0,k[P*4+2]=_[2]??0,k[P*4+3]=_[3]??0;T.setAttribute("along",new ui(N,1)),T.setAttribute("quadPart",new ui(k,4));const U=new wt(T,a);return U.position.set(v[0],v[1],v[2]),I&&U.scale.set(I[0],I[1],I[2]),U.frustumCulled=!1,w.add(U),this.dogHitMeshes.push(U),U},o=new ze(1,44,28);{const w=o.attributes.position,T=.5*e,v=1.02*e;for(let _=0;_<w.count;_++){const I=w.getX(_),D=w.getY(_),N=w.getZ(_),k=(N+1)*.5,U=Math.exp(-(((k-.8)/.3)**2)),P=Math.exp(-(((k-.14)/.26)**2)),J=Math.max(.9,.8+.2*Math.max(U,P*.94)),z=N<0?N*v:N*T;w.setX(_,I*J*.45*i),w.setY(_,D*J*.37*i+.97*i),w.setZ(_,z)}w.needsUpdate=!0,o.computeVertexNormals()}r(n,o,[0,0,0]);const l=new ze(1,22,16);this.dogNeckMesh=r(n,l,[0,1.4,.36],[0,0,0],[.16,.24,.36]);const c=.145/Math.sqrt(t.legLength),u=(w,T)=>{const v=.95*i,_=new Ee;_.position.set(w*(T?.225:.245),v,T?.27:-.72*e),n.add(_);const I=v*.97*t.legLength,D=new xi(c*.8,c,I,12);D.translate(0,-I/2,0);const N=r(_,D,[0,0,0],[1,0,0,0]),k=new ze(1,16,12);r(_,k,[0,-.05,0],[1,0,0,0],[c*1.55,.3,c*1.6]);const U=new ze(1,16,12),P=r(_,U,[0,-I+.05,.045],[0,1,0,0],[c*1.34,.135,c*1.5]);this.dogLegs.push({pivot:_,shin:N,paw:P,side:w,front:T,baseY:v})};for(const w of[-1,1])u(w,!0),u(w,!1);const h=new Ee,d=-1*e;h.position.set(0,1*i,d),n.add(h);const f=[[0,.02,.02,.105],[0,.14,-.1,.125],[0,.34,-.16,.14],[0,.52,-.1,.13],[0,.62,.06,.11],[0,.58,.2,.085]],p=[[0,-.02,-.02,.1],[0,-.14,-.16,.12],[0,-.34,-.26,.13],[0,-.54,-.28,.115],[0,-.7,-.34,.09]],x=t.tailLength>0?t.tailLength:Th,m=(t.tailStyle==="curl"?f:p).map(([w,T,v,_])=>[w,T*x,v*x,_]),g=new bn(m.map(([w,T,v])=>new E(w,T,v))),M=m.map(w=>w[3]),S=w=>{const T=w*(M.length-1),v=Math.min(M.length-2,Math.floor(T));return Rt(M[v],M[v+1],T-v)},y=t.tailStyle==="curl"?20:16;for(let w=0;w<y;w++){const T=w/(y-1),v=g.getPoint(T),_=S(T)*(.9+.32*t.tailFluff),I=new ze(1,14,10),D=r(h,I,[v.x,v.y,v.z],[0,0,1,T],[_*1.12,_*.96,_*(1.12+.22*t.tailFluff)]),N=I.attributes.position.count,k=I.attributes.quadPart,U=I.attributes.along;for(let P=0;P<N;P++)k.setW(P,T),U.setX(P,T);k.needsUpdate=!0,U.needsUpdate=!0,D.renderOrder=1}this.dogTailPivot=h,n.visible=!1,this.catRoot.add(n),this.dogBodyGroup=n}rebuildDogBody(){if(this.dogBodyGroup){for(const e of this.dogHitMeshes){const i=this.petMeshes.indexOf(e);i>=0&&this.petMeshes.splice(i,1)}this.dogHitMeshes.length=0,this.dogBodyGroup.traverse(e=>{const i=e;i.isMesh&&i.geometry&&i.geometry.dispose()}),this.catRoot.remove(this.dogBodyGroup),this.dogBodyGroup=null,this.dogNeckMesh=null,this.dogLegs=[],this.dogTailPivot=null}this.buildDogBody();const t=this.dogBodyGroup;if(t&&(t.visible=this.species==="dog"),this.species==="dog")for(const e of this.dogHitMeshes)this.petMeshes.indexOf(e)<0&&this.petMeshes.push(e)}setDogTraits(t){this.dogTraits={...t,muzzle:t.muzzle*Eh},this.furSystem.uniforms.uDogBrow.value=this.species==="dog"?t.browMask:0,(this.species==="dog"||this.dogBodyGroup)&&this.rebuildDogBody(),this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.muzzleMesh&&(this.muzzleMesh.geometry.dispose(),this.muzzleMesh.removeFromParent(),this.muzzleMesh=null),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.wakeRendering()}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.edgeFlickAt=this.elapsed+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin),this.sPeek.kick(1.4)):(this.sSquash.kick(.95),this.sfx(()=>Ft.playSoftLand(1,this.species))),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.species==="dog"?this.sfx(()=>Ft.playVoice("dog-scared-whine",{gain:.45})):this.sfx(()=>Ft.playVoice("cat-scared-mew",{gain:.45,rate:.95+Math.random()*.1})),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=Dt(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=Dt(t,-2.8,2.8),n=Dt(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,n,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const n=(o,l,c,u)=>{const h=Math.abs(o);if(h<.08)return{dir:l,opp:c,times:u,triggered:!1};const d=o>0?1:-1;if(l===0){const p=c+h;return p>=.8?{dir:d,opp:0,times:u,triggered:!1}:{dir:0,opp:p,times:u,triggered:!1}}if(d===l)return{dir:l,opp:Math.max(0,c-h*.5),times:u,triggered:!1};const f=c+h;if(f>=1.15){const p=u.length>0?u[u.length-1]:-100,x=u.filter(g=>i-g<=2.4);i-p>=.09&&x.push(i);const m=x.length>=3;return{dir:d,opp:0,times:m?x.slice(-2):x,triggered:m}}return{dir:l,opp:f,times:u,triggered:!1}},a=n(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=a.dir,this.scruffShakeXOpp=a.opp,this.scruffShakeXTimes=a.times;const r=n(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=r.dir,this.scruffShakeYOpp=r.opp,this.scruffShakeYTimes=r.times,(a.triggered||r.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,this.sfx(()=>Ft.playDizzy(this.species))),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),this.sfx(()=>Ft.playSoftLand(1,this.species));for(const t of[-1,1])this.spawnFx("dust",new E(this.homePos.x+t*.52,.1,this.homePos.z+.22),new E(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),this.species==="dog"?this.sfx(()=>Ft.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ft.playBark()})):this.sfx(()=>Ft.playBoopSneeze()),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new bn(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new E(t.x,t.y+.14,t.z+.05),new E(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),this.species==="dog"?this.triggerBarkDemo(1.6):(this.sfx(()=>Ft.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()})),this.triggerCrossDemo(!1))):this.species==="dog"?this.sfx(()=>Ft.playVoice("dog-scared-whine",{gain:.35,rate:1.15})):this.sfx(()=>Ft.playTailFlick(!1,void 0,1,this.species)),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,n,a,r=a){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,u=1/0;for(let h=0;h<=o;h++){const d=h/o;t.getPoint(d,this.tmpV1),this.tmpV1.project(this.camera);const f=n.left+(this.tmpV1.x*.5+.5)*n.width,p=n.top+(-this.tmpV1.y*.5+.5)*n.height,x=Math.hypot(e-f,i-p);if(h===o&&x<=r)return!0;if(x<u&&(u=x),h>0){const m=f-l,g=p-c,M=m*m+g*g,S=M>1e-4?Dt(((e-l)*m+(i-c)*g)/M,0,1):0,y=Math.hypot(e-(l+m*S),i-(c+g*S));y<u&&(u=y)}l=f,c=p}return u<=a}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,a=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new Ct(n,a),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const r=this.raycaster.intersectObjects(this.petMeshes,!1);if(r.length===0)return null;if(this.species==="dog"&&this.dogTailPivot){let l=r[0].object;for(;l;){if(l===this.dogTailPivot)return"tail";l=l.parent}}this.headMount.updateMatrixWorld(!0);const o=r[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}hitTestRegionAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);if(i!=="body")return{zone:i,region:"upper"};const n=this.canvas.getBoundingClientRect();if(n.width<4||n.height<4)return{zone:i,region:"upper"};const a=(t-n.left)/n.width*2-1,r=-((e-n.top)/n.height*2-1);this.raycaster.setFromCamera(new Ct(a,r),this.camera);const o=this.raycaster.intersectObjects(this.petMeshes,!1),l=this.species==="dog"&&this.dogBodyGroup?this.dogBodyGroup:this.bodyMesh;this.torsoBox.setFromObject(l);const c=(this.torsoBox.min.y+this.torsoBox.max.y)/2,u=o.length>0?o[0].point.y:c;return{zone:i,region:u<c?"lower":"upper"}}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=Dt(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new E(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),n=new E(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),a=new E(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),r=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(a)},{zone:"nose",...e(i)},{zone:"chin",...e(n)},{zone:"tail",...e(r)}]}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),n=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<n)return;this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,this.wake("abrupt");const a=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&a>0&&a<=.14){const r=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);r>.0015&&r<.45&&this.pointerSamples.push({t:this.elapsed,dist:r})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,n){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const a=t-this.petStrokePrevX,r=e-this.petStrokePrevY,o=Math.hypot(a,r);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>n)return this.petStrokeCount>=1;const l=a/o,c=r/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){if(this.peekEdge!=="none"){const r=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);if(this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=!1,this.peekHoveredNow=!1,!this.powerSave&&r>.0015){const o=this.canvas.getBoundingClientRect(),l=(o.left+t*o.width)/Math.max(1,window.innerWidth),c=(o.top+e*o.height)/Math.max(1,window.innerHeight);this.cursorNdc.set(Dt(l*2-1,-1.6,1.6),Dt(1-c*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()}return}const n=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const a=this.peekEdge!=="none"&&i;a!==this.peekHoveredNow&&(this.peekHoveredNow=a,this.wakeRendering()),n>.0015&&(this.cursorNdc.set(Dt(t*2-1,-1.6,1.6),Dt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&this.elapsed>=this.boopUntil&&n>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Dt(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onPointerMove(t,e,i,n){const a=this.canvas.getBoundingClientRect();if(a.width<4||a.height<4)return!1;const r=(t-a.left)/a.width,o=(e-a.top)/a.height;this.cursorNdc.set(r*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,u=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&u>0&&u<=.14){const f=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);f>.0015&&f<.45&&this.pointerSamples.push({t:this.elapsed,dist:f})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.paws.L.lastActive=this.elapsed);let h=!1,d=!1;if(this.peekHoveredNow=!1,i&&n&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,a,28,32)&&(h=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const f=this.raycaster.intersectObjects(this.petMeshes,!1);if(f.length>0&&(this.peekAmt>.35||f[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const p=f[0].point.clone();this.headMount.worldToLocal(p),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(p.x)<.36&&p.y<=-.16&&p.y>-.52&&p.z>.04?(h=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||f[0].point.y>=1.15)&&(h=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Dt(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return d||this.resetPetRub(),h}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.idleAct?.kind==="scratch"?"后腿抓痒 🐾":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle,sleepPose:this.sleepPose}}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,n=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1),this.sleepPose="curl"),t==="abrupt"&&n&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}spawnFx(t,e,i,n,a){const r=new Ea({map:Go(t),transparent:!0,depthTest:t!=="rainbowBubble"&&t!=="waterDrop"}),o=new or(r);o.position.copy(e),o.scale.set(n,n,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:a,size:n,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new E(t.x,t.y+.08,t.z+.04),new E(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new E(t.x+e*.07,t.y+.05,t.z+.06),new E(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const n=this.tmpMat4.elements,a=n[0]-t*n[3];return Math.abs(a)<1e-6?this.camAnchor.x:((t*n[7]-n[4])*e+(t*n[11]-n[8])*i+(t*n[15]-n[12]))/a}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,n=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,a=i*(1-Dt(this.peekAmt,0,1)),r=n+this.camLift*Math.PI/180,o=this.species==="dog"?.34*Dt(this.dogTailLift/1.35,0,1):0,l=`${a.toFixed(4)}|${r.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}|${o.toFixed(3)}|${this.camPush.toFixed(3)}|${this.camShake.toFixed(4)}`;if(l!==this.lastCamKey){this.lastCamKey=l;const L=8.1,rt=1.56+o,Mt=Math.tan(this.camera.fov*Math.PI/360),ie=rt/(Mt*Math.max(.55,this.camera.aspect)),ce=Math.max(L,ie)/Math.max(.25,this.renderScale)*(1+this.camPush);this.camera.position.set(this.camAnchor.x+Math.sin(a)*Math.cos(r)*ce,this.camAnchor.y+Math.sin(r)*ce,this.camAnchor.z+Math.cos(a)*Math.cos(r)*ce),this.camShake>0&&(this.camera.position.x+=Math.sin(this.elapsed*61)*this.camShake,this.camera.position.y+=Math.cos(this.elapsed*47)*this.camShake),this.camera.lookAt(this.camAnchor),this.camera.view?.enabled&&this.camera.clearViewOffset()}this.strokes=this.strokes.filter(L=>e-L<1);const c=this.strokes.length;this.excite+=(Math.min(1,c/7.5)-this.excite)*Zt(7.5,t);const u=!this.privacyMode&&this.peekPreviewEdge!=="none",h=!this.privacyMode&&!u&&(this.isDragging||e<this.scruffDemoUntil),d=!this.privacyMode&&(u||this.peekEdge!=="none"&&!h),f=u?.9:d?1:0;this.peekAmt=Dt(this.sPeek.step(f,t),0,1.06);const p=Dt(this.peekAmt,0,1),x=d&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||u?1:0;this.peekHover=Dt(this.sPeekHover.step(x,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=Dt(this.sScruff.step(h?1:0,t),0,1.12);const m=Dt(this.scruffAmt,0,1),g=h?Dt(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=Dt(this.sScruffSwing.step(g,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const M=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((M?1:0)-this.dizzyAmt)*Zt(M?14:5.5,t),this.dizzyAmt<.004&&!M&&(this.dizzyAmt=0);const S=Dt(this.dizzyAmt,0,1);S>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+S*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const y=!this.privacyMode&&!h&&e<this.boopUntil,w=y?e-this.boopStartAt:-1;if(this.boopAmt+=((y?1:0)-this.boopAmt)*Zt(y?18:8,t),this.boopAmt<.004&&!y&&(this.boopAmt=0),this.boopCrossEye=y&&w>=0&&w<1.62?Math.sin(Math.min(1,w/.08)*(Math.PI*.5))*(1-Math.max(0,(w-1.18)/.44)):0,y&&w>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const L of[-1,0,1]){const rt=this.tmpFxPos.set(L*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",rt,new E(L*.45,-.1+Math.random()*.12,.42),.16-Math.abs(L)*.03,.38)}}this.boopShake=y&&w>=.42&&w<.84?Math.sin((w-.42)*44)*.2*(1-(w-.42)/.42):0;const T=!this.privacyMode&&!this.isCross&&!h&&!y&&e<this.chinUntil;if(this.chinAmt+=((T?1:0)-this.chinAmt)*Zt(10,t),this.chinAmt<.004&&!T&&(this.chinAmt=0),T&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const L=Math.random()<.5?-1:1,rt=this.tmpFxPos.set(L*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",rt,new E(L*.08,.44,.02),.22,1.45)}this.tailRecoil=Dt(this.sTailRecoil.step(0,t),0,1.2);const v=!this.privacyMode&&!this.isCross&&!h&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((v?1:0)-this.tailGlanceAmt)*Zt(12,t),this.tailGlanceAmt<.004&&!v&&(this.tailGlanceAmt=0);const _=!this.privacyMode&&!h&&!y&&!M?Ex(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(_.open-this.tailYowlAmt)*Zt(38,t),this.tailYowlAmt<.004&&_.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(_.width-this.tailYowlWidth)*Zt(28,t);const I=this.embedded?20:28,D=e-this.lastInput,N=h||M||d||y||T||this.petting||this.gait.amt>.001||this.idleAct!==null&&["doze","yawn","stretch","groom","knead","sing","dance"].includes(this.idleAct.kind);this.idlePacingEnabled&&!this.asleep&&!this.privacyMode&&!N&&D>I&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const k=this.asleep&&!this.privacyMode&&!h&&!M?1:0;this.sleepAmt+=(k-this.sleepAmt)*Zt(k?1.5:6.5,t),this.sleepAmt<.002&&!k&&(this.sleepAmt=0);const U=e<this.tailRaiseUntil&&!this.privacyMode&&!h&&!this.isCross&&this.sleepAmt<.5?1:0;this.tailRaiseAmt+=(U-this.tailRaiseAmt)*Zt(U?9:4,t),this.tailRaiseAmt<.004&&U===0&&(this.tailRaiseAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Zt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const P=this.petting&&!this.privacyMode&&!this.isCross&&!h&&!y&&!M;this.pointerSamples=this.pointerSamples.filter(L=>e-L.t<=.22);const q=this.pointerSamples.reduce((L,rt)=>L+rt.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!h&&!y&&!M&&!T&&this.pointerSamples.length>=4&&q>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const z=!this.asleep&&!this.privacyMode&&!this.isCross&&!h&&!y&&!M&&e<this.curiousUntil,Q=Dt(this.sCurious.step(z?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!h?(c>8.5&&this.pokeAnnoy((c-8.5)*.055*t),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const V=Dt(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),this.peekEdge!=="none"&&!this.powerSave&&!this.idleAct&&e>=this.edgeFlickAt&&(this.idleAct={kind:"ear",t0:e,dur:.46,side:this.peekVisualEdge==="left"?-1:1},this.edgeFlickAt=e+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin)),!this.idleAct&&!this.asleep&&!this.privacyMode&&!h&&!d&&!y&&!M&&!T&&!P&&!this.isCross&&!z){if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(this.idlePacingEnabled){const L=new Date().getHours(),rt=L>=23||L<5,Mt=this.embedded?13.5:rt?16:20.5,ie=this.embedded?10:rt?11.5:14.5;if(!this.dozeDoneThisIdle&&D>Mt&&D<I-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&D>ie&&D<Mt)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&D>2.6){const ce=D>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],pe=ce[Math.floor(Math.random()*ce.length)],He={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8,scratch:3.8,sing:5.2,dance:5.6};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:pe,t0:e,dur:He[pe],side:Math.random()<.5?-1:1},this.nextIdleAct=e+He[pe]+3.2+Math.random()*4.2,pe==="yawn"&&this.sfx(()=>Ft.playYawn(this.species))}}}const G=this.idleAct,$=G?Dt((e-G.t0)/G.dur,0,1):0,ft=G?Gt(0,.25,$)*(1-Gt(.7,1,$)):0;let Ht=0,Z=0,vt=0,_t=0,Ut=0,bt=0,Xt=0,Fe=0,Et=0,fe=0,ge=0,ne=0,Ge=0,Pe=0,Qe=0,_e=0,Ei=0;if(G&&G.kind==="doze")if($<.54){const L=$/.54,rt=L<.42?Math.sin(L/.42*Math.PI)*.45:Gt(.38,1,L);Ht=Math.min(.86,.25+rt*.65),Z=rt,Ei=G.side*.14*rt}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const L=($-.54)/.46;Ht=L>.72?Math.sin((L-.72)/.28*Math.PI)*.75:0,Z=-.18*(1-Gt(0,.35,L)),Ei=-G.side*.12*Math.sin(Math.min(1,L/.55)*Math.PI)}else if(G&&G.kind==="yawn")vt=Gt(.06,.34,$)*(1-Gt(.68,.94,$)),$>.82&&$<.96&&(Ei=Math.sin(($-.82)*58)*.09*(1-($-.82)/.14));else if(G&&G.kind==="stretch")_t=Gt(.06,.28,$)*(1-Gt(.74,.96,$));else if(G&&G.kind==="groom"){if(Ut=Gt(0,.14,$)*(1-Gt(.86,1,$)),$>=.12&&$<.44){const L=($-.12)/.32*2,rt=Math.sin(L%1*Math.PI);bt=rt,Qe=.16*rt,_e=G.side*.14}else if($>=.44&&$<.84){const rt=($-.44)/.4*2%1,Mt=Math.sin(Gt(.18,.78,rt)*Math.PI);G.side<0?Xt=Mt:Fe=Mt,_e=G.side*(-.12+Math.sin(rt*Math.PI)*.18)}else if($>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const L of[0,1]){const rt=this.tmpFxPos.set(G.side*(.44+L*.14),.16-L*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",rt,new E(G.side*.12,.26,.04),.22-L*.04,.65)}}}else if(G&&G.kind==="knead")Et=Gt(0,.14,$)*(1-Gt(.84,1,$)),this.kneadPhase+=t*4.4;else if(G&&G.kind==="scratch"){if(fe=Gt(0,.12,$)*(1-Gt(.86,1,$)),fe>.001&&(this.scratchPhase+=t*11.5),$>=.08&&$<.55){const L=Math.sin(Math.min(1,($-.08)/.47)*Math.PI);G.side<0?ge=L:ne=L}else if($>=.55&&$<.92){const L=Math.sin(Math.min(1,($-.55)/.37)*Math.PI);G.side<0?ne=L:ge=L}}else if(G&&G.kind==="sing"){const L=.5+.5*Math.sin((e-G.t0)*8);Ge=ft*(.28+.62*L);const rt=[.08,.28,.48,.68,.86];if(this.singNoteIndex<rt.length&&$>=rt[this.singNoteIndex]){this.singNoteIndex+=1,this.headMount.updateMatrixWorld(!1);const Mt=this.singNoteIndex%2===0?-1:1,ie=this.tmpFxPos.set(Mt*.3,1.12+Math.random()*.12,.16).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("note",ie,new E(Mt*.05,.3,0),.18,1.5);const ce=.86+this.singNoteIndex*.055,pe=Ni(this.species,"happy")??(this.species==="dog"?"dog-happy-bark1":"cat-happy-mew");this.sfx(()=>Ft.playVoice(pe,{gain:.26,rate:ce,onFallback:this.species==="dog"?()=>Ft.playBark():void 0}))}}else if(G&&G.kind==="dance"){Pe=ft,this.dancePhase+=t*5.2;const L=Math.floor(this.dancePhase/Math.PI);if(L!==this.danceBeat){this.danceBeat=L;const rt=L%2===0?-1:1;this.spawnFx("sparkle",new E(this.homePos.x+rt*.55,this.homePos.y+.95,this.homePos.z+.3),new E(rt*.12,.3,.02),.16+Math.random()*.06,.8)}}Ht=Math.max(Ht,this.bathSquint*.6),this.dozeLidClose+=(Ht-this.dozeLidClose)*Zt(12,t),this.dozeNod+=(Z-this.dozeNod)*Zt(9,t),this.yawnAmt+=(vt-this.yawnAmt)*Zt(12,t),this.stretchAmt+=(_t-this.stretchAmt)*Zt(8,t),this.groomAmt+=(Ut-this.groomAmt)*Zt(12,t),this.groomLickAmt+=(bt-this.groomLickAmt)*Zt(18,t),this.groomEarPressL+=(Xt-this.groomEarPressL)*Zt(16,t),this.groomEarPressR+=(Fe-this.groomEarPressR)*Zt(16,t),this.kneadAmt+=(Et-this.kneadAmt)*Zt(9,t),this.scratchAmt+=(fe-this.scratchAmt)*Zt(10,t),this.singAmt+=(Ge-this.singAmt)*Zt(16,t),this.danceAmt+=(Pe-this.danceAmt)*Zt(10,t),this.scratchAmtL+=(ge-this.scratchAmtL)*Zt(14,t),this.scratchAmtR+=(ne-this.scratchAmtR)*Zt(14,t);let je=0,Mi=0,_i=0,Li=0,B=0;if(this.feedItem!=="none"){const L=this.feedUntil-this.feedPhase,rt=e-this.feedPhase;if(rt<=L+1.6){const Mt=L>.001?Dt(rt/L,0,1):1;if(je=Gt(0,.12,Mt)*(1-Gt(.86,1,Mt)),Mt>.14&&Mt<.84&&(Mi=1),Mt>=.35&&Mt<=.75&&(_i=1),this.feedItem==="fish"&&(Li=-.08*Gt(0,.12,Mt)*(1-Gt(.86,1,Mt)),this.feedFishMesh)){const ie=Gt(.12,.18,Mt)*(1-Gt(.26,.36,Mt));this.feedFishMesh.position.y=Bo+ie*.15*ji}this.feedItem==="can"&&(B=5*Gt(.12,.2,Mt)*(1-Gt(.86,1,Mt)),this.updateCanLid(Mt),this.spawnCanSparkle(e,Mt)),this.camPush+=(Li-this.camPush)*Zt(8,t),this.camLift+=(B-this.camLift)*Zt(8,t),rt>L&&(je=Math.max(0,1-(rt-L)/1.6),Mi=0,_i=0,this.feedFinishedFx||(this.feedFinishedFx=!0,this.onFeedFinished()))}else this.feedItem="none",this.camPush=0,this.camLift=0,this.feedGroup&&(this.feedGroup.visible=!1)}this.feedAmt+=(je-this.feedAmt)*Zt(7,t),this.feedLickAmt+=(Mi-this.feedLickAmt)*Zt(9,t),this.feedChewAmt+=(_i-this.feedChewAmt)*Zt(9,t),this.feedItemAmt+=((this.feedItem!=="none"?1:0)-this.feedItemAmt)*Zt(8,t),this.feedGroup&&(this.feedGroup.visible=this.feedItemAmt>.004,this.feedGroup.scale.setScalar(Math.max(.001,this.feedItemAmt))),this.feedAmt>.001&&(this.feedLickPhase=(this.feedLickPhase+t*(this.feedItem==="bone"?5.2:9)*this.feedAmt)%(Math.PI*2)),this.updateBathStage(t,e);let Si=0;if(this.huntUntil>-100){const L=e-this.huntStartAt,rt=this.huntUntil-this.huntStartAt;L<=rt?Si=Gt(0,.1,L/Math.max(.001,rt))*(1-Gt(.88,1,L/Math.max(.001,rt))):(Si=Math.max(0,1-(L-rt)/1),L>rt+1&&(this.huntUntil=-100,this.huntGroup&&(this.huntGroup.visible=!1))),Si>.001&&(this.huntPhase+=t*2.4);const Mt=this.huntPhase%Math.PI;this.huntPounce=Math.max(0,Math.sin(Mt)**6)}else this.huntPounce=0;if(this.huntAmt+=(Si-this.huntAmt)*Zt(8,t),this.travelAmt+=(this.travelTarget-this.travelAmt)*Zt(8,t),this.travelGroup&&(this.travelGroup.visible=this.travelAmt>.004,this.travelGroup.scale.setScalar(Math.max(.001,this.travelAmt))),this.huntGroup&&this.huntMouseMesh){const L=this.huntPropKind==="ball",rt=L?1:.92,Mt=Math.sin(this.huntPhase)*(L?.34:.4),ie=L?.082*ji+Math.abs(Math.cos(this.huntPhase))*.155:.055*.86*ji+Math.abs(Math.cos(this.huntPhase))*.045;if(this.huntGroup.visible=this.huntAmt>.004,this.huntGroup.position.set(Mt,ie,rt),this.huntGroup.scale.setScalar(Math.max(.001,this.huntAmt)),this.huntMouseMesh.visible=this.huntPropKind==="mouse",this.huntMouseMesh.visible&&(this.huntMouseMesh.rotation.y=Math.cos(this.huntPhase)>0?.5:-.5),this.huntBallMesh&&(this.huntBallMesh.visible=this.huntPropKind==="ball",this.huntBallMesh.visible)){const ce=this.huntPhase*1.7;this.huntBallMesh.rotation.x=ce,this.huntBallMesh.rotation.z=ce*.35}}const Xe=(P||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!h&&!y;this.squintAmt+=((Xe?1:0)-this.squintAmt)*Zt(y?32:12,t),this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&p<.35;const jt=1-p,ut=this.gait.amt*jt;ut>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const De=this.gait.phase,Nt=this.proneAmt*jt;this.applyDogPose(t,De,ut,Nt),this.applyCatStance(t,De,ut,Nt);let Jt=0;m>.08?Jt=-this.scruffSwing*.19*m:d?Jt=0:this.kneadAmt>.05&&(Jt=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const R=m>.1?-.04*m:d?0:Q*.07+this.stretchAmt*.16+this.kneadAmt*.06+(P?-.05:0),b=this.sleepPose==="side"?.26:this.sleepPose==="sprawl"?.3:.2,X=this.sleepPose==="side"?.15:this.sleepPose==="sprawl"?.2:.095,lt=(this.sleepAmt*b+(P?.06:0)+this.dozeNod*.07-Q*.04-this.yawnAmt*.06-this.stretchAmt*.12-m*.07)*jt+(P?.025*p:0)+Math.sin(e*2)*.014*(this.powerSave&&this.peekEdge!=="none"?0:1);this.bend.x=this.sShift.step(Jt*jt,t)*jt,this.bend.z=this.sHunch.step(R*jt,t)*jt,this.bend.squash=this.sSquash.step(lt,t),this.bend.bellySwell=(this.sleepAmt*X-m*.16-this.stretchAmt*.05)*jt,ut>.001&&(this.bend.x+=Math.sin(De)*.05*ut,this.bend.squash+=Math.sin(De*2)*.03*ut),this.danceAmt>.001&&(this.bend.x+=Math.sin(this.dancePhase)*.11*this.danceAmt,this.bend.squash+=(.02+.05*Math.abs(Math.sin(this.dancePhase*2)))*this.danceAmt),Nt>.001&&(this.bend.squash+=Nt*.22,this.bend.bellySwell+=Nt*.1);const st=(this.sleepPose==="side"?.28:this.sleepPose==="sprawl"?-.1:0)*this.sleepAmt*jt;this.sleepRoll+=(st-this.sleepRoll)*Zt(6,t),Math.abs(this.sleepRoll)<.001&&(this.sleepRoll=0);const gt=Dt(m*this.scruffSwing*.21,-.38,.38)+this.sleepRoll,St=this.homePos.x+Math.sin(gt)*1.32,et=this.homePos.y+m*.08+(1-Math.cos(gt))*.55+Math.abs(this.sleepRoll)*.22,it=this.homePos.z,pt=this.peekVisualEdge==="left"?-1:1,F=-pt,nt=this.camAnchor.y+.08,j=this.homePos.z+.35;if(p>.004){this.camera.updateMatrixWorld(!1);const L=Fn*this.catRoot.scale.y,rt=this.peekHover*.12,Mt=this.frustumEdgeX(pt,nt,j),ie=pt*1.28,pe=Mt+F*(.34+rt)+Math.sin(ie)*L,He=nt-Math.cos(ie)*L;this.catRoot.position.set(Rt(St,pe,p),Rt(et,He,p),Rt(it,j,p)),this.catRoot.rotation.z=Rt(gt,ie,p),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(St,et,it),this.catRoot.rotation.z=gt;const dt=this.species==="dog";this.roamFacing+=(this.roamFacingTarget-this.roamFacing)*Zt(9,t),this.roamFacingTarget===0&&Math.abs(this.roamFacing)<.001&&(this.roamFacing=0);const mt=Math.PI/2,xt=this.roamFacing*mt*jt;this.exitTurn+=(this.exitTurnTarget-this.exitTurn)*Zt(12,t),this.exitTurnTarget===0&&this.exitTurn<.001&&(this.exitTurn=0);const Wt=this.exitTurn*Math.PI,$t=this.species==="cat"?this.stanceAmt:0,ct=ut*.75*(1-$t);this.catRoot.rotation.x=dt?Nt*-.06:Nt*-1.42+ct+Math.sin(De*2)*.02*ut,this.catRoot.rotation.y=(dt?0:Nt*Math.PI)+xt+Wt+(dt?this.dogSitAmt*Ch:0),(ut>.001||Nt>.001)&&(this.catRoot.rotation.z+=Math.sin(De)*.03*ut*(dt?.4:1),dt||(this.catRoot.position.y+=ut*.28*(1-$t)+Nt*.52,this.catRoot.position.z+=ut*.05*(1-$t)-Nt*.42),this.catRoot.updateMatrixWorld(!0));const Vt=Dt(this.scruffSwing,-1.6,1.6);for(let L=0;L<this.hindPaws.length;L++){const rt=this.hindPaws[L],Mt=De+(L===0?Math.PI:0),ie=Math.max(0,Math.sin(Mt))*ut,ce=Math.cos(Mt)*ut;rt.mesh.visible=p<.3&&!dt&&$t<.35,rt.mesh.position.set(rt.baseX*(1-m*.28+Nt*.3)+m*Vt*.04+ce*.085,rt.baseY-m*.1+Math.abs(Vt)*m*.015+ie*.075,rt.baseZ+m*.05-Nt*.28+ce*.055);const pe=L===0?this.scratchAmtL:this.scratchAmtR;if(pe>.001){const He=Math.sin(this.scratchPhase)*.045*pe,gi=-Math.sign(rt.baseX)*.26*pe;rt.mesh.position.x+=gi+He,rt.mesh.position.y+=.3*pe,rt.mesh.position.z+=.1*pe,rt.mesh.position.y+=He*.5}rt.mesh.rotation.x=m*.45+ie*.55-pe*1.15,rt.mesh.rotation.z=m*Vt*.14+pe*.35*-Math.sign(rt.baseX)}const te=Math.tanh(this.cursorNdc.x*1.45),Pt=Math.tanh(this.cursorNdc.y*1.35);let ee=te,Se=Pt;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const L=Dt((this.lastMouseNX-.5)*2,-1,1),rt=Dt((.5-this.lastMouseNY)*2,-1,1),Mt=Math.tanh(L*1.15),ie=Math.tanh(rt*(rt>0?.82:1.05)),ce=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),pe=this.cursorOverCat?1:1-Gt(.38,.82,ce);ee=Rt(Mt,te,pe),Se=Rt(ie,Pt,pe)}const Zi=e-this.cursorActiveAt<2.5;let ri=0,be=-.03,ii=0,qe=0,Ze=0;if(this.privacyMode)be=.09,ii=.05;else if(this.asleep)this.sleepPose==="side"?(be=.14,ii=.2):this.sleepPose==="sprawl"?(be=.24,ii=-.06):(be=.16,ii=.08,ri=-.1);else if(m>.15)be=-.08,ii=-this.scruffSwing*.1*m,qe=Dt(this.scruffSwing*.45,-.75,.75),Ze=.15;else if(this.chinAmt>.2)this.rub+=t*3.6,be=-.22*this.chinAmt,ii=Math.sin(this.rub)*.11*this.chinAmt;else if(P)this.rub+=t*4.5,ri=this.petX*.16,be=-.1,ii=Math.sin(this.rub)*.14;else if(this.peekEdge!=="none"&&this.eyesFollowCursor&&!this.powerSave){const L=this.peekVisualEdge==="left"?-1.28:1.28,rt=Math.cos(L),Mt=Math.sin(L),ie=this.peekVisualEdge==="left"?ee<0?ee*.3:ee:ee>0?ee*.3:ee;let ce=ie*rt+Se*Mt,pe=-ie*Mt+Se*rt;const He=Math.hypot(ce,pe);He>.5&&(ce=ce/He*.5,pe=pe/He*.5),qe=ce,Ze=pe}else this.eyesFollowCursor&&Zi&&z&&(ri=ee*(.2+Q*.14),be=-.04-Se*.14,ii=ee*(.05+Q*.13),qe=ee,Ze=Se);if(G){if(G.kind==="tilt"&&(ii+=G.side*.19*ft),G.kind==="look"&&(ri+=G.side*.22*ft,qe=Rt(qe,G.side*.85,ft)),G.kind==="doze"&&(be+=this.dozeNod*.3,ii+=Ei,$>=.54)){const L=($-.54)/.46;qe=Math.sin(Math.min(1,L/.65)*Math.PI*2)*.78,Ze=.12}G.kind==="yawn"&&(be-=this.yawnAmt*.22,ii+=Ei),G.kind==="stretch"&&(be-=this.stretchAmt*.16),G.kind==="groom"&&(be+=Qe,ii+=_e),G.kind==="knead"&&(be+=.06*this.kneadAmt,ii+=Math.sin(this.kneadPhase)*.08*this.kneadAmt),G.kind==="scratch"&&(ri+=(this.scratchAmtL-this.scratchAmtR)*.26,be+=.04*this.scratchAmt,ii+=Math.sin(this.scratchPhase*.5)*.05*this.scratchAmt),G.kind==="sing"&&(be-=this.singAmt*.08,ii+=Math.sin((e-G.t0)*8)*.1*this.singAmt),G.kind==="dance"&&(be+=Math.sin(this.dancePhase*2)*.04*this.danceAmt,ii+=Math.sin(this.dancePhase)*.16*this.danceAmt,ri+=Math.sin(this.dancePhase*.5)*.1*this.danceAmt)}if(this.travelAmt>.001&&(be+=.12*this.travelAmt,Ze-=.2*this.travelAmt),this.huntAmt>.001){const L=Math.sin(this.huntPhase);ri+=L*.3*this.huntAmt,be+=(.1+this.huntPounce*.16)*this.huntAmt,ii+=L*.07*this.huntAmt,qe=Rt(qe,Dt(L*1.25,-1,1),this.huntAmt),Ze=Rt(Ze,-.32,this.huntAmt)}if(this.bathPounce>.001&&(be+=this.bathPounce*.28,Ze-=this.bathPounce*.4),this.feedAmt>.001){const L=Math.sin(this.feedLickPhase)*.055*this.feedLickAmt*(this.feedItem==="bone"?.45:1);be+=this.feedAmt*.3+L,this.feedItem==="can"&&this.species==="dog"&&(be+=this.feedAmt*.1);const rt=Math.sin(this.feedLickPhase*.5);be+=rt*.03*this.feedChewAmt,Xt+=rt*.04*this.feedChewAmt,Fe+=rt*.04*this.feedChewAmt,Ze-=this.feedAmt*.55,qe*=1-this.feedAmt*.7}this.tailGlanceAmt>.05&&(ri=Rt(ri,.3,this.tailGlanceAmt*.82),qe=Rt(qe,.9,this.tailGlanceAmt*.85),Ze=Rt(Ze,-.32,this.tailGlanceAmt*.6)),V>.05&&(ri=Rt(ri,this.crossHuffDir*.2,V*.65),qe=Rt(qe,this.crossHuffDir*.72,V*.65)),this.tailYowlAmt>.02&&(be-=this.tailYowlAmt*.1);const oi=e-this.wakeAt,Hi=oi>=0&&oi<.55?Math.sin(oi*36)*.2*(1-oi/.55):0,ni=S*(1-m*.55);ni>.01&&(ii+=Math.sin(this.dizzyWobblePhase)*.2*ni,ri+=Math.cos(this.dizzyWobblePhase*.5)*.14*ni,be+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*ni);const Oi=this.dizzyUntil-e,Vi=!h&&S>.12&&Oi>0&&Oi<.42?Math.sin((1-Oi/.42)*Math.PI*6)*.24*(Oi/.42):0;Nt>.001&&(be+=Nt*(this.species==="dog"?0:.95)),this.species==="dog"&&(be+=this.dogHeadPitch),this.species==="dog"&&this.dogSitAmt>.01&&(ri-=this.dogSitAmt*Ch),this.headRot.pitch=this.sPitch.step(be,t),this.headRot.yaw=this.sYaw.step(ri,t),this.headRot.roll=this.sRoll.step(ii,t)+Hi+this.boopShake+Vi,this.deformCatBody(),this.placeHeadAndCollar(),this.updateDogNeck();const Cn=Math.max(this.yawnAmt,this.tailYowlAmt,this.singAmt);if(Cn>.04){const L=Math.min(1,Cn);if(this.tailYowlAmt>Math.max(this.yawnAmt,this.singAmt)){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const ie=(.48+.54*L)*this.tailYowlWidth,ce=.16+.86*L;this.yowlGroup.scale.set(ie,ce,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*L,.14+.86*L,1);const Mt=this.mouthEnabled&&Cn<.09;this.mouthTube.mesh.visible=Mt,this.blepMesh.visible=Mt&&this.showRestTongue}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue;if(this.updateDogSideMouthVisibility(),this.groomLickAmt>.08){this.lickTongueMesh.visible=!0;const L=this.surfaceZ(0,-.112)+.032,rt=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,L),this.lickTongueMesh.scale.set(.88*rt,1.08*rt,1)}else this.lickTongueMesh.visible=!1;this.noseMesh&&(this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014);const vn=Dt(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(vn>.015){this.headsetGroup.visible=!0;const L=Math.min(1,vn),rt=(1-L)*.42,Mt=Rt(.84,1,L)+Math.max(0,vn-1)*.14;this.headsetGroup.position.set(0,rt,0),this.headsetGroup.scale.setScalar(Mt);const ie=.5+.5*Math.sin(e*2.3+this.excite*2),ce=.88+.12*Math.sin(e*5.2)+this.excite*.16,pe=Dt(Rt(.83,.24,ie*.58)*ce,0,1),He=Dt(Rt(.96,.95,ie*.58)*ce,0,1),gi=Dt(Rt(.24,.92,ie*.58)*ce,0,1);this.headsetLedMat.color.setRGB(pe,He,gi);const Fi=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*Fi,.97*Fi,.82*Fi)}else this.headsetGroup.visible=!1;const xn=this.powerSave&&this.peekEdge!=="none",Ii=xn?this.sGazeX.x:this.sGazeX.step(qe,t),ys=xn?this.sGazeY.x:this.sGazeY.step(Ze,t),di=.12*this.excite*(1-V)+.16*Q+.14*p*(.4+.6*this.peekHover)-(P?.15:0)-.56*V-.22*m-.28*S-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,Pn=this.sEars.step(di,t),Ms=G&&G.kind==="ear"?Math.sin($*Math.PI*2)*.22:0,Is=this.currentContour.earShape==="floppy";for(const L of this.ears){const rt=G&&G.kind==="ear"&&G.side===L.s?Ms:0,Mt=L.s<0?this.groomEarPressL:this.groomEarPressR,ie=V*.56+m*.16+Mt*.52;Is?(L.group.rotation.z=-L.s*(L.tilt-ie*.25-Pn*.24+rt*.75),L.group.rotation.x=-.02+V*.08+Q*.06,L.group.rotation.y=this.species==="dog"?-L.s*.5:0,L.group.position.set(L.s*(this.earMountX+V*.03),this.earMountY-V*.02-Mt*.02,.15)):(L.group.rotation.z=-L.s*(L.tilt+ie-Pn*.28+rt),L.group.rotation.x=-.06-V*.14-this.yawnAmt*.16+Q*.1,L.group.position.set(L.s*(this.earMountX+V*.06+m*.02),this.earMountY-V*.045-Mt*.035,-.015))}(z||h||y||M)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let $i=0;if(this.powerSave&&this.peekEdge!=="none")this.nextBlink=e+3;else if(e>=this.nextBlink){const L=e-this.nextBlink;L<.14?$i=Math.sin(L/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}G&&G.kind==="slowBlink"&&($i=Math.max($i,Math.sin($*Math.PI)));const A=this.dozeLidClose,O=Math.min(1,this.yawnAmt*1.45),K=Math.min(1,this.stretchAmt*1.25),W=Math.min(.85,this.groomAmt*.95),Y=y||S>.05,ht=this.sleepAmt>.45||this.privacyClose>.45,It=!ht&&!Y&&(O>.48||K>.52||this.chinAmt>.36&&$i<.3),yt=!ht&&!Y&&!It&&(this.squintAmt>.38||W>.48)&&$i<.3,At=!ht&&!Y&&!It&&!yt&&$i>.58,Bt=!ht&&!It&&!yt&&!At,ae=this.currentContour.blushAlways?.38:0,ve=Math.max(ae,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:P?.46:S>.15?.42*S:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(ve-this.blushMat.opacity)*Zt(8,t),this.blushMat.opacity<.004&&ve===0&&(this.blushMat.opacity=0);const kt=this.blushMat.opacity>.004,xe=this.species==="dog",$e=this.sleepAmt>.45&&this.gait.amt<.02;$e?this.sleepVoiceArmed||(this.sleepVoiceArmed=!0,this.sleepVoiceUntil=e+4):(this.sleepVoiceArmed=!1,this.sleepVoiceUntil=-100);const we=$e&&e<this.sleepVoiceUntil,Ue=this.idleAct===null&&this.feedAmt<.02&&this.huntAmt<.02&&this.gait.amt<.02;this.tickHappyCalls(e),this.quiet||(this.privacyMode||h||M||this.peekEdge!=="none"?(Ft.setPurrIntensity(0),Ft.setLoopVoice(null,0)):xe?(Ft.setPurrIntensity(0),$e&&we?Ft.setLoopVoice(_h("dog","sleep"),this.sleepAmt*.55):Ft.setLoopVoice(null,0)):(Ft.setLoopVoice(null,0),$e?(Ft.setPurrIntensity(0),we?Ft.setLoopVoice(_h("cat","sleep"),this.sleepAmt*.5):Ft.setLoopVoice(null,0)):this.chinAmt>.25?Ft.setPurrIntensity(this.chinAmt,"chin"):P?Ft.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?Ft.setPurrIntensity(this.kneadAmt*.72,"knead"):D>30&&Ue?Ft.setPurrIntensity(.4*Math.max(0,1-(D-30)/12),"idle"):Ft.setPurrIntensity(0)));const fi=this.currentPalette,Ot=Math.max(Q,m*.75,this.boopCrossEye*.65),pi=fi?.eyeCatchlight?1+Ot*.2:Math.min(1.16,Ot*1.25);for(const L of this.eyes)if(L.blush.visible=kt,L.mesh.visible=Bt,L.closedArc.visible=ht||At,L.happyArc.visible=It,L.squintSlit.visible=yt,Bt){const rt=S>.05?0:Math.max($i*.8,A*.86),Mt=this.species==="dog",ie=this.currentContour.eyeScale,ce=Mt?1:this.currentContour.eyeAspect,pe=(Mt?.15:.156)*ie*(1+Q*.06+m*.09+S*.05),He=Math.max(.018,(Mt?.146:.136)*ie*ce*(1+Q*.09+m*.13+S*.08)*(1-rt)),gi=1-this.boopCrossEye*.26,Fi=this.currentContour.pupilScale*ie,Ji=this.currentContour.pupilShape;let Ui,Qi;if(Ji==="round"){const yn=(.076+Q*.036+m*.03+this.excite*.006)*Fi*(1-V*.24)*gi;Ui=Dt(yn,.028,pe-.016),Qi=Dt(yn,.028,He-.008)}else if(Ji==="slit")Ui=Dt((.03+Q*.048+m*.04+this.excite*.004)*Fi*(1-V*.35)*gi,.016,pe-.018),Qi=Dt((.104+Q*.016+m*.018)*Fi*ce*gi,.036,He-.006);else if(Ji==="dot"){const yn=(.04+Q*.018+m*.016)*Fi*gi;Ui=Dt(yn,.018,pe-.018),Qi=Dt(yn,.018,He-.008)}else Ui=Dt((.064+Q*.048+m*.036+this.excite*.008)*Fi*(1-V*.32)*gi,.026,pe-.018),Qi=Dt((.094+Q*.02+m*.022)*Fi*ce*(1-V*.08)*gi,.034,He-.008);const rn=Math.max(.02,pe-Ui-.012),ke=Math.max(.014,He-Qi-.008),he=Rt(Ii,-L.s*1,this.boopCrossEye),Oe=Rt(ys,-.5,this.boopCrossEye),Le=Dt(he*rn,-rn,rn),Je=Dt(Oe*ke,-ke,ke);L.mat.uniforms.uScale.value.set(pe/this.eyePatchRx,He/this.eyePatchRy),L.mat.uniforms.uTilt.value=Mt?L.s*-.01:L.s*-(.06*(1-m*.8)+this.currentContour.eyeTilt),L.mat.uniforms.uPupilCenter.value.set(Le/pe,Je/He),L.mat.uniforms.uPupilRad.value.set(Ui/pe,Qi/He),L.mat.uniforms.uCross.value=S>.2?0:Math.max(V,this.tailGlanceAmt*.42),L.mat.uniforms.uCurious.value=Math.max(Q,m*.55),L.mat.uniforms.uDizzy.value=S,L.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,L.mat.uniforms.uShineAmt.value=pi}let Te=0,an=0;if(V>.08){const L=this.thumpPhase;this.thumpPhase+=t*2.55;const rt=Math.floor(this.thumpPhase),Mt=this.thumpPhase-rt,ie=rt%4===3;ie||(Te=Mt<.58?Gt(0,.58,Mt):Mt<.72?1-((Mt-.58)/.14)**2:0),an=Math.sin(this.thumpPhase*Math.PI*.5);const ce=rt+.72;!ie&&this.isCross&&L<ce&&this.thumpPhase>=ce&&this.spawnSlamFx()}this.thumpLift+=(Te-this.thumpLift)*Zt(38,t),this.thumpLash+=(an-this.thumpLash)*Zt(18,t);const mi=Rt(1,2.5,this.excite)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*mi)%(Math.PI*200);const Xn=(1-.7*this.sleepAmt)*(1+.42*Q)+(G&&G.kind==="tail"?1.35*ft:0),Ki=this.tmpTailAttached,Wi=this.tmpTailLoose,Qt=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let L=0;L<this.tailRestPts.length;L++){const rt=L/(this.tailRestPts.length-1),Mt=this.tailCurve.points[L].lerpVectors(this.tailRestPts[L],this.tailSleepPts[L],this.sleepAmt);this.tailRaiseAmt>.01&&(Qt.copy(this.tailHappyPts[L]),Qt.x+=Math.sin(this.tailPhase*1.9+L*.7)*.025*rt*this.tailRaiseAmt,Mt.lerp(Qt,this.tailRaiseAmt)),this.stretchAmt>.01&&(Qt.copy(this.tailStretchPts[L]),Qt.x+=Math.sin(e*18)*.05*rt*this.stretchAmt,Mt.lerp(Qt,this.stretchAmt)),m>.01&&(Qt.copy(this.tailScruffPts[L]),Qt.x+=this.scruffSwing*.48*rt*m,Mt.lerp(Qt,m)),this.tailRecoil>.01&&Mt.lerp(this.tailRecoilPts[L],Math.min(1,this.tailRecoil)),V>.01&&(Qt.copy(this.tailThumpPts[L]),Qt.y+=this.thumpLift*1.02*rt**1.4,Qt.x-=this.thumpLift*.18*rt**2,Qt.z+=this.thumpLash*.34*rt**1.5,Mt.lerp(Qt,V)),Mt.x+=Math.sin(this.tailPhase*1.5+L*.68)*.045*rt*Xn,Mt.y+=Math.sin(this.tailPhase*1.25+L*.85)*.05*rt*rt*Xn,this.attachLocal(Mt,Ki),Wi.copy(Mt).add(this.catRoot.position),Mt.lerpVectors(Ki,Wi,Gt(.1,.7,rt))}const li=this.tailFluffy?1.38:1,bi=p<.5&&this.species==="cat"&&this.stanceAmt<.35;this.tailLimb.fill.mesh.visible=bi;for(const L of this.tailLimb.caps)L.visible=bi;bi&&this.tailLimb.update((L,rt)=>this.tailCurve.getPoint(L,rt),L=>Rt(.068,.044,L)*li*(1-.12*Math.sin(L*Math.PI))),this.headMount.updateMatrixWorld(!1);const le=Gt(.05,.92,this.privacyClose)*jt,ci=(L,rt)=>{const Mt=this.privacyClose>.05&&p<.25,ie=!Mt&&m>.14&&!this.privacyMode,ce=!Mt&&!ie&&p>.22,pe=!Mt&&!ie&&!ce&&G!==null&&G.kind==="groom"&&(G.side<0&&rt||G.side>0&&!rt)&&this.groomAmt>.08,He=!Mt&&!ie&&!ce&&this.stretchAmt>.1,gi=!Mt&&!ie&&!ce&&this.kneadAmt>.1,Fi=!Mt&&!ie&&!ce&&this.huntAmt>.1,Ji=!Mt&&!ie&&!ce&&this.species!=="dog"&&this.bathUntil>e&&this.bathAmt>.7,Ui=!Mt&&!ie&&!ce&&!pe&&!He&&!gi&&!Fi&&!Ji?1:0;L.tuckWeight+=(Ui-L.tuckWeight)*Zt(Ui?6.5:20,t);const Qi=this.sleepPose==="sprawl"?this.sleepAmt:0,rn=this.sleepPose==="side"?this.sleepAmt:0;this.tmpPawLocal.set(L.side*(.24+Qi*.12-rn*.05),.16-this.sleepAmt*.06+rn*.05,.54+Qi*.06-rn*.05);const ke=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(Mt){const he=this.currentContour.eyeSpacing,Oe=this.currentContour.eyeOffsetY,Le=L.side*.236*he,Je=.098-Oe*.085,yn=this.surfaceZ(Le,Je)+.096,_s=0;this.tmpV1.set(Le-L.side*_s*.35,Je+_s,yn+_s*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.lerp(this.tmpV1,Zt(20,t)),L.spring.x.copy(L.pos),L.spring.v.set(0,0,0),L.last.copy(L.pos);return}if(ie){const he=Vt*.045+Math.sin(e*5.2+L.side*.7)*.02,Oe=Math.abs(Vt)*.016+Math.cos(e*4.6+L.side)*.012;this.tmpPawLocal.set(L.side*.31+he,.46-m*.06+Oe,.6);const Le=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(Le,t)),L.last.copy(L.pos);return}if(ce){const he=this.peekVisualEdge==="left"?L.side<0:L.side>0,Oe=Math.sin(e*2.4+(he?0:Math.PI))*.008,Le=nt+(he?.64:-.55)+Oe,Je=j+.34,yn=this.frustumEdgeX(pt,Le,Je);this.tmpV1.set(yn+F*.055,Le,Je),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(Ji){const he=Math.sin(e*2.2+L.side*.7)*.004;this.tmpPawLocal.set(L.side*.34,.3+he,.86);const Oe=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(Oe,t)),L.last.copy(L.pos);return}if(pe&&G){const he=L.side;if($<.44){const Oe=$>.12?Math.sin(($-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(he*.16,-.11+Oe*.06,.56)}else{const Le=Math.min(1.999,($-.44)/.4*2)%1;if(Le<.35){const Je=Le/.35;this.tmpV1.set(he*Rt(.16,.44,Je),Rt(-.1,.36,Je),Rt(.56,.38,Je))}else{const Je=(Le-.35)/.65;this.tmpV1.set(he*Rt(.44,.24,Je),Rt(.36,-.06,Je),Rt(.38,.56,Je))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(He){const he=this.stretchAmt;this.tmpV1.set(this.homePos.x+L.side*(.28+he*.26),.18+(1-he)*.06,this.homePos.z+.54+he*.62),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(gi){const he=this.kneadPhase+(rt?0:Math.PI),Oe=Math.max(0,Math.sin(he)),Le=Math.max(0,-Math.sin(he));this.tmpV1.set(this.homePos.x+L.side*.3,.19+Oe*.14-Le*.03,this.homePos.z+.86),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(Fi){const he=Math.sin(this.huntPhase)*(this.huntPropKind==="ball"?.34:.4),Oe=.94*this.catRoot.scale.x,Le=this.huntPounce*(rt?he<0?1:.35:he>0?1:.35);this.tmpV1.set(he*this.huntAmt+L.side*.14,.16+Le*.2,this.homePos.z+Oe-.2+Le*.22),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(ut>.12){const he=De+(rt?Math.PI:0),Oe=Math.max(0,Math.sin(he))*ut,Le=Math.cos(he)*ut;this.tmpPawLocal.set(L.side*.28,.1+Oe*.12,.52+Le*.16);const Je=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(Je,t)),L.last.copy(L.pos);return}L.pos.copy(L.spring.step(ke,t)),L.last.copy(L.pos)};ci(this.paws.L,!0),ci(this.paws.R,!1);const Ne=m*jt,Rn=this.species!=="dog"?this.stanceAmt<.35:p>.02;for(const L of this.arms){L.limb.fill.mesh.visible=Rn;for(const ke of L.limb.caps)ke.visible=Rn;L.paw.visible=Rn;const rt=L.s<0?this.paws.L:this.paws.R;this.attachLocal(L.shoulderLocal,L.shoulder),L.hand.copy(rt.pos);const Mt=rt.tuckWeight,ie=L.shoulder.distanceTo(L.hand),ce=(1-Mt*.85)*(1-Ne*.86),pe=Rt(.24,.06,Dt((ie-.85)/.85,0,1))*(1-Mt*.65)*(1-Ne*.85)*jt;if(this.tmpArmOff.set(L.s*Rt(.14*ce,.2,le)*jt,((-.06-.05*Ne)*(1-le)-.04*le)*jt+pe*.32*(1-le),Rt(Rt(.18,.02,Mt)*(1-Ne*.65)+.05*Ne,.14,le)*jt),L.c1.copy(L.shoulder).lerp(L.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(L.s*Rt(.05*(1-Mt)*(1-Ne*.85),.1,le)*jt,(pe*.85-.02*Ne)*(1-le)*jt-.07*le*jt,Rt(Rt(.12,.02,Mt)*(1-Ne*.65)+.03*Ne,.06,le)*jt),L.c2.copy(L.shoulder).lerp(L.hand,.72).add(this.tmpArmOff),p>.004){const ke=this.frustumEdgeX(pt,L.hand.y,L.hand.z);this.tmpPeekC1.set(ke+pt*.34,L.hand.y,L.hand.z-.02),this.tmpPeekC2.set(ke+pt*.12,L.hand.y,L.hand.z),L.c1.lerp(this.tmpPeekC1,p),L.c2.lerp(this.tmpPeekC2,p)}const He=L.hand.x+L.s*.015*le,gi=L.hand.y-.055*le,Fi=L.hand.z-.025*le;L.limb.update((ke,he)=>{const Oe=1-ke,Le=Oe*Oe,Je=ke*ke;he.set(Le*Oe*L.shoulder.x+3*Le*ke*L.c1.x+3*Oe*Je*L.c2.x+Je*ke*He,Le*Oe*L.shoulder.y+3*Le*ke*L.c1.y+3*Oe*Je*L.c2.y+Je*ke*gi,Le*Oe*L.shoulder.z+3*Le*ke*L.c1.z+3*Oe*Je*L.c2.z+Je*ke*Fi)},ke=>Rt(.118,Rt(.082,.094,p),Gt(0,.88,ke))*Rt(1,.76,Mt*(1-ke*.4))*Rt(1,.88,Ne*(1-ke*.35))*Rt(1,.96,p));const Ji=Rt(1,.94,Mt);L.paw.position.set(L.hand.x,L.hand.y-.01*jt*(1-le)+.028*le,L.hand.z+.014*jt*(1-le)+.024*le),L.paw.scale.set(Rt(Rt(Rt(.126,.114,Ne),.102,p),.168,le)*Ji,Rt(Rt(Rt(.08,.094,Ne),.142,p),.084,le)*Ji,Rt(Rt(.118,.112,Ne),.158,le)*Ji);const Ui=Ne*.64,Qi=Math.atan2(L.hand.x-L.c2.x,Math.max(.1,L.hand.z-L.c2.z))*.42*jt*(1-Ne*.65),rn=p>.01?pt*Math.PI*.5*p:gt*.72*Ne;le>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(Ui,Qi,rn)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-L.s*.14,Math.PI+L.s*.22)),L.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,le)):L.paw.rotation.set(Ui,Qi,rn)}this.updateScreenEffects(t,e,V,S)}ensureFootprints(){if(this.footprintGroup)return;const t=new Ee;t.name="footprints",this.scene.add(t),this.footprintGroup=t;const e=Dh(),i=new jn(.22,.26),n=this.lowFx?64:128;for(let a=0;a<n;a++){const r=new qt({map:e,transparent:!0,opacity:0,depthWrite:!1}),o=new wt(i,r);o.visible=!1,o.renderOrder=2,t.add(o),this.footprintPool.push({mesh:o,age:0,life:3,active:!1})}}spawnFootprint(t){if(this.privacyMode)return;if(t.updateWorldMatrix(!0,!1),this.tmpFootprint.setFromMatrixPosition(t.matrixWorld),this.onFootprint){this.emitFootprintStamp();return}if(this.ensureFootprints(),!this.footprintPool.length)return;const e=this.footprintPool[this.footprintCursor];this.footprintCursor=(this.footprintCursor+1)%this.footprintPool.length;const i=this.catRoot.rotation.y+(Math.random()-.5)*.14,n=.9+Math.random()*.18;e.mesh.position.set(this.tmpFootprint.x,this.catRoot.position.y+.012,this.tmpFootprint.z),e.mesh.rotation.order="YXZ",e.mesh.rotation.set(-Math.PI/2,i,Math.PI),e.mesh.scale.set(n,n,1),e.mesh.visible=!0,e.mesh.material.opacity=.58,e.age=0,e.life=3,e.active=!0}emitFootprintStamp(){const t=this.onFootprint;if(!t)return;const e=this.canvas.getBoundingClientRect();if(e.width<2||e.height<2)return;this.camera.updateMatrixWorld(!1);const i=this.tmpFootprint.clone().project(this.camera);if(!Number.isFinite(i.x)||!Number.isFinite(i.y)||i.z<-1||i.z>1)return;const n=e.left+(i.x*.5+.5)*e.width,a=e.top+(-i.y*.5+.5)*e.height,r=this.tmpFootprintRight.set(1,0,0).applyQuaternion(this.catRoot.quaternion),o=this.tmpFootprintForward.set(0,0,1).applyQuaternion(this.catRoot.quaternion),l=this.tmpFootprint.clone().addScaledVector(r,.22).project(this.camera),c=this.tmpFootprint.clone().addScaledVector(o,.26).project(this.camera),u=e.width*.5,h=e.height*.5,d=Math.hypot((l.x-i.x)*u,-(l.y-i.y)*h),f=(c.x-i.x)*u,p=-(c.y-i.y)*h,x=Math.hypot(f,p);if(!Number.isFinite(d)||!Number.isFinite(x))return;const m=Dt(d,8,64),g=Dt(x,8,64),M=Math.atan2(p,f)+Math.PI/2+(Math.random()-.5)*.14,S=this.footprintTextureUrl??Dh().image.toDataURL("image/png");this.footprintTextureUrl=S,t({x:n,y:a,angle:M,width:m,height:g,textureUrl:S})}updateFootprints(t){for(const e of this.footprintPool){if(!e.active)continue;e.age+=t;const i=e.age/e.life;if(i>=1){e.active=!1,e.mesh.visible=!1;continue}e.mesh.material.opacity=.58*(1-Gt(.18,1,i))}}applyCatStance(t,e,i,n){const a=this.species==="cat"&&i>.02&&n<.05?1:0;this.stanceAmt+=(a-this.stanceAmt)*Zt(a>this.stanceAmt?7:9,t),this.stanceAmt<.001&&(this.stanceAmt=0);const r=this.stanceAmt;if(this.stanceHeadDrop=this.species==="cat"?r*-.13:-.12,!this.catQuadGroup){if(a===0)return;this.buildCatQuadBody()}const o=this.catQuadGroup;if(!o)return;const l=r>.002;if(o.visible=l,l){o.position.y=Rt(-.16,0,r),o.scale.setScalar(Rt(.94,1,r)),o.rotation.z=Math.sin(e)*.035*r;const u=this.catQuadTailPivot;u&&(u.rotation.y=Math.sin(e*.5)*.22*r,u.rotation.x=Math.sin(e)*.06*r);for(const h of this.catQuadLegs){const d=e+(h.front&&h.side<0||!h.front&&h.side>0?0:Math.PI),f=Math.cos(d),p=Math.sin(d),x=f*.62*r,m=Math.max(0,p)*.7*r;h.pivot.rotation.x=h.front?-x:x,h.pivot.position.y=h.baseY+m*.075,r>.55&&i>.12?(h.lastCos!==void 0&&h.lastCos<0&&f>=0&&p<-.2&&this.spawnFootprint(h.paw),h.lastCos=f):h.lastCos=void 0}}const c=l;for(const u of this.catQuadHits){const h=this.petMeshes.indexOf(u);c?h<0&&this.petMeshes.push(u):h>=0&&this.petMeshes.splice(h,1)}}applyDogPose(t,e,i,n){if(this.species!=="dog"||!this.dogBodyGroup){this.dogSitAmt=0,this.dogBarkAmt=0,this.dogWagAmt=0,this.dogSniffAmt=0,this.dogHeadDrop=0,this.dogHeadPitch=0,this.dogBellyUpAmt=0,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogTailLift=0,this.bodyMesh.position.set(0,0,0),this.bodyMesh.rotation.set(0,0,0);return}const a=this.elapsed,r=a<this.dogBarkUntil?1:0;this.dogBarkAmt+=(r-this.dogBarkAmt)*Zt(r>this.dogBarkAmt?22:7,t);const o=a<this.dogWagUntil?1:0;this.dogWagAmt+=(o-this.dogWagAmt)*Zt(o>this.dogWagAmt?10:4,t);const l=a<this.dogSniffUntil?1:0;this.dogSniffAmt+=(l-this.dogSniffAmt)*Zt(l>this.dogSniffAmt?8:5,t),this.dogSitAmt+=(this.dogSitTarget-this.dogSitAmt)*Zt(6,t);const c=this.dogBarkAmt,u=this.dogWagAmt,h=this.dogSniffAmt,d=this.dogSitAmt,f=n,p=i,x=Dt((a-this.dogRollStart)/this.dogRollDur,0,1),m=Dt((a-this.dogChaseStart)/this.dogChaseDur,0,1),g=Dt((a-this.dogShakeStart)/this.dogShakeDur,0,1),M=x<1?Math.sin(x*Math.PI):0,S=m<1?Math.sin(m*Math.PI):0,y=g<1?Math.sin(g*Math.PI):0,w=a<this.dogBellyUpUntil?1:this.dogBellyUpTarget;this.dogBellyUpAmt+=(w-this.dogBellyUpAmt)*Zt(6,t);const T=this.dogBellyUpAmt,v=x<1?Math.PI*2*Gt(0,1,x):0,_=m<1?Math.PI*4*Gt(0,1,m):0,I=1.3*T-v,D=_+Math.sin(a*42)*.12*y,N=Dt(T+M,0,1);if(this.dogWagPhase+=t*(2+u*7.5+c*4+p*3+d*2.5),this.dogTailPivot){const Et=.16+u*.55+c*.3+p*.3+d*.35,fe=this.dogTraits.tailStyle==="curl"?1:-1,ge=d*1.6*fe,ne=d*.25*fe;this.dogTailPivot.rotation.y=Math.sin(this.dogWagPhase)*Et+ge,this.dogTailPivot.rotation.z=Math.sin(this.dogWagPhase*.5)*.1*Et+ne;const Ge=this.dogTraits.tailStyle==="plume"?1.35*p:0;this.dogTailLift+=(Ge-this.dogTailLift)*Zt(Ge>this.dogTailLift?8:5,t),this.dogTailPivot.rotation.x=this.dogTailLift+d*.1}const k=.95*this.dogTraits.bodyHeight*.97*(1-this.dogTraits.legLength),U=f*.34+k,P=c*Math.abs(Math.sin(a*16))*.03+p*Math.abs(Math.sin(e*2))*.02,q=-.74*d,J=.95*this.dogTraits.bodyHeight,z=.27,Q=Math.cos(q),V=Math.sin(q),G=J-(J*Q-z*V),$=z-(J*V+z*Q),ft=.55*this.dogTraits.bodyHeight,Ht=Math.cos(I),Z=Math.sin(I),vt=Math.cos(D),_t=Math.sin(D);this.dogBodyGroup.position.set(ft*Z*vt,-U+P+G+ft*(1-Ht),$-ft*Z*_t),this.dogBodyGroup.rotation.x=q-f*.1-c*.04*Math.sin(a*16),this.dogBodyGroup.rotation.y=D,this.dogBodyGroup.rotation.z=I,this.bodyMesh.position.set(ft*Z*vt,ft-U+P-ft*Ht,-ft*Z*_t),this.bodyMesh.rotation.set(0,D,I,"YXZ");const Ut=f*.5;for(const Et of this.dogLegs){const fe=e+(Et.front&&Et.side<0||!Et.front&&Et.side>0?0:Math.PI),ge=Math.cos(fe),ne=Math.sin(fe),Ge=ge*.55*p,Pe=Math.max(0,ne)*.65*p;let Qe=Et.front?-Ge:Ge;Qe+=Et.front?-q-.4*f:.72*d-1.2*f,Qe+=.45*N+Math.sin(a*26+(Et.front?0:Math.PI)+(Et.side>0?.9:0))*.5*S,Et.pivot.rotation.x=Qe;let _e=1-.58*f;_e*=1-.52*d*(Et.front?0:1),_e*=1-.35*N,Et.pivot.scale.y=_e,Et.pivot.position.y=Et.baseY-Ut+Pe*.1*(1-f)+(Et.front?0:.1*d),Et.pivot.position.x=Et.side*(Et.front?.225:.245)*(1+f*.08),p>.12&&d<.08&&f<.08&&N<.08?(Et.lastCos!==void 0&&Et.lastCos<0&&ge>=0&&ne<-.2&&this.spawnFootprint(Et.paw),Et.lastCos=ge):Et.lastCos=void 0}const bt=-U+P-h*.06+c*.02;this.dogHeadDrop+=(bt-this.dogHeadDrop)*Zt(14,t);const Xt=-d*.1-f*.26-c*.22+h*.38;this.dogHeadPitch+=(Xt-this.dogHeadPitch)*Zt(12,t);const Fe=ft-Fn;this.dogHeadOffX=Fe*Z*vt,this.dogHeadOffY=Fe*(1-Ht),this.dogHeadOffZ=-Fe*Z*_t,this.dogHeadYaw=D,this.dogHeadRoll=I}updateDogNeck(){const t=this.dogNeckMesh,e=this.dogBodyGroup;if(!t||!e||this.species!=="dog")return;e.updateMatrix();const i=this.tmpV1.set(0,.95*this.dogTraits.bodyHeight,.27).applyMatrix4(e.matrix),n=this.tmpV2.set(0,-.22,-.1).applyQuaternion(this.headMount.quaternion).add(this.headMount.position),a=this.tmpV3.subVectors(n,i),r=a.length();if(r<1e-4)return;const o=this.tmpV4.addVectors(i,n).multiplyScalar(.5);t.position.copy(o).applyMatrix4(this.tmpMat4.copy(e.matrix).invert()),a.normalize(),this.tmpNeckQuat.setFromUnitVectors(this.tmpV4.set(0,0,1),a),t.quaternion.copy(e.quaternion).invert().multiply(this.tmpNeckQuat);const l=.15+.02*this.dogTraits.bodyHeight;t.scale.set(l,l*1.08,Math.max(.2,r*.62))}updateScreenEffects(t,e,i,n){if(i>.25){this.angerSprite.visible=!0;const a=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*a*Gt(.25,.65,i))}else this.angerSprite.visible=!1;if(n>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const a=Gt(.08,.35,n);for(let r=0;r<this.dizzyStars.length;r++){const o=this.dizzyStars[r],l=this.dizzyStarPhase+r*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const u=(.175+c*.065)*(.65+.35*a);o.scale.setScalar(u),o.material.opacity=a*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+r}}else for(const a of this.dizzyStars)a.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const a=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",a,new E(.08,.36,0),.22,2.3)}this.updateNameplates(),this.updateFootprints(t),this.updateTransientFx(t,e)}updateNameplates(){const t=this.peekEdge!=="none"||this.privacyMode;if(this.ownNameplate&&(this.ownNameplate.visible=!t&&this.ownName.length>0,this.ownNameplate.visible)){this.headMount.updateWorldMatrix(!0,!1);const e=this.tmpFxPos.set(0,this.nameplateAnchorY,.02).applyMatrix4(this.headMount.matrixWorld);this.placeNameplate(this.ownNameplate,e),this.ownNameplate.material.opacity=1}}updateTransientFx(t,e){for(let i=this.fxList.length-1;i>=0;i--){const n=this.fxList[i],a=(e-n.t0)/n.dur;if(a>=1){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(n.sprite.position.addScaledVector(n.vel,t),n.kind==="z"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*2.2)*.08+a*.14;const r=n.size*(.65+.65*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=Gt(0,.18,a)*(1-Gt(.62,1,a))}else if(n.kind==="heart"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*2.8)*.09;const r=Gt(0,.18,a),o=n.size*(.65+.45*r)*(1-a*.15);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r*(1-Gt(.66,1,a))}else if(n.kind==="note"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*3.2)*.1;const r=Gt(0,.15,a),o=n.size*(.7+.4*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r*(1-Gt(.6,1,a))}else if(n.kind==="sparkle"){const r=Math.sin(a*Math.PI),o=n.size*(.45+.75*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r}else if(n.kind==="sneeze"){n.vel.multiplyScalar(1-Zt(3.5,t));const r=n.size*(.6+.8*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=(1-a)*.9}else if(n.kind==="bang"){const r=n.size*(.55+.65*Gt(0,.4,a));n.sprite.scale.set(r,r,1),n.sprite.material.opacity=1-Gt(.35,1,a)}else if(n.kind==="clash"){const r=Math.sin(a*Math.PI),o=n.size*(.65+.55*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=Dt(r*1.4,0,1)}else if(n.kind==="sweat"){n.vel.y-=1.6*t;const r=n.size*(.7+.35*(1-a));n.sprite.scale.set(r,r,1),n.sprite.material.opacity=1-Gt(.55,1,a)}else if(n.kind==="bubble"){n.sprite.position.x=n.baseX+Math.sin(a*3.2)*.05;const r=a>.8?1+(a-.8)*3:1,o=n.size*r;n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a>.85?1-Gt(.85,1,a):.85}else if(n.kind==="rainbowBubble"){const r=n.baseX*3.1+n.t0*1.7;n.sprite.position.x=n.baseX+Math.sin(a*5.2+r)*.06;const o=Gt(0,.14,a),l=a>.82?1+(a-.82)*2.8:1,c=n.size*(.75+.35*o)*l;n.sprite.scale.set(c,c,1),n.sprite.material.opacity=o*(a>.82?1-Gt(.82,1,a):.92)}else if(n.kind==="waterDrop"){n.vel.y-=2.6*t;const r=n.size*(.9+.25*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=.85*(1-Gt(.65,1,a))}else{n.vel.multiplyScalar(1-Zt(3.2,t));const r=n.size*(.8+.9*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=(1-a)*.85}}}}const Zx={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class Lh{engine;canvas;species="cat";fleeTimer=null;constructor(t,e,i=!1,n){this.canvas=t,this.engine=new qx(t,{embedded:!0,quiet:i,onFootprint:n}),this.engine.setIdlePacingEnabled(!1),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1),this.engine.setDprCap(t?1:1.5),this.engine.setLowFx(t),this.engine.setPowerSave(t)}setTravel(t){this.engine.setTravel(t)}setFacing(t){this.engine.setRoamFacing(t)}setExitTurn(t){this.engine.setExitTurn(t)}setGait(t,e=1.6){this.engine.setGait(t,e)}wakeIfAsleep(){this.engine.getSleepStatus().asleep&&this.engine.triggerWakeDemo()}getSleepStatus(){return this.engine.getSleepStatus()}setOwnName(t){this.engine.setOwnName(t)}applySpecies(t,e=Nl,i=kl){this.species=t,this.engine.setSpecies(t);const n=_x[i],r={...t==="dog"?n:Mx[e],...ld[t]},o=yx(r);this.engine.setCatSkin(o),t==="dog"&&this.engine.setDogTraits(n.dog),this.engine.setMuzzle(t==="dog"?1:0)}setFpsCap(t){this.engine.setFpsCap(t)}setShadow(t){this.engine.setShadowEnabled(t)}setEyeTrack(t){this.engine.setEyesFollowCursor(t)}setTemperament(t){t==="gentle"?this.engine.setEdgeFlickGap(60,120):t==="lively"?this.engine.setEdgeFlickGap(20,50):this.engine.setEdgeFlickGap(40,90)}play(t){this.engine.cancelIdleAct(),t!=="walk"&&t!=="run"&&t!=="lie"&&t!=="travel"&&(this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0)),t!=="hunt"&&t!=="ball"&&t!=="chew"&&t!=="eat"&&t!=="drink"&&this.engine.endPropDemos(),t!=="sit"&&this.engine.setDogSit(0);const e=this.species==="dog";switch(t){case"groom":e?this.engine.triggerWagDemo():this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerScratchDemo();return;case"eat":this.engine.triggerEatFishDemo();return;case"drink":this.engine.triggerDrinkDemo();return;case"hunt":e?this.engine.triggerBarkDemo():this.engine.triggerHuntDemo();return;case"ball":this.engine.triggerBallDemo();return;case"chew":this.engine.triggerChewDemo();return;case"sing":this.engine.triggerSingDemo();return;case"dance":this.engine.triggerDanceDemo();return;case"stretch":this.engine.triggerStretchDemo();return;case"knead":e?this.engine.triggerSniffDemo():this.engine.triggerKneadDemo();return;case"bark":e?this.engine.triggerBarkDemo():this.engine.triggerGreetDemo(1.6);return;case"wag":this.engine.triggerWagDemo();return;case"sniff":this.engine.triggerSniffDemo();return;case"bellyUp":e?this.engine.triggerBellyUp():this.engine.triggerWakeDemo();return;case"roll":e?this.engine.triggerRoll():this.engine.triggerWakeDemo();return;case"chase":e?this.engine.triggerTailChase():this.engine.triggerWakeDemo();return;case"shake":e?this.engine.triggerShake():this.engine.triggerWakeDemo();return;case"travel":this.engine.setTravel(1),this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"sit":this.engine.triggerWakeDemo(),e&&this.engine.setDogSit(1);return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){this.engine.setGait(0),this.engine.setProne(0);const e=this.species==="dog";switch(t){case"happy":e?this.engine.triggerWagDemo():this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":e?(this.engine.setDogSit(0),this.engine.triggerBarkDemo()):this.engine.triggerCrossDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:Zx[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}hitTestRegion(t,e){return this.engine.hitTestRegionAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(t=1){this.species==="dog"?this.engine.triggerWagDemo(2*t):this.engine.applyRemotePet("head")}headTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerHappyDemo(1.8*t)}headDoubleTap(t=1){this.species==="dog"?this.engine.triggerBarkDemo(1.5*t):this.engine.triggerScruffDemo(2.2*t)}petChin(t=1){this.species==="dog"?this.engine.triggerSniffDemo(2.2*t):this.engine.applyRemotePet("chin")}bodyTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerGroomDemo()}bellyTap(t=1){this.species==="dog"?this.engine.triggerBellyUp(2.2*t):this.engine.triggerCrossDemo()}tailTap(t=1){this.species==="dog"?this.engine.triggerTailChase(2.2*t):this.engine.applyRemoteTap("tail")}bodyDoubleTap(t=1){this.species==="dog"?this.engine.triggerRoll(1.6*t):this.flee()}shake(){this.species==="dog"?this.engine.triggerShake():this.engine.triggerWakeDemo()}entranceGreet(){this.engine.triggerGreetDemo()}get petSpecies(){return this.species}voice(t,e=.4){this.engine.playMoodVoice(t,e)}exitGreet(){this.engine.exitGreet()}feed(){this.engine.triggerFeedDemo()}bath(){this.engine.triggerBathDemo()}petStroke(){this.species==="dog"?this.engine.triggerWagDemo(1.6):this.engine.applyRemotePet("head")}flee(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.setProne(0),this.engine.setGait(1,3.4),this.fleeTimer=window.setTimeout(()=>{this.fleeTimer=null,this.engine.setGait(0),this.engine.triggerDizzyDemo(.8)},1200)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}resetIdlePose(){this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0),this.engine.setDogSit(0),this.engine.triggerWakeDemo()}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}const $x=8e3;class Kx{timer=null;disposed=!1;lastSnapshot={friends:[],onlineCount:0};listeners=new Set;collect;constructor(t){this.collect=t}subscribe(t){return this.listeners.add(t),t(this.lastSnapshot),()=>this.listeners.delete(t)}start(){this.timer!==null||this.disposed||(this.poll(),this.timer=window.setInterval(()=>{document.hidden||this.poll()},$x))}stop(){this.disposed=!0,this.timer!==null&&(window.clearInterval(this.timer),this.timer=null),this.listeners.clear(),Oa("/PetPresence/Leave",{},{blockOnAuth:!1}).catch(()=>{})}async poll(){if(this.disposed)return;const t=this.collect();if(t)try{await Oa("/PetPresence/Report",t,{blockOnAuth:!1});const e=await Gr("/PetPresence/Friends",void 0,{blockOnAuth:!1});if(this.disposed)return;this.lastSnapshot=e;for(const i of this.listeners)i(e)}catch{}}get snapshot(){return this.lastSnapshot}}var Jx=Di("<span class=desk-pet-bubble-text>"),Qx=Di("<div class=desk-pet-bubble><span class=desk-pet-bubble-emoji>");const jx=3e3,[ty,Ol]=ei([]);let ey=0,ka=null;function Xu(){ka&&(clearInterval(ka),ka=null)}function iy(){Ol([]),Xu()}function js(s,t,e,i,n){if(!e)return;const a=performance.now(),r=Math.max(500,n?.ttlMs??jx);Ol(o=>{const l={id:++ey,x:s,y:t,emoji:e,text:i,createdAt:a,ttlMs:r},c=[...o,l];return c.length>5&&c.splice(0,c.length-5),c}),ka||(ka=setInterval(()=>{const o=performance.now();Ol(l=>{const c=l.filter(u=>o-u.createdAt<u.ttlMs);return c.length===0&&Xu(),c})},300))}function ny(){return Yi(Vh,{get each(){return ty()},children:s=>(()=>{var t=Qx(),e=t.firstChild;return Ae(e,()=>s.emoji),Ae(t,Yi(dn,{get when(){return s.text},get children(){var i=Jx();return Ae(i,()=>s.text),i}}),null),Un(i=>{var n=`${s.x}px`,a=`${s.y}px`,r=`${s.ttlMs}ms`;return n!==i.e&&cn(t,"left",i.e=n),a!==i.t&&cn(t,"top",i.t=a),r!==i.a&&cn(t,"animation-duration",i.a=r),i},{e:void 0,t:void 0,a:void 0}),t})()})}const sy={feed:"settings.deskPet.reminder.feed",nameFeed:"settings.deskPet.reminder.nameFeed",pet:"settings.deskPet.reminder.pet",tap:"settings.deskPet.reminder.tap",bath:"settings.deskPet.reminder.bath",invite:"settings.deskPet.reminder.invite",dock:"settings.deskPet.reminder.dock",settings:"settings.deskPet.reminder.settings",sing:"settings.deskPet.reminder.sing",dance:"settings.deskPet.reminder.dance",command:"settings.deskPet.reminder.command"},ay=[{id:"feed",emoji:"🍖",weight:3,available:s=>s.pointerInteract},{id:"nameFeed",emoji:"🐾",weight:2,available:s=>s.hasName},{id:"pet",emoji:"🤍",weight:2,available:s=>s.pointerInteract&&s.touchPet},{id:"tap",emoji:"👆",weight:2,available:s=>s.pointerInteract},{id:"bath",emoji:"🛁",weight:2,available:s=>s.pointerInteract},{id:"invite",emoji:"🐕",weight:1.5,available:s=>s.pointerInteract&&s.showFriends},{id:"dock",emoji:"📌",weight:1.5,available:s=>s.edgeDock&&!s.lockPosition},{id:"settings",emoji:"⚙️",weight:1,available:()=>!0},{id:"sing",emoji:"🎤",weight:2,available:s=>s.hasName},{id:"dance",emoji:"💃",weight:2,available:s=>s.hasName},{id:"command",emoji:"🐾",weight:1.5,available:s=>s.hasName}];function ry(s,t=Math.random,e=null){const i=ay.filter(o=>o.weight>0&&o.available(s));if(i.length===0)return null;const n=i.filter(o=>o.id!==e),a=n.length>0?n:i;let r=t()*a.reduce((o,l)=>o+l.weight,0);for(const o of a)if(r-=o.weight,r<=0)return o;return a[a.length-1]}async function oy(s){await Oa("/PetSocial/Invite",{toHandle:s},{blockOnAuth:!1})}async function Ih(s,t){await Oa("/PetSocial/Respond",{fromHandle:s,accept:t},{blockOnAuth:!1})}async function ly(){await Oa("/PetSocial/Stop",{},{blockOnAuth:!1})}async function cy(){return Gr("/PetSocial/Poll",void 0,{blockOnAuth:!1})}var hy=Di("<div class=desk-pet-footprints aria-hidden=true>"),uy=Di("<div class=desk-pet-fallback role=img>🐾"),dy=Di("<div class=desk-pet><canvas class=desk-pet-canvas>"),fy=Di("<div class=desk-pet-guest><canvas class=desk-pet-canvas>"),py=Di("<div class=desk-pet-social-backdrop>"),my=Di("<div class=desk-pet-social-note>"),gy=Di("<div class=desk-pet-social-list>"),vy=Di('<div class="desk-pet-social-note warn">'),xy=Di("<div class=desk-pet-social role=dialog><div class=desk-pet-social-head><span class=desk-pet-social-title></span><button type=button class=desk-pet-social-close>"),yy=Di('<div class=desk-pet-menu role=menu><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><div class=desk-pet-menu-sep role=separator></div><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class="desk-pet-menu-item danger"role=menuitem>'),My=Di("<div class=desk-pet-social-empty>"),_y=Di("<div class=desk-pet-social-row><span class=desk-pet-social-dot aria-hidden=true></span><span class=desk-pet-social-name></span><span class=desk-pet-social-handle>#</span><span class=desk-pet-social-species></span><button type=button class=desk-pet-social-invite>"),Sy=Di("<span class=desk-pet-social-hint>"),by=Di("<div class=desk-pet-invite role=dialog><div class=desk-pet-invite-head><div class=desk-pet-invite-text><span class=desk-pet-social-handle>#</span><span class=desk-pet-invite-countdown></span></div><button type=button class=desk-pet-social-close></button></div><div class=desk-pet-invite-actions><button type=button class=desk-pet-social-invite></button><button type=button class=desk-pet-social-close>"),wy=Di("<button type=button class=desk-pet-social-invite>"),Ay=Di("<div class=desk-pet-playbar role=status><span class=desk-pet-playbar-text></span><button type=button class=desk-pet-social-close>");const Fh=300,Ho=6,Pr=40,Ty=450,Ey=300,Cy=200,Py=8e3,Ry=1e3,Uh=260,Nh=300,Dy=42,Ly=130,Iy=55,Vo=1.6,Fy=3.4,Uy=320,Ny=260,Aa=1600,Rr=1200,kh=6e3,ky=2e3,Oy=3,By={cat:["hunt","ball","stretch","scratch","groom"],dog:["ball","chew","stretch","scratch"]},Oh=["stretch","scratch"],zy=190,Gy=260,Hy=45e3;function Dr(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0}function Bh(s){return{daze:s.idleDazeMinutes,bored:s.idleBoredMinutes,wander:s.idleWanderMinutes,sleep:s.idleSleepMinutes}}function zh(s){const t=Object.entries(s);let e=Math.random()*t.reduce((i,[,n])=>i+n,0);for(const[i,n]of t)if(e-=n,e<=0)return i;return t[t.length-1][0]}function Gh(s,t){if(s.length===0)return t;const e=new Map(s.map(i=>[i.handle,i]));return t.map(i=>{const n=e.get(i.handle);return n&&n.name===i.name&&n.species===i.species?n:i})}function Vy(s,t){const e={squint:1,happy:2,yawn:1};return s==="happy"?e.happy+=2:s==="bored"||s==="cry"?e.yawn+=2:s==="curious"&&(e.squint+=2),t==="gentle"?(e.squint+=2,e.yawn=Math.max(.2,e.yawn-.5)):t==="lively"&&(e.happy+=2,e.yawn=Math.max(.2,e.yawn-.5)),e}function Wy(s){return s==="gentle"?{cry:2,angry:.4,flee:.4}:s==="lively"?{cry:.4,angry:2,flee:2}:{cry:1,angry:1,flee:1}}function Hh(s){return s==="gentle"?1.2:s==="lively"?.8:1}function Yy(s){let t,e,i,n,a=null,r=null,o=0,l=null,c=null,u="",h=null,d=null,f=null;const[p,x]=ei(null);let m=null,g=null,M=0,S="cat",y=!1,w=null,T=null,v=null,_=!0,I="",D=s.settings.scale,N=s.settings.visible;function k(C){if(C.placed)return{x:C.x,y:C.y};const H=Math.round(Uh*C.scale),tt=Math.round(Nh*C.scale);return{x:Math.max(0,window.innerWidth-H-C.x),y:Math.max(0,window.innerHeight-tt-C.y)}}const[U,P]=ei(k(s.settings)),[q,J]=ei(!1),[z,Q]=ei(!1),[V,G]=ei(!1),[$,ft]=ei(!1),[Ht,Z]=ei(null),[vt,_t]=ei(null),[Ut,bt]=ei(null),[Xt,Fe]=ei(!1),[Et,fe]=ei(!1),[ge,ne]=ei(!1),[Ge,Pe]=ei(null),[Qe,_e]=ei(!1),[Ei,je]=ei([]),[Mi,_i]=ei(null),[Li,B]=ei([]),[Si,Xe]=ei([]),[jt,ut]=ei(Date.now()),[De,Nt]=ei(""),[Jt,R]=ei([]),[b,X]=ei([]),[lt,st]=ei(!1),[gt,St]=ei(""),[et,it]=ei("");let pt=0,F=0,nt=0,j=0,dt=!1,mt=0,xt=0,Wt=0,$t=null,ct=null,Vt=null,te=!1,Pt=0,ee=null,Se=null,Zi=0,ri=!1,be=1,ii=!0,qe=null,Ze=null,oi=!1,Hi=null,ni=!1,Oi=null,Vi=null,Cn=0,vn=0,xn=null;function Ii(){return{w:Math.round(Uh*s.settings.scale),h:Math.round(Nh*s.settings.scale)}}function ys(C,H){const{w:tt,h:ot}=Ii(),at=Math.max(0,window.innerWidth-tt),Tt=Math.max(0,window.innerHeight-ot);return{x:Math.min(at,Math.max(0,C)),y:Math.min(Tt,Math.max(0,H))}}function di(C){s.onChange({...s.settings,...C})}function Pn(){return Math.max(0,window.innerWidth-Ii().w)}function Ms(){return Math.max(0,window.innerHeight-Ii().h)}function Is(){const C=ys(U().x,U().y);return w==="left"?{x:0,y:C.y}:w==="right"?{x:Pn(),y:C.y}:C}function $i(C,H){return C>=H-.5?0:H}function A(C){It(),ee=C,h?.setGait(1,C.gaitSpeed),Se===null&&(ri=!1,Zi=performance.now(),Se=requestAnimationFrame(O))}function O(C){Se=null;const H=ee;if(!H)return;const tt=Math.min(.05,Math.max(0,(C-Zi)/1e3));if(Zi=C,C<H.pauseUntil){Se=requestAnimationFrame(O);return}H.paused&&(H.paused=!1,h?.setGait(1,H.gaitSpeed));const ot=Pn(),at=Ms(),Tt=U(),zt=H.targetX-Tt.x,ue=H.targetY-Tt.y,re=Math.hypot(zt,ue),de=H.speed*tt;if(re<=Math.max(.5,de)){P({x:Math.min(ot,Math.max(0,H.targetX)),y:Math.min(at,Math.max(0,H.targetY))}),ri=!0,K(H,C);return}const Be=Math.min(ot,Math.max(0,Tt.x+zt/re*de)),Ve=Math.min(at,Math.max(0,Tt.y+ue/re*de));P({x:Be,y:Ve}),ri=!0,Math.abs(zt)>.5&&h?.setFacing(zt>0?1:-1),Se=requestAnimationFrame(O)}function K(C,H){const tt=Pn(),ot=Ms();h?.setGait(0),h?.setFacing(0),C.pauseUntil=H+Uy,C.paused=!0,C.kind==="roam"?(be=$i(C.targetX,tt)===0?-1:1,C.targetX=be>0?tt:0,C.targetY=Math.min(ot,Math.max(0,U().y))):ii?(ii=!1,C.targetX=$i(C.targetX,tt),C.targetY=ot):(C.targetX=$i(C.targetX,tt),C.targetY=ot),Se=requestAnimationFrame(O)}function W(C,H){if(C<=0){ht();return}if(w!==null)return;const tt=Pn(),ot=U();if(ee?.kind==="roam"){ee.speed=C,ee.gaitSpeed=H,ee.paused||h?.setGait(1,H);return}ot.x>=tt-.5?be=-1:ot.x<=.5&&(be=1),A({kind:"roam",speed:C,gaitSpeed:H,targetX:be>0?tt:0,targetY:ot.y,pauseUntil:0,paused:!1})}function Y(){if(w!==null)return;const C=Pn(),H=U();ii=!0,A({kind:"travel",speed:Iy,gaitSpeed:Vo,targetX:H.x<=C/2?C:0,targetY:Ms(),pauseUntil:0,paused:!1})}function ht(){Se!==null&&(cancelAnimationFrame(Se),Se=null);const C=ee;if(ee=null,C&&(h?.setGait(0),h?.setFacing(0),C.kind==="travel"&&h?.setTravel(0)),!ri)return;ri=!1;const H=U();di({x:H.x,y:H.y})}function It(){qe!==null&&(cancelAnimationFrame(qe),qe=null)}function yt(C,H){ht(),It();const tt=U(),ot=performance.now(),at=Tt=>{const zt=Math.min(1,(Tt-ot)/Ny),ue=zt*zt*(3-2*zt);if(P({x:tt.x+(C-tt.x)*ue,y:tt.y+(H-tt.y)*ue}),zt>=1){qe=null;return}qe=requestAnimationFrame(at)};qe=requestAnimationFrame(at)}function At(){oi=!1,Ze!==null&&(cancelAnimationFrame(Ze),Ze=null),fe(!1)}function Bt(C){if(!h)return;if(At(),w!==null){d?.start(),C?.();return}if(Dr()){h.play("sit"),d?.start(),h.entranceGreet(),C?.();return}const H=-Math.min(160,Math.max(70,U().y+40)),tt=.62,ot=performance.now();oi=!0,fe(!0),Z({scale:tt,dy:H}),h.setGait(1,Vo);const at=Tt=>{if(Ze=null,!oi)return;const zt=Math.min(1,(Tt-ot)/Aa),ue=zt*zt*(3-2*zt);if(Z({scale:tt+(1-tt)*ue,dy:H*(1-ue)}),zt<1){Ze=requestAnimationFrame(at);return}ae(C)};Ze=requestAnimationFrame(at)}function ae(C){oi&&(oi=!1,Ze!==null&&(cancelAnimationFrame(Ze),Ze=null),Z(null),fe(!1),h?.setGait(0),h?.setFacing(0),d?.start(),h?.entranceGreet(),C?.())}function ve(C,H){Pe(null),ht(),h?.wakeIfAsleep(),h?.exitGreet();const tt=()=>{ne(!1),H&&(ni=!1),C()};if(Dr()){tt();return}h?.setFacing(0),h?.play("walk"),h?.setExitTurn(1);const ot=-Math.min(180,Math.max(80,U().y+40)),at=.45,Tt=performance.now();ne(!0),Z({scale:1,dy:0,opacity:1});const zt=ue=>{Hi=null;const re=Math.min(1,(ue-Tt)/Rr),de=re*re*(3-2*re);if(Z({scale:1+(at-1)*de,dy:ot*de,opacity:1-de}),re<1){Hi=requestAnimationFrame(zt);return}tt()};Hi=requestAnimationFrame(zt)}function kt(C,H=!0){ni||(ni=!0,At(),ve(C,H))}function xe(C){if(!s.settings.pointerInteract||he()||(C.preventDefault(),C.stopPropagation(),w!==null)||Et()||ge())return;const H=Math.max(0,Math.min(C.clientX,window.innerWidth-zy)),tt=Math.max(0,Math.min(C.clientY,window.innerHeight-Gy));Pe({x:H,y:tt})}function $e(){kt(()=>{di({visible:!1}),s.onExited?.()},!1)}function we(C){if(Pe(null),d?.recordActivity(C==="feed"?"happy":void 0),C==="exit"){$e();return}if(C==="settings"){ro("desk-pet");return}if(C==="mute"){di({sound:!s.settings.sound});return}ht(),w!==null&&(w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1)),C==="feed"?h?.feed():C==="bath"?h?.bath():d?.interactTransient(C,C==="sing"?5200:5600,"happy")}function Ue(C){je(H=>Gh(H,C.friends))}async function fi(){try{const H=(await Gr("/Pet/Mine",void 0,{blockOnAuth:!1}))?.name??"";Nt(H),h?.setOwnName(H),od(H)}catch{}}function Ot(){fi()}function pi(){Oi||(Oi=new Kx(()=>({species:s.settings.species,scale:s.settings.scale,x:Math.round(U().x),y:Math.round(U().y),mood:d?.mood??"idle",action:d?.action??"sit",breed:s.settings.species==="dog"?s.settings.dogBreed:s.settings.catBreed})),Oi.subscribe(C=>Ue(C)),Oi.start())}function Te(){Oi?.stop(),Oi=null,je([])}function an(){return Ei().filter(C=>(C.name??"").trim().length>0)}async function mi(C){if(Mi()===null){St(""),_i(C);try{await oy(C),R(H=>[...H.filter(tt=>tt.toHandle!==C),{toHandle:C,state:"waiting"}])}catch(H){H instanceof hc&&(H.code===400||H.code===409)&&St(Ie("settings.deskPet.inviteFailed"))}finally{_i(null)}}}async function Xn(){try{const C=await Gr("/PetPresence/Friends",void 0,{blockOnAuth:!1});je(H=>Gh(H,C.friends))}catch{}}function Ki(){s.settings.showFriends||Xn(),_e(!0)}function Wi(){m!==null&&(window.clearTimeout(m),m=null),g!==null&&(window.clearTimeout(g),g=null),M=0}function Qt(){return Fs().left>=U().x?1:-1}function li(C){Wi();const H=a;!H||p()!=="inviter"||(oi&&(At(),Z(null)),ht(),Pe(null),d?.setSuspended(!0),h?.wakeIfAsleep(),h?.setExitTurn(0),h?.play("sit"),h?.setFacing(Qt()),H.play("sit"),H.setFacing(Qt()===1?-1:1),bi(kh*.5))}function bi(C=kh+Math.random()*ky){m!==null&&window.clearTimeout(m),m=window.setTimeout(()=>{m=null,le()&&bi()},C)}function le(){if(p()!=="inviter"||!a||w!==null)return!1;if(document.hidden)return!0;M+=1;const C=a,H=zt=>{zt.mood("curious"),g!==null&&window.clearTimeout(g),g=window.setTimeout(()=>{g=null,p()==="inviter"&&zt.play("sit")},1500)};if(M%Oy===0){const zt=Oh[M%Oh.length];h?.play(zt),C.play(zt);const{w:ue,h:re}=Ii(),de=Fs(),Be=(U().x+ue/2+de.left+de.width/2)/2,Ve=Math.min(U().y,de.top)+Math.min(re,de.height)*.12;return js(Be,Math.max(56,Ve),M%2===0?"💞":"♪"),!0}const tt=M%2===1,ot=tt?h:C,at=tt?C:h;if(!ot||!at)return!0;const Tt=By[tt?s.settings.species:S];return ot.play(Tt[Math.floor(Math.random()*Tt.length)]),H(at),!0}function ci(){if(p()!=="inviter"||!a)return;const C=Qt();h?.setFacing(C),a.setFacing(C===1?-1:1),h?.play("ball"),a.mood("curious");const{w:H,h:tt}=Ii(),ot=Fs();js((U().x+H/2+ot.left+ot.width/2)/2,Math.max(56,Math.min(U().y,ot.top)+Math.min(tt,ot.height)*.12),"💞"),bi()}function Ne(){r&&(r.dispose(),r=null)}function Rn(){w!==null&&(T=w,w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1))}function L(){const C=w;if(C===null)return;v!==null&&(window.clearTimeout(v),v=null),T=null,w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1);const{w:H}=Ii(),tt=Pr+24,ot=C==="left"?Math.max(0,Math.min(window.innerWidth-H,tt)):Math.max(0,window.innerWidth-H-tt);P({x:ot,y:U().y})}function rt(){const C=T;if(C===null||v!==null||ke()||(T=null,w!==null||s.settings.edge!==C)||ni||!s.settings.visible||!s.settings.edgeDock)return;const{w:H}=Ii(),tt={x:C==="left"?0:Math.max(0,window.innerWidth-H),y:U().y};P(tt),w=C,ft(!0),h?.setPeekEdge(C),h?.resetIdlePose(),d?.setSuspended(!0)}function Mt(){if(w!==null)return;ht(),h?.voice("scared",.25),v!==null&&(window.clearTimeout(v),v=null),T=null;const{w:C}=Ii(),H=U(),tt=H.x+C/2<=window.innerWidth/2?"left":"right",ot={x:tt==="left"?0:Math.max(0,window.innerWidth-C),y:H.y};P(ot),w=tt,ft(!0),h?.setPeekEdge(tt),h?.resetIdlePose(),d?.setSuspended(!0),di({x:ot.x,y:ot.y,edge:tt,edgeDock:!0})}function ie(){if(h?.voice("happy",.3),v!==null&&(window.clearTimeout(v),v=null),T=null,w===null){di({edge:"none"}),h?.play("sit"),d?.interact("sit","curious");return}const C=w;w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1);const{w:H}=Ii(),tt=U(),ot=Pr+24,Tt={x:C==="left"?Math.max(0,Math.min(window.innerWidth-H,ot)):Math.max(0,window.innerWidth-H-ot),y:tt.y};P(Tt),di({x:Tt.x,y:Tt.y,edge:"none"})}function ce(){w===null&&(ht(),h?.voice("happy",.25),h?.play("sit"),d?.interact("sit","idle"))}function pe(){s.settings.sound&&(Ft.setEnabled(!1),di({sound:!1}))}function He(C){if(ni)return;oi&&(At(),Z(null)),ht(),d?.setSuspended(!0),h?.wakeIfAsleep(),h?.play("sit"),h?.setFacing(0),bt(Fs()),l!==null&&cancelAnimationFrame(l),c!==null&&window.clearTimeout(c),l=null,c=null,Ne();const H=++o;u=C.pairId;const tt=C.species==="dog"?"dog":"cat";if(S=tt,a){const ot=tt==="dog"?C.breed||kl:C.breed||Nl;a.applySpecies(tt,ot,ot),a.setOwnName(C.name),li();return}_t(H),l=requestAnimationFrame(()=>{if(l=null,H!==o||p()!=="inviter")return;const ot=n;if(!ot||!ot.isConnected||a)return;a=new Lh(ot,tt,!0,oc);const at=tt==="dog"?C.breed||kl:C.breed||Nl;a.applySpecies(tt,at,at),a.setOwnName(C.name),a.start();const Tt=ot.parentElement,zt=Dr();if(Tt&&!zt){const ue=-Math.min(160,Math.max(70,U().y+40)),re=.62;Tt.style.transition="none",Tt.style.opacity="0",Tt.style.transform=`translateY(${ue}px) scale(${re})`,a.play("walk"),requestAnimationFrame(()=>{H!==o||!a||(Tt.style.transition=`opacity ${Aa}ms ease-in-out, transform ${Aa}ms ease-in-out`,Tt.style.opacity="1",Tt.style.transform="translateY(0) scale(1)")}),window.setTimeout(()=>{H!==o||!a||a.play("sit")},Aa)}else a.play("sit");window.setTimeout(()=>{if(H!==o||p()!=="inviter")return;ke()&&li()},zt?0:Aa)})}function gi(){if(l!==null&&(cancelAnimationFrame(l),l=null),o+=1,Wi(),u="",w===null&&(h?.setExitTurn(0),h?.setFacing(0)),!a){Ne(),_t(null),bt(null),w===null&&d?.setSuspended(!1),rt();return}r=a,a=null,r.play("walk"),r.setExitTurn(1);const C=n?.parentElement,H=()=>{c=null,r?.stop(),Ne(),!a&&p()!=="inviter"&&_t(null),bt(null),C&&(C.style.transition="",C.style.transform=""),w===null&&d?.setSuspended(!1),rt()};if(C&&!Dr()){const tt=-Math.min(180,Math.max(80,U().y+40)),ot=.45;C.style.transition=`opacity ${Rr}ms ease-in-out, transform ${Rr}ms ease-in-out`,C.style.opacity="0",C.style.transform=`translateY(${tt}px) scale(${ot})`,c=window.setTimeout(H,Rr)}else H()}function Fi(){Xt()||ge()||ni||(ni=!0,At(),Fe(!0),d?.setSuspended(!0),ve(()=>{Z({scale:.45,dy:-120,opacity:0}),h?.stop()},!0))}function Ji(C){Xt()&&(Fe(!1),Hi!==null&&(cancelAnimationFrame(Hi),Hi=null),ni=!1,ne(!1),Z(null),h?.setExitTurn(0),h?.setFacing(0),h?.setGait(0),!C?.instant&&(h?.start(),d?.setSuspended(!1),Bt(()=>rt())))}const Ui=()=>Li().find(C=>!Si().includes(C.fromHandle)&&Date.parse(C.expiresAt)>jt());function Qi(C){const H=Date.parse(C.expiresAt)-jt();return H>0?Math.ceil(H/1e3):0}function rn(C){Xe(H=>H.includes(C)?H:[...H,C]),Ih(C,!1).catch(()=>{})}const ke=()=>b().find(C=>C.pairId!==et()),he=()=>p()!==null||ke()!==void 0;function Oe(C){return Jt().find(H=>H.toHandle===C)?.state??null}const Le=new Set,Je=C=>`${C.fromHandle}|${C.expiresAt}`;function yn(C){ut(Date.now());const H=C.invites.filter(Tt=>!!Tt.name),tt=C.plays.filter(Tt=>!!Tt.name);for(const Tt of H){const zt=Je(Tt);if(Le.has(zt)||(Le.add(zt),w!==null))continue;const ue=Tt.species==="dog",re=Ni(ue?"dog":"cat","happy");re&&Ft.playVoice(re,{gain:.8,onFallback:ue?()=>Ft.playBark():void 0})}const ot=new Set(H.map(Je));for(const Tt of Array.from(Le))ot.has(Tt)||Le.delete(Tt);B(H),R(C.outgoing),X(tt);const at=H.length>0||tt.length>0;Vi!==null&&at!==io&&ac(at),Xe(Tt=>{const zt=Tt.filter(ue=>H.some(re=>re.fromHandle===ue));return zt.length===Tt.length?Tt:zt})}function _s(){Cn===0||Date.now()-Cn<=Hy||(b().length>0&&X([]),Jt().some(C=>C.state==="waiting")&&R(C=>C.filter(H=>H.state!=="waiting")))}async function eo(){if(!document.hidden)try{yn(await cy()),Cn=Date.now()}catch{_s()}}let io=!1;function ac(C){Vi!==null&&window.clearInterval(Vi),io=C;const H=C?Ry:Py;Vi=window.setInterval(()=>{ut(Date.now()),document.hidden||_s(),eo()},H)}function Yu(){Vi===null&&(eo(),ac(!1))}function qu(){Vi!==null&&(window.clearInterval(Vi),Vi=null,io=!1)}function Zu(){return!(document.hidden||!_||w!==null||Xt()||he()||oi||ni||q()||ee!==null||qe!==null||Ge()||Qe()||Ui()||d?.asleep||d?.tier==="sleep")}function $u(){const C=Date.now();if(C<vn)return;if(!Zu()){vn=C+5e3;return}const H=ry({pointerInteract:s.settings.pointerInteract,touchPet:s.settings.touchPet,showFriends:s.settings.showFriends,edgeDock:s.settings.edgeDock,lockPosition:s.settings.lockPosition,hasName:De().trim().length>0},Math.random,xn);if(H){xn=H.id;const{w:tt,h:ot}=Ii(),at=Math.min(150,Math.max(16,window.innerWidth/2-8)),Tt=Math.max(at,Math.min(window.innerWidth-at,U().x+tt/2)),zt=Math.max(56,U().y+Math.round(ot*.16));js(Tt,zt,H.emoji,Ie(sy[H.id],{name:De()}),{ttlMs:4500})}vn=C+3e4+Math.random()*3e4}async function rc(C){const H=Ui();if(!(!H||lt())){st(!0);try{await Ih(H.fromHandle,C),B(tt=>tt.filter(ot=>ot.fromHandle!==H.fromHandle)),eo()}catch(tt){tt instanceof hc&&tt.code===409&&B(ot=>ot.filter(at=>at.fromHandle!==H.fromHandle))}finally{st(!1)}}}function oc(C){const H=i;if(!H)return;const tt=document.createElement("div");tt.className="desk-pet-footprint",tt.style.left=`${C.x}px`,tt.style.top=`${C.y}px`,tt.style.width=`${C.width}px`,tt.style.height=`${C.height}px`,tt.style.backgroundImage=`url("${C.textureUrl}")`,tt.style.transform=`translate(-50%, -50%) rotate(${C.angle}rad)`,H.appendChild(tt),typeof tt.animate=="function"?tt.animate([{opacity:.64,offset:0},{opacity:.64,offset:.16},{opacity:0,offset:1}],{duration:3e3,easing:"linear",fill:"forwards"}):(tt.style.transition="opacity 5s linear",requestAnimationFrame(()=>{tt.style.opacity="0"})),window.setTimeout(()=>tt.remove(),3200)}id(()=>{const C=()=>Ki();if(window.addEventListener("deskpet:open-online",C),so(()=>window.removeEventListener("deskpet:open-online",C)),!t)return;h=new Lh(t,s.settings.species,!1,oc),d=new fd({play:se=>{if(!ni){if(!y&&s.settings.powerSave&&(se==="walk"||se==="run"||se==="travel")){ht(),h?.play("sit");return}h?.play(se),se==="walk"?W(Dy*s.settings.scale,Vo):se==="run"?W(Ly*s.settings.scale,Fy):se==="travel"?Y():ht()}},mood:se=>{ni||(h?.mood(se),ht())}},Math.random,{autoBehavior:s.settings.autoBehavior,behaviorRate:s.settings.behaviorRate,idleMinutes:Bh(s.settings),species:s.settings.species});const H=se=>{const Kt=dc[se];Kt.bubbleEmoji&&js(U().x+10,U().y-20,Kt.bubbleEmoji,Kt.bubbleText)},tt=se=>{const Kt=se.detail,hn=h,Yn=d;if(!(!Kt?.intent||!hn||!Yn)&&!(ni||he())){if(Kt.accept(),oi&&(At(),Z(null)),Kt.intent==="exit"){$e();return}if(Kt.intent==="hide"){Mt();return}if(Kt.intent==="show"){ie(),H(Kt.intent);return}if(Kt.intent==="stop"){ce(),w===null&&H(Kt.intent);return}if(Kt.intent==="mute"){pe(),w===null&&H(Kt.intent);return}Rn(),(Kt.intent==="run"||Kt.intent==="walk")&&(y=!0);try{uc(hn,Yn,Kt.intent,{suspended:Yn.isSuspended,openSettings:ro})}finally{y=!1}if(H(Kt.intent),v!==null&&window.clearTimeout(v),v=null,Kt.intent==="run"||Kt.intent==="walk")T=null;else{const Ss=Kt.intent==="feed"||Kt.intent==="bath"?6800:Kt.intent==="sing"||Kt.intent==="dance"||Kt.intent==="play"?5800:4e3;v=window.setTimeout(()=>{v=null,rt()},Ss)}}};window.addEventListener("deskpet:command",tt);const ot=se=>{const Kt=se.detail,hn=h,Yn=d;if(!Kt?.accept||!hn||!Yn||ni||he())return;Kt.accept(),Rn();const Ss=(Kt.name||De()).trim();js(U().x+10,U().y-20,"🤔",Ss?`不好意思，${Ss}没有明白主人的意思`:"不好意思，我没有明白主人的意思"),v!==null&&window.clearTimeout(v),v=window.setTimeout(()=>{v=null,rt()},4e3)};window.addEventListener("deskpet:unknown",ot),so(()=>{window.removeEventListener("deskpet:command",tt),window.removeEventListener("deskpet:unknown",ot),v!==null&&(window.clearTimeout(v),v=null)}),Ft.setEnabled(s.settings.sound),Ft.setMasterVolume(s.settings.volume),Ft.setIdlePurrEnabled(!0),h.setPowerSave(s.settings.powerSave),h.setFpsCap(s.settings.fpsCap),h.setShadow(s.settings.showShadow),h.setEyeTrack(s.settings.eyeTrack),h.setTemperament(s.settings.temperament),h.applySpecies(s.settings.species,s.settings.catBreed,s.settings.dogBreed),I=`${s.settings.species}|${s.settings.catBreed}|${s.settings.dogBreed}`,s.settings.edge!=="none"&&s.settings.edgeDock&&(w=s.settings.edge,ft(!0),h.setPeekEdge(w),h.resetIdlePose(),d?.setSuspended(!0)),s.settings.showFriends&&pi(),Yu(),ao(()=>{const se=ke();bs(()=>{const Kt=se?.role??null,hn=se?.pairId??"";if(!(ni&&!Xt())){if(w!==null){if(!se){p()==="inviter"?gi():p()==="invitee"&&Ji({instant:!0}),x(null),u="";return}Rn()}if(!(Kt===p()&&hn===u)){if(Kt==="inviter"&&p()==="inviter"&&hn!==u){se&&He(se);return}p()==="inviter"?gi():p()==="invitee"&&Ji(),x(Kt),u=hn,Kt==="inviter"&&se?He(se):Kt==="invitee"&&Fi()}}})}),fi(),window.addEventListener("deskpet:profile-changed",Ot),requestAnimationFrame(()=>{h?.start(),Q(!0),Bt()}),s.settings.placed||di({placed:!0,x:U().x,y:U().y}),vn=Date.now()+3e4,f=window.setInterval(()=>{ni||q()||s.settings.powerSave&&(document.hidden||!_)||(d?.tick(),$u())},1e3);const at=()=>{document.hidden?h?.stop():!Xt()&&(!s.settings.powerSave||_)&&h?.start()};document.addEventListener("visibilitychange",at);const Tt=()=>{_=!1,s.settings.powerSave&&h?.stop(),Pe(null)},zt=()=>{_=!0,!document.hidden&&!Xt()&&h?.start()};window.addEventListener("blur",Tt),window.addEventListener("focus",zt);const ue=()=>{h?.resize(),a?.resize();const se=Ut();if(se&&bt({left:Math.max(8,Math.min(window.innerWidth-se.width-8,se.left)),top:Math.max(8,Math.min(window.innerHeight-se.height-8,se.top)),width:se.width,height:se.height}),q()||ni)return;const Kt=Is();if(!(Kt.x===U().x&&Kt.y===U().y)){if(Et()||ge()){P(Kt);return}yt(Kt.x,Kt.y),di({x:Kt.x,y:Kt.y})}};window.addEventListener("resize",ue);const re=()=>Pe(null),de=se=>{se.key==="Escape"&&((Ge()||Qe())&&d?.recordActivity(),Pe(null),_e(!1))};window.addEventListener("pointerdown",re),window.addEventListener("keydown",de);const Be=se=>{if(se.key!=="Escape")return;const Kt=Ui();if(Kt){se.preventDefault(),se.stopPropagation(),rn(Kt.fromHandle);return}Qe()&&(se.preventDefault(),se.stopPropagation(),_e(!1))};window.addEventListener("keydown",Be,!0);const Ve=se=>{se.preventDefault(),G(!0),h?.stop()},si=()=>{G(!1),h?.resize(),!document.hidden&&!Xt()&&(_||!s.settings.powerSave)&&h?.start()};t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",si,!1);const Ci=se=>{if(!h||!t)return;const Kt=t.getBoundingClientRect(),hn=(se.clientX-Kt.left)/Math.max(1,Kt.width),Yn=(se.clientY-Kt.top)/Math.max(1,Kt.height),Ss=hn>=0&&hn<=1&&Yn>=0&&Yn<=1;h.onWindowCursor(hn,Yn,Ss),Ss&&s.settings.pointerInteract&&d?.asleep!==!0&&!he()&&d?.recordActivity()};window.addEventListener("pointermove",Ci);const Dn=se=>{if(!h||he()||!s.settings.pointerInteract||!s.settings.touchPet)return;se.preventDefault();const Kt=performance.now();Kt-Pt<Cy||(Pt=Kt,h.wakeIfAsleep(),h.petStroke(),d?.recordActivity("happy"))};e?.addEventListener("wheel",Dn,{passive:!1}),so(()=>{document.removeEventListener("visibilitychange",at),window.removeEventListener("blur",Tt),window.removeEventListener("focus",zt),window.removeEventListener("resize",ue),window.removeEventListener("pointerdown",re),window.removeEventListener("deskpet:profile-changed",Ot),window.removeEventListener("keydown",de),window.removeEventListener("keydown",Be,!0),t?.removeEventListener("webglcontextlost",Ve,!1),t?.removeEventListener("webglcontextrestored",si,!1),window.removeEventListener("pointermove",Ci),e?.removeEventListener("wheel",Dn),f!==null&&window.clearInterval(f),iy(),Wi(),l!==null&&cancelAnimationFrame(l),c!==null&&window.clearTimeout(c),o+=1,Ne(),a?.dispose(),a=null,$t!==null&&window.clearTimeout($t),da(),Se!==null&&cancelAnimationFrame(Se),Se=null,qe!==null&&cancelAnimationFrame(qe),qe=null,oi=!1,Ze!==null&&cancelAnimationFrame(Ze),Ze=null,Hi!==null&&cancelAnimationFrame(Hi),Hi=null,Oi?.stop(),Oi=null,qu(),h?.dispose(),h=null,d=null})});const no=new Map;ao(()=>{const C=s.sessionId;if(!C||!h||!d)return;no.has(C)||no.set(C,new Set);const H=no.get(C),tt=sd(C);for(const ot of tt.items())if(ot.kind==="assistant")for(const at of ot.blocks){if(at.kind!=="tool")continue;const Tt=at.tool;if(Tt.name!=="PetReact"||Tt.status!=="running"||H.has(Tt.callId)||(H.add(Tt.callId),he()))continue;const zt=ad(Tt.argumentsText);if(!zt)continue;const ue=h,re=d;!ue||!re||bs(()=>{L(),uc(ue,re,zt,{suspended:re.isSuspended,openSettings:ro});const de=dc[zt];de.bubbleEmoji&&js(U().x+10,U().y-20,de.bubbleEmoji,de.bubbleText)})}}),ao(()=>{const C=s.settings;if(!z())return;if(Ft.setEnabled(C.sound),Ft.setMasterVolume(C.volume),h?.setPowerSave(C.powerSave),C.powerSave?(document.hidden||!_)&&h?.stop():!document.hidden&&!Xt()&&h?.start(),h?.setFpsCap(C.fpsCap),h?.setShadow(C.showShadow),h?.setEyeTrack(C.eyeTrack),h?.setTemperament(C.temperament),C.visible!==N){N=C.visible;const tt=!C.visible&&Xt();tt&&Ji({instant:!0}),!C.visible&&p()==="inviter"&&gi(),tt?bs(()=>{di({visible:!1}),s.onExited?.()}):C.visible||bs(()=>kt(()=>{di({visible:!1}),s.onExited?.()},!1))}const H=`${C.species}|${C.catBreed}|${C.dogBreed}`;if(H!==I){I=H;const tt=()=>h?.applySpecies(C.species,C.catBreed,C.dogBreed);Xt()?tt():C.visible&&!ni?(bs(()=>L()),bs(()=>kt(()=>{tt(),h?.setExitTurn(0),Bt(()=>{if(p()!=="inviter")return;const ot=ke();ot?li(ot):gi()})},!0)),p()==="inviter"&&Wi()):tt()}if(d?.updateOptions({autoBehavior:C.autoBehavior,behaviorRate:C.behaviorRate,idleMinutes:Bh(C),species:C.species}),C.showFriends?pi():Te(),!C.edgeDock&&w!==null&&(w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({edge:"none"})),C.scale!==D){D=C.scale;const tt=bs(Is);(tt.x!==U().x||tt.y!==U().y)&&(yt(tt.x,tt.y),di({x:tt.x,y:tt.y})),requestAnimationFrame(()=>{h?.resize(),a?.resize(),vt()&&bt(Fs())})}});function Ku(C,H){he()||!s.settings.pointerInteract||!s.settings.touchPet||h?.hitTest(C,H)&&(da(),te=!0,h.petStroke(),d?.recordActivity("happy"),Vt=window.setInterval(()=>{te&&(h?.petStroke(),d?.recordActivity("happy"))},Ey*Hh(s.settings.temperament)))}function da(){const C=te;te=!1,Vt!==null&&(window.clearInterval(Vt),Vt=null),ct!==null&&(window.clearTimeout(ct),ct=null),C&&d?.recordActivity("happy")}function Ju(C){if(!e||he()||C.button!==0)return;C.preventDefault(),e.setPointerCapture(C.pointerId),It(),h?.wakeIfAsleep(),d?.recordActivity(),pt=C.clientX,F=C.clientY;const H=U();if(nt=H.x,j=H.y,dt=!1,da(),s.settings.pointerInteract&&s.settings.touchPet){const tt=C.clientX,ot=C.clientY;ct=window.setTimeout(()=>{ct=null,!dt&&Ku(tt,ot)},Ty)}}function Qu(C){if(!e||!e.hasPointerCapture(C.pointerId)||he())return;const H=C.clientX-pt,tt=C.clientY-F;if(!dt&&Math.hypot(H,tt)>Ho&&da(),!dt&&!s.settings.lockPosition&&Math.hypot(H,tt)>Ho&&(dt=!0,w!==null&&(w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({edge:"none"})),J(!0),h?.setDragging(!0),ht(),It()),!dt)return;const ot=ys(nt+H,j+tt);P(ot),h?.updateDragVelocity(s.settings.dragPhysics?H:H*.2)}function lc(C){if(!e||C.button!==0&&C.type!=="pointercancel")return;e.releasePointerCapture?.(C.pointerId);const H=te;if(da(),dt){if(J(!1),h?.setDragging(!1),he())return;s.settings.dragPhysics&&(h?.shake(),Ft.playSoftLand(1,s.settings.species)),ju();return}H||td(C.clientX,C.clientY)}function ju(){if(he())return;d?.recordActivity();const C=U(),{w:H}=Ii(),tt=s.settings.edgeDock&&C.x<=Pr,ot=s.settings.edgeDock&&C.x+H>=window.innerWidth-Pr;let at="none",Tt=C.x;if(tt?(at="left",Tt=0):ot&&(at="right",Tt=Math.max(0,window.innerWidth-H)),at!=="none"){const zt={x:Tt,y:C.y};P(zt),w=at,ft(!0),h?.setPeekEdge(at),h?.resetIdlePose(),d?.setSuspended(!0),di({x:zt.x,y:zt.y,edge:at})}else w=null,ft(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({x:C.x,y:C.y,edge:"none"})}function td(C,H){if(!s.settings.pointerInteract||he())return;const tt=s.settings,ot=tt.species==="dog",at=Hh(tt.temperament),Tt=performance.now(),zt=Tt-mt<=Fh&&Math.hypot(C-xt,H-Wt)<=Ho,ue=()=>h?.hitTestRegion(C,H)??null;if(zt){$t!==null&&(window.clearTimeout($t),$t=null),mt=0;const de=ue()?.zone??null;if(!de||de==="tail"&&!tt.tailPrank)return;if(de==="head"){if(ot){h?.headDoubleTap(at),d?.recordActivity("angry");return}const Be=zh(Wy(tt.temperament));Be==="cry"?(h?.headDoubleTap(at),d?.recordActivity("cry")):Be==="angry"?(h?.mood("angry"),d?.recordActivity("angry")):(h?.flee(),d?.recordActivity());return}if(de==="body"){ot||Ft.playHiss(),h?.bodyDoubleTap(at),d?.recordActivity(ot?"happy":"angry");return}d?.recordActivity("angry");return}mt=Tt,xt=C,Wt=H,$t!==null&&window.clearTimeout($t),$t=window.setTimeout(()=>{$t=null;const re=ue();if(re?.zone&&!(re.zone==="tail"&&!tt.tailPrank))switch(re.zone){case"head":{const de=zh(Vy(d?.mood??"idle",tt.temperament));de==="squint"?(h?.petHead(at),d?.recordActivity("happy")):de==="happy"?(h?.headTap(at),d?.recordActivity("happy")):(h?.play("yawn"),d?.recordActivity());return}case"nose":h?.tapZone("nose"),d?.recordActivity("curious");return;case"chin":h?.petChin(at),d?.recordActivity("happy");return;case"tail":h?.tailTap(at),d?.recordActivity(ot?"curious":"angry");return;case"body":default:re.region==="lower"?(h?.bellyTap(at),d?.recordActivity(ot?"happy":"angry")):(h?.bodyTap(at),d?.recordActivity("happy"));return}},Fh)}const cc=()=>Ii();function Fs(){const{w:C,h:H}=Ii(),tt=Math.round(C*.86),ot=Math.round(H*.86),at=12,Tt=U().x+C+at,zt=U().x-tt-at,ue=Tt+tt<=window.innerWidth-8,re=zt>=8,de=ue?Tt:re?zt:Math.max(8,window.innerWidth-tt-8);return{left:Math.max(8,Math.min(window.innerWidth-tt-8,de)),top:Math.max(8,Math.min(window.innerHeight-ot-8,U().y+H-ot)),width:tt,height:ot}}const $a=()=>Ut()??Fs();return[Yi(ny,{}),(()=>{var C=hy(),H=i;return typeof H=="function"?Ka(H,C):i=C,C})(),(()=>{var C=dy(),H=C.firstChild;C.$$contextmenu=xe,C.addEventListener("pointercancel",lc),C.$$pointerup=lc,C.$$pointermove=Qu,C.$$pointerdown=Ju;var tt=e;typeof tt=="function"?Ka(tt,C):e=C;var ot=t;return typeof ot=="function"?Ka(ot,H):t=H,Ae(C,Yi(dn,{get when(){return V()},get children(){var at=uy();return Un(()=>fa(at,"aria-label",Ie("settings.tab.deskPet"))),at}}),null),Un(at=>{var Tt=!!q(),zt=!!z(),ue=!!Et(),re=!!ge(),de=!!Xt(),Be=!!he(),Ve=`${cc().w}px`,si=`${cc().h}px`,Ci=`translate3d(${U().x}px, ${U().y+(Ht()?.dy??0)}px, 0) scale(${Ht()?.scale??1})`,Dn=Ht()?.opacity;return Tt!==at.e&&C.classList.toggle("dragging",at.e=Tt),zt!==at.t&&C.classList.toggle("loaded",at.t=zt),ue!==at.a&&C.classList.toggle("entering",at.a=ue),re!==at.o&&C.classList.toggle("exiting",at.o=re),de!==at.i&&C.classList.toggle("away",at.i=de),Be!==at.n&&C.classList.toggle("paired",at.n=Be),Ve!==at.s&&cn(C,"width",at.s=Ve),si!==at.h&&cn(C,"height",at.h=si),Ci!==at.r&&cn(C,"transform",at.r=Ci),Dn!==at.d&&cn(C,"opacity",at.d=Dn),at},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0,h:void 0,r:void 0,d:void 0}),C})(),Yi(dn,{get when(){return vt()},keyed:!0,get children(){var C=fy(),H=C.firstChild,tt=n;return typeof tt=="function"?Ka(tt,H):n=H,Un(ot=>{var at=`${$a().left}px`,Tt=`${$a().top}px`,zt=`${$a().width}px`,ue=`${$a().height}px`;return at!==ot.e&&cn(C,"left",ot.e=at),Tt!==ot.t&&cn(C,"top",ot.t=Tt),zt!==ot.a&&cn(C,"width",ot.a=zt),ue!==ot.o&&cn(C,"height",ot.o=ue),ot},{e:void 0,t:void 0,a:void 0,o:void 0}),C}}),Yi(dn,{get when(){return Ge()},children:C=>(()=>{var H=yy(),tt=H.firstChild,ot=tt.nextSibling,at=ot.nextSibling,Tt=at.nextSibling,zt=Tt.nextSibling,ue=zt.nextSibling,re=ue.nextSibling,de=re.nextSibling,Be=de.nextSibling;return H.$$contextmenu=Ve=>{Ve.preventDefault(),Ve.stopPropagation()},H.$$pointerdown=Ve=>Ve.stopPropagation(),tt.$$click=()=>we("feed"),Ae(tt,()=>Ie("settings.deskPet.menu.feed")),ot.$$click=()=>we("bath"),Ae(ot,()=>Ie("settings.deskPet.menu.bath")),at.$$click=()=>we("sing"),Ae(at,()=>Ie("settings.deskPet.menu.sing")),Tt.$$click=()=>we("dance"),Ae(Tt,()=>Ie("settings.deskPet.menu.dance")),ue.$$click=()=>we("settings"),Ae(ue,()=>Ie("settings.deskPet.menu.settings")),re.$$click=()=>{Pe(null),Ki()},Ae(re,()=>Ie("settings.deskPet.onlineList")),de.$$click=()=>we("mute"),Ae(de,(()=>{var Ve=pa(()=>!!s.settings.sound);return()=>Ve()?Ie("settings.deskPet.menu.mute"):Ie("settings.deskPet.menu.unmute")})()),Be.$$click=()=>we("exit"),Ae(Be,()=>Ie("settings.deskPet.menu.exit")),Un(Ve=>{var si=`${C().x}px`,Ci=`${C().y}px`;return si!==Ve.e&&cn(H,"left",Ve.e=si),Ci!==Ve.t&&cn(H,"top",Ve.t=Ci),Ve},{e:void 0,t:void 0}),H})()}),Yi(dn,{get when(){return Qe()},get children(){return[(()=>{var C=py();return C.$$pointerdown=()=>_e(!1),C})(),(()=>{var C=xy(),H=C.firstChild,tt=H.firstChild,ot=tt.nextSibling;return C.$$contextmenu=at=>{at.preventDefault(),at.stopPropagation()},C.$$pointerdown=at=>at.stopPropagation(),Ae(tt,()=>Ie("settings.deskPet.onlineList")),ot.$$click=()=>_e(!1),Ae(ot,()=>Ie("common.close")),Ae(C,Yi(dn,{get when(){return!s.settings.showFriends},get children(){var at=my();return Ae(at,()=>Ie("settings.deskPet.onlineNeedsFriends")),at}}),null),Ae(C,Yi(dn,{get when(){return an().length>0},get fallback(){return(()=>{var at=My();return Ae(at,()=>Ie("settings.deskPet.onlineEmpty")),at})()},get children(){var at=gy();return Ae(at,Yi(Vh,{get each(){return an()},children:Tt=>(()=>{var zt=_y(),ue=zt.firstChild,re=ue.nextSibling,de=re.nextSibling;de.firstChild;var Be=de.nextSibling,Ve=Be.nextSibling;return Ae(re,()=>Tt.name),Ae(de,()=>Tt.handle.slice(0,4),null),Ae(Be,(()=>{var si=pa(()=>Tt.species==="dog");return()=>si()?Ie("settings.deskPet.dog"):Ie("settings.deskPet.cat")})()),Ae(zt,Yi(dn,{get when(){return Oe(Tt.handle)},children:si=>(()=>{var Ci=Sy();return Ae(Ci,(()=>{var Dn=pa(()=>si()==="waiting");return()=>Dn()?Ie("settings.deskPet.inviteWaiting"):pa(()=>si()==="expired")()?Ie("settings.deskPet.inviteExpired"):Ie("settings.deskPet.inviteRejected")})()),Un(()=>Ci.classList.toggle("warn",si()!=="waiting")),Ci})()}),Ve),Ve.$$click=()=>void mi(Tt.handle),Ae(Ve,()=>Ie("settings.deskPet.invite")),Un(si=>{var Ci=Oe(Tt.handle)!==null,Dn=Tt.name,se=Mi()!==null||!s.settings.showFriends||Oe(Tt.handle)==="waiting";return Ci!==si.e&&zt.classList.toggle("pending",si.e=Ci),Dn!==si.t&&fa(re,"title",si.t=Dn),se!==si.a&&(Ve.disabled=si.a=se),si},{e:void 0,t:void 0,a:void 0}),zt})()})),at}}),null),Ae(C,Yi(dn,{get when(){return gt()},get children(){var at=vy();return Ae(at,gt),at}}),null),Un(()=>fa(C,"aria-label",Ie("settings.deskPet.onlineList"))),C})()]}}),Yi(dn,{get when(){return Ui()},children:C=>(()=>{var H=by(),tt=H.firstChild,ot=tt.firstChild,at=ot.firstChild;at.firstChild;var Tt=at.nextSibling,zt=ot.nextSibling,ue=tt.nextSibling,re=ue.firstChild,de=re.nextSibling;return H.$$contextmenu=Be=>{Be.preventDefault(),Be.stopPropagation()},H.$$pointerdown=Be=>Be.stopPropagation(),Ae(ot,()=>Ie("settings.deskPet.inviteIncoming",{name:C().name}),at),Ae(at,()=>C().fromHandle.slice(0,4),null),Ae(Tt,()=>Ie("settings.deskPet.inviteCountdown",{seconds:Qi(C())})),zt.$$click=()=>rn(C().fromHandle),Ae(zt,()=>Ie("common.close")),re.$$click=()=>void rc(!0),Ae(re,()=>Ie("settings.deskPet.inviteAccept")),de.$$click=()=>void rc(!1),Ae(de,()=>Ie("settings.deskPet.inviteDecline")),Un(Be=>{var Ve=Ie("settings.deskPet.inviteIncoming",{name:C().name}),si=lt(),Ci=lt();return Ve!==Be.e&&fa(H,"aria-label",Be.e=Ve),si!==Be.t&&(re.disabled=Be.t=si),Ci!==Be.a&&(de.disabled=Be.a=Ci),Be},{e:void 0,t:void 0,a:void 0}),H})()}),Yi(dn,{get when(){return pa(()=>!!$())()?void 0:ke()},children:C=>(()=>{var H=Ay(),tt=H.firstChild,ot=tt.nextSibling;return Ae(tt,()=>Ie("settings.deskPet.playingWith",{name:C().name})),Ae(H,Yi(dn,{get when(){return C().role==="inviter"},get children(){var at=wy();return at.$$click=()=>ci(),Ae(at,()=>Ie("settings.deskPet.playTogether")),at}}),ot),ot.$$click=()=>{it(C().pairId),ly().catch(()=>{})},Ae(ot,()=>Ie("settings.deskPet.endPlay")),Un(()=>fa(tt,"title",C().name)),H})()})]}function qy(){return nd()}rd(["pointerdown","pointermove","pointerup","contextmenu","click"]);export{Yy as DeskPet,Ky as SCALE_MAX,Jy as SCALE_MIN,qy as readDeskPetSettings,Qy as saveSettings};
