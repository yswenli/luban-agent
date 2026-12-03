import{D as Pu,p as Ar,g as Ta,c as Bi,i as Ae,S as sn,a as wn,s as tn,F as bh,t as Ei,b as ii,o as Du,d as Xl,e as Ga,u as Ur,f as ir,h as Ne,j as Ha,m as nr,l as Lu,k as Yl,A as ql,n as Iu,q as Fu}from"./index-BSY9Q3yy.js";import{r as Ey,v as Cy,w as Ry}from"./index-BSY9Q3yy.js";const Uu={cat:{},dog:{}},Nu={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","eat","drink","scratch","chew","yawn"],daze:["sit","lie","yawn"]},ku={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","chew","drink","scratch","sniff","yawn"],daze:["sit","lie","yawn"]},Ou={low:{min:2e4,span:2e4},normal:{min:8e3,span:12e3},high:{min:3e3,span:5e3}},Bu={groom:3400,scratch:3800,yawn:2500,stretch:2700,knead:4e3,eat:5200,drink:4400,hunt:6e3,ball:5400,chew:4600,bark:1400,wag:2600,sniff:2800};class zu{hooks;options;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;suspended=!1;get isSuspended(){return this.suspended}constructor(t,e=Math.random,i={}){this.hooks=t,this.reroll=e,this.options={autoBehavior:i.autoBehavior??!0,behaviorRate:i.behaviorRate??"normal",idleMinutes:i.idleMinutes??{...Pu},species:i.species??"cat"}}start(){if(this.lastActivityAt=Date.now(),this.applyMood("idle"),this.suspended){this.curAction="sit",this.actionUntil=0;return}this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}get asleep(){return this.sleeping}updateOptions(t){const e=this.options;this.options={...e,...t};const i=e.autoBehavior&&t.autoBehavior===!1,s=!e.autoBehavior&&t.autoBehavior===!0,r=t.behaviorRate!==void 0&&t.behaviorRate!==e.behaviorRate;t.species!==void 0&&t.species!==e.species?(this.nextIdleActAt=0,this.suspended||this.playAction("sit",0)):i?(this.nextIdleActAt=0,!this.suspended&&this.curAction!=="sit"&&this.playAction("sit",0)):(s||r)&&(this.nextIdleActAt=0)}setSuspended(t){const e=!!t;e!==this.suspended&&(this.suspended=e,this.lastActivityAt=Date.now(),this.idleTier="active",this.nextIdleActAt=0,this.actionUntil=0,this.sleeping=!1,this.curAction="sit",this.applyMood("idle"),e||this.playAction("sit",0))}restartIdleTimeline(){const t=this.sleeping||this.curAction==="sleep";this.lastActivityAt=Date.now(),this.sleeping=!1,this.idleTier="active",this.nextIdleActAt=0,t&&(this.curAction="sit",this.actionUntil=0,this.applyMood("idle"))}interact(t,e){this.restartIdleTimeline(),e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.restartIdleTimeline(),i&&this.applyMood(i),this.playAction(t,e)}recordActivity(t){this.restartIdleTimeline(),t&&this.applyMood(t)}tick(t=Date.now()){if(this.suspended)return;const e=this.sleeping?"sleep":this.stageFor(t),i=e!==this.idleTier;if(i&&(this.idleTier=e,e!=="active"&&(this.nextIdleActAt=0)),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),!this.options.autoBehavior||(i&&(e==="sleep"?this.playAction("sleep",0):e==="daze"?this.applyMood("idle"):e==="bored"||e==="wander"?this.applyMood("bored"):(this.applyMood("idle"),this.curAction==="sleep"&&(this.curAction="sit",this.actionUntil=0))),e==="sleep"||this.sleeping)||e==="active"||t<this.nextIdleActAt)return;const s=(this.options.species==="dog"?ku:Nu)[e],r=s[Math.floor(this.reroll()*s.length)%s.length],a=Ou[this.options.behaviorRate];this.nextIdleActAt=t+a.min+this.reroll()*a.span,this.playAction(r,Bu[r]??0)}stageFor(t){if(t<this.lastActivityAt)return"active";const e=t-this.lastActivityAt,i=this.options.idleMinutes,s=r=>r*6e4;return e>=s(i.sleep)?"sleep":e>=s(i.daze)?"daze":e>=s(i.bored)?"bored":e>=s(i.wander)?"wander":"active"}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Sl="187",Gu=0,Zl=1,Hu=2,va=1,Vu=2,fr=3,os=0,Zi=1,Yi=2,qs=0,vr=1,$l=2,Kl=3,Jl=4,Wu=5,Ws=100,Xu=101,Yu=102,qu=103,Zu=104,$u=200,Ku=201,Ju=202,Qu=203,wh=204,Ah=205,ju=206,td=207,ed=208,id=209,nd=210,sd=211,rd=212,ad=213,od=214,Eo=0,Co=1,Ro=2,Tr=3,Po=4,Do=5,Lo=6,Io=7,Th=0,ld=1,cd=2,Vn=0,Eh=1,Ch=2,Rh=3,Ph=4,Dh=5,Lh=6,Ih=7,Fh=300,$s=301,Er=302,Va=303,Wa=304,Fo=1e3,Hn=1001,Uo=1002,Ti=1003,hd=1004,Nr=1005,qi=1006,Xa=1007,ns=1008,rn=1009,Uh=1010,Nh=1011,Cr=1012,bl=1013,Pn=1014,En=1015,Dn=1016,wl=1017,Al=1018,Ks=1020,kh=35902,Oh=35899,Bh=1021,zh=1022,Cn=1023,ls=1026,ss=1027,Gh=1028,Tl=1029,ys=1030,El=1031,Cl=1033,xa=33776,ya=33777,_a=33778,Ma=33779,No=35840,ko=35841,Oo=35842,Bo=35843,zo=36196,Go=37492,Ho=37496,Vo=37488,Wo=37489,Ea=37490,Xo=37491,Yo=37808,qo=37809,Zo=37810,$o=37811,Ko=37812,Jo=37813,Qo=37814,jo=37815,tl=37816,el=37817,il=37818,nl=37819,sl=37820,rl=37821,al=36492,ol=36494,ll=36495,cl=36283,hl=36284,Ca=36285,ul=36286,ud=3200,Ql=0,dd=1,is="",Ai="srgb",Ra="srgb-linear",Pa="linear",We="srgb",Ya=7680,fd=519,pd=512,md=513,gd=514,Hh=515,vd=516,xd=517,Vh=518,Wh=519,Xh=35044,jl="300 es",xn=2e3,Da=2001;function yd(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function La(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function _d(){const n=La("canvas");return n.style.display="block",n}const tc={};function Ia(...n){const t="THREE."+n.shift();console.log(t,...n)}function Yh(n){const t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function se(...n){n=Yh(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Re(...n){n=Yh(n);const t="THREE."+n.shift();{const e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Sa(...n){const t=n.join(" ");t in tc||(tc[t]=!0,se(...n))}function Md(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const Sd={[Eo]:Eo,[Ro]:Lo,[Po]:Po,[Tr]:Do,[Co]:Co,[Lo]:Ro,[Io]:Io,[Do]:Tr};class Ms{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Pi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ec=1234567;const xr=Math.PI/180,Rr=180/Math.PI;function qn(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Pi[n&255]+Pi[n>>8&255]+Pi[n>>16&255]+Pi[n>>24&255]+"-"+Pi[t&255]+Pi[t>>8&255]+"-"+Pi[t>>16&15|64]+Pi[t>>24&255]+"-"+Pi[e&63|128]+Pi[e>>8&255]+"-"+Pi[e>>16&255]+Pi[e>>24&255]+Pi[i&255]+Pi[i>>8&255]+Pi[i>>16&255]+Pi[i>>24&255]).toLowerCase()}function Me(n,t,e){return Math.max(t,Math.min(e,n))}function Rl(n,t){return(n%t+t)%t}function bd(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function wd(n,t,e){return n!==t?(e-n)/(t-n):0}function yr(n,t,e){return(1-e)*n+e*t}function Ad(n,t,e,i){return yr(n,t,1-Math.exp(-e*i))}function Td(n,t=1){return t-Math.abs(Rl(n,t*2)-t)}function Ed(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Cd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Rd(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Pd(n,t){return n+Math.random()*(t-n)}function Dd(n){return n*(.5-Math.random())}function Ld(n){n!==void 0&&(ec=n);let t=ec+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Id(n){return n*xr}function Fd(n){return n*Rr}function Ud(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function Nd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function qh(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function kd(n,t,e,i,s){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),f=a((t-i)/2),d=r((i-t)/2),p=a((i-t)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*p,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*p,o*c);break;case"ZYZ":n.set(l*p,l*d,o*h,o*c);break;default:se("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ka(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Pl(n,t){if(t.constructor===Float32Array)return n;const e=ka(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function Dl(n,t){if(t.constructor===Float32Array)return n;const e=ka(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}const Od={DEG2RAD:xr,RAD2DEG:Rr,generateUUID:qn,clamp:Me,euclideanModulo:Rl,mapLinear:bd,inverseLerp:wd,lerp:yr,damp:Ad,pingpong:Td,smoothstep:Ed,smootherstep:Cd,randInt:Rd,randFloat:Pd,randFloatSpread:Dd,seededRandom:Ld,degToRad:Id,radToDeg:Fd,isPowerOfTwo:Ud,ceilPowerOfTwo:Nd,floorPowerOfTwo:qh,setQuaternionFromProperEuler:kd,normalize:Dl,denormalize:Pl};class At{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wn{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(u!==x||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const y=Math.acos(m),b=Math.sin(y);g=Math.sin(g*y)/b,o=Math.sin(o*y)/b,l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+x*o}else{l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+x*o;const y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-o*d,t[e+2]=c*p+h*d+o*f-l*u,t[e+3]=h*p-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:se("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){const d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class E{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ic.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ic.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),h=2*(o*e-r*s),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return qa.copy(this).projectOnVector(t),this.sub(qa)}reflect(t){return this.sub(qa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qa=new E,ic=new Wn;class ue{static{this.prototype.isMatrix3=!0}constructor(t,e,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],x=s[0],m=s[3],g=s[6],y=s[1],b=s[4],_=s[7],T=s[2],A=s[5],v=s[8];return r[0]=a*x+o*y+l*T,r[3]=a*m+o*b+l*A,r[6]=a*g+o*_+l*v,r[1]=c*x+h*y+u*T,r[4]=c*m+h*b+u*A,r[7]=c*g+h*_+u*v,r[2]=f*x+d*y+p*T,r[5]=f*m+d*b+p*A,r[8]=f*g+d*_+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=e*u+i*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=u*x,t[1]=(s*c-h*i)*x,t[2]=(o*i-s*a)*x,t[3]=f*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Sa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Za.makeScale(t,e)),this}rotate(t){return Sa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Za.makeRotation(-t)),this}translate(t,e){return Sa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Za.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Za=new ue,nc=new ue().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),sc=new ue().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bd(){const n={enabled:!0,workingColorSpace:Ra,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===We&&(s.r=Xn(s.r),s.g=Xn(s.g),s.b=Xn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===We&&(s.r=Zs(s.r),s.g=Zs(s.g),s.b=Zs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===is?Pa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ra]:{primaries:t,whitePoint:i,transfer:Pa,toXYZ:nc,fromXYZ:sc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ai},outputColorSpaceConfig:{drawingBufferColorSpace:Ai}},[Ai]:{primaries:t,whitePoint:i,transfer:We,toXYZ:nc,fromXYZ:sc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ai}}}),n}const Te=Bd();function Xn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Zs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ts;class zd{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Ts===void 0&&(Ts=La("canvas")),Ts.width=t.width,Ts.height=t.height;const s=Ts.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Ts}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=La("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Xn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Xn(e[i]/255)*255):e[i]=Xn(e[i]);return{data:e,width:t.width,height:t.height}}else return se("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Gd=0;class Ll{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Gd++}),this.uuid=qn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($a(s[a].image)):r.push($a(s[a]))}else r=$a(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function $a(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?zd.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(se("Texture: Unable to serialize Texture."),{})}let Hd=0;const Ka=new E;class Ii extends Ms{constructor(t=Ii.DEFAULT_IMAGE,e=Ii.DEFAULT_MAPPING,i=Hn,s=Hn,r=qi,a=ns,o=Cn,l=rn,c=Ii.DEFAULT_ANISOTROPY,h=is){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Hd++}),this.uuid=qn(),this.name="",this.source=new Ll(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new At(0,0),this.repeat=new At(1,1),this.center=new At(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ue,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ka).x}get height(){return this.source.getSize(Ka).y}get depth(){return this.source.getSize(Ka).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){se(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){se(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fo:t.x=t.x-Math.floor(t.x);break;case Hn:t.x=t.x<0?0:1;break;case Uo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fo:t.y=t.y-Math.floor(t.y);break;case Hn:t.y=t.y<0?0:1;break;case Uo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ii.DEFAULT_IMAGE=null;Ii.DEFAULT_MAPPING=Fh;Ii.DEFAULT_ANISOTROPY=1;class ni{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,_=(d+1)/2,T=(g+1)/2,A=(h+f)/4,v=(u+x)/4,M=(p+m)/4;return b>_&&b>T?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=A/i,r=v/i):_>T?_<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),i=A/s,r=M/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=v/r,s=M/r),this.set(i,s,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this.w=Me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this.w=Me(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Me(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Vd extends Ms{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ni(0,0,t,e),this.scissorTest=!1,this.viewport=new ni(0,0,t,e),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Ii({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:qi,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ll(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Rn extends Vd{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Zh extends Ii{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Ti,this.minFilter=Ti,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Wd extends Ii{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Ti,this.minFilter=Ti,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Ye{static{this.prototype.isMatrix4=!0}constructor(t,e,i,s,r,a,o,l,c,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,h,u,f,d,p,x,m)}set(t,e,i,s,r,a,o,l,c,h,u,f,d,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ye().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,s=1/Es.setFromMatrixColumn(t,0).length(),r=1/Es.setFromMatrixColumn(t,1).length(),a=1/Es.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=a*h,d=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-x*c,e[9]=-o*l,e[2]=x-f*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=x+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f-x*o,e[4]=-a*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=x-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,d=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){const f=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=a*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xd,t,Yd)}lookAt(t,e,i){const s=this.elements;return Qi.subVectors(t,e),Qi.lengthSq()===0&&(Qi.z=1),Qi.normalize(),Zn.crossVectors(i,Qi),Zn.lengthSq()===0&&(Math.abs(i.z)===1?Qi.x+=1e-4:Qi.z+=1e-4,Qi.normalize(),Zn.crossVectors(i,Qi)),Zn.normalize(),kr.crossVectors(Qi,Zn),s[0]=Zn.x,s[4]=kr.x,s[8]=Qi.x,s[1]=Zn.y,s[5]=kr.y,s[9]=Qi.y,s[2]=Zn.z,s[6]=kr.z,s[10]=Qi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],x=i[6],m=i[10],g=i[14],y=i[3],b=i[7],_=i[11],T=i[15],A=s[0],v=s[4],M=s[8],I=s[12],L=s[1],N=s[5],U=s[9],z=s[13],P=s[2],Y=s[6],J=s[10],O=s[14],Q=s[3],G=s[7],H=s[11],K=s[15];return r[0]=a*A+o*L+l*P+c*Q,r[4]=a*v+o*N+l*Y+c*G,r[8]=a*M+o*U+l*J+c*H,r[12]=a*I+o*z+l*O+c*K,r[1]=h*A+u*L+f*P+d*Q,r[5]=h*v+u*N+f*Y+d*G,r[9]=h*M+u*U+f*J+d*H,r[13]=h*I+u*z+f*O+d*K,r[2]=p*A+x*L+m*P+g*Q,r[6]=p*v+x*N+m*Y+g*G,r[10]=p*M+x*U+m*J+g*H,r[14]=p*I+x*z+m*O+g*K,r[3]=y*A+b*L+_*P+T*Q,r[7]=y*v+b*N+_*Y+T*G,r[11]=y*M+b*U+_*J+T*H,r[15]=y*I+b*z+_*O+T*K,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=l*d-c*f,b=o*d-c*u,_=o*f-l*u,T=a*d-c*h,A=a*f-l*h,v=a*u-o*h;return e*(x*y-m*b+g*_)-i*(p*y-m*T+g*A)+s*(p*b-x*T+g*v)-r*(p*_-x*A+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*o-i*a,b=e*l-s*a,_=e*c-r*a,T=i*l-s*o,A=i*c-r*o,v=s*c-r*l,M=h*x-u*p,I=h*m-f*p,L=h*g-d*p,N=u*m-f*x,U=u*g-d*x,z=f*g-d*m,P=y*z-b*U+_*N+T*L-A*I+v*M;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const Y=1/P;return t[0]=(o*z-l*U+c*N)*Y,t[1]=(s*U-i*z-r*N)*Y,t[2]=(x*v-m*A+g*T)*Y,t[3]=(f*A-u*v-d*T)*Y,t[4]=(l*L-a*z-c*I)*Y,t[5]=(e*z-s*L+r*I)*Y,t[6]=(m*_-p*v-g*b)*Y,t[7]=(h*v-f*_+d*b)*Y,t[8]=(a*U-o*L+c*M)*Y,t[9]=(i*L-e*U-r*M)*Y,t[10]=(p*A-x*_+g*y)*Y,t[11]=(u*_-h*A-d*y)*Y,t[12]=(o*I-a*N-l*M)*Y,t[13]=(e*N-i*I+s*M)*Y,t[14]=(x*b-p*T-m*y)*Y,t[15]=(h*T-u*b+f*y)*Y,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,x=a*h,m=a*u,g=o*u,y=l*c,b=l*h,_=l*u,T=i.x,A=i.y,v=i.z;return s[0]=(1-(x+g))*T,s[1]=(d+_)*T,s[2]=(p-b)*T,s[3]=0,s[4]=(d-_)*A,s[5]=(1-(f+g))*A,s[6]=(m+y)*A,s[7]=0,s[8]=(p+b)*v,s[9]=(m-y)*v,s[10]=(1-(f+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Es.set(s[0],s[1],s[2]).length();const o=Es.set(s[4],s[5],s[6]).length(),l=Es.set(s[8],s[9],s[10]).length();r<0&&(a=-a),dn.copy(this);const c=1/a,h=1/o,u=1/l;return dn.elements[0]*=c,dn.elements[1]*=c,dn.elements[2]*=c,dn.elements[4]*=h,dn.elements[5]*=h,dn.elements[6]*=h,dn.elements[8]*=u,dn.elements[9]*=u,dn.elements[10]*=u,e.setFromRotationMatrix(dn),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,s,r,a,o=xn,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s);let p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===xn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Da)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=xn,l=!1){const c=this.elements,h=2/(e-t),u=2/(i-s),f=-(e+t)/(e-t),d=-(i+s)/(i-s);let p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===xn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===Da)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Es=new E,dn=new Ye,Xd=new E(0,0,0),Yd=new E(1,1,1),Zn=new E,kr=new E,Qi=new E,rc=new Ye,ac=new Wn;class Yn{constructor(t=0,e=0,i=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Me(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:se("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return rc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(rc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ac.setFromEuler(this),this.setFromQuaternion(ac,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class Il{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let qd=0;const oc=new E,Cs=new Wn,kn=new Ye,Or=new E,sr=new E,Zd=new E,$d=new Wn,lc=new E(1,0,0),cc=new E(0,1,0),hc=new E(0,0,1),uc={type:"added"},Kd={type:"removed"},Rs={type:"childadded",child:null},Ja={type:"childremoved",child:null};class $i extends Ms{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qd++}),this.uuid=qn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=$i.DEFAULT_UP.clone();const t=new E,e=new Yn,i=new Wn,s=new E(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ye},normalMatrix:{value:new ue}}),this.matrix=new Ye,this.matrixWorld=new Ye,this.matrixAutoUpdate=$i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=$i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Il,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.premultiply(Cs),this}rotateX(t){return this.rotateOnAxis(lc,t)}rotateY(t){return this.rotateOnAxis(cc,t)}rotateZ(t){return this.rotateOnAxis(hc,t)}translateOnAxis(t,e){return oc.copy(t).applyQuaternion(this.quaternion),this.position.add(oc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(lc,t)}translateY(t){return this.translateOnAxis(cc,t)}translateZ(t){return this.translateOnAxis(hc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(kn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Or.copy(t):Or.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),sr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kn.lookAt(sr,Or,this.up):kn.lookAt(Or,sr,this.up),this.quaternion.setFromRotationMatrix(kn),s&&(kn.extractRotation(s.matrixWorld),Cs.setFromRotationMatrix(kn),this.quaternion.premultiply(Cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Re("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(uc),Rs.child=t,this.dispatchEvent(Rs),Rs.child=null):Re("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Kd),Ja.child=t,this.dispatchEvent(Ja),Ja.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),kn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),kn.multiply(t.parent.matrixWorld)),t.applyMatrix4(kn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(uc),Rs.child=t,this.dispatchEvent(Rs),Rs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sr,t,Zd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sr,$d,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}$i.DEFAULT_UP=new E(0,1,0);$i.DEFAULT_MATRIX_AUTO_UPDATE=!0;$i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Le extends $i{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Jd={type:"move"};class Qa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Le;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const $h={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},Br={h:0,s:0,l:0};function ja(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Vt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ai){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Te.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Te.workingColorSpace){return this.r=t,this.g=e,this.b=i,Te.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Te.workingColorSpace){if(t=Rl(t,1),e=Me(e,0,1),i=Me(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ja(a,r,t+1/3),this.g=ja(a,r,t),this.b=ja(a,r,t-1/3)}return Te.colorSpaceToWorking(this,s),this}setStyle(t,e=Ai){function i(r){r!==void 0&&parseFloat(r)<1&&se("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:se("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);se("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ai){const i=$h[t.toLowerCase()];return i!==void 0?this.setHex(i,e):se("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xn(t.r),this.g=Xn(t.g),this.b=Xn(t.b),this}copyLinearToSRGB(t){return this.r=Zs(t.r),this.g=Zs(t.g),this.b=Zs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ai){return Te.workingToColorSpace(Di.copy(this),t),Math.round(Me(Di.r*255,0,255))*65536+Math.round(Me(Di.g*255,0,255))*256+Math.round(Me(Di.b*255,0,255))}getHexString(t=Ai){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Te.workingColorSpace){Te.workingToColorSpace(Di.copy(this),e);const i=Di.r,s=Di.g,r=Di.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Te.workingColorSpace){return Te.workingToColorSpace(Di.copy(this),e),t.r=Di.r,t.g=Di.g,t.b=Di.b,t}getStyle(t=Ai){Te.workingToColorSpace(Di.copy(this),t);const e=Di.r,i=Di.g,s=Di.b;return t!==Ai?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL($n),this.setHSL($n.h+t,$n.s+e,$n.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL($n),t.getHSL(Br);const i=yr($n.h,Br.h,e),s=yr($n.s,Br.s,e),r=yr($n.l,Br.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Di=new Vt;Vt.NAMES=$h;class Qd extends $i{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const fn=new E,On=new E,to=new E,Bn=new E,Ps=new E,Ds=new E,dc=new E,eo=new E,io=new E,no=new E,so=new ni,ro=new ni,ao=new ni;class an{constructor(t=new E,e=new E,i=new E){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),fn.subVectors(t,e),s.cross(fn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){fn.subVectors(s,e),On.subVectors(i,e),to.subVectors(t,e);const a=fn.dot(fn),o=fn.dot(On),l=fn.dot(to),c=On.dot(On),h=On.dot(to),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Bn)===null?!1:Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,Bn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Bn.x),l.addScaledVector(a,Bn.y),l.addScaledVector(o,Bn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return so.setScalar(0),ro.setScalar(0),ao.setScalar(0),so.fromBufferAttribute(t,e),ro.fromBufferAttribute(t,i),ao.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(so,r.x),a.addScaledVector(ro,r.y),a.addScaledVector(ao,r.z),a}static isFrontFacing(t,e,i,s){return fn.subVectors(i,e),On.subVectors(t,e),fn.cross(On).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return fn.subVectors(this.c,this.b),On.subVectors(this.a,this.b),fn.cross(On).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return an.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return an.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return an.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return an.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return an.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let a,o;Ps.subVectors(s,i),Ds.subVectors(r,i),eo.subVectors(t,i);const l=Ps.dot(eo),c=Ds.dot(eo);if(l<=0&&c<=0)return e.copy(i);io.subVectors(t,s);const h=Ps.dot(io),u=Ds.dot(io);if(h>=0&&u<=h)return e.copy(s);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(Ps,a);no.subVectors(t,r);const d=Ps.dot(no),p=Ds.dot(no);if(p>=0&&d<=p)return e.copy(r);const x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(Ds,o);const m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return dc.subVectors(r,s),o=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(dc,o);const g=1/(m+x+f);return a=x*g,o=f*g,e.copy(i).addScaledVector(Ps,a).addScaledVector(Ds,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class tr{constructor(t=new E(1/0,1/0,1/0),e=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(pn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(pn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=pn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,pn):pn.fromBufferAttribute(r,a),pn.applyMatrix4(t.matrixWorld),this.expandByPoint(pn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),zr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),zr.copy(i.boundingBox)),zr.applyMatrix4(t.matrixWorld),this.union(zr)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,pn),pn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(rr),Gr.subVectors(this.max,rr),Ls.subVectors(t.a,rr),Is.subVectors(t.b,rr),Fs.subVectors(t.c,rr),Kn.subVectors(Is,Ls),Jn.subVectors(Fs,Is),ds.subVectors(Ls,Fs);let e=[0,-Kn.z,Kn.y,0,-Jn.z,Jn.y,0,-ds.z,ds.y,Kn.z,0,-Kn.x,Jn.z,0,-Jn.x,ds.z,0,-ds.x,-Kn.y,Kn.x,0,-Jn.y,Jn.x,0,-ds.y,ds.x,0];return!oo(e,Ls,Is,Fs,Gr)||(e=[1,0,0,0,1,0,0,0,1],!oo(e,Ls,Is,Fs,Gr))?!1:(Hr.crossVectors(Kn,Jn),e=[Hr.x,Hr.y,Hr.z],oo(e,Ls,Is,Fs,Gr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,pn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(pn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(zn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const zn=[new E,new E,new E,new E,new E,new E,new E,new E],pn=new E,zr=new tr,Ls=new E,Is=new E,Fs=new E,Kn=new E,Jn=new E,ds=new E,rr=new E,Gr=new E,Hr=new E,fs=new E;function oo(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){fs.fromArray(n,r);const o=s.x*Math.abs(fs.x)+s.y*Math.abs(fs.y)+s.z*Math.abs(fs.z),l=t.dot(fs),c=e.dot(fs),h=i.dot(fs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const ui=new E,Vr=new At;let jd=0;class ai extends Ms{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:jd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Xh,this.updateRanges=[],this.gpuType=En,this.version=0,this._normalizationScale=t!==void 0?ka(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Vr.fromBufferAttribute(this,e),Vr.applyMatrix3(t),this.setXY(e,Vr.x,Vr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ui.fromBufferAttribute(this,e),ui.applyMatrix3(t),this.setXYZ(e,ui.x,ui.y,ui.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ui.fromBufferAttribute(this,e),ui.applyMatrix4(t),this.setXYZ(e,ui.x,ui.y,ui.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ui.fromBufferAttribute(this,e),ui.applyNormalMatrix(t),this.setXYZ(e,ui.x,ui.y,ui.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ui.fromBufferAttribute(this,e),ui.transformDirection(t),this.setXYZ(e,ui.x,ui.y,ui.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Pl(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Dl(t,this.array)}}class Kh extends ai{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Jh extends ai{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Oe extends ai{constructor(t,e,i){super(new Float32Array(t),e,i)}}const tf=new tr,ar=new E,lo=new E;class Fl{constructor(t=new E,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):tf.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ar.subVectors(t,this.center);const e=ar.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(ar,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(lo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ar.copy(t.center).add(lo)),this.expandByPoint(ar.copy(t.center).sub(lo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let ef=0;const nn=new Ye,co=new $i,Us=new E,ji=new tr,or=new tr,bi=new E;class di extends Ms{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ef++}),this.uuid=qn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(yd(t)?Jh:Kh)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new ue().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return nn.makeRotationFromQuaternion(t),this.applyMatrix4(nn),this}rotateX(t){return nn.makeRotationX(t),this.applyMatrix4(nn),this}rotateY(t){return nn.makeRotationY(t),this.applyMatrix4(nn),this}rotateZ(t){return nn.makeRotationZ(t),this.applyMatrix4(nn),this}translate(t,e,i){return nn.makeTranslation(t,e,i),this.applyMatrix4(nn),this}scale(t,e,i){return nn.makeScale(t,e,i),this.applyMatrix4(nn),this}lookAt(t){return co.lookAt(t),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Us).negate(),this.translate(Us.x,Us.y,Us.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Oe(i,3))}else{const i=Math.min(t.length,e.count);for(let s=0;s<i;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&se("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];ji.setFromBufferAttribute(r),this.morphTargetsRelative?(bi.addVectors(this.boundingBox.min,ji.min),this.boundingBox.expandByPoint(bi),bi.addVectors(this.boundingBox.max,ji.max),this.boundingBox.expandByPoint(bi)):(this.boundingBox.expandByPoint(ji.min),this.boundingBox.expandByPoint(ji.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Re('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Fl);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(t){const i=this.boundingSphere.center;if(ji.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];or.setFromBufferAttribute(o),this.morphTargetsRelative?(bi.addVectors(ji.min,or.min),ji.expandByPoint(bi),bi.addVectors(ji.max,or.max),ji.expandByPoint(bi)):(ji.expandByPoint(or.min),ji.expandByPoint(or.max))}ji.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)bi.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(bi));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)bi.fromBufferAttribute(o,c),l&&(Us.fromBufferAttribute(t,c),bi.add(Us)),s=Math.max(s,i.distanceToSquared(bi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Re('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Re("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,s=e.normal,r=e.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ai(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new E,l[I]=new E;const h=new E,u=new E,f=new E,d=new At,p=new At,x=new At,m=new E,g=new E;function y(I,L,N){c[I]=c[L]=c[N]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,L),f.fromBufferAttribute(i,N),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,L),x.fromBufferAttribute(r,N),u.sub(h),f.sub(h),p.sub(d),x.sub(d);const U=1/(p.x*x.y-x.x*p.y);isFinite(U)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(U),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(U),o[I].add(m),o[L].add(m),o[N].add(m),l[I].add(g),l[L].add(g),l[N].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let I=0,L=b.length;I<L;++I){const N=b[I],U=N.start,z=N.count;for(let P=U,Y=U+z;P<Y;P+=3)y(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const _=new E,T=new E,A=new E,v=new E;function M(I){A.fromBufferAttribute(s,I),v.copy(A);const L=o[I];_.copy(L),_.sub(A.multiplyScalar(A.dot(L))).normalize(),T.crossVectors(v,L);const U=T.dot(l[I])<0?-1:1;a.setXYZW(I,_.x,_.y,_.z,U)}for(let I=0,L=i.count;I<L;++I)c[I]&&M(I);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ai(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);const s=new E,r=new E,a=new E,o=new E,l=new E,c=new E,h=new E,u=new E;if(t)for(let f=0,d=t.count;f<d;f+=3){const p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)bi.fromBufferAttribute(t,e),bi.normalize(),t.setXYZ(e,bi.x,bi.y,bi.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let d=0,p=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new ai(f,h,u)}if(this.index===null)return se("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new di,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,i);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class nf{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Xh,this.updateRanges=[],this.version=0,this.uuid=qn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=fc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=fc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function fc(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=qn()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}const Oi=new E;class Fa{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s,this._normalizationScale=t!==void 0?ka(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Oi.fromBufferAttribute(this,e),Oi.applyMatrix4(t),this.setXYZ(e,Oi.x,Oi.y,Oi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Oi.fromBufferAttribute(this,e),Oi.applyNormalMatrix(t),this.setXYZ(e,Oi.x,Oi.y,Oi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Oi.fromBufferAttribute(this,e),Oi.transformDirection(t),this.setXYZ(e,Oi.x,Oi.y,Oi.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Ia("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new ai(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Fa(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Ia("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Pl(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Dl(t,this.data.array)}}const ho=new E,sf=new E,rf=new ue;class ts{constructor(t=new E(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=ho.subVectors(i,e).cross(sf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const s=t.delta(ho),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||rf.getNormalMatrix(t),s=this.coplanarPoint(ho).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let af=0;class Ir extends Ms{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=qn(),this.name="",this.type="Material",this.blending=vr,this.side=os,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wh,this.blendDst=Ah,this.blendEquation=Ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Vt(0,0,0),this.blendAlpha=0,this.depthFunc=Tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=fd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ya,this.stencilZFail=Ya,this.stencilZPass=Ya,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){se(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){se(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Vt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ts().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new At().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new At().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class pr extends Ir{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Vt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ns;const lr=new E,ks=new E,Os=new E,Bs=new At,cr=new At,Qh=new Ye,Wr=new E,hr=new E,Xr=new E,pc=new At,uo=new At,mc=new At;class Yr extends $i{constructor(t=new pr){if(super(),this.isSprite=!0,this.type="Sprite",Ns===void 0){Ns=new di;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new nf(e,5);Ns.setIndex([0,1,2,0,2,3]),Ns.setAttribute("position",new Fa(i,3,0,!1)),Ns.setAttribute("uv",new Fa(i,2,3,!1))}this.geometry=Ns,this.material=t,this.center=new At(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Re('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ks.setFromMatrixScale(this.matrixWorld),Qh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Os.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ks.multiplyScalar(-Os.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const a=this.center;qr(Wr.set(-.5,-.5,0),Os,a,ks,s,r),qr(hr.set(.5,-.5,0),Os,a,ks,s,r),qr(Xr.set(.5,.5,0),Os,a,ks,s,r),pc.set(0,0),uo.set(1,0),mc.set(1,1);let o=t.ray.intersectTriangle(Wr,hr,Xr,!1,lr);if(o===null&&(qr(hr.set(-.5,.5,0),Os,a,ks,s,r),uo.set(0,1),o=t.ray.intersectTriangle(Wr,Xr,hr,!1,lr),o===null))return;const l=t.ray.origin.distanceTo(lr);l<t.near||l>t.far||e.push({distance:l,point:lr.clone(),uv:an.getInterpolation(lr,Wr,hr,Xr,pc,uo,mc,new At),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function qr(n,t,e,i,s,r){Bs.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(cr.x=r*Bs.x-s*Bs.y,cr.y=s*Bs.x+r*Bs.y):cr.copy(Bs),n.copy(t),n.x+=cr.x,n.y+=cr.y,n.applyMatrix4(Qh)}const Gn=new E,fo=new E,Zr=new E,$r=new E;class jh{constructor(t=new E,e=new E(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){fo.copy(t).add(e).multiplyScalar(.5),Zr.copy(e).sub(t).normalize(),$r.copy(this.origin).sub(fo);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Zr),o=$r.dot(this.direction),l=-$r.dot(Zr),c=$r.lengthSq(),h=Math.abs(1-a*a);let u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){const x=1/h;u*=x,f*=x,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(fo).addScaledVector(Zr,f),d}intersectSphere(t,e){if(t.radius<0)return null;Gn.subVectors(t.center,this.origin);const i=Gn.dot(this.direction),s=Gn.dot(Gn)-i*i,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,i,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,f=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,m=e.z-a.z,g=i.x-a.x,y=i.y-a.y,b=i.z-a.z,_=Math.abs(l),T=Math.abs(c),A=Math.abs(h);let v,M,I,L,N,U,z,P,Y,J,O,Q;if(_>=T&&_>=A?(I=l,U=u,Y=p,Q=g,l>=0?(v=c,M=h,L=f,N=d,z=x,P=m,J=y,O=b):(v=h,M=c,L=d,N=f,z=m,P=x,J=b,O=y)):T>=A?(I=c,U=f,Y=x,Q=y,c>=0?(v=h,M=l,L=d,N=u,z=m,P=p,J=b,O=g):(v=l,M=h,L=u,N=d,z=p,P=m,J=g,O=b)):(I=h,U=d,Y=m,Q=b,h>=0?(v=l,M=c,L=u,N=f,z=p,P=x,J=g,O=y):(v=c,M=l,L=f,N=u,z=x,P=p,J=y,O=g)),I===0)return null;const G=v/I,H=M/I,K=1/I,ft=L-G*U,Gt=N-H*U,Z=z-G*Y,pt=P-H*Y,bt=J-G*Q,It=O-H*Q,wt=bt*pt-It*Z,Yt=ft*It-Gt*bt,Ee=Z*Gt-pt*ft;if(s){if(wt<0||Yt<0||Ee<0)return null}else if((wt<0||Yt<0||Ee<0)&&(wt>0||Yt>0||Ee>0))return null;const Et=wt+Yt+Ee;if(Et===0)return null;const pe=K*(wt*U+Yt*Y+Ee*Q);return(Et>0?pe<0:pe>0)?null:this.at(pe/Et,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Jt extends Ir{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=Th,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const gc=new Ye,ps=new jh,Kr=new Fl,vc=new E,Jr=new E,Qr=new E,jr=new E,po=new E,ta=new E,xc=new E,ea=new E;class Pt extends $i{constructor(t=new di,e=new Jt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){ta.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(po.fromBufferAttribute(u,t),a?ta.addScaledVector(po,h):ta.addScaledVector(po.sub(e),h))}e.add(ta)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Kr.copy(i.boundingSphere),Kr.applyMatrix4(r),ps.copy(t.ray).recast(t.near),!(Kr.containsPoint(ps.origin)===!1&&(ps.intersectSphere(Kr,vc)===null||ps.origin.distanceToSquared(vc)>(t.far-t.near)**2))&&(gc.copy(r).invert(),ps.copy(t.ray).applyMatrix4(gc),!(i.boundingBox!==null&&ps.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ps)))}_computeIntersections(t,e,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){const m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),b=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,T=b;_<T;_+=3){const A=o.getX(_),v=o.getX(_+1),M=o.getX(_+2);s=ia(this,g,t,i,c,h,u,A,v,M),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){const y=o.getX(m),b=o.getX(m+1),_=o.getX(m+2);s=ia(this,a,t,i,c,h,u,y,b,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){const m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),b=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,T=b;_<T;_+=3){const A=_,v=_+1,M=_+2;s=ia(this,g,t,i,c,h,u,A,v,M),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){const y=m,b=m+1,_=m+2;s=ia(this,a,t,i,c,h,u,y,b,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function of(n,t,e,i,s,r,a,o){let l;if(t.side===Zi?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===os,o),l===null)return null;ea.copy(o),ea.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(ea);return c<e.near||c>e.far?null:{distance:c,point:ea.clone(),object:n}}function ia(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,Jr),n.getVertexPosition(l,Qr),n.getVertexPosition(c,jr);const h=of(n,t,e,i,Jr,Qr,jr,xc);if(h){const u=new E;an.getBarycoord(xc,Jr,Qr,jr,u),s&&(h.uv=an.getInterpolatedAttribute(s,o,l,c,u,new At)),r&&(h.uv1=an.getInterpolatedAttribute(r,o,l,c,u,new At)),a&&(h.normal=an.getInterpolatedAttribute(a,o,l,c,u,new E),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new E,materialIndex:0};an.getNormal(Jr,Qr,jr,f.normal),h.face=f,h.barycoord=u}return h}class lf extends Ii{constructor(t=null,e=1,i=1,s,r,a,o,l,c=Ti,h=Ti,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const ms=new Fl,cf=new At(.5,.5),na=new E;class Ua{constructor(t=new ts,e=new ts,i=new ts,s=new ts,r=new ts,a=new ts){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=xn,i=!1){const s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],y=r[12],b=r[13],_=r[14],T=r[15];if(s[0].setComponents(c-a,d-h,g-p,T-y).normalize(),s[1].setComponents(c+a,d+h,g+p,T+y).normalize(),s[2].setComponents(c+o,d+u,g+x,T+b).normalize(),s[3].setComponents(c-o,d-u,g-x,T-b).normalize(),i)s[4].setComponents(l,f,m,_).normalize(),s[5].setComponents(c-l,d-f,g-m,T-_).normalize();else if(s[4].setComponents(c-l,d-f,g-m,T-_).normalize(),e===xn)s[5].setComponents(c+l,d+f,g+m,T+_).normalize();else if(e===Da)s[5].setComponents(l,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ms.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ms.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ms)}intersectsSprite(t){ms.center.set(0,0,0);const e=cf.distanceTo(t.center);return ms.radius=.7071067811865476+e,ms.applyMatrix4(t.matrixWorld),this.intersectsSphere(ms)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(na.x=s.normal.x>0?t.max.x:t.min.x,na.y=s.normal.y>0?t.max.y:t.min.y,na.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(na)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const yc=new Ye;class Ul{constructor(){this.coordinateSystem=xn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];yc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Ua),i[s].setFromProjectionMatrix(yc,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ua),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new Ul().copy(this)}}class tu extends Ii{constructor(t=[],e=$s,i,s,r,a,o,l,c,h){super(t,e,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Oa extends Ii{constructor(t,e,i,s,r,a,o,l,c){super(t,e,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Js extends Ii{constructor(t,e,i=Pn,s,r,a,o=Ti,l=Ti,c,h=ls,u=1){if(h!==ls&&h!==ss)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ll(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class eu extends Js{constructor(t,e=Pn,i=$s,s,r,a=Ti,o=Ti,l,c=ls){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class iu extends Ii{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class on extends di{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,d=0;p("z","y","x",-1,-1,i,e,t,a,r,0),p("z","y","x",1,-1,i,e,-t,a,r,1),p("x","z","y",1,1,t,i,e,s,a,2),p("x","z","y",1,-1,t,i,-e,s,a,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Oe(c,3)),this.setAttribute("normal",new Oe(h,3)),this.setAttribute("uv",new Oe(u,2));function p(x,m,g,y,b,_,T,A,v,M,I){const L=_/v,N=T/M,U=_/2,z=T/2,P=A/2,Y=v+1,J=M+1;let O=0,Q=0;const G=new E;for(let H=0;H<J;H++){const K=H*N-z;for(let ft=0;ft<Y;ft++){const Gt=ft*L-U;G[x]=Gt*y,G[m]=K*b,G[g]=P,c.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[g]=A>0?1:-1,h.push(G.x,G.y,G.z),u.push(ft/v),u.push(1-H/M),O+=1}}for(let H=0;H<M;H++)for(let K=0;K<v;K++){const ft=f+K+Y*H,Gt=f+K+Y*(H+1),Z=f+(K+1)+Y*(H+1),pt=f+(K+1)+Y*H;l.push(ft,Gt,pt),l.push(Gt,Z,pt),Q+=6}o.addGroup(d,Q,I),d+=Q,f+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new on(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class rs extends di{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new E,h=new At;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=i+u/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Oe(a,3)),this.setAttribute("normal",new Oe(o,3)),this.setAttribute("uv",new Oe(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new rs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Li extends di{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],f=[],d=[];let p=0;const x=[],m=i/2;let g=0;y(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Oe(u,3)),this.setAttribute("normal",new Oe(f,3)),this.setAttribute("uv",new Oe(d,2));function y(){const _=new E,T=new E;let A=0;const v=(e-t)/i;for(let M=0;M<=r;M++){const I=[],L=M/r,N=L*(e-t)+t;for(let U=0;U<=s;U++){const z=U/s,P=z*l+o,Y=Math.sin(P),J=Math.cos(P);T.x=N*Y,T.y=-L*i+m,T.z=N*J,u.push(T.x,T.y,T.z),_.set(Y,v,J).normalize(),f.push(_.x,_.y,_.z),d.push(z,1-L),I.push(p++)}x.push(I)}for(let M=0;M<s;M++)for(let I=0;I<r;I++){const L=x[I][M],N=x[I+1][M],U=x[I+1][M+1],z=x[I][M+1];(t>0||I!==0)&&(h.push(L,N,z),A+=3),(e>0||I!==r-1)&&(h.push(N,U,z),A+=3)}c.addGroup(g,A,0),g+=A}function b(_){const T=p,A=new At,v=new E;let M=0;const I=_===!0?t:e,L=_===!0?1:-1;for(let U=1;U<=s;U++)u.push(0,m*L,0),f.push(0,L,0),d.push(.5,.5),p++;const N=p;for(let U=0;U<=s;U++){const P=U/s*l+o,Y=Math.cos(P),J=Math.sin(P);v.x=I*J,v.y=m*L,v.z=I*Y,u.push(v.x,v.y,v.z),f.push(0,L,0),A.x=Y*.5+.5,A.y=J*.5*L+.5,d.push(A.x,A.y),p++}for(let U=0;U<s;U++){const z=T+U,P=N+U;_===!0?h.push(P,P+1,z):h.push(P+1,P,z),M+=3}c.addGroup(g,M,_===!0?1:2),g+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Li(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Nl extends Li{constructor(t=1,e=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Nl(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class In{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){se("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let s=0;const r=i.length;let a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);const h=i[s],f=i[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new At:new E);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new E,s=[],r=[],a=[],o=new E,l=new Ye;for(let d=0;d<=t;d++){const p=d/t;s[d]=this.getTangentAt(p,new E)}r[0]=new E,a[0]=new E;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(Me(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Me(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class kl extends In{constructor(t=0,e=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new At){const i=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class hf extends kl{constructor(t,e,i,s,r,a){super(t,e,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Ol(){let n=0,t=0,e=0,i=0;function s(r,a,o,l){n=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){const a=r*r,o=a*r;return n+t*r+e*a+i*o}}}const _c=new E,Mc=new E,mo=new Ol,go=new Ol,vo=new Ol;class mn extends In{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new E){const i=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Mc.subVectors(s[0],s[1]).add(s[0]),c=Mc);const u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(_c.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=_c),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),mo.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,m),go.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,m),vo.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(mo.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),go.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),vo.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(mo.calc(l),go.calc(l),vo.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new E().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Sc(n,t,e,i,s){const r=(i-t)*.5,a=(s-e)*.5,o=n*n,l=n*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*n+e}function uf(n,t){const e=1-n;return e*e*t}function df(n,t){return 2*(1-n)*n*t}function ff(n,t){return n*n*t}function _r(n,t,e,i){return uf(n,t)+df(n,e)+ff(n,i)}function pf(n,t){const e=1-n;return e*e*e*t}function mf(n,t){const e=1-n;return 3*e*e*n*t}function gf(n,t){return 3*(1-n)*n*n*t}function vf(n,t){return n*n*n*t}function Mr(n,t,e,i,s){return pf(n,t)+mf(n,e)+gf(n,i)+vf(n,s)}class nu extends In{constructor(t=new At,e=new At,i=new At,s=new At){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new At){const i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Mr(t,s.x,r.x,a.x,o.x),Mr(t,s.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class xf extends In{constructor(t=new E,e=new E,i=new E,s=new E){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new E){const i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Mr(t,s.x,r.x,a.x,o.x),Mr(t,s.y,r.y,a.y,o.y),Mr(t,s.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class su extends In{constructor(t=new At,e=new At){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new At){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new At){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class yf extends In{constructor(t=new E,e=new E){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new E){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new E){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ru extends In{constructor(t=new At,e=new At,i=new At){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new At){const i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(_r(t,s.x,r.x,a.x),_r(t,s.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class au extends In{constructor(t=new E,e=new E,i=new E){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new E){const i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(_r(t,s.x,r.x,a.x),_r(t,s.y,r.y,a.y),_r(t,s.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Bl extends In{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new At){const i=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(Sc(o,l.x,c.x,h.x,u.x),Sc(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new At().fromArray(s))}return this}}var dl=Object.freeze({__proto__:null,ArcCurve:hf,CatmullRomCurve3:mn,CubicBezierCurve:nu,CubicBezierCurve3:xf,EllipseCurve:kl,LineCurve:su,LineCurve3:yf,QuadraticBezierCurve:ru,QuadraticBezierCurve3:au,SplineCurve:Bl});class _f extends In{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new dl[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new dl[s.type]().fromJSON(s))}return this.cacheLengths=null,this}}class bc extends _f{constructor(t){super(),this.type="Path",this.currentPoint=new At,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new su(this.currentPoint.clone(),new At(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new ru(this.currentPoint.clone(),new At(t,e),new At(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,a){const o=new nu(this.currentPoint.clone(),new At(t,e),new At(i,s),new At(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Bl(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,s,r,a),this}absarc(t,e,i,s,r,a){return this.absellipse(t,e,i,i,s,r,a),this}ellipse(t,e,i,s,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,s,r,a,o,l),this}absellipse(t,e,i,s,r,a,o,l){const c=new kl(t,e,i,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class vs extends bc{constructor(t){super(t),this.uuid=qn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new bc().fromJSON(s))}return this}}function Mf(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=ou(n,0,s,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Tf(n,t,r,e)),n.length>80*e){o=n[0],l=n[1];let h=o,u=l;for(let f=e;f<s;f+=e){const d=n[f],p=n[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Pr(r,a,e,o,l,c,0),a}function ou(n,t,e,i,s){let r;if(s===kf(n,t,e,i)>0)for(let a=t;a<e;a+=i)r=wc(a/i|0,n[a],n[a+1],r);else for(let a=e-i;a>=t;a-=i)r=wc(a/i|0,n[a],n[a+1],r);return r&&Qs(r,r.next)&&(Lr(r),r=r.next),r}function _s(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Qs(e,e.next)||ri(e.prev,e,e.next)===0)){if(Lr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Pr(n,t,e,i,s,r,a){if(!n)return;!a&&r&&Df(n,i,s,r);let o=n;for(;n.prev!==n.next;){const l=n.prev,c=n.next;if(r?bf(n,i,s,r):Sf(n)){t.push(l.i,n.i,c.i),Lr(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=wf(_s(n),t),Pr(n,t,e,i,s,r,2)):a===2&&Af(n,t,e,i,s,r):Pr(_s(n),t,e,i,s,r,1);break}}}function Sf(n){const t=n.prev,e=n,i=n.next;if(ri(t,e,i)>=0)return!1;const s=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(s,r,a),u=Math.min(o,l,c),f=Math.max(s,r,a),d=Math.max(o,l,c);let p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&mr(s,o,r,l,a,c,p.x,p.y)&&ri(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function bf(n,t,e,i){const s=n.prev,r=n,a=n.next;if(ri(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),x=Math.max(o,l,c),m=Math.max(h,u,f),g=fl(d,p,t,e,i),y=fl(x,m,t,e,i);let b=n.prevZ,_=n.nextZ;for(;b&&b.z>=g&&_&&_.z<=y;){if(b.x>=d&&b.x<=x&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&mr(o,h,l,u,c,f,b.x,b.y)&&ri(b.prev,b,b.next)>=0||(b=b.prevZ,_.x>=d&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==a&&mr(o,h,l,u,c,f,_.x,_.y)&&ri(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;b&&b.z>=g;){if(b.x>=d&&b.x<=x&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&mr(o,h,l,u,c,f,b.x,b.y)&&ri(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;_&&_.z<=y;){if(_.x>=d&&_.x<=x&&_.y>=p&&_.y<=m&&_!==s&&_!==a&&mr(o,h,l,u,c,f,_.x,_.y)&&ri(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function wf(n,t){let e=n;do{const i=e.prev,s=e.next.next;!Qs(i,s)&&cu(i,e,e.next,s)&&Dr(i,s)&&Dr(s,i)&&(t.push(i.i,e.i,s.i),Lr(e),Lr(e.next),e=n=s),e=e.next}while(e!==n);return _s(e)}function Af(n,t,e,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Ff(a,o)){let l=hu(a,o);a=_s(a,a.next),l=_s(l,l.next),Pr(a,t,e,i,s,r,0),Pr(l,t,e,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Tf(n,t,e,i){const s=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*i,l=r<a-1?t[r+1]*i:n.length,c=ou(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(If(c))}s.sort(Ef);for(let r=0;r<s.length;r++)e=Cf(s[r],e);return e}function Ef(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Cf(n,t){const e=Rf(n,t);if(!e)return t;const i=hu(e,n);return _s(i,i.next),_s(e,e.next)}function Rf(n,t){let e=t;const i=n.x,s=n.y;let r=-1/0,a;if(Qs(n,e))return e;do{if(Qs(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&lu(s<c?i:r,s,l,c,s<c?r:i,s,e.x,e.y)){const u=Math.abs(s-e.y)/(i-e.x);Dr(e,n)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Pf(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Pf(n,t){return ri(n.prev,n,t.prev)<0&&ri(t.next,n,n.next)<0}function Df(n,t,e,i){let s=n;do s.z===0&&(s.z=fl(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Lf(s)}function Lf(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,e*=2}while(t>1);return n}function fl(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function If(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function lu(n,t,e,i,s,r,a,o){return(s-a)*(t-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(i-o)}function mr(n,t,e,i,s,r,a,o){return!(n===a&&t===o)&&lu(n,t,e,i,s,r,a,o)}function Ff(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Uf(n,t)&&(Dr(n,t)&&Dr(t,n)&&Nf(n,t)&&(ri(n.prev,n,t.prev)||ri(n,t.prev,t))||Qs(n,t)&&ri(n.prev,n,n.next)>0&&ri(t.prev,t,t.next)>0)}function ri(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Qs(n,t){return n.x===t.x&&n.y===t.y}function cu(n,t,e,i){const s=ra(ri(n,t,e)),r=ra(ri(n,t,i)),a=ra(ri(e,i,n)),o=ra(ri(e,i,t));return!!(s!==r&&a!==o||s===0&&sa(n,e,t)||r===0&&sa(n,i,t)||a===0&&sa(e,n,i)||o===0&&sa(e,t,i))}function sa(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function ra(n){return n>0?1:n<0?-1:0}function Uf(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&cu(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Dr(n,t){return ri(n.prev,n,n.next)<0?ri(n,t,n.next)>=0&&ri(n,n.prev,t)>=0:ri(n,t,n.prev)<0||ri(n,n.next,t)<0}function Nf(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function hu(n,t){const e=pl(n.i,n.x,n.y),i=pl(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function wc(n,t,e,i){const s=pl(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Lr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function pl(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function kf(n,t,e,i){let s=0;for(let r=t,a=e-i;r<e;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}class Of{static triangulate(t,e,i=2){return Mf(t,e,i)}}class Sr{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Sr.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];Ac(t),Tc(i,t);let a=t.length;e.forEach(Ac);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Tc(i,e[l]);const o=Of.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Ac(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Tc(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class br extends di{constructor(t=[new At(0,-.5),new At(.5,0),new At(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=Me(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new E,f=new At,d=new E,p=new E,x=new E;let m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=e;y++){const b=i+y*h*s,_=Math.sin(b),T=Math.cos(b);for(let A=0;A<=t.length-1;A++){u.x=t[A].x*_,u.y=t[A].y,u.z=t[A].x*T,a.push(u.x,u.y,u.z),f.x=y/e,f.y=A/(t.length-1),o.push(f.x,f.y);const v=l[3*A+0]*_,M=l[3*A+1],I=l[3*A+0]*T;c.push(v,M,I)}}for(let y=0;y<e;y++)for(let b=0;b<t.length-1;b++){const _=b+y*t.length,T=_,A=_+t.length,v=_+t.length+1,M=_+1;r.push(T,A,M),r.push(v,M,A)}this.setIndex(r),this.setAttribute("position",new Oe(a,3)),this.setAttribute("uv",new Oe(o,2)),this.setAttribute("normal",new Oe(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new br(t.points,t.segments,t.phiStart,t.phiLength)}}class as extends di{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=t/o,f=e/l,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){const y=g*f-a;for(let b=0;b<c;b++){const _=b*u-r;p.push(_,-y,0),x.push(0,0,1),m.push(b/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){const b=y+c*g,_=y+c*(g+1),T=y+1+c*(g+1),A=y+1+c*g;d.push(b,_,A),d.push(_,T,A)}this.setIndex(d),this.setAttribute("position",new Oe(p,3)),this.setAttribute("normal",new Oe(x,3)),this.setAttribute("uv",new Oe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new as(t.width,t.height,t.widthSegments,t.heightSegments)}}class es extends di{constructor(t=new vs([new At(0,.5),new At(-.5,-.5),new At(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Oe(s,3)),this.setAttribute("normal",new Oe(r,3)),this.setAttribute("uv",new Oe(a,2));function c(h){const u=s.length/3,f=h.extractPoints(e);let d=f.shape;const p=f.holes;Sr.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){const y=p[m];Sr.isClockWise(y)===!0&&(p[m]=y.reverse())}const x=Sr.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){const y=p[m];d=d.concat(y)}for(let m=0,g=d.length;m<g;m++){const y=d[m];s.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let m=0,g=x.length;m<g;m++){const y=x[m],b=y[0]+u,_=y[1]+u,T=y[2]+u;i.push(b,_,T),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Bf(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const a=e[t.shapes[s]];i.push(a)}return new es(i,t.curveSegments)}}function Bf(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class ke extends di{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new E,f=new E,d=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const y=[],b=g/i,_=a+b*o,T=t*Math.cos(_),A=Math.sqrt(t*t-T*T);let v=0;g===0&&a===0?v=.5/e:g===i&&l===Math.PI&&(v=-.5/e);for(let M=0;M<=e;M++){const I=M/e,L=s+I*r;u.x=-A*Math.cos(L),u.y=T,u.z=A*Math.sin(L),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(I+v,1-b),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<e;y++){const b=h[g][y+1],_=h[g][y],T=h[g+1][y],A=h[g+1][y+1];(g!==0||a>0)&&d.push(b,_,A),(g!==i-1||l<Math.PI)&&d.push(_,T,A)}this.setIndex(d),this.setAttribute("position",new Oe(p,3)),this.setAttribute("normal",new Oe(x,3)),this.setAttribute("uv",new Oe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ke(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class An extends di{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);const l=[],c=[],h=[],u=[],f=new E,d=new E,p=new E;for(let x=0;x<=i;x++){const m=a+x/i*o;for(let g=0;g<=s;g++){const y=g/s*r;d.x=(t+e*Math.cos(m))*Math.cos(y),d.y=(t+e*Math.cos(m))*Math.sin(y),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=s;m++){const g=(s+1)*x+m-1,y=(s+1)*(x-1)+m-1,b=(s+1)*(x-1)+m,_=(s+1)*x+m;l.push(g,y,_),l.push(y,b,_)}this.setIndex(l),this.setAttribute("position",new Oe(c,3)),this.setAttribute("normal",new Oe(h,3)),this.setAttribute("uv",new Oe(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Ys extends di{constructor(t=new au(new E(-1,-1,0),new E(-1,1,0),new E(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new E,l=new E,c=new At;let h=new E;const u=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Oe(u,3)),this.setAttribute("normal",new Oe(f,3)),this.setAttribute("uv",new Oe(d,2));function x(){for(let b=0;b<e;b++)m(b);m(r===!1?e:0),y(),g()}function m(b){h=t.getPointAt(b/e,h);const _=a.normals[b],T=a.binormals[b];for(let A=0;A<=s;A++){const v=A/s*Math.PI*2,M=Math.sin(v),I=-Math.cos(v);l.x=I*_.x+M*T.x,l.y=I*_.y+M*T.y,l.z=I*_.z+M*T.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function g(){for(let b=1;b<=e;b++)for(let _=1;_<=s;_++){const T=(s+1)*(b-1)+(_-1),A=(s+1)*b+(_-1),v=(s+1)*b+_,M=(s+1)*(b-1)+_;p.push(T,A,M),p.push(A,v,M)}}function y(){for(let b=0;b<=e;b++)for(let _=0;_<=s;_++)c.x=b/e,c.y=_/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Ys(new dl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function js(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];if(Ec(s))s.isRenderTargetTexture?(se("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Ec(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function zi(n){const t={};for(let e=0;e<n.length;e++){const i=js(n[e]);for(const s in i)t[s]=i[s]}return t}function Ec(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function zf(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function uu(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Te.workingColorSpace}const Gf={clone:js,merge:zi};var Hf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ln extends Ir{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hf,this.fragmentShader=Vf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=js(t.uniforms),this.uniformsGroups=zf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new Vt().setHex(s.value);break;case"v2":this.uniforms[i].value=new At().fromArray(s.value);break;case"v3":this.uniforms[i].value=new E().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ni().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ue().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Ye().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Wf extends Ln{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Xf extends Ir{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ud,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Yf extends Ir{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const aa=new E,oa=new Wn,Mn=new E;class du extends $i{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ye,this.projectionMatrix=new Ye,this.projectionMatrixInverse=new Ye,this.coordinateSystem=xn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(aa,oa,Mn),Mn.x===1&&Mn.y===1&&Mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aa,oa,Mn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(aa,oa,Mn),Mn.x===1&&Mn.y===1&&Mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aa,oa,Mn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Qn=new E,Cc=new At,Rc=new At;class vn extends du{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Rr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(xr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Rr*2*Math.atan(Math.tan(xr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z),Qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z)}getViewSize(t,e){return this.getViewBounds(t,Cc,Rc),e.subVectors(Rc,Cc)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(xr*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class qf extends du{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const zs=-90,Gs=1;class ml extends $i{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new vn(zs,Gs,t,e);s.layers=this.layers,this.add(s);const r=new vn(zs,Gs,t,e);r.layers=this.layers,this.add(r);const a=new vn(zs,Gs,t,e);a.layers=this.layers,this.add(a);const o=new vn(zs,Gs,t,e);o.layers=this.layers,this.add(o);const l=new vn(zs,Gs,t,e);l.layers=this.layers,this.add(l);const c=new vn(zs,Gs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===xn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Da)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class Zf extends vn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const Pc=new Ye;class $f{constructor(t,e,i=0,s=1/0){this.ray=new jh(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new Il,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Re("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Pc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pc),this}intersectObject(t,e=!0,i=[]){return gl(t,this,i,e),i.sort(Dc),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)gl(t[s],this,i,e);return i.sort(Dc),i}}function Dc(n,t){return n.distance-t.distance}function gl(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){const r=n.children;for(let a=0,o=r.length;a<o;a++)gl(r[a],t,e,!0)}}function Lc(n,t,e,i){const s=Kf(i);switch(e){case Bh:return n*t;case Gh:return n*t/s.components*s.byteLength;case Tl:return n*t/s.components*s.byteLength;case ys:return n*t*2/s.components*s.byteLength;case El:return n*t*2/s.components*s.byteLength;case zh:return n*t*3/s.components*s.byteLength;case Cn:return n*t*4/s.components*s.byteLength;case Cl:return n*t*4/s.components*s.byteLength;case xa:case ya:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case _a:case Ma:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ko:case Bo:return Math.max(n,16)*Math.max(t,8)/4;case No:case Oo:return Math.max(n,8)*Math.max(t,8)/2;case zo:case Go:case Vo:case Wo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ho:case Ea:case Xo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Yo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case qo:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Zo:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case $o:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ko:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Jo:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Qo:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case jo:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case tl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case el:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case il:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case nl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case sl:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case rl:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case al:case ol:case ll:return Math.ceil(n/4)*Math.ceil(t/4)*16;case cl:case hl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Ca:case ul:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Kf(n){switch(n){case rn:case Uh:return{byteLength:1,components:1};case Cr:case Nh:case Dn:return{byteLength:2,components:1};case wl:case Al:return{byteLength:2,components:4};case Pn:case bl:case En:return{byteLength:4,components:1};case kh:case Oh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Sl}}));typeof window<"u"&&(window.__THREE__?se("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Sl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function fu(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Jf(n){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){const p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){const x=u[d];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Qf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jf=`#ifdef USE_ALPHAHASH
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
#endif`,tp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ep=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ip=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,np=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,sp=`#ifdef USE_AOMAP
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
#endif`,rp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ap=`#ifdef USE_BATCHING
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
#endif`,op=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,lp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,hp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,up=`#ifdef USE_IRIDESCENCE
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
#endif`,dp=`#ifdef USE_BUMPMAP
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
#endif`,fp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,pp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,mp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,xp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_p=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Mp=`#define PI 3.141592653589793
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
} // validated`,Sp=`vec3 transformedNormal = objectNormal;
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
#endif`,bp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ap=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ep="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rp=`#ifdef USE_ENVMAP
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
#endif`,Pp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Dp=`#ifdef USE_ENVMAP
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
#endif`,Lp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ip=`#ifdef USE_ENVMAP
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
#endif`,Fp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Up=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Np=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Op=`#ifdef USE_GRADIENTMAP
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
}`,Bp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Vp=`#ifdef USE_ENVMAP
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
#endif`,Wp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zp=`PhysicalMaterial material;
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
#endif`,$p=`uniform sampler2D dfgLUT;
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
}`,Kp=`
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
#endif`,Jp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Qp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,jp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,t0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,e0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,i0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,s0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,r0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,a0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,o0=`#if defined( USE_POINTS_UV )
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
#endif`,l0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,c0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,h0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,u0=`#if defined( USE_MORPHCOLORS )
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
#endif`,d0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f0=`#ifdef USE_MORPHTARGETS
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
#endif`,p0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,m0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,g0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,v0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,y0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_0=`#ifdef USE_NORMALMAP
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
#endif`,M0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,S0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,b0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,w0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,A0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,T0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,E0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,C0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,R0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,P0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,D0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,I0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,F0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,U0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,N0=`float getShadowMask() {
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
}`,k0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,O0=`#ifdef USE_SKINNING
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
#endif`,B0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,z0=`#ifdef USE_SKINNING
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
#endif`,G0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,W0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,X0=`#ifdef USE_TRANSMISSION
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
#endif`,Y0=`#ifdef USE_TRANSMISSION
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
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,K0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const J0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Q0=`uniform sampler2D t2D;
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
}`,j0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tm=`uniform float backgroundBlurriness;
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
}`,em=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,im=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nm=`#include <common>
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
}`,sm=`#if DEPTH_PACKING == 3200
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
}`,rm=`#define DISTANCE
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
}`,am=`#define DISTANCE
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
}`,om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,lm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cm=`uniform float scale;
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
}`,hm=`uniform vec3 diffuse;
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
}`,um=`#include <common>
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
}`,dm=`uniform vec3 diffuse;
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
}`,fm=`#define LAMBERT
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
}`,pm=`#define LAMBERT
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
}`,mm=`#define MATCAP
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
}`,gm=`#define MATCAP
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
}`,vm=`#define NORMAL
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
}`,xm=`#define NORMAL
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
}`,ym=`#define PHONG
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
}`,_m=`#define PHONG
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
}`,Mm=`#define STANDARD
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
}`,Sm=`#define STANDARD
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
}`,bm=`#define TOON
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
}`,wm=`#define TOON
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
}`,Am=`uniform float size;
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
}`,Tm=`uniform vec3 diffuse;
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
}`,Em=`#include <common>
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
}`,Cm=`uniform vec3 color;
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
}`,Rm=`uniform float rotation;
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
}`,Pm=`uniform vec3 diffuse;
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
}`,_e={alphahash_fragment:Qf,alphahash_pars_fragment:jf,alphamap_fragment:tp,alphamap_pars_fragment:ep,alphatest_fragment:ip,alphatest_pars_fragment:np,aomap_fragment:sp,aomap_pars_fragment:rp,batching_pars_vertex:ap,batching_vertex:op,begin_vertex:lp,beginnormal_vertex:cp,bsdfs:hp,iridescence_fragment:up,bumpmap_pars_fragment:dp,clipping_planes_fragment:fp,clipping_planes_pars_fragment:pp,clipping_planes_pars_vertex:mp,clipping_planes_vertex:gp,color_fragment:vp,color_pars_fragment:xp,color_pars_vertex:yp,color_vertex:_p,common:Mp,defaultnormal_vertex:Sp,displacementmap_pars_vertex:bp,displacementmap_vertex:wp,emissivemap_fragment:Ap,emissivemap_pars_fragment:Tp,colorspace_fragment:Ep,colorspace_pars_fragment:Cp,envmap_fragment:Rp,envmap_common_pars_fragment:Pp,envmap_pars_fragment:Dp,envmap_pars_vertex:Lp,envmap_physical_pars_fragment:Vp,envmap_vertex:Ip,fog_vertex:Fp,fog_pars_vertex:Up,fog_fragment:Np,fog_pars_fragment:kp,gradientmap_pars_fragment:Op,lightmap_pars_fragment:Bp,lights_lambert_fragment:zp,lights_lambert_pars_fragment:Gp,lights_pars_begin:Hp,lights_toon_fragment:Wp,lights_toon_pars_fragment:Xp,lights_phong_fragment:Yp,lights_phong_pars_fragment:qp,lights_physical_fragment:Zp,lights_physical_pars_fragment:$p,lights_fragment_begin:Kp,lights_fragment_maps:Jp,lights_fragment_end:Qp,lightprobes_pars_fragment:jp,logdepthbuf_fragment:t0,logdepthbuf_pars_fragment:e0,logdepthbuf_pars_vertex:i0,logdepthbuf_vertex:n0,map_fragment:s0,map_pars_fragment:r0,map_particle_fragment:a0,map_particle_pars_fragment:o0,metalnessmap_fragment:l0,metalnessmap_pars_fragment:c0,morphinstance_vertex:h0,morphcolor_vertex:u0,morphnormal_vertex:d0,morphtarget_pars_vertex:f0,morphtarget_vertex:p0,normal_fragment_begin:m0,normal_fragment_maps:g0,normal_pars_fragment:v0,normal_pars_vertex:x0,normal_vertex:y0,normalmap_pars_fragment:_0,clearcoat_normal_fragment_begin:M0,clearcoat_normal_fragment_maps:S0,clearcoat_pars_fragment:b0,iridescence_pars_fragment:w0,opaque_fragment:A0,packing:T0,premultiplied_alpha_fragment:E0,project_vertex:C0,dithering_fragment:R0,dithering_pars_fragment:P0,roughnessmap_fragment:D0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:I0,shadowmap_pars_vertex:F0,shadowmap_vertex:U0,shadowmask_pars_fragment:N0,skinbase_vertex:k0,skinning_pars_vertex:O0,skinning_vertex:B0,skinnormal_vertex:z0,specularmap_fragment:G0,specularmap_pars_fragment:H0,tonemapping_fragment:V0,tonemapping_pars_fragment:W0,transmission_fragment:X0,transmission_pars_fragment:Y0,uv_pars_fragment:q0,uv_pars_vertex:Z0,uv_vertex:$0,worldpos_vertex:K0,background_vert:J0,background_frag:Q0,backgroundCube_vert:j0,backgroundCube_frag:tm,cube_vert:em,cube_frag:im,depth_vert:nm,depth_frag:sm,distance_vert:rm,distance_frag:am,equirect_vert:om,equirect_frag:lm,linedashed_vert:cm,linedashed_frag:hm,meshbasic_vert:um,meshbasic_frag:dm,meshlambert_vert:fm,meshlambert_frag:pm,meshmatcap_vert:mm,meshmatcap_frag:gm,meshnormal_vert:vm,meshnormal_frag:xm,meshphong_vert:ym,meshphong_frag:_m,meshphysical_vert:Mm,meshphysical_frag:Sm,meshtoon_vert:bm,meshtoon_frag:wm,points_vert:Am,points_frag:Tm,shadow_vert:Em,shadow_frag:Cm,sprite_vert:Rm,sprite_frag:Pm},Dt={common:{diffuse:{value:new Vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ue},alphaMap:{value:null},alphaMapTransform:{value:new ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ue}},envmap:{envMap:{value:null},envMapRotation:{value:new ue},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ue},normalScale:{value:new At(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ue},alphaTest:{value:0},uvTransform:{value:new ue}},sprite:{diffuse:{value:new Vt(16777215)},opacity:{value:1},center:{value:new At(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ue},alphaMap:{value:null},alphaMapTransform:{value:new ue},alphaTest:{value:0}}},Tn={basic:{uniforms:zi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.fog]),vertexShader:_e.meshbasic_vert,fragmentShader:_e.meshbasic_frag},lambert:{uniforms:zi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Vt(0)},envMapIntensity:{value:1}}]),vertexShader:_e.meshlambert_vert,fragmentShader:_e.meshlambert_frag},phong:{uniforms:zi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Vt(0)},specular:{value:new Vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:_e.meshphong_vert,fragmentShader:_e.meshphong_frag},standard:{uniforms:zi([Dt.common,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.roughnessmap,Dt.metalnessmap,Dt.fog,Dt.lights,{emissive:{value:new Vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag},toon:{uniforms:zi([Dt.common,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.gradientmap,Dt.fog,Dt.lights,{emissive:{value:new Vt(0)}}]),vertexShader:_e.meshtoon_vert,fragmentShader:_e.meshtoon_frag},matcap:{uniforms:zi([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,{matcap:{value:null}}]),vertexShader:_e.meshmatcap_vert,fragmentShader:_e.meshmatcap_frag},points:{uniforms:zi([Dt.points,Dt.fog]),vertexShader:_e.points_vert,fragmentShader:_e.points_frag},dashed:{uniforms:zi([Dt.common,Dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:_e.linedashed_vert,fragmentShader:_e.linedashed_frag},depth:{uniforms:zi([Dt.common,Dt.displacementmap]),vertexShader:_e.depth_vert,fragmentShader:_e.depth_frag},normal:{uniforms:zi([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,{opacity:{value:1}}]),vertexShader:_e.meshnormal_vert,fragmentShader:_e.meshnormal_frag},sprite:{uniforms:zi([Dt.sprite,Dt.fog]),vertexShader:_e.sprite_vert,fragmentShader:_e.sprite_frag},background:{uniforms:{uvTransform:{value:new ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:_e.background_vert,fragmentShader:_e.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ue}},vertexShader:_e.backgroundCube_vert,fragmentShader:_e.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:_e.cube_vert,fragmentShader:_e.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:_e.equirect_vert,fragmentShader:_e.equirect_frag},distance:{uniforms:zi([Dt.common,Dt.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:_e.distance_vert,fragmentShader:_e.distance_frag},shadow:{uniforms:zi([Dt.lights,Dt.fog,{color:{value:new Vt(0)},opacity:{value:1}}]),vertexShader:_e.shadow_vert,fragmentShader:_e.shadow_frag}};Tn.physical={uniforms:zi([Tn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ue},clearcoatNormalScale:{value:new At(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ue},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ue},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ue},sheen:{value:0},sheenColor:{value:new Vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ue},transmissionSamplerSize:{value:new At},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ue},attenuationDistance:{value:0},attenuationColor:{value:new Vt(0)},specularColor:{value:new Vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ue},anisotropyVector:{value:new At},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ue}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag};const la={r:0,b:0,g:0},Dm=new Ye,pu=new ue;pu.set(-1,0,0,0,1,0,0,0,1);function Lm(n,t,e,i,s,r){const a=new Vt(0);let o=s===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let b=y.isScene===!0?y.background:null;if(b&&b.isTexture){const _=y.backgroundBlurriness>0;b=t.get(b,_)}return b}function p(y){let b=!1;const _=d(y);_===null?m(a,o):_&&_.isColor&&(m(_,1),b=!0);const T=n.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(y,b){const _=d(b);_&&_.isCubeTexture?(c===void 0&&(c=new Pt(new on(1,1,1),new Ln({name:"BackgroundCubeMaterial",uniforms:js(Tn.backgroundCube.uniforms),vertexShader:Tn.backgroundCube.vertexShader,fragmentShader:Tn.backgroundCube.fragmentShader,side:Zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,A,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Dm.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(pu),c.material.toneMapped=Te.getTransfer(_.colorSpace)!==We,(h!==_||u!==_.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Pt(new as(2,2),new Ln({name:"BackgroundMaterial",uniforms:js(Tn.background.uniforms),vertexShader:Tn.background.vertexShader,fragmentShader:Tn.background.fragmentShader,side:os,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=Te.getTransfer(_.colorSpace)!==We,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,b){y.getRGB(la,uu(n)),e.buffers.color.setClear(la.r,la.g,la.b,b,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,b=1){a.set(y),o=b,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,m(a,o)},render:p,addToRenderList:x,dispose:g}}function Im(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null);let r=s,a=!1;function o(N,U,z,P,Y){let J=!1;const O=u(N,P,z,U);r!==O&&(r=O,c(r.object)),J=d(N,P,z,Y),J&&p(N,P,z,Y),Y!==null&&t.update(Y,n.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,_(N,U,z,P),Y!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(Y).buffer))}function l(){return n.createVertexArray()}function c(N){return n.bindVertexArray(N)}function h(N){return n.deleteVertexArray(N)}function u(N,U,z,P){const Y=P.wireframe===!0;let J=i[U.id];J===void 0&&(J={},i[U.id]=J);const O=N.isInstancedMesh===!0?N.id:0;let Q=J[O];Q===void 0&&(Q={},J[O]=Q);let G=Q[z.id];G===void 0&&(G={},Q[z.id]=G);let H=G[Y];return H===void 0&&(H=f(l()),G[Y]=H),H}function f(N){const U=[],z=[],P=[];for(let Y=0;Y<e;Y++)U[Y]=0,z[Y]=0,P[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:z,attributeDivisors:P,object:N,attributes:{},index:null}}function d(N,U,z,P){const Y=r.attributes,J=U.attributes;let O=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){const K=Y[G];let ft=J[G];if(ft===void 0&&(G==="instanceMatrix"&&N.instanceMatrix&&(ft=N.instanceMatrix),G==="instanceColor"&&N.instanceColor&&(ft=N.instanceColor)),K===void 0||K.attribute!==ft||ft&&K.data!==ft.data)return!0;O++}return r.attributesNum!==O||r.index!==P}function p(N,U,z,P){const Y={},J=U.attributes;let O=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){let K=J[G];K===void 0&&(G==="instanceMatrix"&&N.instanceMatrix&&(K=N.instanceMatrix),G==="instanceColor"&&N.instanceColor&&(K=N.instanceColor));const ft={};ft.attribute=K,K&&K.data&&(ft.data=K.data),Y[G]=ft,O++}r.attributes=Y,r.attributesNum=O,r.index=P}function x(){const N=r.newAttributes;for(let U=0,z=N.length;U<z;U++)N[U]=0}function m(N){g(N,0)}function g(N,U){const z=r.newAttributes,P=r.enabledAttributes,Y=r.attributeDivisors;z[N]=1,P[N]===0&&(n.enableVertexAttribArray(N),P[N]=1),Y[N]!==U&&(n.vertexAttribDivisor(N,U),Y[N]=U)}function y(){const N=r.newAttributes,U=r.enabledAttributes;for(let z=0,P=U.length;z<P;z++)U[z]!==N[z]&&(n.disableVertexAttribArray(z),U[z]=0)}function b(N,U,z,P,Y,J,O){O===!0?n.vertexAttribIPointer(N,U,z,Y,J):n.vertexAttribPointer(N,U,z,P,Y,J)}function _(N,U,z,P){x();const Y=P.attributes,J=z.getAttributes(),O=U.defaultAttributeValues;for(const Q in J){const G=J[Q];if(G.location>=0){let H=Y[Q];if(H===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(H=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(H=N.instanceColor)),H!==void 0){const K=H.normalized,ft=H.itemSize,Gt=t.get(H);if(Gt===void 0)continue;const Z=Gt.buffer,pt=Gt.type,bt=Gt.bytesPerElement,It=pt===n.INT||pt===n.UNSIGNED_INT||H.gpuType===bl;if(H.isInterleavedBufferAttribute){const wt=H.data,Yt=wt.isInterleavedBuffer===!0?wt.stride:wt.itemSize,Ee=H.offset;if(wt.isInstancedInterleavedBuffer||wt.isInstancedBufferAttribute){for(let Et=0;Et<G.locationSize;Et++)g(G.location+Et,wt.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=wt.meshPerAttribute*wt.count)}else for(let Et=0;Et<G.locationSize;Et++)m(G.location+Et);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let Et=0;Et<G.locationSize;Et++)b(G.location+Et,ft/G.locationSize,pt,K,Yt*bt,(Ee+ft/G.locationSize*Et)*bt,It)}else{if(H.isInstancedBufferAttribute){for(let wt=0;wt<G.locationSize;wt++)g(G.location+wt,H.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let wt=0;wt<G.locationSize;wt++)m(G.location+wt);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let wt=0;wt<G.locationSize;wt++)b(G.location+wt,ft/G.locationSize,pt,K,ft*bt,ft/G.locationSize*wt*bt,It)}}else if(O!==void 0){const K=O[Q];if(K!==void 0)switch(K.length){case 2:n.vertexAttrib2fv(G.location,K);break;case 3:n.vertexAttrib3fv(G.location,K);break;case 4:n.vertexAttrib4fv(G.location,K);break;default:n.vertexAttrib1fv(G.location,K)}}}}y()}function T(){I();for(const N in i){const U=i[N];for(const z in U){const P=U[z];for(const Y in P){const J=P[Y];for(const O in J)h(J[O].object),delete J[O];delete P[Y]}}delete i[N]}}function A(N){if(i[N.id]===void 0)return;const U=i[N.id];for(const z in U){const P=U[z];for(const Y in P){const J=P[Y];for(const O in J)h(J[O].object),delete J[O];delete P[Y]}}delete i[N.id]}function v(N){for(const U in i){const z=i[U];for(const P in z){const Y=z[P];if(Y[N.id]===void 0)continue;const J=Y[N.id];for(const O in J)h(J[O].object),delete J[O];delete Y[N.id]}}}function M(N){for(const U in i){const z=i[U],P=N.isInstancedMesh===!0?N.id:0,Y=z[P];if(Y!==void 0){for(const J in Y){const O=Y[J];for(const Q in O)h(O[Q].object),delete O[Q];delete Y[J]}delete z[P],Object.keys(z).length===0&&delete i[U]}}}function I(){L(),a=!0,r!==s&&(r=s,c(r.object))}function L(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:L,dispose:T,releaseStatesOfGeometry:A,releaseStatesOfObject:M,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function Fm(n,t,e){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Um(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==Cn&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const M=v===Dn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==rn&&v!==En&&!M&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(se("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&se("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&se("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),_=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),A=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:_,maxSamples:T,samples:A}}function Nm(n){const t=this;let e=null,i=0,s=!1,r=!1;const a=new ts,o=new ue,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=n.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{const y=r?0:i,b=y*4;let _=g.clippingState||null;l.value=_,_=h(p,f,b,d);for(let T=0;T!==b;++T)_[T]=e[T];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){const x=u!==null?u.length:0;let m=null;if(x!==0){if(m=l.value,p!==!0||m===null){const g=d+x*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let b=0,_=d;b!==x;++b,_+=4)a.copy(u[b]).applyMatrix4(y,o),a.normal.toArray(m,_),m[_+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}class zl extends Rn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new tu(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new on(5,5,5),r=new Ln({name:"CubemapFromEquirect",uniforms:js(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Zi,blending:qs});r.uniforms.tEquirect.value=e;const a=new Pt(s,r),o=e.minFilter;return e.minFilter===ns&&(e.minFilter=qi),new ml(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}}const Ic=256,km=3,Om=20,mu=256,gu=16,Bm=3,zm=new E,Gm=new Vt;class Na{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ml(1,10,null),this._boxMesh=new Pt(new on(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){const{size:a=256,position:o=zm}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(Gm));const m=new ml(i,s,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Nc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Uc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ic,qh(t))}_fromTexture(t,e){t.mapping===$s||t.mapping===Er?this._setSize(t.image.length===0?Ic:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=Fc(t,!1,!1),i=Math.log2(t)-km;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Fc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===$s||t.mapping===Er?(this._cubemapMaterial===null&&(this._cubemapMaterial=Nc()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Uc()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Hm(),this._integrationMaterial=Vm());const e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/gu);for(let a=0;a<=i;a++){const o=Na.lodToRoughness(a,i);if(a>i-Bm)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(mu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Wm());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,i),s.envMap.value=t.texture,this._renderCube(r,0,i)}}function Fc(n,t,e){return new zl(n,{minFilter:ns,generateMipmaps:t,type:Dn,colorSpace:Ra,depthBuffer:e})}function Fr(n,t,e){return new Ln({name:n,uniforms:t,vertexShader:_e.cube_vert,fragmentShader:e,side:Zi,blending:qs,depthTest:!1,depthWrite:!1})}function Hm(){return Fr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${mu}u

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
	`)}function Vm(){return Fr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:gu}},`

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
	`)}function Wm(){return Fr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Om}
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
	`)}function Uc(){return Fr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Nc(){return Fr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Xm(n){let t=new WeakMap,e=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){const d=f.mapping;if(d===Va||d===Wa)if(t.has(f)){const p=t.get(f).texture;return o(p,f.mapping)}else{const p=f.image;if(p&&p.height>0){const x=new zl(p.height);return x.fromEquirectangularTexture(n,f),t.set(f,x),f.addEventListener("dispose",c),o(x.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,p=d===Va||d===Wa,x=d===$s||d===Er;if(p||x){let m=e.get(f);const g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new Na(n)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{const y=f.image;return p&&y&&y.height>0||x&&y&&l(y)?(i===null&&(i=new Na(n)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function o(f,d){return d===Va?f.mapping=$s:d===Wa&&(f.mapping=Er),f}function l(f){let d=0;const p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){const d=f.target;d.removeEventListener("dispose",c);const p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){const d=f.target;d.removeEventListener("dispose",h);const p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function Ym(n){const t={};function e(i){if(t[i]!==void 0)return t[i];const s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const s=e(i);return s===null&&Sa("WebGLRenderer: "+i+" extension not supported."),s}}}function qm(n,t,e,i){const s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);const x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(p){const x=p.attributes;for(const m in x)t.update(x[m],n.ARRAY_BUFFER)}function u(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const y=x!==null?x.array.length:m.array.length/3-1,b=m.count>=65535?Jh:Kh,_=new b(Math.ceil(y/3)*6,1),T=_.array;if(x!==null){const v=x.array;g=x.version;for(let M=0,I=0;M<y;M+=3){const L=v[M+0],N=v[M+1],U=v[M+2];T[I++]=L,T[I++]=N,T[I++]=N,T[I++]=U,T[I++]=U,T[I++]=L}}else{g=m.version;for(let v=0,M=0;v<y;v+=3){const I=v+0,L=v+1,N=v+2;T[M++]=I,T[M++]=L,T[M++]=L,T[M++]=N,T[M++]=N,T[M++]=I}}_.version=g;const A=r.get(p);A&&t.remove(A),r.set(p,_)}function f(p){const x=r.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(const p in s){const x=s[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function Zm(n,t,e){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*a),e.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*a,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function $m(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:Re("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Km(n,t,e){const i=new WeakMap,s=new ni;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==u){let I=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();const d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let b=0;d===!0&&(b=1),p===!0&&(b=2),x===!0&&(b=3);let _=o.attributes.position.count*b,T=1;_>t.maxTextureSize&&(T=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);const A=new Float32Array(_*T*4*u),v=new Zh(A,_,T,u);v.type=En,v.needsUpdate=!0;const M=b*4;for(let L=0;L<u;L++){const N=m[L],U=g[L],z=y[L],P=_*T*4*L;for(let Y=0;Y<N.count;Y++){const J=Y*M;d===!0&&(s.fromBufferAttribute(N,Y),A[P+J+0]=s.x,A[P+J+1]=s.y,A[P+J+2]=s.z,A[P+J+3]=0),p===!0&&(s.fromBufferAttribute(U,Y),A[P+J+4]=s.x,A[P+J+5]=s.y,A[P+J+6]=s.z,A[P+J+7]=0),x===!0&&(s.fromBufferAttribute(z,Y),A[P+J+8]=s.x,A[P+J+9]=s.y,A[P+J+10]=s.z,A[P+J+11]=z.itemSize===4?s.w:1)}}f={count:u,texture:v,size:new At(_,T)},i.set(o,f),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];const p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function Jm(n,t,e,i,s){let r=new WeakMap;function a(c){const h=s.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const Qm={[Eh]:"LINEAR_TONE_MAPPING",[Ch]:"REINHARD_TONE_MAPPING",[Rh]:"CINEON_TONE_MAPPING",[Ph]:"ACES_FILMIC_TONE_MAPPING",[Lh]:"AGX_TONE_MAPPING",[Ih]:"NEUTRAL_TONE_MAPPING",[Dh]:"CUSTOM_TONE_MAPPING"};function jm(n,t,e,i,s,r){const a=new Rn(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new di;h.setAttribute("position",new Oe([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Oe([0,2,0,0,2,0],2));const u=new Wf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Pt(h,u),d=new qf(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,y=null,b=[],_=!1;this.setSize=function(T,A){a.setSize(T,A),o!==null&&o.setSize(T,A),l!==null&&l.setSize(T,A);for(let v=0;v<b.length;v++){const M=b[v];M.setSize&&M.setSize(T,A)}},this.setEffects=function(T){b=T,_=b.length>0&&b[0].isRenderPass===!0;const A=a.width,v=a.height;b.length>0&&o===null&&(o=new Rn(A,v,{type:Dn,depthBuffer:!1,stencilBuffer:!1}),l=new Rn(A,v,{type:Dn,depthBuffer:!1,stencilBuffer:!1}));const M=s===!0&&b.some(I=>I.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new Js(A,v),r===!0&&(c.format=ss,c.type=Ks)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let I=0;I<b.length;I++){const L=b[I];L.setSize&&L.setSize(A,v),M&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(c)}},this.begin=function(T,A){if(m||T.toneMapping===Vn&&b.length===0)return!1;if(y=A,A!==null){const v=A.width,M=A.height;(a.width!==v||a.height!==M)&&this.setSize(v,M)}return _===!1&&T.setRenderTarget(a),g=T.toneMapping,T.toneMapping=Vn,!0},this.hasRenderPass=function(){return _},this.end=function(T,A){T.toneMapping=g,m=!0;let v=a,M=o;for(let I=0;I<b.length;I++){const L=b[I];L.enabled!==!1&&(L.render(T,M,v,A),L.needsSwap!==!1&&(v=M,M=M===o?l:o))}if(p!==T.outputColorSpace||x!==T.toneMapping){p=T.outputColorSpace,x=T.toneMapping,u.defines={},Te.getTransfer(p)===We&&(u.defines.SRGB_TRANSFER="");const I=Qm[x];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=v.texture,T.setRenderTarget(y),T.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const vu=new Ii,xu=new Js(1,1),yu=new eu(1),_u=new Zh,Mu=new Wd,Su=new tu,kc=[],Oc=[],Bc=new Float32Array(16),zc=new Float32Array(9),Gc=new Float32Array(4);function er(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=kc[s];if(r===void 0&&(r=new Float32Array(s),kc[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function gi(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function vi(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Ba(n,t){let e=Oc[t];e===void 0&&(e=new Int32Array(t),Oc[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function tg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function eg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(gi(e,t))return;n.uniform2fv(this.addr,t),vi(e,t)}}function ig(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(gi(e,t))return;n.uniform3fv(this.addr,t),vi(e,t)}}function ng(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(gi(e,t))return;n.uniform4fv(this.addr,t),vi(e,t)}}function sg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(gi(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),vi(e,t)}else{if(gi(e,i))return;Gc.set(i),n.uniformMatrix2fv(this.addr,!1,Gc),vi(e,i)}}function rg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(gi(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),vi(e,t)}else{if(gi(e,i))return;zc.set(i),n.uniformMatrix3fv(this.addr,!1,zc),vi(e,i)}}function ag(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(gi(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),vi(e,t)}else{if(gi(e,i))return;Bc.set(i),n.uniformMatrix4fv(this.addr,!1,Bc),vi(e,i)}}function og(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function lg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(gi(e,t))return;n.uniform2iv(this.addr,t),vi(e,t)}}function cg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(gi(e,t))return;n.uniform3iv(this.addr,t),vi(e,t)}}function hg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(gi(e,t))return;n.uniform4iv(this.addr,t),vi(e,t)}}function ug(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function dg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(gi(e,t))return;n.uniform2uiv(this.addr,t),vi(e,t)}}function fg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(gi(e,t))return;n.uniform3uiv(this.addr,t),vi(e,t)}}function pg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(gi(e,t))return;n.uniform4uiv(this.addr,t),vi(e,t)}}function za(n){return n.version===0&&(n.compareFunction=Wh,n.needsUpdate=!0),n}function mg(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=za(xu):r=vu,e.setTexture2D(t||r,s)}function gg(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Mu,s)}function vg(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=za(yu):r=Su,e.setTextureCube(t||r,s)}function xg(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||_u,s)}function yg(n){switch(n){case 5126:return tg;case 35664:return eg;case 35665:return ig;case 35666:return ng;case 35674:return sg;case 35675:return rg;case 35676:return ag;case 5124:case 35670:return og;case 35667:case 35671:return lg;case 35668:case 35672:return cg;case 35669:case 35673:return hg;case 5125:return ug;case 36294:return dg;case 36295:return fg;case 36296:return pg;case 35678:case 36198:case 36298:case 36306:case 35682:return mg;case 35679:case 36299:case 36307:return gg;case 35680:case 36300:case 36308:case 36293:return vg;case 36289:case 36303:case 36311:case 36292:return xg}}function _g(n,t){n.uniform1fv(this.addr,t)}function Mg(n,t){const e=er(t,this.size,2);n.uniform2fv(this.addr,e)}function Sg(n,t){const e=er(t,this.size,3);n.uniform3fv(this.addr,e)}function bg(n,t){const e=er(t,this.size,4);n.uniform4fv(this.addr,e)}function wg(n,t){const e=er(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Ag(n,t){const e=er(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Tg(n,t){const e=er(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Eg(n,t){n.uniform1iv(this.addr,t)}function Cg(n,t){n.uniform2iv(this.addr,t)}function Rg(n,t){n.uniform3iv(this.addr,t)}function Pg(n,t){n.uniform4iv(this.addr,t)}function Dg(n,t){n.uniform1uiv(this.addr,t)}function Lg(n,t){n.uniform2uiv(this.addr,t)}function Ig(n,t){n.uniform3uiv(this.addr,t)}function Fg(n,t){n.uniform4uiv(this.addr,t)}function Ug(n,t,e){const i=this.cache,s=t.length,r=Ba(e,s);gi(i,r)||(n.uniform1iv(this.addr,r),vi(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=za(xu):a=vu;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Ng(n,t,e){const i=this.cache,s=t.length,r=Ba(e,s);gi(i,r)||(n.uniform1iv(this.addr,r),vi(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Mu,r[a])}function kg(n,t,e){const i=this.cache,s=t.length,r=Ba(e,s);gi(i,r)||(n.uniform1iv(this.addr,r),vi(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=za(yu):a=Su;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Og(n,t,e){const i=this.cache,s=t.length,r=Ba(e,s);gi(i,r)||(n.uniform1iv(this.addr,r),vi(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||_u,r[a])}function Bg(n){switch(n){case 5126:return _g;case 35664:return Mg;case 35665:return Sg;case 35666:return bg;case 35674:return wg;case 35675:return Ag;case 35676:return Tg;case 5124:case 35670:return Eg;case 35667:case 35671:return Cg;case 35668:case 35672:return Rg;case 35669:case 35673:return Pg;case 5125:return Dg;case 36294:return Lg;case 36295:return Ig;case 36296:return Fg;case 35678:case 36198:case 36298:case 36306:case 35682:return Ug;case 35679:case 36299:case 36307:return Ng;case 35680:case 36300:case 36308:case 36293:return kg;case 36289:case 36303:case 36311:case 36292:return Og}}class zg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=yg(e.type)}}class Gg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Bg(e.type)}}class Hg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],i)}}}const xo=/(\w+)(\])?(\[|\.)?/g;function Hc(n,t){n.seq.push(t),n.map[t.id]=t}function Vg(n,t,e){const i=n.name,s=i.length;for(xo.lastIndex=0;;){const r=xo.exec(i),a=xo.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Hc(e,c===void 0?new zg(o,n,t):new Gg(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new Hg(o),Hc(e,u)),e=u}}}class ba{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Vg(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&i.push(a)}return i}}function Vc(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const Wg=37297;let Xg=0;function Yg(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Wc=new ue;function qg(n){Te._getMatrix(Wc,Te.workingColorSpace,n);const t=`mat3( ${Wc.elements.map(e=>e.toFixed(4))} )`;switch(Te.getTransfer(n)){case Pa:return[t,"LinearTransferOETF"];case We:return[t,"sRGBTransferOETF"];default:return se("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Xc(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Yg(n.getShaderSource(t),o)}else return r}function Zg(n,t){const e=qg(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const $g={[Eh]:"Linear",[Ch]:"Reinhard",[Rh]:"Cineon",[Ph]:"ACESFilmic",[Lh]:"AgX",[Ih]:"Neutral",[Dh]:"Custom"};function Kg(n,t){const e=$g[t];return e===void 0?(se("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ca=new E;function Jg(){Te.getLuminanceCoefficients(ca);const n=ca.x.toFixed(4),t=ca.y.toFixed(4),e=ca.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Qg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(gr).join(`
`)}function jg(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function tv(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function gr(n){return n!==""}function Yc(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function qc(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const ev=/^[ \t]*#include +<([\w\d./]+)>/gm;function vl(n){return n.replace(ev,iv)}function iv(n,t){const e=_e[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return vl(e)}const nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zc(n){return n.replace(nv,sv)}function sv(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function $c(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const rv={[va]:"SHADOWMAP_TYPE_PCF",[fr]:"SHADOWMAP_TYPE_VSM"};function av(n){return rv[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const ov={[Er]:"ENVMAP_MODE_REFRACTION"};function lv(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":ov[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const cv={[Th]:"ENVMAP_BLENDING_MULTIPLY",[ld]:"ENVMAP_BLENDING_MIX",[cd]:"ENVMAP_BLENDING_ADD"};function hv(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":cv[n.combine]||"ENVMAP_BLENDING_NONE"}function uv(n,t,e,i){const s=n.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=av(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=lv(e),u=hv(e),f=Qg(e),d=jg(r),p=s.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(gr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(gr).join(`
`),m.length>0&&(m+=`
`)):(x=[$c(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gr).join(`
`),m=[$c(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Vn?"#define TONE_MAPPING":"",e.toneMapping!==Vn?_e.tonemapping_pars_fragment:"",e.toneMapping!==Vn?Kg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",_e.colorspace_pars_fragment,Zg("linearToOutputTexel",e.outputColorSpace),Jg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(gr).join(`
`)),a=vl(a),a=Yc(a,e),a=qc(a,e),o=vl(o),o=Yc(o,e),o=qc(o,e),a=Zc(a),o=Zc(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===jl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===jl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=g+x+a,b=g+m+o,_=Vc(s,s.VERTEX_SHADER,y),T=Vc(s,s.FRAGMENT_SHADER,b);s.attachShader(p,_),s.attachShader(p,T),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function A(L){if(n.debug.checkShaderErrors){const N=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(_)||"",z=s.getShaderInfoLog(T)||"",P=N.trim(),Y=U.trim(),J=z.trim();let O=!0,Q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,_,T);else{const G=Xc(s,_,"vertex"),H=Xc(s,T,"fragment");Re("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+P+`
`+G+`
`+H)}else P!==""?se("WebGLProgram: Program Info Log:",P):(Y===""||J==="")&&(Q=!1);Q&&(L.diagnostics={runnable:O,programLog:P,vertexShader:{log:Y,prefix:x},fragmentShader:{log:J,prefix:m}})}s.deleteShader(_),s.deleteShader(T),v=new ba(s,p),M=tv(s,p)}let v;this.getUniforms=function(){return v===void 0&&A(this),v};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,Wg)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Xg++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=T,this}let dv=0;class fv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new pv(t),e.set(t,i)),i}}class pv{constructor(t){this.id=dv++,this.code=t,this.usedTimes=0}}function mv(n){return n===ys||n===Ea||n===Ca}function gv(n,t,e,i,s,r){const a=new Il,o=new fv,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,M,I,L,N,U){const z=L.fog,P=N.geometry,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?L.environment:null,J=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,O=t.get(v.envMap||Y,J),Q=f[v.type];let G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&se("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));const H=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,K=H!==void 0?H.length:0;let ft=0;P.morphAttributes.position!==void 0&&(ft=1),P.morphAttributes.normal!==void 0&&(ft=2),P.morphAttributes.color!==void 0&&(ft=3);let Gt,Z,pt,bt;if(Q){const vt=Tn[Q];Gt=vt.vertexShader,Z=vt.fragmentShader}else{Gt=v.vertexShader,Z=v.fragmentShader;const vt=o.getVertexShaderStage(v),le=o.getFragmentShaderStage(v);o.update(v,vt,le),pt=vt.id,bt=le.id}const It=n.getRenderTarget(),wt=n.state.buffers.depth.getReversed(),Yt=N.isInstancedMesh===!0,Ee=N.isBatchedMesh===!0,Et=!!v.map,pe=!!v.matcap,xe=!!O,re=xe&&O.isPMREMTexture===!0,Ue=!!v.aoMap,Be=!!v.lightMap,Je=!!v.bumpMap&&v.wireframe===!1,ze=!!v.normalMap,wi=!!v.displacementMap,Ke=!!v.emissiveMap,xi=!!v.metalnessMap,yi=!!v.roughnessMap,fi=v.anisotropy>0,B=v.clearcoat>0,ye=v.diffuseRoughness>0,oe=v.dispersion>0,be=v.retroreflectivity>0,ut=v.iridescence>0,qe=v.sheen>0,Zt=v.transmission>0,Qt=fi&&!!v.anisotropyMap,C=B&&!!v.clearcoatMap,S=B&&!!v.clearcoatNormalMap,X=B&&!!v.clearcoatRoughnessMap,ot=ye&&!!v.diffuseRoughnessMap,nt=ut&&!!v.iridescenceMap,_t=ut&&!!v.iridescenceThicknessMap,gt=qe&&!!v.sheenColorMap,j=qe&&!!v.sheenRoughnessMap,it=!!v.specularMap,Mt=!!v.specularColorMap,F=!!v.specularIntensityMap,et=Zt&&!!v.transmissionMap,tt=Zt&&!!v.thicknessMap,xt=!!v.gradientMap,mt=!!v.alphaMap,ct=v.alphaTest>0,Ft=!!v.alphaHash,jt=!!v.extensions;let lt=Vn;v.toneMapped&&(It===null||It.isXRRenderTarget===!0)&&(lt=n.toneMapping);const Ht=re?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,$t={shaderID:Q,shaderType:v.type,shaderName:v.name,vertexShader:Gt,fragmentShader:Z,defines:v.defines,customVertexShaderID:pt,customFragmentShaderID:bt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:Ee,batchingColor:Ee&&N._colorsTexture!==null,instancing:Yt,instancingColor:Yt&&N.instanceColor!==null,instancingMorph:Yt&&N.morphTexture!==null,outputColorSpace:It===null?n.outputColorSpace:It.isXRRenderTarget===!0?It.texture.colorSpace:Te.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Et,matcap:pe,envMap:xe,envMapMode:xe&&O.mapping,envMapPMREM:re,envMapMaxLod:re?Ht.length-1:null,envMapSize:re?Ht[0].width:null,aoMap:Ue,lightMap:Be,bumpMap:Je,normalMap:ze,displacementMap:wi,emissiveMap:Ke,normalMapObjectSpace:ze&&v.normalMapType===dd,normalMapTangentSpace:ze&&v.normalMapType===Ql,packedNormalMap:ze&&v.normalMapType===Ql&&mv(v.normalMap.format),metalnessMap:xi,roughnessMap:yi,anisotropy:fi,anisotropyMap:Qt,clearcoat:B,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:X,diffuseRoughness:ye,diffuseRoughnessMap:ot,dispersion:oe,retroreflection:be,iridescence:ut,iridescenceMap:nt,iridescenceThicknessMap:_t,sheen:qe,sheenColorMap:gt,sheenRoughnessMap:j,specularMap:it,specularColorMap:Mt,specularIntensityMap:F,transmission:Zt,transmissionMap:et,thicknessMap:tt,gradientMap:xt,opaque:v.transparent===!1&&v.blending===vr&&v.alphaToCoverage===!1,alphaMap:mt,alphaTest:ct,alphaHash:Ft,combine:v.combine,mapUv:Et&&d(v.map.channel),aoMapUv:Ue&&d(v.aoMap.channel),lightMapUv:Be&&d(v.lightMap.channel),bumpMapUv:Je&&d(v.bumpMap.channel),normalMapUv:ze&&d(v.normalMap.channel),displacementMapUv:wi&&d(v.displacementMap.channel),emissiveMapUv:Ke&&d(v.emissiveMap.channel),metalnessMapUv:xi&&d(v.metalnessMap.channel),roughnessMapUv:yi&&d(v.roughnessMap.channel),anisotropyMapUv:Qt&&d(v.anisotropyMap.channel),clearcoatMapUv:C&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:S&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ot&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:_t&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:j&&d(v.sheenRoughnessMap.channel),specularMapUv:it&&d(v.specularMap.channel),specularColorMapUv:Mt&&d(v.specularColorMap.channel),specularIntensityMapUv:F&&d(v.specularIntensityMap.channel),transmissionMapUv:et&&d(v.transmissionMap.channel),thicknessMapUv:tt&&d(v.thicknessMap.channel),alphaMapUv:mt&&d(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ze||fi),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!P.attributes.uv&&(Et||mt),fog:!!z,useFog:v.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&ze===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:wt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:K,morphTextureStride:ft,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:U.filter(vt=>vt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:lt,decodeVideoTexture:Et&&v.map.isVideoTexture===!0&&Te.getTransfer(v.map.colorSpace)===We,decodeVideoTextureEmissive:Ke&&v.emissiveMap.isVideoTexture===!0&&Te.getTransfer(v.emissiveMap.colorSpace)===We,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Yi,flipSided:v.side===Zi,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:jt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(jt&&v.extensions.multiDraw===!0||Ee)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return $t.vertexUv1s=l.has(1),$t.vertexUv2s=l.has(2),$t.vertexUv3s=l.has(3),l.clear(),$t}function x(v){const M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(const I in v.defines)M.push(I),M.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(M,v),g(M,v),M.push(n.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function m(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapPMREM),v.push(M.envMapMaxLod),v.push(M.envMapSize),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.diffuseRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.numSunLights),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numSunLightShadows),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.numLightProbeGrids),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function g(v,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function y(v){const M=f[v.type];let I;if(M){const L=Tn[M];I=Gf.clone(L.uniforms)}else I=v.uniforms;return I}function b(v,M){let I=h.get(M);return I!==void 0?++I.usedTimes:(I=new uv(n,M,v,s),c.push(I),h.set(M,I)),I}function _(v){if(--v.usedTimes===0){const M=c.indexOf(v);c[M]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function T(v){o.remove(v)}function A(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:b,releaseProgram:_,releaseShaderCache:T,programs:c,dispose:A}}function vv(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function xv(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Kc(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Jc(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,x,m,g){let y=n[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:a(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},n[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=a(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=m,y.group=g),t++,y}function l(f,d,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);const b=o(f,d,p,x,m,g);p.transmission>0?i.push(b):p.transparent===!0?s.push(b):e.push(b)}function c(f,d,p,x,m,g){const y=o(f,d,p,x,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||xv),i.length>1&&i.sort(d||Kc),s.length>1&&s.sort(d||Kc)}function u(){for(let f=t,d=n.length;f<d;f++){const p=n[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function yv(){let n=new WeakMap;function t(i,s){const r=n.get(i);let a;return r===void 0?(a=new Jc,n.set(i,[a])):s>=r.length?(a=new Jc,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function _v(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new E,color:new Vt};break;case"SpotLight":e={position:new E,direction:new E,color:new Vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new E,color:new Vt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new E,skyColor:new Vt,groundColor:new Vt};break;case"RectAreaLight":e={color:new Vt,position:new E,halfWidth:new E,halfHeight:new E};break}return n[t.id]=e,e}}}function Mv(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Sv=0;function bv(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function wv(n){const t=new _v,e=Mv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new E);const s=new E,r=new Ye,a=new Ye;function o(c){let h=0,u=0,f=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let d=0,p=0,x=0,m=0,g=0,y=0,b=0,_=0,T=0,A=0,v=0,M=0,I=0,L=0;c.sort(bv);for(let U=0,z=c.length;U<z;U++){const P=c[U],Y=P.color,J=P.intensity,O=P.distance;let Q=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ys?Q=P.shadow.map.texture:Q=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=Y.r*J,u+=Y.g*J,f+=Y.b*J;else if(P.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(P.sh.coefficients[G],J);L++}else if(P.isSunLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const H=P.shadow,K=e.get(P);K.shadowIntensity=H.intensity,K.shadowBias=H.bias,K.shadowNormalBias=H.normalBias,K.shadowRadius=H.radius,K.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),i.sunShadow[p]=K,i.sunShadowMap[p]=Q;const ft=H.getViewportCount();for(let Gt=0;Gt<ft;Gt++)i.sunShadowMatrix[x+Gt]=H.getMatrix(Gt),i.sunShadowCascade[x+Gt]=H._cascadeData[Gt];x+=ft,p++}i.sun[d]=G,d++}else if(P.isDirectionalLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const H=P.shadow,K=e.get(P);K.shadowIntensity=H.intensity,K.shadowBias=H.bias,K.shadowNormalBias=H.normalBias,K.shadowRadius=H.radius,K.shadowMapSize=H.mapSize,i.directionalShadow[m]=K,i.directionalShadowMap[m]=Q,i.directionalShadowMatrix[m]=P.shadow.matrix,T++}i.directional[m]=G,m++}else if(P.isSpotLight){const G=t.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(Y).multiplyScalar(J),G.distance=O,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,i.spot[y]=G;const H=P.shadow;if(P.map&&(i.spotLightMap[M]=P.map,M++,H.updateMatrices(P),P.castShadow&&I++),i.spotLightMatrix[y]=H.matrix,P.castShadow){const K=e.get(P);K.shadowIntensity=H.intensity,K.shadowBias=H.bias,K.shadowNormalBias=H.normalBias,K.shadowRadius=H.radius,K.shadowMapSize=H.mapSize,i.spotShadow[y]=K,i.spotShadowMap[y]=Q,v++}y++}else if(P.isRectAreaLight){const G=t.get(P);G.color.copy(Y).multiplyScalar(J),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),i.rectArea[b]=G,b++}else if(P.isPointLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){const H=P.shadow,K=e.get(P);K.shadowIntensity=H.intensity,K.shadowBias=H.bias,K.shadowNormalBias=H.normalBias,K.shadowRadius=H.radius,K.shadowMapSize=H.mapSize,K.shadowCameraNear=H.camera.near,K.shadowCameraFar=H.camera.far,i.pointShadow[g]=K,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=P.shadow.matrix,A++}i.point[g]=G,g++}else if(P.isHemisphereLight){const G=t.get(P);G.skyColor.copy(P.color).multiplyScalar(J),G.groundColor.copy(P.groundColor).multiplyScalar(J),i.hemi[_]=G,_++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Dt.LTC_FLOAT_1,i.rectAreaLTC2=Dt.LTC_FLOAT_2):(i.rectAreaLTC1=Dt.LTC_HALF_1,i.rectAreaLTC2=Dt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;const N=i.hash;(N.sunLength!==d||N.directionalLength!==m||N.pointLength!==g||N.spotLength!==y||N.rectAreaLength!==b||N.hemiLength!==_||N.numSunShadows!==p||N.numDirectionalShadows!==T||N.numPointShadows!==A||N.numSpotShadows!==v||N.numSpotMaps!==M||N.numLightProbes!==L)&&(i.sun.length=d,i.directional.length=m,i.spot.length=y,i.rectArea.length=b,i.point.length=g,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+M-I,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=L,N.sunLength=d,N.directionalLength=m,N.pointLength=g,N.spotLength=y,N.rectAreaLength=b,N.hemiLength=_,N.numSunShadows=p,N.numDirectionalShadows=T,N.numPointShadows=A,N.numSpotShadows=v,N.numSpotMaps=M,N.numLightProbes=L,i.version=Sv++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,m=0;const g=h.matrixWorldInverse;for(let y=0,b=c.length;y<b;y++){const _=c[y];if(_.isSunLight){const T=i.sun[u];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),u++}else if(_.isDirectionalLight){const T=i.directional[f];T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),f++}else if(_.isSpotLight){const T=i.spot[p];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),p++}else if(_.isRectAreaLight){const T=i.rectArea[x];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),a.identity(),r.copy(_.matrixWorld),r.premultiply(g),a.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){const T=i.point[d];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),d++}else if(_.isHemisphereLight){const T=i.hemi[m];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:i}}function Qc(n){const t=new wv(n),e=[],i=[],s=[];function r(u){h.camera=u,e.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Av(n){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new Qc(n),t.set(s,[o])):r>=a.length?(o=new Qc(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const Tv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ev=`uniform sampler2D shadow_pass;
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
}`,Cv=[new E(1,0,0),new E(-1,0,0),new E(0,1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1)],Rv=[new E(0,-1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1),new E(0,-1,0),new E(0,-1,0)],jc=new Ye,ur=new E,yo=new E;function Pv(n,t,e){let i=new Ua;const s=new At,r=new At,a=new ni,o=new Xf,l=new Yf,c={},h=e.maxTextureSize,u={[os]:Zi,[Zi]:os,[Yi]:Yi},f=new Ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new At},radius:{value:4}},vertexShader:Tv,fragmentShader:Ev}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const p=new di;p.setAttribute("position",new ai(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Pt(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=va;let g=this.type;this.render=function(A,v,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Vu&&(se("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=va);const I=n.getRenderTarget(),L=n.getActiveCubeFace(),N=n.getActiveMipmapLevel(),U=n.state;U.setBlending(qs),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const z=g!==this.type;z&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(Y=>Y.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,Y=A.length;P<Y;P++){const J=A[P],O=J.shadow;if(O===void 0){se("WebGLShadowMap:",J,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);const Q=O.getFrameExtents();s.multiply(Q),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,O.mapSize.y=r.y));const G=n.state.buffers.depth.getReversed();if(O.camera._reversedDepth=G,O.map===null||z===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===fr){if(J.isPointLight){se("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Rn(s.x,s.y,{format:ys,type:Dn,minFilter:qi,magFilter:qi,generateMipmaps:!1}),O.map.texture.name=J.name+".shadowMap",O.map.depthTexture=new Js(s.x,s.y,En),O.map.depthTexture.name=J.name+".shadowMapDepth",O.map.depthTexture.format=ls,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ti,O.map.depthTexture.magFilter=Ti}else J.isPointLight?(O.map=new zl(s.x),O.map.depthTexture=new eu(s.x,Pn)):(O.map=new Rn(s.x,s.y),O.map.depthTexture=new Js(s.x,s.y,Pn)),O.map.depthTexture.name=J.name+".shadowMap",O.map.depthTexture.format=ls,this.type===va?(O.map.depthTexture.compareFunction=G?Vh:Hh,O.map.depthTexture.minFilter=qi,O.map.depthTexture.magFilter=qi):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ti,O.map.depthTexture.magFilter=Ti);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);const H=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();J.isPointLight!==!0&&O.updateMatrices(J,M);const K=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:M.layers;for(let ft=0;ft<H;ft++){const Gt=O.getCamera(ft);if(J.isPointLight){const Z=O.camera,pt=O.matrix,bt=J.distance||Z.far;bt!==Z.far&&(Z.far=bt,Z.updateProjectionMatrix()),ur.setFromMatrixPosition(J.matrixWorld),Z.position.copy(ur),yo.copy(Z.position),yo.add(Cv[ft]),Z.up.copy(Rv[ft]),Z.lookAt(yo),Z.updateMatrixWorld(),pt.makeTranslation(-ur.x,-ur.y,-ur.z),jc.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),O._frustum.setFromProjectionMatrix(jc,Z.coordinateSystem,Z.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,ft),n.clear();else{ft===0&&(n.setRenderTarget(O.map),n.clear());const Z=O.getViewport(ft);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),U.viewport(a)}i=O.getFrustum(ft),_(v,M,Gt,J,K,this.type)}O.isPointLightShadow!==!0&&this.type===fr&&y(O,M),O.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(I,L,N)};function y(A,v){const M=t.update(x);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null?A.mapPass=new Rn(s.x,s.y,{format:ys,type:Dn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(v,null,M,f,x,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(v,null,M,d,x,null)}function b(A,v,M,I){let L=null;const N=M.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(N!==void 0)L=N;else if(L=M.isPointLight===!0?l:o,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const U=L.uuid,z=v.uuid;let P=c[U];P===void 0&&(P={},c[U]=P);let Y=P[z];Y===void 0&&(Y=L.clone(),P[z]=Y,v.addEventListener("dispose",T)),L=Y}if(L.visible=v.visible,L.wireframe=v.wireframe,I===fr?L.side=v.shadowSide!==null?v.shadowSide:v.side:L.side=v.shadowSide!==null?v.shadowSide:u[v.side],L.alphaMap=v.alphaMap,L.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,L.map=v.map,L.clipShadows=v.clipShadows,L.clippingPlanes=v.clippingPlanes,L.clipIntersection=v.clipIntersection,L.displacementMap=v.displacementMap,L.displacementScale=v.displacementScale,L.displacementBias=v.displacementBias,L.wireframeLinewidth=v.wireframeLinewidth,L.linewidth=v.linewidth,M.isPointLight===!0&&L.isMeshDistanceMaterial===!0){const U=n.properties.get(L);U.light=M}return L}function _(A,v,M,I,L,N){if(A.visible===!1)return;if(A.layers.test(L)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&N===fr)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,A.matrixWorld);const P=t.update(A),Y=A.material;if(Array.isArray(Y)){const J=P.groups;for(let O=0,Q=J.length;O<Q;O++){const G=J[O],H=Y[G.materialIndex];if(H&&H.visible){const K=b(A,H,I,N);A.onBeforeShadow(n,A,v,M,P,K,G),n.renderBufferDirect(M,null,P,K,A,G),A.onAfterShadow(n,A,v,M,P,K,G)}}}else if(Y.visible){const J=b(A,Y,I,N);A.onBeforeShadow(n,A,v,M,P,J,null),n.renderBufferDirect(M,null,P,J,A,null),A.onAfterShadow(n,A,v,M,P,J,null)}}const z=A.children;for(let P=0,Y=z.length;P<Y;P++)_(z[P],v,M,I,L,N)}function T(A){A.target.removeEventListener("dispose",T);for(const M in c){const I=c[M],L=A.target.uuid;L in I&&(I[L].dispose(),delete I[L])}}}function Dv(n,t){function e(){let F=!1;const et=new ni;let tt=null;const xt=new ni(0,0,0,0);return{setMask:function(mt){tt!==mt&&!F&&(n.colorMask(mt,mt,mt,mt),tt=mt)},setLocked:function(mt){F=mt},setClear:function(mt,ct,Ft,jt,lt){lt===!0&&(mt*=jt,ct*=jt,Ft*=jt),et.set(mt,ct,Ft,jt),xt.equals(et)===!1&&(n.clearColor(mt,ct,Ft,jt),xt.copy(et))},reset:function(){F=!1,tt=null,xt.set(-1,0,0,0)}}}function i(){let F=!1,et=!1,tt=null,xt=null,mt=null;return{setReversed:function(ct){if(et!==ct){const Ft=t.get("EXT_clip_control");ct?Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.ZERO_TO_ONE_EXT):Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.NEGATIVE_ONE_TO_ONE_EXT),et=ct;const jt=mt;mt=null,this.setClear(jt)}},getReversed:function(){return et},setTest:function(ct){ct?wt(n.DEPTH_TEST):Yt(n.DEPTH_TEST)},setMask:function(ct){tt!==ct&&!F&&(n.depthMask(ct),tt=ct)},setFunc:function(ct){if(et&&(ct=Sd[ct]),xt!==ct){switch(ct){case Eo:n.depthFunc(n.NEVER);break;case Co:n.depthFunc(n.ALWAYS);break;case Ro:n.depthFunc(n.LESS);break;case Tr:n.depthFunc(n.LEQUAL);break;case Po:n.depthFunc(n.EQUAL);break;case Do:n.depthFunc(n.GEQUAL);break;case Lo:n.depthFunc(n.GREATER);break;case Io:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}xt=ct}},setLocked:function(ct){F=ct},setClear:function(ct){mt!==ct&&(mt=ct,et&&(ct=1-ct),n.clearDepth(ct))},reset:function(){F=!1,tt=null,xt=null,mt=null,et=!1}}}function s(){let F=!1,et=null,tt=null,xt=null,mt=null,ct=null,Ft=null,jt=null,lt=null;return{setTest:function(Ht){F||(Ht?wt(n.STENCIL_TEST):Yt(n.STENCIL_TEST))},setMask:function(Ht){et!==Ht&&!F&&(n.stencilMask(Ht),et=Ht)},setFunc:function(Ht,$t,vt){(tt!==Ht||xt!==$t||mt!==vt)&&(n.stencilFunc(Ht,$t,vt),tt=Ht,xt=$t,mt=vt)},setOp:function(Ht,$t,vt){(ct!==Ht||Ft!==$t||jt!==vt)&&(n.stencilOp(Ht,$t,vt),ct=Ht,Ft=$t,jt=vt)},setLocked:function(Ht){F=Ht},setClear:function(Ht){lt!==Ht&&(n.clearStencil(Ht),lt=Ht)},reset:function(){F=!1,et=null,tt=null,xt=null,mt=null,ct=null,Ft=null,jt=null,lt=null}}}const r=new e,a=new i,o=new s;let l={};const c=new WeakMap;let h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,b=null,_=null,T=null,A=null,v=null,M=new Vt(0,0,0),I=0,L=!1,N=null,U=null,z=null,P=null,Y=null;const J=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,Q=0;const G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(G)[1]),O=Q>=1):G.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),O=Q>=2);let H=null,K={};const ft=n.getParameter(n.SCISSOR_BOX),Gt=n.getParameter(n.VIEWPORT),Z=new ni().fromArray(ft),pt=new ni().fromArray(Gt);function bt(F,et,tt,xt){const mt=new Uint8Array(4),ct=n.createTexture();n.bindTexture(F,ct),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ft=0;Ft<tt;Ft++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(et,0,n.RGBA,1,1,xt,0,n.RGBA,n.UNSIGNED_BYTE,mt):n.texImage2D(et+Ft,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,mt);return ct}const It={};It[n.TEXTURE_2D]=bt(n.TEXTURE_2D,n.TEXTURE_2D,1),It[n.TEXTURE_CUBE_MAP]=bt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),It[n.TEXTURE_2D_ARRAY]=bt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),It[n.TEXTURE_3D]=bt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),wt(n.DEPTH_TEST),a.setFunc(Tr),Je(!1),ze(Zl),wt(n.CULL_FACE),Ue(qs);function wt(F){h[F]!==!0&&(n.enable(F),h[F]=!0)}function Yt(F){h[F]!==!1&&(n.disable(F),h[F]=!1)}function Ee(F,et){return f[F]!==et?(n.bindFramebuffer(F,et),f[F]=et,F===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=et),F===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=et),!0):!1}function Et(F,et){let tt=p,xt=!1;if(F){tt=d.get(et),tt===void 0&&(tt=[],d.set(et,tt));const mt=F.textures;if(tt.length!==mt.length||tt[0]!==n.COLOR_ATTACHMENT0){for(let ct=0,Ft=mt.length;ct<Ft;ct++)tt[ct]=n.COLOR_ATTACHMENT0+ct;tt.length=mt.length,xt=!0}}else tt[0]!==n.BACK&&(tt[0]=n.BACK,xt=!0);xt&&n.drawBuffers(tt)}function pe(F){return x!==F?(n.useProgram(F),x=F,!0):!1}const xe={[Ws]:n.FUNC_ADD,[Xu]:n.FUNC_SUBTRACT,[Yu]:n.FUNC_REVERSE_SUBTRACT};xe[qu]=n.MIN,xe[Zu]=n.MAX;const re={[$u]:n.ZERO,[Ku]:n.ONE,[Ju]:n.SRC_COLOR,[wh]:n.SRC_ALPHA,[nd]:n.SRC_ALPHA_SATURATE,[ed]:n.DST_COLOR,[ju]:n.DST_ALPHA,[Qu]:n.ONE_MINUS_SRC_COLOR,[Ah]:n.ONE_MINUS_SRC_ALPHA,[id]:n.ONE_MINUS_DST_COLOR,[td]:n.ONE_MINUS_DST_ALPHA,[sd]:n.CONSTANT_COLOR,[rd]:n.ONE_MINUS_CONSTANT_COLOR,[ad]:n.CONSTANT_ALPHA,[od]:n.ONE_MINUS_CONSTANT_ALPHA};function Ue(F,et,tt,xt,mt,ct,Ft,jt,lt,Ht){if(F===qs){m===!0&&(Yt(n.BLEND),m=!1);return}if(m===!1&&(wt(n.BLEND),m=!0),F!==Wu){if(F!==g||Ht!==L){if((y!==Ws||T!==Ws)&&(n.blendEquation(n.FUNC_ADD),y=Ws,T=Ws),Ht)switch(F){case vr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $l:n.blendFunc(n.ONE,n.ONE);break;case Kl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Jl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Re("WebGLState: Invalid blending: ",F);break}else switch(F){case vr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $l:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Kl:Re("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Jl:Re("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Re("WebGLState: Invalid blending: ",F);break}b=null,_=null,A=null,v=null,M.set(0,0,0),I=0,g=F,L=Ht}return}mt=mt||et,ct=ct||tt,Ft=Ft||xt,(et!==y||mt!==T)&&(n.blendEquationSeparate(xe[et],xe[mt]),y=et,T=mt),(tt!==b||xt!==_||ct!==A||Ft!==v)&&(n.blendFuncSeparate(re[tt],re[xt],re[ct],re[Ft]),b=tt,_=xt,A=ct,v=Ft),(jt.equals(M)===!1||lt!==I)&&(n.blendColor(jt.r,jt.g,jt.b,lt),M.copy(jt),I=lt),g=F,L=!1}function Be(F,et){F.side===Yi?Yt(n.CULL_FACE):wt(n.CULL_FACE);let tt=F.side===Zi;et&&(tt=!tt),Je(tt),F.blending===vr&&F.transparent===!1?Ue(qs):Ue(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const xt=F.stencilWrite;o.setTest(xt),xt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Ke(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?wt(n.SAMPLE_ALPHA_TO_COVERAGE):Yt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Je(F){N!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),N=F)}function ze(F){F!==Gu?(wt(n.CULL_FACE),F!==U&&(F===Zl?n.cullFace(n.BACK):F===Hu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Yt(n.CULL_FACE),U=F}function wi(F){F!==z&&(O&&n.lineWidth(F),z=F)}function Ke(F,et,tt){F?(wt(n.POLYGON_OFFSET_FILL),(P!==et||Y!==tt)&&(P=et,Y=tt,a.getReversed()&&(et=-et,tt=-tt),n.polygonOffset(et,tt))):Yt(n.POLYGON_OFFSET_FILL)}function xi(F){F?wt(n.SCISSOR_TEST):Yt(n.SCISSOR_TEST)}function yi(F){F===void 0&&(F=n.TEXTURE0+J-1),H!==F&&(n.activeTexture(F),H=F)}function fi(F,et,tt){tt===void 0&&(H===null?tt=n.TEXTURE0+J-1:tt=H);let xt=K[tt];xt===void 0&&(xt={type:void 0,texture:void 0},K[tt]=xt),(xt.type!==F||xt.texture!==et)&&(H!==tt&&(n.activeTexture(tt),H=tt),n.bindTexture(F,et||It[F]),xt.type=F,xt.texture=et)}function B(){const F=K[H];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ye(){try{n.compressedTexImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function oe(){try{n.compressedTexImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function be(){try{n.texSubImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function ut(){try{n.texSubImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function qe(){try{n.compressedTexSubImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function Zt(){try{n.compressedTexSubImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function Qt(){try{n.texStorage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function C(){try{n.texStorage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function S(){try{n.texImage2D(...arguments)}catch(F){Re("WebGLState:",F)}}function X(){try{n.texImage3D(...arguments)}catch(F){Re("WebGLState:",F)}}function ot(F){return u[F]!==void 0?u[F]:n.getParameter(F)}function nt(F,et){u[F]!==et&&(n.pixelStorei(F,et),u[F]=et)}function _t(F){Z.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),Z.copy(F))}function gt(F){pt.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),pt.copy(F))}function j(F,et){let tt=c.get(et);tt===void 0&&(tt=new WeakMap,c.set(et,tt));let xt=tt.get(F);xt===void 0&&(xt=n.getUniformBlockIndex(et,F.name),n.uniformBlockBinding(et,xt,xt),tt.set(F,xt))}function it(F,et,tt){const mt=c.get(et).get(F);l[mt]!==tt&&(n.bindBufferBase(n.UNIFORM_BUFFER,mt,tt),l[mt]=tt)}function Mt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},H=null,K={},f={},l={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,b=null,_=null,T=null,A=null,v=null,M=new Vt(0,0,0),I=0,L=!1,N=null,U=null,z=null,P=null,Y=null,Z.set(0,0,n.canvas.width,n.canvas.height),pt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:wt,disable:Yt,bindFramebuffer:Ee,drawBuffers:Et,useProgram:pe,setBlending:Ue,setMaterial:Be,setFlipSided:Je,setCullFace:ze,setLineWidth:wi,setPolygonOffset:Ke,setScissorTest:xi,activeTexture:yi,bindTexture:fi,unbindTexture:B,compressedTexImage2D:ye,compressedTexImage3D:oe,texImage2D:S,texImage3D:X,pixelStorei:nt,getParameter:ot,updateUBOMapping:j,uniformBlockBinding:it,texStorage2D:Qt,texStorage3D:C,texSubImage2D:be,texSubImage3D:ut,compressedTexSubImage2D:qe,compressedTexSubImage3D:Zt,scissor:_t,viewport:gt,reset:Mt}}function Lv(n,t,e,i,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new At,h=new WeakMap,u=new Set;let f;const d=new WeakMap,p=new Set,x=new FinalizationRegistry(C=>p.delete(C));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,S){return m?new OffscreenCanvas(C,S):La("canvas")}function y(C,S,X){let ot=1;const nt=Qt(C);if((nt.width>X||nt.height>X)&&(ot=X/Math.max(nt.width,nt.height)),ot<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const _t=Math.floor(ot*nt.width),gt=Math.floor(ot*nt.height);f===void 0&&(f=g(_t,gt));const j=S?g(_t,gt):f;return j.width=_t,j.height=gt,j.getContext("2d").drawImage(C,0,0,_t,gt),se("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+_t+"x"+gt+")."),j}else return"data"in C&&se("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),C;return C}function b(C){return C.generateMipmaps}function _(C){n.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function A(C,S,X,ot,nt,_t=!1){if(C!==null){if(n[C]!==void 0)return n[C];se("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let gt;ot&&(gt=t.get("EXT_texture_norm16"),gt||se("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=S;if(S===n.RED&&(X===n.FLOAT&&(j=n.R32F),X===n.HALF_FLOAT&&(j=n.R16F),X===n.UNSIGNED_BYTE&&(j=n.R8),X===n.UNSIGNED_SHORT&&gt&&(j=gt.R16_EXT),X===n.SHORT&&gt&&(j=gt.R16_SNORM_EXT)),S===n.RED_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.R8UI),X===n.UNSIGNED_SHORT&&(j=n.R16UI),X===n.UNSIGNED_INT&&(j=n.R32UI),X===n.BYTE&&(j=n.R8I),X===n.SHORT&&(j=n.R16I),X===n.INT&&(j=n.R32I)),S===n.RG&&(X===n.FLOAT&&(j=n.RG32F),X===n.HALF_FLOAT&&(j=n.RG16F),X===n.UNSIGNED_BYTE&&(j=n.RG8),X===n.UNSIGNED_SHORT&&gt&&(j=gt.RG16_EXT),X===n.SHORT&&gt&&(j=gt.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RG8UI),X===n.UNSIGNED_SHORT&&(j=n.RG16UI),X===n.UNSIGNED_INT&&(j=n.RG32UI),X===n.BYTE&&(j=n.RG8I),X===n.SHORT&&(j=n.RG16I),X===n.INT&&(j=n.RG32I)),S===n.RGB_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RGB8UI),X===n.UNSIGNED_SHORT&&(j=n.RGB16UI),X===n.UNSIGNED_INT&&(j=n.RGB32UI),X===n.BYTE&&(j=n.RGB8I),X===n.SHORT&&(j=n.RGB16I),X===n.INT&&(j=n.RGB32I)),S===n.RGBA_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RGBA8UI),X===n.UNSIGNED_SHORT&&(j=n.RGBA16UI),X===n.UNSIGNED_INT&&(j=n.RGBA32UI),X===n.BYTE&&(j=n.RGBA8I),X===n.SHORT&&(j=n.RGBA16I),X===n.INT&&(j=n.RGBA32I)),S===n.RGB&&(X===n.UNSIGNED_SHORT&&gt&&(j=gt.RGB16_EXT),X===n.SHORT&&gt&&(j=gt.RGB16_SNORM_EXT),X===n.UNSIGNED_INT_5_9_9_9_REV&&(j=n.RGB9_E5),X===n.UNSIGNED_INT_10F_11F_11F_REV&&(j=n.R11F_G11F_B10F)),S===n.RGBA){const it=_t?Pa:Te.getTransfer(nt);X===n.FLOAT&&(j=n.RGBA32F),X===n.HALF_FLOAT&&(j=n.RGBA16F),X===n.UNSIGNED_BYTE&&(j=it===We?n.SRGB8_ALPHA8:n.RGBA8),X===n.UNSIGNED_SHORT&&gt&&(j=gt.RGBA16_EXT),X===n.SHORT&&gt&&(j=gt.RGBA16_SNORM_EXT),X===n.UNSIGNED_SHORT_4_4_4_4&&(j=n.RGBA4),X===n.UNSIGNED_SHORT_5_5_5_1&&(j=n.RGB5_A1)}return(j===n.R16F||j===n.R32F||j===n.RG16F||j===n.RG32F||j===n.RGBA16F||j===n.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function v(C,S){let X;return C?S===null||S===Pn||S===Ks?X=n.DEPTH24_STENCIL8:S===En?X=n.DEPTH32F_STENCIL8:S===Cr&&(X=n.DEPTH24_STENCIL8,se("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Pn||S===Ks?X=n.DEPTH_COMPONENT24:S===En?X=n.DEPTH_COMPONENT32F:S===Cr&&(X=n.DEPTH_COMPONENT16),X}function M(C,S){return b(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ti&&C.minFilter!==qi?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function I(C){const S=new WeakRef(C);i.get(C).__ref=S,p.add(S),x.register(C,S,S)}function L(C){const S=i.get(C).__ref;S!==void 0&&(p.delete(S),x.unregister(S))}function N(C){z(C.target)}function U(C){P(C.target)}function z(C){C.removeEventListener("dispose",N),L(C),J(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function P(C){C.removeEventListener("dispose",U),L(C),Q(C)}function Y(){for(const C of p){const S=C.deref();S!==void 0&&(S.isRenderTarget===!0?P(S):z(S))}p.clear(),u.clear()}function J(C){const S=i.get(C);if(S.__webglInit===void 0)return;const X=C.source,ot=d.get(X);if(ot){const nt=ot[S.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&O(C),Object.keys(ot).length===0&&d.delete(X)}i.remove(C)}function O(C){const S=i.get(C);n.deleteTexture(S.__webglTexture);const X=C.source,ot=d.get(X);delete ot[S.__cacheKey],a.memory.textures--}function Q(C){const S=i.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();const X=C.depthTexture;if(X&&X.renderTarget===C&&z(X),C.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(S.__webglFramebuffer[nt]))for(let _t=0;_t<S.__webglFramebuffer[nt].length;_t++)n.deleteFramebuffer(S.__webglFramebuffer[nt][_t]);else n.deleteFramebuffer(S.__webglFramebuffer[nt]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[nt])}else{if(Array.isArray(S.__webglFramebuffer))for(let nt=0;nt<S.__webglFramebuffer.length;nt++)n.deleteFramebuffer(S.__webglFramebuffer[nt]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let nt=0;nt<S.__webglColorRenderbuffer.length;nt++)S.__webglColorRenderbuffer[nt]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[nt]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const ot=C.textures;for(let nt=0,_t=ot.length;nt<_t;nt++){const gt=i.get(ot[nt]);gt.__webglTexture&&(n.deleteTexture(gt.__webglTexture),a.memory.textures--),i.remove(ot[nt])}i.remove(C)}let G=0;function H(){G=0}function K(){return G}function ft(C){G=C}function Gt(){const C=G;return C>=s.maxTextures&&se("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,C}function Z(C){const S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function pt(C,S){const X=i.get(C);if(C.isVideoTexture&&qe(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&X.__version!==C.version){const ot=C.image;if(ot===null)se("WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)se("WebGLRenderer: Texture marked for update but image is incomplete");else{Be(X,C,S);return}}else C.isExternalTexture&&(X.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,X.__webglTexture,n.TEXTURE0+S)}function bt(C,S){const X=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&X.__version!==C.version){Be(X,C,S);return}else C.isExternalTexture&&(X.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,X.__webglTexture,n.TEXTURE0+S)}function It(C,S){const X=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&X.__version!==C.version){Be(X,C,S);return}e.bindTexture(n.TEXTURE_3D,X.__webglTexture,n.TEXTURE0+S)}function wt(C,S){const X=i.get(C);if(C.version>0&&X.__version!==C.version){Je(X,C,S);return}e.bindTexture(n.TEXTURE_CUBE_MAP,X.__webglTexture,n.TEXTURE0+S)}const Yt={[Fo]:n.REPEAT,[Hn]:n.CLAMP_TO_EDGE,[Uo]:n.MIRRORED_REPEAT},Ee={[Ti]:n.NEAREST,[hd]:n.NEAREST_MIPMAP_NEAREST,[Nr]:n.NEAREST_MIPMAP_LINEAR,[qi]:n.LINEAR,[Xa]:n.LINEAR_MIPMAP_NEAREST,[ns]:n.LINEAR_MIPMAP_LINEAR},Et={[pd]:n.NEVER,[Wh]:n.ALWAYS,[md]:n.LESS,[Hh]:n.LEQUAL,[gd]:n.EQUAL,[Vh]:n.GEQUAL,[vd]:n.GREATER,[xd]:n.NOTEQUAL};function pe(C,S){if(S.type===En&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===qi||S.magFilter===Xa||S.magFilter===Nr||S.magFilter===ns||S.minFilter===qi||S.minFilter===Xa||S.minFilter===Nr||S.minFilter===ns)&&se("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,Yt[S.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,Yt[S.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,Yt[S.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,Ee[S.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,Ee[S.minFilter]),S.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Et[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Ti||S.minFilter!==Nr&&S.minFilter!==ns||S.type===En&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");n.texParameterf(C,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function xe(C,S){let X=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",N),I(S));const ot=S.source;let nt=d.get(ot);nt===void 0&&(nt={},d.set(ot,nt));const _t=Z(S);if(_t!==C.__cacheKey){nt[_t]===void 0&&(nt[_t]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,X=!0),nt[_t].usedTimes++;const gt=nt[C.__cacheKey];gt!==void 0&&(nt[C.__cacheKey].usedTimes--,gt.usedTimes===0&&O(S)),C.__cacheKey=_t,C.__webglTexture=nt[_t].texture}return X}function re(C,S,X){return Math.floor(Math.floor(C/X)/S)}function Ue(C,S,X,ot){const _t=C.updateRanges;if(_t.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,X,ot,S.data);else{_t.sort((F,et)=>F.start-et.start);let gt=0;for(let F=1;F<_t.length;F++){const et=_t[gt],tt=_t[F],xt=et.start+et.count,mt=re(tt.start,S.width,4),ct=re(et.start,S.width,4);tt.start<=xt+1&&mt===ct&&re(tt.start+tt.count-1,S.width,4)===mt?et.count=Math.max(et.count,tt.start+tt.count-et.start):(++gt,_t[gt]=tt)}_t.length=gt+1;const j=e.getParameter(n.UNPACK_ROW_LENGTH),it=e.getParameter(n.UNPACK_SKIP_PIXELS),Mt=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let F=0,et=_t.length;F<et;F++){const tt=_t[F],xt=Math.floor(tt.start/4),mt=Math.ceil(tt.count/4),ct=xt%S.width,Ft=Math.floor(xt/S.width),jt=mt,lt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,ct),e.pixelStorei(n.UNPACK_SKIP_ROWS,Ft),e.texSubImage2D(n.TEXTURE_2D,0,ct,Ft,jt,lt,X,ot,S.data)}C.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,j),e.pixelStorei(n.UNPACK_SKIP_PIXELS,it),e.pixelStorei(n.UNPACK_SKIP_ROWS,Mt)}}function Be(C,S,X){let ot=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ot=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ot=n.TEXTURE_3D);const nt=xe(C,S),_t=S.source;e.bindTexture(ot,C.__webglTexture,n.TEXTURE0+X);const gt=i.get(_t);if(_t.version!==gt.__version||nt===!0){if(e.activeTexture(n.TEXTURE0+X),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){const lt=Te.getPrimaries(Te.workingColorSpace),Ht=S.colorSpace===is?null:Te.getPrimaries(S.colorSpace),$t=S.colorSpace===is||lt===Ht?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,$t)}e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let it=y(S.image,!1,s.maxTextureSize);it=Zt(S,it);const Mt=r.convert(S.format,S.colorSpace),F=r.convert(S.type);let et=A(S.internalFormat,Mt,F,S.normalized,S.colorSpace,S.isVideoTexture);pe(ot,S);let tt;const xt=S.mipmaps,mt=S.isVideoTexture!==!0,ct=gt.__version===void 0||nt===!0,Ft=_t.dataReady,jt=M(S,it);if(S.isDepthTexture)et=v(S.format===ss,S.type),ct&&(mt?e.texStorage2D(n.TEXTURE_2D,1,et,it.width,it.height):e.texImage2D(n.TEXTURE_2D,0,et,it.width,it.height,0,Mt,F,null));else if(S.isDataTexture)if(xt.length>0){mt&&ct&&e.texStorage2D(n.TEXTURE_2D,jt,et,xt[0].width,xt[0].height);for(let lt=0,Ht=xt.length;lt<Ht;lt++)tt=xt[lt],mt?Ft&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,tt.width,tt.height,Mt,F,tt.data):e.texImage2D(n.TEXTURE_2D,lt,et,tt.width,tt.height,0,Mt,F,tt.data);S.generateMipmaps=!1}else mt?(ct&&e.texStorage2D(n.TEXTURE_2D,jt,et,it.width,it.height),Ft&&Ue(S,it,Mt,F)):e.texImage2D(n.TEXTURE_2D,0,et,it.width,it.height,0,Mt,F,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){mt&&ct&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,et,xt[0].width,xt[0].height,it.depth);for(let lt=0,Ht=xt.length;lt<Ht;lt++)if(tt=xt[lt],S.format!==Cn)if(Mt!==null)if(mt){if(Ft)if(S.layerUpdates.size>0){const $t=Lc(tt.width,tt.height,S.format,S.type);for(const vt of S.layerUpdates){const le=tt.data.subarray(vt*$t/tt.data.BYTES_PER_ELEMENT,(vt+1)*$t/tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,vt,tt.width,tt.height,1,Mt,le)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,tt.width,tt.height,it.depth,Mt,tt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,lt,et,tt.width,tt.height,it.depth,0,tt.data,0,0);else se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else mt?Ft&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,tt.width,tt.height,it.depth,Mt,F,tt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,lt,et,tt.width,tt.height,it.depth,0,Mt,F,tt.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{mt&&ct&&e.texStorage2D(n.TEXTURE_2D,jt,et,xt[0].width,xt[0].height);for(let lt=0,Ht=xt.length;lt<Ht;lt++)tt=xt[lt],S.format!==Cn?Mt!==null?mt?Ft&&e.compressedTexSubImage2D(n.TEXTURE_2D,lt,0,0,tt.width,tt.height,Mt,tt.data):e.compressedTexImage2D(n.TEXTURE_2D,lt,et,tt.width,tt.height,0,tt.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):mt?Ft&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,tt.width,tt.height,Mt,F,tt.data):e.texImage2D(n.TEXTURE_2D,lt,et,tt.width,tt.height,0,Mt,F,tt.data)}else if(S.isDataArrayTexture)if(mt){if(ct&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,et,it.width,it.height,it.depth),Ft)if(S.layerUpdates.size>0){const lt=Lc(it.width,it.height,S.format,S.type);for(const Ht of S.layerUpdates){const $t=it.data.subarray(Ht*lt/it.data.BYTES_PER_ELEMENT,(Ht+1)*lt/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ht,it.width,it.height,1,Mt,F,$t)}S.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,Mt,F,it.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,et,it.width,it.height,it.depth,0,Mt,F,it.data);else if(S.isData3DTexture)mt?(ct&&e.texStorage3D(n.TEXTURE_3D,jt,et,it.width,it.height,it.depth),Ft&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,Mt,F,it.data)):e.texImage3D(n.TEXTURE_3D,0,et,it.width,it.height,it.depth,0,Mt,F,it.data);else if(S.isFramebufferTexture){if(ct)if(mt)e.texStorage2D(n.TEXTURE_2D,jt,et,it.width,it.height);else{let lt=it.width,Ht=it.height;for(let $t=0;$t<jt;$t++)e.texImage2D(n.TEXTURE_2D,$t,et,lt,Ht,0,Mt,F,null),lt>>=1,Ht>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in n){const lt=n.canvas;if(lt.hasAttribute("layoutsubtree")||lt.setAttribute("layoutsubtree","true"),it.parentNode!==lt){lt.appendChild(it),u.add(S),lt.onpaint=Ht=>{const $t=Ht.changedElements;for(const vt of u)$t.includes(vt.image)&&(vt.needsUpdate=!0)},lt.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,it);else{const $t=n.RGBA,vt=n.RGBA,le=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,$t,vt,le,it)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(xt.length>0){if(mt&&ct){const lt=Qt(xt[0]);e.texStorage2D(n.TEXTURE_2D,jt,et,lt.width,lt.height)}for(let lt=0,Ht=xt.length;lt<Ht;lt++)tt=xt[lt],mt?Ft&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,Mt,F,tt):e.texImage2D(n.TEXTURE_2D,lt,et,Mt,F,tt);S.generateMipmaps=!1}else if(mt){if(ct){const lt=Qt(it);e.texStorage2D(n.TEXTURE_2D,jt,et,lt.width,lt.height)}Ft&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,Mt,F,it)}else e.texImage2D(n.TEXTURE_2D,0,et,Mt,F,it);b(S)&&S.mipmapsAutoUpdate===!0&&_(ot),gt.__version=_t.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Je(C,S,X){if(S.image.length!==6)return;const ot=xe(C,S),nt=S.source;e.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+X);const _t=i.get(nt);if(nt.version!==_t.__version||ot===!0){e.activeTexture(n.TEXTURE0+X);const gt=Te.getPrimaries(Te.workingColorSpace),j=S.colorSpace===is?null:Te.getPrimaries(S.colorSpace),it=S.colorSpace===is||gt===j?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);const Mt=S.isCompressedTexture||S.image[0].isCompressedTexture,F=S.image[0]&&S.image[0].isDataTexture,et=[];for(let vt=0;vt<6;vt++)!Mt&&!F?et[vt]=y(S.image[vt],!0,s.maxCubemapSize):et[vt]=F?S.image[vt].image:S.image[vt],et[vt]=Zt(S,et[vt]);const tt=et[0],xt=r.convert(S.format,S.colorSpace),mt=r.convert(S.type);let ct=A(S.internalFormat,xt,mt,S.normalized,S.colorSpace);const Ft=S.isVideoTexture!==!0,jt=_t.__version===void 0||ot===!0,lt=nt.dataReady;let Ht=M(S,tt);pe(n.TEXTURE_CUBE_MAP,S);let $t;if(S.isDepthTexture){if(ct=v(S.format===ss,S.type),jt)if(Ft)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,ct,tt.width,tt.height);else for(let vt=0;vt<6;vt++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,ct,tt.width,tt.height,0,xt,mt,null)}else if(Mt){Ft&&jt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Ht,ct,tt.width,tt.height);for(let vt=0;vt<6;vt++){$t=et[vt].mipmaps;for(let le=0;le<$t.length;le++){const me=$t[le];S.format!==Cn?xt!==null?Ft?lt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le,0,0,me.width,me.height,xt,me.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le,ct,me.width,me.height,0,me.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ft?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le,0,0,me.width,me.height,xt,mt,me.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le,ct,me.width,me.height,0,xt,mt,me.data)}}}else{if($t=S.mipmaps,Ft&&jt){$t.length>0&&Ht++;const vt=Qt(et[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Ht,ct,vt.width,vt.height)}for(let vt=0;vt<6;vt++)if(F){Ft?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,et[vt].width,et[vt].height,xt,mt,et[vt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,ct,et[vt].width,et[vt].height,0,xt,mt,et[vt].data);for(let le=0;le<$t.length;le++){const ce=$t[le].image[vt].image;Ft?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le+1,0,0,ce.width,ce.height,xt,mt,ce.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le+1,ct,ce.width,ce.height,0,xt,mt,ce.data)}}else{Ft?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,xt,mt,et[vt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,ct,xt,mt,et[vt]);for(let le=0;le<$t.length;le++){const me=$t[le];Ft?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le+1,0,0,xt,mt,me.image[vt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+vt,le+1,ct,xt,mt,me.image[vt])}}}b(S)&&S.mipmapsAutoUpdate===!0&&_(n.TEXTURE_CUBE_MAP),_t.__version=nt.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function ze(C,S,X,ot,nt,_t){const gt=r.convert(X.format,X.colorSpace),j=r.convert(X.type),it=A(X.internalFormat,gt,j,X.normalized,X.colorSpace),Mt=i.get(S),F=i.get(X);if(F.__renderTarget=S,!Mt.__hasExternalTextures){const et=Math.max(1,S.width>>_t),tt=Math.max(1,S.height>>_t);nt===n.TEXTURE_3D||nt===n.TEXTURE_2D_ARRAY?e.texImage3D(nt,_t,it,et,tt,S.depth,0,gt,j,null):e.texImage2D(nt,_t,it,et,tt,0,gt,j,null)}e.bindFramebuffer(n.FRAMEBUFFER,C),ut(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,nt,F.__webglTexture,0,be(S)):(nt===n.TEXTURE_2D||nt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ot,nt,F.__webglTexture,_t),e.bindFramebuffer(n.FRAMEBUFFER,null)}function wi(C,S,X){if(n.bindRenderbuffer(n.RENDERBUFFER,C),S.depthBuffer){const ot=S.depthTexture,nt=ot&&ot.isDepthTexture?ot.type:null,_t=v(S.stencilBuffer,nt),gt=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ut(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,be(S),_t,S.width,S.height):X?n.renderbufferStorageMultisample(n.RENDERBUFFER,be(S),_t,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,_t,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,gt,n.RENDERBUFFER,C)}else{const ot=S.textures;for(let nt=0;nt<ot.length;nt++){const _t=ot[nt],gt=r.convert(_t.format,_t.colorSpace),j=r.convert(_t.type),it=A(_t.internalFormat,gt,j,_t.normalized,_t.colorSpace);ut(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,be(S),it,S.width,S.height):X?n.renderbufferStorageMultisample(n.RENDERBUFFER,be(S),it,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,it,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ke(C,S,X){const ot=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const nt=i.get(S.depthTexture);nt.__renderTarget=S;const _t=ot?S.depthTexture.image[0]:S.depthTexture.image;(!nt.__webglTexture||_t.width!==S.width||_t.height!==S.height)&&(_t.width=S.width,_t.height=S.height,S.depthTexture.needsUpdate=!0),ot?wt(S.depthTexture,0):pt(S.depthTexture,0);const gt=nt.__webglTexture,j=be(S),it=ot?n.TEXTURE_CUBE_MAP_POSITIVE_X+X:n.TEXTURE_2D,Mt=S.depthTexture.format===ss?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===ls)ut(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Mt,it,gt,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,Mt,it,gt,0);else if(S.depthTexture.format===ss)ut(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Mt,it,gt,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,Mt,it,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xi(C){const S=i.get(C),X=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){const ot=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ot){const nt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ot.removeEventListener("dispose",nt)};ot.addEventListener("dispose",nt),S.__depthDisposeCallback=nt}S.__boundDepthTexture=ot}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(X)for(let ot=0;ot<6;ot++)Ke(S.__webglFramebuffer[ot],C,ot);else C.texture.mipmaps.length>0?Ke(S.__webglFramebuffer[0],C,0):Ke(S.__webglFramebuffer,C,0);else if(X){S.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[ot]),S.__webglDepthbuffer[ot]===void 0)S.__webglDepthbuffer[ot]=n.createRenderbuffer(),wi(S.__webglDepthbuffer[ot],C,!1);else{const nt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_t=S.__webglDepthbuffer[ot];n.bindRenderbuffer(n.RENDERBUFFER,_t),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,_t)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),wi(S.__webglDepthbuffer,C,!1);else{const nt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_t=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,_t),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,_t)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function yi(C,S,X){const ot=i.get(C);S!==void 0&&ze(ot.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),X!==void 0&&xi(C)}function fi(C){const S=C.texture,X=i.get(C),ot=i.get(S);C.addEventListener("dispose",U),I(C);const nt=C.textures,_t=C.isWebGLCubeRenderTarget===!0,gt=nt.length>1;if(gt||(ot.__webglTexture===void 0&&(ot.__webglTexture=n.createTexture()),ot.__version=S.version,a.memory.textures++),_t){X.__webglFramebuffer=[];for(let j=0;j<6;j++)if(S.mipmaps.length>0){X.__webglFramebuffer[j]=[];for(let it=0;it<S.mipmaps.length;it++)X.__webglFramebuffer[j][it]=n.createFramebuffer()}else X.__webglFramebuffer[j]=n.createFramebuffer()}else{if(S.mipmaps.length>0){X.__webglFramebuffer=[];for(let j=0;j<S.mipmaps.length;j++)X.__webglFramebuffer[j]=n.createFramebuffer()}else X.__webglFramebuffer=n.createFramebuffer();if(gt)for(let j=0,it=nt.length;j<it;j++){const Mt=i.get(nt[j]);Mt.__webglTexture===void 0&&(Mt.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&ut(C)===!1){X.__webglMultisampledFramebuffer=n.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let j=0;j<nt.length;j++){const it=nt[j];X.__webglColorRenderbuffer[j]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,X.__webglColorRenderbuffer[j]);const Mt=r.convert(it.format,it.colorSpace),F=r.convert(it.type),et=A(it.internalFormat,Mt,F,it.normalized,it.colorSpace,C.isXRRenderTarget===!0),tt=be(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,tt,et,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+j,n.RENDERBUFFER,X.__webglColorRenderbuffer[j])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(X.__webglDepthRenderbuffer=n.createRenderbuffer(),wi(X.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(_t){e.bindTexture(n.TEXTURE_CUBE_MAP,ot.__webglTexture),pe(n.TEXTURE_CUBE_MAP,S);for(let j=0;j<6;j++)if(S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)ze(X.__webglFramebuffer[j][it],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,it);else ze(X.__webglFramebuffer[j],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);b(S)?_(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(gt){for(let j=0,it=nt.length;j<it;j++){const Mt=nt[j],F=i.get(Mt);let et=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(et=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(et,F.__webglTexture),pe(et,Mt),ze(X.__webglFramebuffer,C,Mt,n.COLOR_ATTACHMENT0+j,et,0),b(Mt)&&_(et)}e.unbindTexture()}else{let j=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(j=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(j,ot.__webglTexture),pe(j,S),S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)ze(X.__webglFramebuffer[it],C,S,n.COLOR_ATTACHMENT0,j,it);else ze(X.__webglFramebuffer,C,S,n.COLOR_ATTACHMENT0,j,0);b(S)?_(j):S.mipmaps.length>0&&n.texParameteri(j,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&xi(C)}function B(C){const S=C.textures;for(let X=0,ot=S.length;X<ot;X++){const nt=S[X];if(b(nt)&&nt.mipmapsAutoUpdate===!0){const _t=T(C),gt=i.get(nt).__webglTexture;e.bindTexture(_t,gt),_(_t),e.unbindTexture()}}}const ye=[];function oe(C){if(C.samples>0){if(ut(C)===!1){const S=C.textures,X=C.width,ot=C.height;let nt=n.COLOR_BUFFER_BIT;const _t=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,gt=i.get(C),j=S.length>1;if(j)for(let Mt=0;Mt<S.length;Mt++)e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Mt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Mt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Mt=0;Mt<S.length;Mt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(nt|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(nt|=n.STENCIL_BUFFER_BIT)),j){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,gt.__webglColorRenderbuffer[Mt]);const F=i.get(S[Mt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,F,0)}n.blitFramebuffer(0,0,X,ot,0,0,X,ot,nt,n.NEAREST),l===!0&&(ye.length=0,ye.push(n.COLOR_ATTACHMENT0+Mt),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&ye.push(_t),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ye))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),j)for(let Mt=0;Mt<S.length;Mt++){e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Mt,n.RENDERBUFFER,gt.__webglColorRenderbuffer[Mt]);const F=i.get(S[Mt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Mt,n.TEXTURE_2D,F,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const S=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function be(C){return Math.min(s.maxSamples,C.samples)}function ut(C){const S=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function qe(C){const S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Zt(C,S){const X=C.colorSpace,ot=C.format,nt=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||X!==Ra&&X!==is&&(Te.getTransfer(X)===We?(ot!==Cn||nt!==rn)&&se("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Re("WebGLTextures: Unsupported texture color space:",X)),S}function Qt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Gt,this.resetTextureUnits=H,this.getTextureUnits=K,this.setTextureUnits=ft,this.setTexture2D=pt,this.setTexture2DArray=bt,this.setTexture3D=It,this.setTextureCube=wt,this.rebindTextures=yi,this.setupRenderTarget=fi,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=oe,this.setupDepthRenderbuffer=xi,this.setupFrameBufferTexture=ze,this.useMultisampledRTT=ut,this.dispose=Y}function Iv(n,t){function e(i,s=is){let r;const a=Te.getTransfer(s);if(i===rn)return n.UNSIGNED_BYTE;if(i===wl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Al)return n.UNSIGNED_SHORT_5_5_5_1;if(i===kh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Oh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Uh)return n.BYTE;if(i===Nh)return n.SHORT;if(i===Cr)return n.UNSIGNED_SHORT;if(i===bl)return n.INT;if(i===Pn)return n.UNSIGNED_INT;if(i===En)return n.FLOAT;if(i===Dn)return n.HALF_FLOAT;if(i===Bh)return n.ALPHA;if(i===zh)return n.RGB;if(i===Cn)return n.RGBA;if(i===ls)return n.DEPTH_COMPONENT;if(i===ss)return n.DEPTH_STENCIL;if(i===Gh)return n.RED;if(i===Tl)return n.RED_INTEGER;if(i===ys)return n.RG;if(i===El)return n.RG_INTEGER;if(i===Cl)return n.RGBA_INTEGER;if(i===xa||i===ya||i===_a||i===Ma)if(a===We)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===xa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===xa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===_a)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ma)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===No||i===ko||i===Oo||i===Bo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===No)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Bo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===zo||i===Go||i===Ho||i===Vo||i===Wo||i===Ea||i===Xo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===zo||i===Go)return a===We?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ho)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Vo)return r.COMPRESSED_R11_EAC;if(i===Wo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Ea)return r.COMPRESSED_RG11_EAC;if(i===Xo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Yo||i===qo||i===Zo||i===$o||i===Ko||i===Jo||i===Qo||i===jo||i===tl||i===el||i===il||i===nl||i===sl||i===rl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Yo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===qo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Zo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$o)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ko)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Jo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Qo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===jo)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===tl)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===el)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===il)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===nl)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===sl)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===rl)return a===We?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===al||i===ol||i===ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===al)return a===We?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ol)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===cl||i===hl||i===Ca||i===ul)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===cl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===hl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ca)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ul)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ks?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Fv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Uv=`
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

}`;class Nv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new iu(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Ln({vertexShader:Fv,fragmentShader:Uv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Pt(new as(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class kv extends Ms{constructor(t,e){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null;const x=typeof XRWebGLBinding<"u",m=new Nv,g={},y=e.getContextAttributes();let b=null,_=null;const T=[],A=[],v=new At;let M=null,I=null;const L=new vn;L.viewport=new ni;const N=new vn;N.viewport=new ni;const U=[L,N],z=new Zf;let P=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let pt=T[Z];return pt===void 0&&(pt=new Qa,T[Z]=pt),pt.getTargetRaySpace()},this.getControllerGrip=function(Z){let pt=T[Z];return pt===void 0&&(pt=new Qa,T[Z]=pt),pt.getGripSpace()},this.getHand=function(Z){let pt=T[Z];return pt===void 0&&(pt=new Qa,T[Z]=pt),pt.getHandSpace()};function J(Z){const pt=A.indexOf(Z.inputSource);if(pt===-1)return;const bt=T[pt];bt!==void 0&&(bt.update(Z.inputSource,Z.frame,c||a),bt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function O(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",Q);for(let Z=0;Z<T.length;Z++){const pt=A[Z];pt!==null&&(A[Z]=null,T[Z].disconnect(pt))}P=null,Y=null,m.reset();for(const Z in g)delete g[Z];if(t.setRenderTarget(b),d=null,f=null,u=null,s=null,_=null,Gt.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(v.width,v.height,!1),I!==null){const Z=I.camera;Z.fov=I.fov,Z.zoom=I.zoom,Z.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&se("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&se("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",O),s.addEventListener("inputsourceschange",Q),y.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let bt=null,It=null,wt=null;y.depth&&(wt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,bt=y.stencil?ss:ls,It=y.stencil?Ks:Pn);const Yt={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Yt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Rn(f.textureWidth,f.textureHeight,{format:Cn,type:rn,depthTexture:new Js(f.textureWidth,f.textureHeight,It,void 0,void 0,void 0,void 0,void 0,void 0,bt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const bt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,bt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Rn(d.framebufferWidth,d.framebufferHeight,{format:Cn,type:rn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Gt.setContext(s),Gt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(Z){for(let pt=0;pt<Z.removed.length;pt++){const bt=Z.removed[pt],It=A.indexOf(bt);It>=0&&(A[It]=null,T[It].disconnect(bt))}for(let pt=0;pt<Z.added.length;pt++){const bt=Z.added[pt];let It=A.indexOf(bt);if(It===-1){for(let Yt=0;Yt<T.length;Yt++)if(Yt>=A.length){A.push(bt),It=Yt;break}else if(A[Yt]===null){A[Yt]=bt,It=Yt;break}if(It===-1)break}const wt=T[It];wt&&wt.connect(bt)}}function G(Z,pt){pt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(pt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let pt=Z.near,bt=Z.far;m.texture!==null&&(m.depthNear>0&&(pt=m.depthNear),m.depthFar>0&&(bt=m.depthFar)),z.near=N.near=L.near=pt,z.far=N.far=L.far=bt,(P!==z.near||Y!==z.far)&&(s.updateRenderState({depthNear:z.near,depthFar:z.far}),P=z.near,Y=z.far),z.layers.mask=Z.layers.mask|6,L.layers.mask=z.layers.mask&-5,N.layers.mask=z.layers.mask&-3;const It=Z.parent,wt=z.cameras;G(z,It);for(let Yt=0;Yt<wt.length;Yt++)G(wt[Yt],It);z.projectionMatrix.copy(L.projectionMatrix),z.projectionMatrixInverse.copy(L.projectionMatrixInverse),I===null&&Z.isPerspectiveCamera&&(I={camera:Z,fov:Z.fov,zoom:Z.zoom}),H(Z,z,It)};function H(Z,pt,bt){bt===null?Z.matrix.copy(pt.matrixWorld):(Z.matrix.copy(bt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(pt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(pt.projectionMatrix),Z.projectionMatrixInverse.copy(pt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Rr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Z){l=Z,f!==null&&(f.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(z)},this.getCameraTexture=function(Z){return g[Z]};let K=null;function ft(Z,pt){if(h=pt.getViewerPose(c||a),p=pt,h!==null){const bt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let It=!1;bt.length!==z.cameras.length&&(z.cameras.length=0,It=!0);for(let Et=0;Et<bt.length;Et++){const pe=bt[Et];let xe=null;if(d!==null)xe=d.getViewport(pe);else{const Ue=u.getViewSubImage(f,pe);xe=Ue.viewport,Et===0&&(t.setRenderTargetTextures(_,Ue.colorTexture,Ue.depthStencilTexture),t.setRenderTarget(_))}let re=U[Et];re===void 0&&(re=new vn,re.layers.enable(Et),re.viewport=new ni,U[Et]=re),re.matrix.fromArray(pe.transform.matrix),re.matrix.decompose(re.position,re.quaternion,re.scale),re.projectionMatrix.fromArray(pe.projectionMatrix),re.projectionMatrixInverse.copy(re.projectionMatrix).invert(),re.viewport.set(xe.x,xe.y,xe.width,xe.height),Et===0&&(z.matrix.copy(re.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),It===!0&&z.cameras.push(re)}const wt=s.enabledFeatures;if(wt&&wt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();const Et=u.getDepthInformation(bt[0]);Et&&Et.isValid&&Et.texture&&m.init(Et,s.renderState)}if(wt&&wt.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let Et=0;Et<bt.length;Et++){const pe=bt[Et].camera;if(pe){let xe=g[pe];xe||(xe=new iu,g[pe]=xe);const re=u.getCameraImage(pe);xe.sourceTexture=re}}}}for(let bt=0;bt<T.length;bt++){const It=A[bt],wt=T[bt];It!==null&&wt!==void 0&&wt.update(It,pt,c||a)}K&&K(Z,pt),pt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:pt}),p=null}const Gt=new fu;Gt.setAnimationLoop(ft),this.setAnimationLoop=function(Z){K=Z},this.dispose=function(){}}}const Ov=new Ye,bu=new ue;bu.set(-1,0,0,0,1,0,0,0,1);function Bv(n,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,uu(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,y,b,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,y,b):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Zi&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Zi&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const y=t.get(g),b=y.envMap,_=y.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(Ov.makeRotationFromEuler(_)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(bu),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,b){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=b*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Zi&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function zv(n,t,e,i){let s={},r={};function a(y,b){const _=b.program;i.uniformBlockBinding(y,_,s[y.id])}function o(y,b){let _=s[y.id];_===void 0&&(p(y),_=l(y),s[y.id]=_,y.addEventListener("dispose",m));const T=b.program;i.updateUBOMapping(y,T);const A=t.render.frame;r[y.id]!==A&&(c(y),r[y.id]=A)}function l(y){const b=n.createBuffer(),_=y.__size,T=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,_,T),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(y){const b=s[y.id],_=y.uniforms,T=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let A=0,v=_.length;A<v;A++){const M=_[A];if(Array.isArray(M))for(let I=0,L=M.length;I<L;I++)h(M[I],A,I,T);else h(M,A,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(y,b,_,T){if(f(y,b,_,T)===!0){const A=y.__offset,v=y.value;if(Array.isArray(v)){let M=0;for(let I=0;I<v.length;I++){const L=v[I],N=x(L,!0);u(L,y.__data,M),M+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,A,y.__data)}}function u(y,b,_){typeof y=="number"||typeof y=="boolean"?b[_]=y:y.isMatrix3?(b[_]=y.elements[0],b[_+1]=y.elements[1],b[_+2]=y.elements[2],b[_+3]=0,b[_+4]=y.elements[3],b[_+5]=y.elements[4],b[_+6]=y.elements[5],b[_+7]=0,b[_+8]=y.elements[6],b[_+9]=y.elements[7],b[_+10]=y.elements[8],b[_+11]=0):ArrayBuffer.isView(y)?b.set(y.subarray(0,b.length-_),_):y.toArray(b,_)}function f(y,b,_,T){const A=y.value,v=b+"_"+_;if(Array.isArray(A)){T[v]===void 0&&(T[v]=[]);const M=T[v];let I=!1;for(let L=0;L<A.length;L++)d(A[L],M,L)===!0&&(I=!0);return I}return d(A,T,v)}function d(y,b,_){if(b[_]===void 0)return typeof y=="number"||typeof y=="boolean"?b[_]=y:ArrayBuffer.isView(y)?b[_]=y.slice():b[_]=y.clone(),!0;{const T=b[_];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return b[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function p(y){const b=y.uniforms;let _=0;const T=16;for(let v=0,M=b.length;v<M;v++){const I=Array.isArray(b[v])?b[v]:[b[v]];for(let L=0,N=I.length;L<N;L++){const U=I[L],z=Array.isArray(U.value)?U.value:[U.value],P=Array.isArray(b[v])||Array.isArray(U.value);let Y=_;for(let O=0,Q=z.length;O<Q;O++){const G=z[O],H=x(G,P),K=_%T,ft=K%H.boundary,Gt=K+ft;_+=ft,Gt!==0&&T-Gt<H.storage&&(_+=T-Gt),O===0&&(Y=_),_+=H.storage}const J=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new J((_-Y)/Float32Array.BYTES_PER_ELEMENT),U.__offset=Y}}const A=_%T;return A>0&&(_+=T-A),y.__size=_,y.__cache={},this}function x(y,b){const _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?se("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):se("WebGLRenderer: Unsupported uniform value type.",y),b===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(y){const b=y.target;b.removeEventListener("dispose",m),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(const y in s)n.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:g}}const Gv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Sn=null;function Hv(){return Sn===null&&(Sn=new lf(Gv,16,16,ys,Dn),Sn.name="DFG_LUT",Sn.minFilter=qi,Sn.magFilter=qi,Sn.wrapS=Hn,Sn.wrapT=Hn,Sn.generateMipmaps=!1,Sn.needsUpdate=!0),Sn}class Vv{constructor(t={}){const{canvas:e=_d(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=rn}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;const x=d,m=new Set([Cl,El,Tl]),g=new Set([rn,Pn,Cr,Ks,wl,Al]),y=new Uint32Array(4),b=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]};let T=null,A=null;const v=[],M=[];let I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Vn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const L=this;let N=!1,U=null,z=null,P=null,Y=null;this._outputColorSpace=Ai;let J=0,O=0,Q=null,G=-1,H=null;const K=new ni,ft=new ni;let Gt=null;const Z=new Vt(0);let pt=0,bt=e.width,It=e.height,wt=1,Yt=null,Ee=null;const Et=new ni(0,0,bt,It),pe=new ni(0,0,bt,It);let xe=!1;const re=new Ua,Ue=new Ul;let Be=!1,Je=!1;const ze=new Ye,wi=new E,Ke=new ni,xi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let yi=!1;function fi(){return Q===null?wt:1}let B=i;function ye(w,k){return e.getContext(w,k)}let oe,be,ut,qe,Zt,Qt,C,S,X,ot,nt,_t,gt,j,it,Mt,F,et,tt,xt,mt,ct,Ft;try{const w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Sl}`),e.addEventListener("webglcontextlost",Ht,!1),e.addEventListener("webglcontextrestored",$t,!1),e.addEventListener("webglcontextcreationerror",vt,!1),B===null){const k="webgl2";if(B=ye(k,w),B===null)throw ye(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}jt()}catch(w){throw e.removeEventListener("webglcontextlost",Ht,!1),e.removeEventListener("webglcontextrestored",$t,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),Re("WebGLRenderer: "+w.message),w}function jt(){oe=new Ym(B),oe.init(),mt=new Iv(B,oe),be=new Um(B,oe,t,mt),ut=new Dv(B,oe),be.reversedDepthBuffer&&f&&ut.buffers.depth.setReversed(!0),z=B.createFramebuffer(),P=B.createFramebuffer(),Y=B.createFramebuffer(),qe=new $m(B),Zt=new vv,Qt=new Lv(B,oe,ut,Zt,be,mt,qe),C=new Xm(L),S=new Jf(B),ct=new Im(B,S),X=new qm(B,S,qe,ct),ot=new Jm(B,X,S,ct,qe),et=new Km(B,be,Qt),it=new Nm(Zt),nt=new gv(L,C,oe,be,ct,it),_t=new Bv(L,Zt),gt=new yv,j=new Av(oe),F=new Lm(L,C,ut,ot,p,l),Mt=new Pv(L,ot,be),Ft=new zv(B,qe,be,ut),tt=new Fm(B,oe,qe),xt=new Zm(B,oe,qe),qe.programs=nt.programs,L.capabilities=be,L.extensions=oe,L.properties=Zt,L.renderLists=gt,L.shadowMap=Mt,L.state=ut,L.info=qe}x!==rn&&(I=new jm(x,e.width,e.height,o,s,r));const lt=new kv(L,B);this.xr=lt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const w=oe.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=oe.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return wt},this.setPixelRatio=function(w){w!==void 0&&(wt=w,this.setSize(bt,It,!1))},this.getSize=function(w){return w.set(bt,It)},this.setSize=function(w,k,$=!0){if(lt.isPresenting){se("WebGLRenderer: Can't change size while VR device is presenting.");return}bt=w,It=k,e.width=Math.floor(w*wt),e.height=Math.floor(k*wt),$===!0&&(e.style.width=w+"px",e.style.height=k+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,w,k)},this.getDrawingBufferSize=function(w){return w.set(bt*wt,It*wt).floor()},this.setDrawingBufferSize=function(w,k,$){bt=w,It=k,wt=$,e.width=Math.floor(w*$),e.height=Math.floor(k*$),this.setViewport(0,0,w,k)},this.setEffects=function(w){if(x===rn){Re("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let k=0;k<w.length;k++)if(w[k].isOutputPass===!0){se("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(K)},this.getViewport=function(w){return w.copy(Et)},this.setViewport=function(w,k,$,V){w.isVector4?Et.set(w.x,w.y,w.z,w.w):Et.set(w,k,$,V),ut.viewport(K.copy(Et).multiplyScalar(fi()).round())},this.getScissor=function(w){return w.copy(pe)},this.setScissor=function(w,k,$,V){w.isVector4?pe.set(w.x,w.y,w.z,w.w):pe.set(w,k,$,V),ut.scissor(ft.copy(pe).multiplyScalar(fi()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(w){ut.setScissorTest(xe=w)},this.setOpaqueSort=function(w){Yt=w},this.setTransparentSort=function(w){Ee=w},this.getClearColor=function(w){return w.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(w=!0,k=!0,$=!0){let V=0;if(w){let W=!1;if(Q!==null){const St=Q.texture.format;W=m.has(St)}if(W){const St=Q.texture.type,kt=g.has(St),yt=F.getClearColor(),Rt=F.getClearAlpha(),zt=yt.r,te=yt.g,ge=yt.b;kt?(y[0]=zt,y[1]=te,y[2]=ge,y[3]=Rt,B.clearBufferuiv(B.COLOR,0,y)):(b[0]=zt,b[1]=te,b[2]=ge,b[3]=Rt,B.clearBufferiv(B.COLOR,0,b))}else V|=B.COLOR_BUFFER_BIT}k&&(V|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(V|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&B.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),U=w},this.dispose=function(){e.removeEventListener("webglcontextlost",Ht,!1),e.removeEventListener("webglcontextrestored",$t,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),F.dispose(),gt.dispose(),j.dispose(),Qt.dispose(),Zt.dispose(),C.dispose(),ot.dispose(),X.dispose(),ct.dispose(),Ft.dispose(),nt.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",cn),lt.removeEventListener("sessionend",Fn),Fi.stop()};function Ht(w){w.preventDefault(),Ia("WebGLRenderer: Context Lost."),N=!0}function $t(){Ia("WebGLRenderer: Context Restored."),N=!1;const w=qe.autoReset,k=Mt.enabled,$=Mt.autoUpdate,V=Mt.needsUpdate,W=Mt.type;jt(),qe.autoReset=w,Mt.enabled=k,Mt.autoUpdate=$,Mt.needsUpdate=V,Mt.type=W}function vt(w){Re("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function le(w){const k=w.target;k.removeEventListener("dispose",le),me(k)}function me(w){ce(w),Zt.remove(w)}function ce(w){const k=Zt.get(w).programs;k!==void 0&&(k.forEach(function($){nt.releaseProgram($)}),w.isShaderMaterial&&nt.releaseShaderCache(w))}this.renderBufferDirect=function(w,k,$,V,W,St){k===null&&(k=xi);const kt=W.isMesh&&W.matrixWorld.determinantAffine()<0,yt=ws(w,k,$,V,W);ut.setMaterial(V,kt);let Rt=$.index,zt=1;if(V.wireframe===!0){if(Rt=X.getWireframeAttribute($),Rt===void 0)return;zt=2}const te=$.drawRange,ge=$.attributes.position;let Ot=te.start*zt,de=(te.start+te.count)*zt;St!==null&&(Ot=Math.max(Ot,St.start*zt),de=Math.min(de,(St.start+St.count)*zt)),Rt!==null?(Ot=Math.max(Ot,0),de=Math.min(de,Rt.count)):ge!=null&&(Ot=Math.max(Ot,0),de=Math.min(de,ge.count));const Qe=de-Ot;if(Qe<0||Qe===1/0)return;ct.setup(W,V,yt,$,Rt);let Ie,Pe=tt;if(Rt!==null&&(Ie=S.get(Rt),Pe=xt,Pe.setIndex(Ie)),W.isMesh)V.wireframe===!0?(ut.setLineWidth(V.wireframeLinewidth*fi()),Pe.setMode(B.LINES)):Pe.setMode(B.TRIANGLES);else if(W.isLine){let je=V.linewidth;je===void 0&&(je=1),ut.setLineWidth(je*fi()),W.isLineSegments?Pe.setMode(B.LINES):W.isLineLoop?Pe.setMode(B.LINE_LOOP):Pe.setMode(B.LINE_STRIP)}else W.isPoints?Pe.setMode(B.POINTS):W.isSprite&&Pe.setMode(B.TRIANGLES);if(W.isBatchedMesh)if(oe.get("WEBGL_multi_draw"))Pe.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{const je=W._multiDrawStarts,Ut=W._multiDrawCounts,oi=W._multiDrawCount,Se=Rt?S.get(Rt).bytesPerElement:1,en=Zt.get(V).currentProgram.getUniforms();for(let li=0;li<oi;li++)en.setValue(B,"_gl_DrawID",li),Pe.render(je[li]/Se,Ut[li])}else if(W.isInstancedMesh)Pe.renderInstances(Ot,Qe,W.count);else if($.isInstancedBufferGeometry){const je=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ut=Math.min($.instanceCount,je);Pe.renderInstances(Ot,Qe,Ut)}else Pe.render(Ot,Qe)};function we(w,k,$,V){U!==null&&w.isNodeMaterial&&U.setObject(V,w),Be===!0&&it.setState(w,$,!1),w.transparent===!0&&w.side===Yi&&w.forceSinglePass===!1?(w.side=Zi,w.needsUpdate=!0,hn(w,k,V),w.side=os,w.needsUpdate=!0,hn(w,k,V),w.side=Yi):hn(w,k,V)}this.compile=function(w,k,$=null){$===null&&($=w),U!==null&&U.renderStart(w,k,$),A=j.get($),A.init(k),M.push(A),$.traverseVisible(function(W){W.isLight&&W.layers.test(k.layers)&&(A.pushLight(W),W.castShadow&&A.pushShadow(W))}),w!==$&&w.traverseVisible(function(W){W.isLight&&W.layers.test(k.layers)&&(A.pushLight(W),W.castShadow&&A.pushShadow(W))}),A.setupLights(),U!==null&&U.updateLights(A.state.lightsArray),Je=this.localClippingEnabled,Be=it.init(this.clippingPlanes,Je),Be===!0&&it.setGlobalState(this.clippingPlanes,k),U!==null&&Mt.render(A.state.shadowsArray,$,k);const V=new Set;return w.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;const St=W.material;if(St)if(Array.isArray(St))for(let kt=0;kt<St.length;kt++){const yt=St[kt];we(yt,$,k,W),V.add(yt)}else we(St,$,k,W),V.add(St)}),A=M.pop(),U!==null&&U.renderEnd(),V},this.compileAsync=function(w,k,$=null){const V=this.compile(w,k,$);return new Promise(W=>{function St(){if(V.forEach(function(kt){const Rt=Zt.get(kt).currentProgram;(Rt===void 0||Rt.isReady())&&V.delete(kt)}),V.size===0){W(w);return}setTimeout(St,10)}oe.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let Ze=null;function si(w){Ze&&Ze(w)}function cn(){Fi.stop()}function Fn(){Fi.start()}const Fi=new fu;Fi.setAnimationLoop(si),typeof self<"u"&&Fi.setContext(self),this.setAnimationLoop=function(w){Ze=w,lt.setAnimationLoop(w),w===null?Fi.stop():Fi.start()},lt.addEventListener("sessionstart",cn),lt.addEventListener("sessionend",Fn),this.render=function(w,k){if(k!==void 0&&k.isCamera!==!0){Re("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(w,k);const $=lt.enabled===!0&&lt.isPresenting===!0,V=I!==null&&(Q===null||$)&&I.begin(L,Q);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(k),k=lt.getCamera()),w.isScene===!0&&w.onBeforeRender(L,w,k,Q),A=j.get(w,M.length),A.init(k),A.state.textureUnits=Qt.getTextureUnits(),M.push(A),ze.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?Ue.setFromArrayCamera(k):re.setFromProjectionMatrix(ze,xn,k.reversedDepth),Je=this.localClippingEnabled,Be=it.init(this.clippingPlanes,Je),T=gt.get(w,v.length),T.init(),v.push(T),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){const kt=L.xr.getDepthSensingMesh();kt!==null&&_i(kt,k,-1/0,L.sortObjects)}_i(w,k,0,L.sortObjects),T.finish(),U!==null&&U.updateLights(A.state.lightsArray),L.sortObjects===!0&&T.sort(Yt,Ee),yi=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,yi&&F.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),Be===!0&&it.beginShadows();const W=A.state.shadowsArray;if(Mt.render(W,w,k),Be===!0&&it.endShadows(),(V&&I.hasRenderPass())===!1){const kt=T.opaque,yt=T.transmissive;if(A.setupLights(),k.isArrayCamera){const Rt=k.cameras;if(yt.length>0)for(let zt=0,te=Rt.length;zt<te;zt++){const ge=Rt[zt];Mi(kt,yt,w,ge)}yi&&F.render(w);for(let zt=0,te=Rt.length;zt<te;zt++){const ge=Rt[zt];cs(T,w,ge,ge.viewport)}}else yt.length>0&&Mi(kt,yt,w,k),yi&&F.render(w),cs(T,w,k)}Q!==null&&O===0&&(Qt.updateMultisampleRenderTarget(Q),Qt.updateRenderTargetMipmap(Q)),V&&I.end(L),w.isScene===!0&&w.onAfterRender(L,w,k),ct.resetDefaultState(),G=-1,H=null,M.pop(),M.length>0?(A=M[M.length-1],Qt.setTextureUnits(A.state.textureUnits),Be===!0&&it.setGlobalState(L.clippingPlanes,A.state.camera)):A=null,v.pop(),v.length>0?T=v[v.length-1]:T=null,U!==null&&U.renderEnd()};function _i(w,k,$,V){if(w.visible===!1)return;if(w.layers.test(k.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(k);else if(w.isLight)A.pushLight(w),w.castShadow&&A.pushShadow(w);else if(w.isSprite){const kt=k.isArrayCamera?Ue:re;if(!w.frustumCulled||w.intersectsFrustum(kt)){V&&Ke.setFromMatrixPosition(w.matrixWorld).applyMatrix4(ze);const yt=ot.update(w),Rt=w.material;Rt.visible&&T.push(w,yt,Rt,$,Ke.z,null,k)}}else if(w.isMesh||w.isLine||w.isPoints){const kt=k.isArrayCamera?Ue:re;if(!w.frustumCulled||w.intersectsFrustum(kt)){const yt=ot.update(w),Rt=w.material;if(V&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ke.copy(w.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Ke.copy(yt.boundingSphere.center)),Ke.applyMatrix4(w.matrixWorld).applyMatrix4(ze)),Array.isArray(Rt)){const zt=yt.groups;for(let te=0,ge=zt.length;te<ge;te++){const Ot=zt[te],de=Rt[Ot.materialIndex];de&&de.visible&&T.push(w,yt,de,$,Ke.z,Ot,k)}}else Rt.visible&&T.push(w,yt,Rt,$,Ke.z,null,k)}}}const St=w.children;for(let kt=0,yt=St.length;kt<yt;kt++)_i(St[kt],k,$,V)}function cs(w,k,$,V){const{opaque:W,transmissive:St,transparent:kt}=w;A.setupLightsView($),Be===!0&&it.setGlobalState(L.clippingPlanes,$),V&&ut.viewport(K.copy(V)),W.length>0&&Hi(W,k,$),St.length>0&&Hi(St,k,$),kt.length>0&&Hi(kt,k,$),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Mi(w,k,$,V){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[V.id]===void 0){const Ot=oe.has("EXT_color_buffer_half_float")||oe.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[V.id]=new Rn(1,1,{generateMipmaps:!0,type:Ot?Dn:rn,minFilter:ns,samples:Math.max(4,be.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Te.workingColorSpace})}const St=A.state.transmissionRenderTarget[V.id],kt=V.viewport||K;St.setSize(kt.z*L.transmissionResolutionScale,kt.w*L.transmissionResolutionScale);const yt=L.getRenderTarget(),Rt=L.getActiveCubeFace(),zt=L.getActiveMipmapLevel();L.setRenderTarget(St),L.getClearColor(Z),pt=L.getClearAlpha(),pt<1&&L.setClearColor(16777215,.5),L.clear(),yi&&F.render($);const te=L.toneMapping;L.toneMapping=Vn;const ge=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),A.setupLightsView(V),Be===!0&&it.setGlobalState(L.clippingPlanes,V),Hi(w,$,V),Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St),oe.has("WEBGL_multisampled_render_to_texture")===!1){let Ot=!1;for(let de=0,Qe=k.length;de<Qe;de++){const Ie=k[de],{object:Pe,geometry:je,material:Ut,group:oi}=Ie;if(Ut.side===Yi&&Pe.layers.test(V.layers)){const Se=Ut.side;Ut.side=Zi,Ut.needsUpdate=!0,Un(Pe,$,V,je,Ut,oi),Ut.side=Se,Ut.needsUpdate=!0,Ot=!0}}Ot===!0&&(Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St))}L.setRenderTarget(yt,Rt,zt),L.setClearColor(Z,pt),ge!==void 0&&(V.viewport=ge),L.toneMapping=te}function Hi(w,k,$){const V=k.isScene===!0?k.overrideMaterial:null;for(let W=0,St=w.length;W<St;W++){const kt=w[W],{object:yt,geometry:Rt,group:zt}=kt;let te=kt.material;te.allowOverride===!0&&V!==null&&(te=V),yt.layers.test($.layers)&&Un(yt,k,$,Rt,te,zt)}}function Un(w,k,$,V,W,St){U!==null&&W.isNodeMaterial&&U.setObject(w,W),w.onBeforeRender(L,k,$,V,W,St),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),W.onBeforeRender(L,k,$,V,w,St),W.transparent===!0&&W.side===Yi&&W.forceSinglePass===!1?(W.side=Zi,W.needsUpdate=!0,L.renderBufferDirect($,k,V,W,w,St),W.side=os,W.needsUpdate=!0,L.renderBufferDirect($,k,V,W,w,St),W.side=Yi):L.renderBufferDirect($,k,V,W,w,St),w.onAfterRender(L,k,$,V,W,St)}function hs(w){let k=0;for(const $ of w)$.texture!==null&&k++;return k}function hn(w,k,$){k.isScene!==!0&&(k=xi);const V=Zt.get(w),W=A.state.lights,St=A.state.shadowsArray,kt=W.state.version,yt=nt.getParameters(w,W.state,St,k,$,A.state.lightProbeGridArray),Rt=nt.getProgramCacheKey(yt);let zt=V.programs;V.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?k.environment:null,V.fog=k.fog;const te=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;V.envMap=C.get(w.envMap||V.environment,te),V.envMapRotation=V.environment!==null&&w.envMap===null?k.environmentRotation:w.envMapRotation,zt===void 0&&(w.addEventListener("dispose",le),zt=new Map,V.programs=zt,V.programVariants=new Map);let ge=zt.get(Rt);if(ge!==void 0){if(V.currentProgram===ge&&V.lightsStateVersion===kt)return bs(w,yt),ge}else yt.uniforms=nt.getUniforms(w),U!==null&&w.isNodeMaterial&&U.build(w,$,yt),w.onBeforeCompile(yt,L),ge=nt.acquireProgram(yt,Rt),zt.set(Rt,ge),V.uniforms=yt.uniforms;const Ot=V.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ot.clippingPlanes=it.uniform),bs(w,yt),V.needsLights=Ki(w),V.lightsStateVersion=kt,V.needsLights&&(Ot.ambientLightColor.value=W.state.ambient,Ot.lightProbe.value=W.state.probe,Ot.sunLights.value=W.state.sun,Ot.sunLightShadows.value=W.state.sunShadow,Ot.directionalLights.value=W.state.directional,Ot.directionalLightShadows.value=W.state.directionalShadow,Ot.spotLights.value=W.state.spot,Ot.spotLightShadows.value=W.state.spotShadow,Ot.rectAreaLights.value=W.state.rectArea,Ot.ltc_1.value=W.state.rectAreaLTC1,Ot.ltc_2.value=W.state.rectAreaLTC2,Ot.pointLights.value=W.state.point,Ot.pointLightShadows.value=W.state.pointShadow,Ot.hemisphereLights.value=W.state.hemi,Ot.sunShadowMatrix.value=W.state.sunShadowMatrix,Ot.sunShadowCascade.value=W.state.sunShadowCascade,Ot.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ot.spotLightMatrix.value=W.state.spotLightMatrix,Ot.spotLightMap.value=W.state.spotLightMap,Ot.pointShadowMatrix.value=W.state.pointShadowMatrix),V.numLightProbeGrids=hs(A.state.lightProbeGridArray),V.currentProgram=ge,V.uniformsList=null,ge}function Ss(w,k,$,V,W){const St=Zt.get(w),kt=St.currentProgram.id+","+V+","+W;let yt=St.programVariants.get(kt);return yt===void 0?(yt=hn(w,k,$),St.programVariants.set(kt,yt)):(St.currentProgram=yt,St.uniformsList=null,St.outputColorSpace=V,St.toneMapping=W),yt}function yn(w){if(w.uniformsList===null){const k=w.currentProgram.getUniforms();w.uniformsList=ba.seqWithValue(k.seq,w.uniforms)}return w.uniformsList}function bs(w,k){const $=Zt.get(w);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function ws(w,k,$,V,W){k.isScene!==!0&&(k=xi),Qt.resetTextureUnits();const St=k.fog,kt=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?k.environment:null,yt=Q===null?L.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Te.workingColorSpace,Rt=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,zt=C.get(V.envMap||kt,Rt),te=V.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ge=!!$.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ot=!!$.morphAttributes.position,de=!!$.morphAttributes.normal,Qe=!!$.morphAttributes.color;let Ie=Vn;V.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Ie=L.toneMapping);const Pe=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,je=Pe!==void 0?Pe.length:0,Ut=Zt.get(V),oi=A.state.lights;if(Be===!0&&(Je===!0||w!==H)){const Ge=w===H&&V.id===G;it.setState(V,w,Ge)}let Se=!1,en=!1;V.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==oi.state.version||W.isBatchedMesh&&Ut.batching===!1||!W.isBatchedMesh&&Ut.batching===!0||W.isBatchedMesh&&Ut.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Ut.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Ut.instancing===!1||!W.isInstancedMesh&&Ut.instancing===!0||W.isSkinnedMesh&&Ut.skinning===!1||!W.isSkinnedMesh&&Ut.skinning===!0||W.isInstancedMesh&&Ut.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Ut.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Ut.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Ut.instancingMorph===!1&&W.morphTexture!==null||Ut.envMap!==zt||V.fog===!0&&Ut.fog!==St||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==it.numPlanes||Ut.numIntersection!==it.numIntersection)||Ut.vertexAlphas!==te||Ut.vertexTangents!==ge||Ut.morphTargets!==Ot||Ut.morphNormals!==de||Ut.morphColors!==Qe||Ut.morphTargetsCount!==je||Ut.numLightProbeGrids!==hs(A.state.lightProbeGridArray)?Se=!0:(Ut.outputColorSpace!==yt||Ut.toneMapping!==Ie)&&(en=!0):(Se=!0,Ut.__version=V.version);let li=Ut.currentProgram;(Se===!0||en===!0)&&(li=en===!0?Ss(V,k,W,yt,Ie):hn(V,k,W),U&&V.isNodeMaterial&&U.onUpdateProgram(V,li,Ut));let ti=!1,Ji=!1,Ci=!1;const qt=li.getUniforms(),ei=Ut.uniforms;if(ut.useProgram(li.program)&&(ti=!0,Ji=!0,Ci=!0),V.id!==G&&(G=V.id,Ji=!0),ti||H!==w){ut.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),qt.setValue(B,"projectionMatrix",w.projectionMatrix),qt.setValue(B,"viewMatrix",w.matrixWorldInverse);const R=qt.map.cameraPosition;R!==void 0&&R.setValue(B,wi.setFromMatrixPosition(w.matrixWorld)),be.logarithmicDepthBuffer&&qt.setValue(B,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&qt.setValue(B,"isOrthographic",w.isOrthographicCamera===!0),H!==w&&(H=w,Ji=!0,Ci=!0)}if(Ut.needsLights&&(oi.state.sunShadowMap.length>0&&qt.setValue(B,"sunShadowMap",oi.state.sunShadowMap,Qt),oi.state.directionalShadowMap.length>0&&qt.setValue(B,"directionalShadowMap",oi.state.directionalShadowMap,Qt),oi.state.spotShadowMap.length>0&&qt.setValue(B,"spotShadowMap",oi.state.spotShadowMap,Qt),oi.state.pointShadowMap.length>0&&qt.setValue(B,"pointShadowMap",oi.state.pointShadowMap,Qt)),W.isSkinnedMesh){qt.setOptional(B,W,"bindMatrix"),qt.setOptional(B,W,"bindMatrixInverse");const Ge=W.skeleton;Ge&&(Ge.boneTexture===null&&Ge.computeBoneTexture(),qt.setValue(B,"boneTexture",Ge.boneTexture,Qt))}W.isBatchedMesh&&(qt.setOptional(B,W,"batchingTexture"),qt.setValue(B,"batchingTexture",W._matricesTexture,Qt),qt.setOptional(B,W,"batchingIdTexture"),qt.setValue(B,"batchingIdTexture",W._indirectTexture,Qt),qt.setOptional(B,W,"batchingColorTexture"),W._colorsTexture!==null&&qt.setValue(B,"batchingColorTexture",W._colorsTexture,Qt));const Ce=$.morphAttributes;if((Ce.position!==void 0||Ce.normal!==void 0||Ce.color!==void 0)&&et.update(W,$,li),(Ji||Ut.receiveShadow!==W.receiveShadow)&&(Ut.receiveShadow=W.receiveShadow,qt.setValue(B,"receiveShadow",W.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&k.environment!==null&&(ei.envMapIntensity.value=k.environmentIntensity),ei.dfgLUT!==void 0&&(ei.dfgLUT.value=Hv()),Ji){if(qt.setValue(B,"toneMappingExposure",L.toneMappingExposure),Ut.needsLights&&un(ei,Ci),St&&V.fog===!0&&_t.refreshFogUniforms(ei,St),_t.refreshMaterialUniforms(ei,V,wt,It,A.state.transmissionRenderTarget[w.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){const Ge=_;let R=0;for(const st of A.state.lightProbeGridArray)st.texture!==null&&(Ge.textures[R]=st.texture,Ge.min[R]=st.boundingBox.min,Ge.max[R]=st.boundingBox.max,Ge.resolution[R]=st.resolution,R++);for(const st in Ge)Ge[st].length=R;ei.probesSH.value=Ge.textures,ei.probesMin.value=Ge.min,ei.probesMax.value=Ge.max,ei.probesResolution.value=Ge.resolution}ba.upload(B,yn(Ut),ei,Qt)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(ba.upload(B,yn(Ut),ei,Qt),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&qt.setValue(B,"center",W.center),qt.setValue(B,"modelViewMatrix",W.modelViewMatrix),qt.setValue(B,"normalMatrix",W.normalMatrix),qt.setValue(B,"modelMatrix",W.matrixWorld),V.uniformsGroups!==void 0){const Ge=V.uniformsGroups;for(let R=0,st=Ge.length;R<st;R++){const ht=Ge[R];Ft.update(ht,li),Ft.bind(ht,li)}}return li}function un(w,k){w.ambientLightColor.needsUpdate=k,w.lightProbe.needsUpdate=k,w.sunLights.needsUpdate=k,w.sunLightShadows.needsUpdate=k,w.directionalLights.needsUpdate=k,w.directionalLightShadows.needsUpdate=k,w.pointLights.needsUpdate=k,w.pointLightShadows.needsUpdate=k,w.spotLights.needsUpdate=k,w.spotLightShadows.needsUpdate=k,w.rectAreaLights.needsUpdate=k,w.hemisphereLights.needsUpdate=k}function Ki(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(w,k,$){const V=Zt.get(w);V.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Zt.get(w.texture).__webglTexture=k,Zt.get(w.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:$,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,k){const $=Zt.get(w);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(w,k=0,$=0){Q=w,J=k,O=$;let V=null,W=!1,St=!1;if(w){const yt=Zt.get(w);if(yt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(B.FRAMEBUFFER,yt.__webglFramebuffer),K.copy(w.viewport),ft.copy(w.scissor),Gt=w.scissorTest,ut.viewport(K),ut.scissor(ft),ut.setScissorTest(Gt),G=-1;return}else if(yt.__webglFramebuffer===void 0)Qt.setupRenderTarget(w);else if(yt.__hasExternalTextures)Qt.rebindTextures(w,Zt.get(w.texture).__webglTexture,Zt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const te=w.depthTexture;if(yt.__boundDepthTexture!==te){if(te!==null&&Zt.has(te)&&(w.width!==te.image.width||w.height!==te.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(w)}}const Rt=w.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(St=!0);const zt=Zt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(zt[k])?V=zt[k][$]:V=zt[k],W=!0):w.samples>0&&Qt.useMultisampledRTT(w)===!1?V=Zt.get(w).__webglMultisampledFramebuffer:Array.isArray(zt)?V=zt[$]:V=zt,K.copy(w.viewport),ft.copy(w.scissor),Gt=w.scissorTest}else K.copy(Et).multiplyScalar(wt).floor(),ft.copy(pe).multiplyScalar(wt).floor(),Gt=xe;if($!==0&&(V=z),ut.bindFramebuffer(B.FRAMEBUFFER,V)&&ut.drawBuffers(w,V),ut.viewport(K),ut.scissor(ft),ut.setScissorTest(Gt),W){const yt=Zt.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+k,yt.__webglTexture,$)}else if(St){const yt=k;for(let Rt=0;Rt<w.textures.length;Rt++){const zt=Zt.get(w.textures[Rt]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Rt,zt.__webglTexture,$,yt)}}else if(w!==null&&$!==0){const yt=Zt.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,yt.__webglTexture,$)}G=-1};function Nn(w){const k=Zt.get(w);return(k.__readFormat!==w.format||k.__readType!==w.type)&&(k.__readFormat=w.format,k.__readType=w.type,k.__formatReadable=be.textureFormatReadable(w.format),k.__typeReadable=be.textureTypeReadable(w.type)),k}this.readRenderTargetPixels=function(w,k,$,V,W,St,kt,yt=0){if(!(w&&w.isWebGLRenderTarget)){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=Zt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&kt!==void 0&&(Rt=Rt[kt],Array.isArray(Rt)&&(Rt=Rt[0])),Rt){ut.bindFramebuffer(B.FRAMEBUFFER,Rt);try{const zt=w.textures[yt],te=zt.format,ge=zt.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+yt);const Ot=Nn(zt);if(Ot.__formatReadable===!1){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ot.__typeReadable===!1){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=w.width-V&&$>=0&&$<=w.height-W&&B.readPixels(k,$,V,W,mt.convert(te),mt.convert(ge),St)}finally{const zt=Q!==null?Zt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(w,k,$,V,W,St,kt,yt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=Zt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&kt!==void 0&&(Rt=Rt[kt],Array.isArray(Rt)&&(Rt=Rt[0])),Rt)if(k>=0&&k<=w.width-V&&$>=0&&$<=w.height-W){ut.bindFramebuffer(B.FRAMEBUFFER,Rt);const zt=w.textures[yt],te=zt.format,ge=zt.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+yt);const Ot=Nn(zt);if(Ot.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ot.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const de=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,de),B.bufferData(B.PIXEL_PACK_BUFFER,St.byteLength,B.STREAM_READ),B.readPixels(k,$,V,W,mt.convert(te),mt.convert(ge),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const Qe=Q!==null?Zt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,Qe);const Ie=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Md(B,Ie,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,de),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,St),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(de),B.deleteSync(Ie),St}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,k=null,$=0){const V=Math.pow(2,-$),W=Math.floor(w.image.width*V),St=Math.floor(w.image.height*V),kt=k!==null?k.x:0,yt=k!==null?k.y:0;Qt.setTexture2D(w,0),B.copyTexSubImage2D(B.TEXTURE_2D,$,0,0,kt,yt,W,St),ut.unbindTexture()},this.copyTextureToTexture=function(w,k,$=null,V=null,W=0,St=0){let kt,yt,Rt,zt,te,ge,Ot,de,Qe;const Ie=w.isCompressedTexture?w.mipmaps[St]:w.image;if($!==null)kt=$.max.x-$.min.x,yt=$.max.y-$.min.y,Rt=$.isBox3?$.max.z-$.min.z:1,zt=$.min.x,te=$.min.y,ge=$.isBox3?$.min.z:0;else{const qt=Math.pow(2,-W);kt=Math.floor(Ie.width*qt),yt=Math.floor(Ie.height*qt),w.isDataArrayTexture?Rt=Ie.depth:w.isData3DTexture?Rt=Math.floor(Ie.depth*qt):Rt=1,zt=0,te=0,ge=0}V!==null?(Ot=V.x,de=V.y,Qe=V.z):(Ot=0,de=0,Qe=0);const Pe=mt.convert(k.format),je=mt.convert(k.type);let Ut;k.isData3DTexture?(Qt.setTexture3D(k,0),Ut=B.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Qt.setTexture2DArray(k,0),Ut=B.TEXTURE_2D_ARRAY):(Qt.setTexture2D(k,0),Ut=B.TEXTURE_2D),ut.activeTexture(B.TEXTURE0),ut.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,k.flipY),ut.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),ut.pixelStorei(B.UNPACK_ALIGNMENT,k.unpackAlignment);const oi=ut.getParameter(B.UNPACK_ROW_LENGTH),Se=ut.getParameter(B.UNPACK_IMAGE_HEIGHT),en=ut.getParameter(B.UNPACK_SKIP_PIXELS),li=ut.getParameter(B.UNPACK_SKIP_ROWS),ti=ut.getParameter(B.UNPACK_SKIP_IMAGES);ut.pixelStorei(B.UNPACK_ROW_LENGTH,Ie.width),ut.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ie.height),ut.pixelStorei(B.UNPACK_SKIP_PIXELS,zt),ut.pixelStorei(B.UNPACK_SKIP_ROWS,te),ut.pixelStorei(B.UNPACK_SKIP_IMAGES,ge);const Ji=w.isDataArrayTexture||w.isData3DTexture,Ci=k.isDataArrayTexture||k.isData3DTexture;if(w.isDepthTexture){const qt=Zt.get(w),ei=Zt.get(k),Ce=Zt.get(qt.__renderTarget),Ge=Zt.get(ei.__renderTarget);ut.bindFramebuffer(B.READ_FRAMEBUFFER,Ce.__webglFramebuffer),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer);for(let R=0;R<Rt;R++)Ji&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Zt.get(w).__webglTexture,W,ge+R),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Zt.get(k).__webglTexture,St,Qe+R)),B.blitFramebuffer(zt,te,zt+kt,te+yt,Ot,de,Ot+kt,de+yt,B.DEPTH_BUFFER_BIT,B.NEAREST);ut.bindFramebuffer(B.READ_FRAMEBUFFER,null),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(W!==0||w.isRenderTargetTexture||Zt.has(w)){const qt=Zt.get(w),ei=Zt.get(k);ut.bindFramebuffer(B.READ_FRAMEBUFFER,P),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,Y);for(let Ce=0;Ce<Rt;Ce++)Ji?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,qt.__webglTexture,W,ge+Ce):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,qt.__webglTexture,W),Ci?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ei.__webglTexture,St,Qe+Ce):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ei.__webglTexture,St),W!==0?B.blitFramebuffer(zt,te,zt+kt,te+yt,Ot,de,Ot+kt,de+yt,B.COLOR_BUFFER_BIT,B.NEAREST):Ci?B.copyTexSubImage3D(Ut,St,Ot,de,Qe+Ce,zt,te,kt,yt):B.copyTexSubImage2D(Ut,St,Ot,de,zt,te,kt,yt);ut.bindFramebuffer(B.READ_FRAMEBUFFER,null),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Ci?w.isDataTexture||w.isData3DTexture?B.texSubImage3D(Ut,St,Ot,de,Qe,kt,yt,Rt,Pe,je,Ie.data):k.isCompressedArrayTexture?B.compressedTexSubImage3D(Ut,St,Ot,de,Qe,kt,yt,Rt,Pe,Ie.data):B.texSubImage3D(Ut,St,Ot,de,Qe,kt,yt,Rt,Pe,je,Ie):w.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,St,Ot,de,kt,yt,Pe,je,Ie.data):w.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,St,Ot,de,Ie.width,Ie.height,Pe,Ie.data):B.texSubImage2D(B.TEXTURE_2D,St,Ot,de,kt,yt,Pe,je,Ie);ut.pixelStorei(B.UNPACK_ROW_LENGTH,oi),ut.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Se),ut.pixelStorei(B.UNPACK_SKIP_PIXELS,en),ut.pixelStorei(B.UNPACK_SKIP_ROWS,li),ut.pixelStorei(B.UNPACK_SKIP_IMAGES,ti),St===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&B.generateMipmap(Ut),ut.unbindTexture()},this.initRenderTarget=function(w){Zt.get(w).__webglFramebuffer===void 0&&Qt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Qt.setTextureCube(w,0):w.isData3DTexture?Qt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Qt.setTexture2DArray(w,0):Qt.setTexture2D(w,0),ut.unbindTexture()},this.resetState=function(){J=0,O=0,Q=null,ut.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Te._getDrawingBufferColorSpace(t),e.unpackColorSpace=Te._getUnpackColorSpace()}}function Wv(n,t,e){return Math.max(t,Math.min(e,n))}function xl(n){const t=(n?.faceShape||"round").toLowerCase(),e=t==="square"||t==="wide"||t==="fox"||t==="oval"?t:"round",i=(n?.earShape||"cat").toLowerCase(),s=i==="round"||i==="tall"||i==="small"||i==="wide"||i==="folded"||i==="floppy"||i==="erect"?i:"cat",r=(n?.pupilShape||"oval").toLowerCase(),a=r==="round"||r==="slit"||r==="dot"||r==="star"?r:"oval",o=(n?.noseShape||"cat").toLowerCase(),l=o==="round"||o==="wide"||o==="small"||o==="none"?o:"cat",c=(n?.mouthShape||"w").toLowerCase(),h=c==="smile"||c==="flat"||c==="open"||c==="blep"||c==="none"?c:"w",u=(n?.eyebrowStyle||"none").toLowerCase(),f=u==="soft"||u==="thick"||u==="angry"||u==="worried"?u:"none",d=(m,g,y,b)=>typeof m=="number"&&Number.isFinite(m)?Wv(m,g,y):b,p=e==="square"?1.14:e==="wide"?1.12:e==="fox"?.98:e==="oval"?.93:1,x=e==="square"?.88:e==="wide"?.36:0;return{faceShape:e,headWidth:d(n?.headWidth,.78,1.32,p),jawSquareness:d(n?.jawSquareness,0,1,x),earShape:s,earScale:d(n?.earScale,.55,1.55,1),earSpacing:d(n?.earSpacing,.7,1.35,1),earTilt:d(n?.earTilt,-.45,.65,0),eyeSquint:d(n?.eyeSquint,0,.75,0),eyeScale:d(n?.eyeScale,.55,1.45,1),eyeAspect:d(n?.eyeAspect,.6,1.4,1),eyeSpacing:d(n?.eyeSpacing,.72,1.35,1),eyeOffsetY:d(n?.eyeOffsetY,-1,1,0),eyeTilt:d(n?.eyeTilt,-.5,.5,0),pupilShape:a,pupilScale:d(n?.pupilScale,.4,1.45,1),noseShape:l,noseScale:d(n?.noseScale,.5,1.8,1),noseOffsetY:d(n?.noseOffsetY,-1,1,0),mouthShape:h,mouthScale:d(n?.mouthScale,.55,1.7,1),mouthOffsetY:d(n?.mouthOffsetY,-1,1,0),whiskerLength:d(n?.whiskerLength,0,1.6,1),eyebrowStyle:f,blushAlways:!!n?.blushAlways,blushScale:d(n?.blushScale,.5,1.6,1),bodyChubbiness:d(n?.bodyChubbiness,.8,1.25,1)}}function Xv(n){const t=n.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!t)return .5;let e=t[1];e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const i=parseInt(e.slice(0,2),16)/255,s=parseInt(e.slice(2,4),16)/255,r=parseInt(e.slice(4,6),16)/255;return .299*i+.587*s+.114*r}function th(n){return Xv(n)>.48}function Yv(n){const t=n.furColor||"#f2a452",e=!th(t),i=n.pattern||"solid",s=e?null:"#524840",r=n.outlineColor!==void 0?n.outlineColor||null:s,a=n.pawColor||(i==="tuxedo"?"#faf9f5":t),o=n.armColor||t,l=th(a);return{id:n.id,name:n.name||n.id,isDarkBase:e,furColor:t,furSecondaryColor:n.furSecondaryColor||t,outlineColor:r,legLineColor:n.legLineColor||(e?"rgba(214, 218, 224, 0.62)":"rgba(82, 72, 64, 0.62)"),pattern:i,maskColor:n.maskColor||(i==="siamese"?"#4a382c":i==="bicolor"?"#9e8e7f":null),foreheadBridgeColor:n.foreheadBridgeColor||null,flankColor:n.flankColor||null,bellyBibColor:n.bellyBibColor||(i==="tuxedo"?"#faf9f5":null),stripeColor:n.stripeColor||(i==="tabby"?"#9e5318":null),calicoPatchColor:n.calicoPatchColor||(i==="calico"?"#3a3533":null),earOuterColor:n.earOuterColor||n.maskColor||t,earTipColor:n.earTipColor||null,earInnerColor:n.earInnerColor||(e?null:"#efc4c8"),earTuftColor:n.earTuftColor||null,tailColor:n.tailColor||n.earOuterColor||n.maskColor||t,tailTipColor:n.tailTipColor||n.earTipColor||n.tailColor||t,tailFluffy:!!n.tailFluffy,tailStripes:!!(n.tailStripes||i==="tabby"),eyeColorTop:n.eyeColorTop||"#5a94d6",eyeColorBottom:n.eyeColorBottom||n.eyeColorTop||"#a3d2f2",rightEyeColorTop:n.rightEyeColorTop||n.eyeColorTop||"#5a94d6",rightEyeColorBottom:n.rightEyeColorBottom||n.rightEyeColorTop||n.eyeColorBottom||n.eyeColorTop||"#a3d2f2",pupilColor:n.pupilColor||"#10141e",eyeCatchlight:n.eyeCatchlight??!e,eyeRimColor:n.eyeRimColor||(e?null:"rgba(42, 46, 58, 0.78)"),squintColor:n.squintColor||(e?n.eyeColorTop||"#d4f044":"#2c2928"),squintGlowColor:n.squintGlowColor||null,noseColor:n.noseColor!==void 0?n.noseColor||null:e?null:"#ee8e9e",mouthColor:n.mouthColor||(e?null:"rgba(72, 68, 76, 0.78)"),blushColor:n.blushColor||(e?null:"#f492a6"),whiskerColor:n.whiskerColor||(e?"rgba(210, 214, 220, 0.56)":"rgba(84, 76, 70, 0.56)"),eyebrowColor:n.eyebrowColor||(e?"#e8e2d4":r||"#4a3d35"),armColor:o,pawColor:a,pawOutlineColor:n.pawOutlineColor!==void 0?n.pawOutlineColor||null:l?r||"#524840":null,armCreaseColor:n.armCreaseColor!==void 0?n.armCreaseColor||null:l?null:"rgba(216, 218, 222, 0.62)",accentColor:n.accentColor||"#d2f244",accentSideColor:n.accentSideColor||"#8cb014",contour:xl(n),spots:Array.isArray(n.spots)?n.spots:[]}}const qv={black:{id:"black",name:"小黑猫",emoji:"🐈‍⬛",furColor:"#141314",eyeColorTop:"#1a1a1a",eyeColorBottom:"#2b2b2b",pupilColor:"#000000",accentColor:"#d2f244",accentSideColor:"#8cb014"},white:{id:"white",name:"白猫",emoji:"🐱",furColor:"#f6f3ea",furSecondaryColor:"#ffffff",earInnerColor:"#f3c9cc",eyeColorTop:"#4c8fd0",eyeColorBottom:"#a8d8f0",noseColor:"#e79aa2",mouthColor:"#b9777e",tailFluffy:!0},tabby:{id:"tabby",name:"狸花猫",emoji:"🐈",furColor:"#9a8562",pattern:"tabby",stripeColor:"#3b3228",bellyBibColor:"#eee2c9",maskColor:"#8a7452",bodyChubbiness:.97,eyeColorTop:"#d9a520",eyeColorBottom:"#f2c94c",noseColor:"#c98d86",tailStripes:!0,tailFluffy:!0},golden:{id:"golden",name:"金渐层",emoji:"🐱",furColor:"#e7c78d",furSecondaryColor:"#f7e7c6",pattern:"tabby",bodyChubbiness:1.08,headWidth:1.03,stripeColor:"#c9a35f",bellyBibColor:"#f8efdc",earTipColor:"#8a6a3a",tailTipColor:"#7a5c30",eyeColorTop:"#7ba843",eyeColorBottom:"#c8e08a",noseColor:"#c58f7c",tailStripes:!0,tailFluffy:!0},calico:{id:"calico",name:"三花猫",emoji:"🐱",furColor:"#f5f0e6",pattern:"calico",calicoPatchColor:"#3a3533",maskColor:"#c8793f",bellyBibColor:"#fffaf0",eyeColorTop:"#c9a13b",eyeColorBottom:"#e8cf82",noseColor:"#e0a0a0",tailFluffy:!0}},yl="tabby",eh={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,tailLength:1.15,mane:1,muzzle:.9,tongue:!0,browMask:0},Zv={pomeranian:{id:"pomeranian",name:"博美",emoji:"🐶",furColor:"#e8a752",furSecondaryColor:"#f6d49a",bellyBibColor:"#fbeccd",earInnerColor:"#e5b9a4",earTipColor:"#d99a4e",noseColor:"#2a2320",mouthColor:"#8c5f46",eyeColorTop:"#7b4a1e",eyeColorBottom:"#e2b478",pupilColor:"#1d1412",faceShape:"round",earShape:"erect",earScale:.84,earSpacing:.94,earTilt:.2,pupilShape:"round",pupilScale:.95,eyeScale:.98,eyeAspect:.98,eyeSpacing:.98,noseShape:"round",noseScale:1,noseOffsetY:-.18,mouthShape:"smile",mouthScale:1.05,whiskerLength:.14,eyebrowStyle:"none",tailFluffy:!0,dog:{...eh,legLength:.82,bodyLength:.9,bodyHeight:.92,tailLength:.94,muzzle:.95}},husky:{id:"husky",name:"二哈",emoji:"🐕",furColor:"#3c4147",furSecondaryColor:"#eef2f6",bellyBibColor:"#f7fafc",maskColor:"#f2f5f8",earOuterColor:"#2b2f34",tailColor:"#3c4147",earInnerColor:"#c9b6b3",earTipColor:"#2b2f34",noseColor:"#1f1c1c",mouthColor:"#6f4a4a",eyeColorTop:"#5aa4d6",eyeColorBottom:"#a9d8ef",pupilColor:"#14171a",pattern:"solid",faceShape:"wide",earShape:"erect",earScale:.78,earSpacing:1.04,earTilt:.14,pupilShape:"round",pupilScale:1.1,eyeScale:.94,noseShape:"wide",noseScale:.96,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.06,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{...eh,tailStyle:"plume",legLength:1.02,bodyLength:1.02,bodyHeight:1,mane:.55,muzzle:1.05,tongue:!1,browMask:1}},golden:{id:"golden",name:"金毛",emoji:"🦮",furColor:"#e0a458",furSecondaryColor:"#f3cf95",bellyBibColor:"#f8e4bf",maskColor:"#eab97a",earInnerColor:"#dfb08c",earTipColor:"#c9903f",noseColor:"#2b2320",mouthColor:"#8a5c40",eyeColorTop:"#4d3419",eyeColorBottom:"#8f6534",pupilColor:"#1d1612",faceShape:"oval",earShape:"floppy",earScale:.82,earSpacing:1,earTilt:0,pupilShape:"round",pupilScale:1.05,eyeScale:.95,noseShape:"round",noseScale:.94,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.08,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{earStyle:"drop",earScale:.82,tailStyle:"plume",tailFluff:1,legLength:1,bodyLength:1.12,bodyHeight:1.04,tailLength:1.15,mane:.7,muzzle:1.15,tongue:!1,browMask:.35}},german:{id:"german",name:"德牧",emoji:"🐕‍🦺",furColor:"#3a2f28",furSecondaryColor:"#c98a3e",bellyBibColor:"#d9a25d",maskColor:"#d19a4d",earOuterColor:"#3a2f28",tailColor:"#3a2f28",earInnerColor:"#c9a084",earTipColor:"#2a211b",noseColor:"#1c1815",mouthColor:"#7a5233",eyeColorTop:"#8a5f2a",eyeColorBottom:"#d2ad6f",pupilColor:"#161110",pattern:"bicolor",faceShape:"square",earShape:"erect",earScale:.8,earSpacing:1,earTilt:.08,pupilShape:"round",pupilScale:1,eyeScale:.92,noseShape:"wide",noseScale:1,noseOffsetY:-.14,mouthShape:"flat",mouthScale:1.1,whiskerLength:.1,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:1.02,tailStyle:"plume",tailFluff:.7,legLength:1.16,bodyLength:1.14,bodyHeight:1.03,tailLength:1.15,mane:.35,muzzle:1.25,tongue:!1,browMask:.7}},tugou:{id:"tugou",name:"中华田园犬",emoji:"🐕",furColor:"#d9a253",furSecondaryColor:"#f2e3c6",bellyBibColor:"#fbf0da",earInnerColor:"#dcae95",earTipColor:"#c08a3e",noseColor:"#2a2320",mouthColor:"#8a5c40",eyeColorTop:"#4a3520",eyeColorBottom:"#8a6636",pupilColor:"#1d1612",faceShape:"oval",earShape:"erect",earScale:.9,earSpacing:1,earTilt:.18,pupilShape:"round",pupilScale:1.08,eyeScale:.96,noseShape:"round",noseScale:.9,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1,whiskerLength:.12,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:.88,tailStyle:"curl",tailFluff:.85,legLength:1,bodyLength:1,bodyHeight:.98,tailLength:1.15,mane:.45,muzzle:1.1,tongue:!1,browMask:.9}}},_l="pomeranian",wu={cat:{happy:{oneShot:["cat-happy-mew"]},angry:{oneShot:["cat-angry-yowl"]},scared:{oneShot:["cat-scared-mew"]},fight:{oneShot:["cat-fight-yowl"]},sleep:{loop:"cat-sleep-purr"},yawn:{oneShot:["cat-scared-mew"]}},dog:{happy:{oneShot:["dog-happy-bark1","dog-happy-bark2","dog-happy-bark3"],loop:"dog-sleep-snore"},angry:{oneShot:["dog-angry-growl","dog-angry-grumble"]},scared:{oneShot:["dog-scared-whine"]},fight:{oneShot:["dog-fight-snarl"]},sleep:{loop:"dog-sleep-snore"},yawn:{oneShot:["dog-angry-grumble"]}}},$v={cat:{"boop-sneeze":"cat-boop-sneeze",hiss:"cat-hiss","soft-land":"cat-soft-land",dizzy:"cat-dizzy","tail-flick":"cat-tail-flick","can-pop":"cat-can-pop"},dog:{"soft-land":"dog-soft-land",dizzy:"dog-dizzy","tail-flick":"dog-tail-flick","can-pop":"dog-can-pop"}};function Xs(n,t){return $v[n][t]??null}function Gi(n,t){const e=wu[n][t].oneShot;return!e||e.length===0?null:e[Math.floor(Math.random()*e.length)]}function ha(n,t){return wu[n][t].loop??null}const Gl=n=>`/PetAsset/Asset?name=${encodeURIComponent(n)}`,Kv=Gl("cat-happy-purr"),Jv=Gl("cat-angry-yowl"),ih="pet-audio-v1",Qv=360*60*1e3;class gn{ctx=null;enabled=!0;idlePurrEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;gestureUnlockAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;voiceBuffers=new Map;voiceLoads=new Map;voiceRetryAt=new Map;audioFetchInFlight=new Map;loopVoiceName=null;loopVoiceSource=null;loopVoiceGain=null;loopVoiceTarget=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}species="cat";setSpecies(t){this.species=t}playRecordedFirst(t,e,i,s=1){if(!t){i();return}this.playVoice(t,{gain:e,rate:s,onFallback:i})}isPurrToneAllowed(t){return this.enabled?t==="knead"||t==="idle"?this.idlePurrEnabled:!0:!1}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const s=e.currentTime;Number.isFinite(s)?t.gain.setTargetAtTime(i,s,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1;this.isEffectivelyMuted(),this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setMuted(t){const e=!!t;this.isEffectivelyMuted(),this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setEnabled(t){this.enabled=t,t?this.attachGestureUnlock():(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="idle"&&this.currentIntensity>.01&&this.setPurrIntensity(0)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled||(this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const s=t.currentTime;if(!Number.isFinite(s))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=s,!1;const r=e-this.lastHealthRealMs,a=s-this.lastHealthCtxTime;if(r>=700){if(a<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=s}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}attachGestureUnlock(){if(this.gestureUnlockAttached||typeof window>"u")return;this.gestureUnlockAttached=!0;const t=()=>{if(!this.enabled||this.isEffectivelyMuted())return;const e=this.ensureAudioContext();if(e){this.safeResume(e);try{const i=e.createBuffer(1,1,e.sampleRate||44100),s=e.createBufferSource();s.buffer=i,s.connect(e.destination),s.start(0)}catch{}}this.ctx&&this.ctx.state==="running"&&(window.removeEventListener("pointerdown",t,!0),window.removeEventListener("keydown",t,!0),window.removeEventListener("touchstart",t,!0))};window.addEventListener("pointerdown",t,{capture:!0,passive:!0}),window.addEventListener("keydown",t,{capture:!0,passive:!0}),window.addEventListener("touchstart",t,{capture:!0,passive:!0})}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopLoopVoice(),this.voiceBuffers.clear(),this.voiceLoads.clear(),this.voiceRetryAt.clear(),this.graphReady=!1,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=this.isPurrToneAllowed(t)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const s=i.state;(s==="closed"||s==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,s=e.getChannelData(0),r=Math.min(Math.floor(i*.12),Math.floor(s.length*.08)),a=Math.max(1024,s.length-r*2),o=Math.min(Math.floor(i*.55),Math.floor(a*.22)),l=Math.max(512,a-o),c=t.createBuffer(1,l,i),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=s[r+u];for(let u=0;u<o;u++){const f=u/o*Math.PI*.5,d=h[u],p=s[r+l+u];h[u]=d*Math.sin(f)+p*Math.cos(f)}return c}static buildSeamlessLoopBuffer(t,e,i=.25){const s=e.sampleRate,r=e.getChannelData(0),a=Math.min(Math.floor(s*.08),Math.floor(r.length*.05)),o=Math.max(1024,r.length-a*2),l=Math.min(Math.floor(s*i),Math.floor(o*.2)),c=Math.max(512,o-l),h=t.createBuffer(1,c,s),u=h.getChannelData(0);for(let f=0;f<c;f++)u[f]=r[a+f];for(let f=0;f<l;f++){const d=f/l*Math.PI*.5;u[f]=u[f]*Math.sin(d)+r[a+c+f]*Math.cos(d)}return h}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,s=i*2,r=Math.max(2048,Math.floor(e*s)),a=new Float32Array(r);let o=0,l=0,c=0,h=0,u=0,f=0,d=0;for(let T=0;T<r;T++){const v=T/e%i/i;let M=.05,I=!1;v<.46?M=Math.pow(Math.sin(v/.46*Math.PI),.65)*.86:v>=.52&&v<.95&&(I=!0,M=Math.pow(Math.sin((v-.52)/.43*Math.PI),.58)),d=d*.9992+(Math.random()*2-1)*.045,o+=((I?27.6:25.2)+d*1.4)/e,o>=1&&(o-=1);let L=0;o<.38?L=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(L=Math.cos(.5*Math.PI*((o-.38)/.16)));const N=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,U=(Math.random()*2-1)*(.07+.14*L)*(I?1.15:.85),z=((L-.28)*1.15+N+U)*M;l+=(z-l)*.065,c+=(l-c)*.11,h+=(z-h)*.24;const P=c*1.55+(h-c)*.48;u=.996*(u+P-f),f=P,a[T]=u}const p=Math.min(Math.floor(e*.35),Math.floor(r*.2)),x=r-p,m=t.createBuffer(1,x,e),g=m.getChannelData(0);let y=0;for(let T=0;T<x;T++){let A=a[T];if(T<p){const v=T/p*Math.PI*.5;A=A*Math.sin(v)+a[x+T]*Math.cos(v)}g[T]=A,y+=A*A}const _=.14/Math.sqrt(y/x+1e-12);for(let T=0;T<x;T++)g[T]=Math.max(-.92,Math.min(.92,g[T]*_));return m}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const s=await gn.fetchAudioArrayBuffer(Kv),r=await gn.decodeAudioBuffer(e,s);if(this.ctx!==e)return;this.purrBuffer=gn.buildSeamlessPurrBuffer(e,r),this.isPurrToneAllowed(this.currentPurrTone)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=gn.buildGlottalFallbackBuffer(t)),s=t.createBufferSource();s.buffer=i,s.loop=!0;const r=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;s.playbackRate.value=r,s.connect(this.purrFilter);const a=e&&i.duration>.25?Math.random()*(i.duration-.15):0;s.start(0,a),this.purrSource=s}applyPurrParams(t,e,i,s){if(!this.purrGain)return;const r=t.currentTime;if(!Number.isFinite(r))return;const a=i==="chin"?.54:i==="knead"?.28:i==="idle"?.18:.44,o=e>.01?e*a:1e-4;if(this.purrGain.gain.setTargetAtTime(o,r,s),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:i==="idle"?2400:3400;this.purrFilter.frequency.setTargetAtTime(l,r,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"||i==="idle"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,r,.12)}}ensurePurrGraph(){if(!this.enabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}fetchAudioWithCache(t){const e=this.audioFetchInFlight.get(t);if(e)return e;const i=(async()=>{if(typeof caches<"u")try{const o=await(await caches.open(ih)).match(t);if(o){const l=Number(o.headers.get("x-cached-at")??0);if(l>0&&Date.now()-l<Qv)return await o.arrayBuffer();const c=await o.arrayBuffer();return this.refreshAudioCache(t),c}}catch{}const s=await fetch(t);if(!s.ok)throw new Error(`Audio fetch failed (${s.status})`);const r=await s.clone().arrayBuffer();return this.putAudioCache(t,r,s.headers.get("content-type")),r})().finally(()=>{this.audioFetchInFlight.get(t)===i&&this.audioFetchInFlight.delete(t)});return this.audioFetchInFlight.set(t,i),i}async refreshAudioCache(t){if(!(typeof caches>"u"))try{const e=await fetch(t);if(!e.ok)return;const i=await e.clone().arrayBuffer();await this.putAudioCache(t,i,e.headers.get("content-type"))}catch{}}async putAudioCache(t,e,i){if(!(typeof caches>"u"))try{await(await caches.open(ih)).put(t,new Response(e,{headers:{"content-type":i??"audio/mpeg","x-cached-at":String(Date.now())}}))}catch{}}static trimLeadingSilence(t,e,i=.06){const s=e.sampleRate,r=e.getChannelData(0),a=Math.min(r.length-64,Math.floor(s*i));let o=0;for(;o<a&&Math.abs(r[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||r.length-o<64)return e;const l=r.length-o,c=t.createBuffer(1,l,s);return c.getChannelData(0).set(r.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,s)=>{try{const r=t.decodeAudioData(e,a=>i(a),a=>s(a??new Error("decodeAudioData failed")));r&&typeof r.then=="function"&&r.then(i,s)}catch(r){s(r)}})}setPurrIntensity(t,e="normal"){const s=this.isPurrToneAllowed(e)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(s<=.01&&!this.graphReady||Math.abs(s-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const r=this.currentIntensity<=.01;if(this.currentIntensity=s,this.currentPurrTone=e,!(s>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){s>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{s>.01?(this.startPurrLoopIfNeeded(this.ctx,r),this.applyPurrParams(this.ctx,s,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(t=1){const e=Math.max(0,Math.min(1,t));this.playRecordedFirst(Xs("cat","boop-sneeze"),.55*e,()=>this.playBoopSneezeSynth(e))}playBoopSneezeSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const s=e.currentTime+.008,r=e.createOscillator(),a=e.createGain();r.type="sine",r.frequency.setValueAtTime(520,s),r.frequency.exponentialRampToValueAtTime(780,s+.045),r.frequency.exponentialRampToValueAtTime(420,s+.11),a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime(.075*i,s+.014),a.gain.exponentialRampToValueAtTime(1e-4,s+.12);const o=this.getMasterOutput(e);r.connect(a),a.connect(o),r.start(s),r.stop(s+.14),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}};const l=s+.3,c=Math.max(1,Math.floor(e.sampleRate*.14)),h=e.createBuffer(1,c,e.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=(Math.random()*2-1)*Math.exp(-x/(c*.45));const f=e.createBufferSource();f.buffer=h;const d=e.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(2400,l),d.frequency.exponentialRampToValueAtTime(1100,l+.11),d.Q.value=1.4;const p=e.createGain();p.gain.setValueAtTime(1e-4,l),p.gain.linearRampToValueAtTime(.085*i,l+.015),p.gain.exponentialRampToValueAtTime(1e-4,l+.12),f.connect(d),d.connect(p),p.connect(o),f.start(l),f.stop(l+.14),f.onended=()=>{try{f.disconnect(),d.disconnect(),p.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,s=(async()=>{try{const r=await gn.fetchAudioArrayBuffer(Jv),a=await gn.decodeAudioBuffer(i,r);if(this.ctx!==i)return;this.tailYowlBuffer=gn.trimLeadingSilence(i,a,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===s&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=s}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const s=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const r=t.currentTime+.008,a=t.createBufferSource();a.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.48,r+.015),o.gain.setValueAtTime(.48,r+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,r+e.duration),a.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=a,this.tailYowlGain=o,a.onended=()=>{this.tailYowlSource===a&&(this.tailYowlSource=null,this.tailYowlGain=null);try{a.disconnect(),o.disconnect()}catch{}},a.start(r),i?.()};if(t.state==="suspended")try{const r=t.resume();if(r&&typeof r.then=="function"){r.then(s).catch(()=>{});return}}catch{}s()}playTailFlick(t=!1,e,i=1,s){const r=this.getReadyContext();if(!r)return;const a=Math.max(0,Math.min(1,i));if(!t){this.prewarmTailPokeYowlBuffer(r),this.playRecordedFirst(Xs(s??this.species,"tail-flick"),.5*a,()=>this.playTailFlickChirp(!1,a));return}try{if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(r,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==r||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(r);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===r&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(r,this.tailYowlBuffer,e)});return}}this.playTailFlickChirp(!0,a)}catch{}}playTailFlickChirp(t,e){const i=this.getReadyContext();if(i)try{const s=i.currentTime+.006,r=i.createOscillator(),a=i.createGain();r.type=t?"triangle":"sine",r.frequency.setValueAtTime(t?340:460,s),r.frequency.exponentialRampToValueAtTime(t?210:690,s+.085),a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime((t?.09:.06)*e,s+.012),a.gain.exponentialRampToValueAtTime(1e-4,s+.105),r.connect(a),a.connect(this.getMasterOutput(i)),r.start(s),r.stop(s+.12),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playBark(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01;for(let s=0;s<2;s++){const r=i+s*.17,a=s===0?330:280,o=t.createOscillator(),l=t.createGain();o.type="square",o.frequency.setValueAtTime(a,r),o.frequency.exponentialRampToValueAtTime(a*.55,r+.11),l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.05,r+.012),l.gain.exponentialRampToValueAtTime(1e-4,r+.13),o.connect(l),l.connect(e),o.start(r),o.stop(r+.15),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}};const c=Math.max(1,Math.floor(t.sampleRate*.11)),h=t.createBuffer(1,c,t.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=(Math.random()*2-1)*Math.exp(-x/(c*.32));const f=t.createBufferSource();f.buffer=h;const d=t.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(900,r),d.Q.setValueAtTime(.9,r);const p=t.createGain();p.gain.setValueAtTime(.055,r),p.gain.exponentialRampToValueAtTime(1e-4,r+.1),f.connect(d),d.connect(p),p.connect(e),f.start(r),f.stop(r+.12),f.onended=()=>{try{f.disconnect(),d.disconnect(),p.disconnect()}catch{}}}}catch{}}playSoftLand(t=1,e){const i=Math.max(0,Math.min(1,t));this.playRecordedFirst(Xs(e??this.species,"soft-land"),.55*i,()=>this.playSoftLandSynth(i))}playSoftLandSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const s=e.currentTime+.005,r=e.createOscillator(),a=e.createGain();r.type="sine",r.frequency.setValueAtTime(165,s),r.frequency.exponentialRampToValueAtTime(88,s+.095),a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime(.08*i,s+.012),a.gain.exponentialRampToValueAtTime(1e-4,s+.11),r.connect(a),a.connect(this.getMasterOutput(e)),r.start(s),r.stop(s+.125),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playDizzy(t){this.playRecordedFirst(Xs(t??this.species,"dizzy"),.5,()=>this.playDizzySynth())}playDizzySynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,s=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain();s.type="sine",s.frequency.setValueAtTime(610,e),s.frequency.exponentialRampToValueAtTime(410,e+.16),s.frequency.exponentialRampToValueAtTime(490,e+.28),s.frequency.exponentialRampToValueAtTime(320,e+i),r.type="sine",r.frequency.setValueAtTime(12.5,e),a.gain.setValueAtTime(34,e),a.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(a),a.connect(s.frequency),s.connect(o),o.connect(this.getMasterOutput(t)),s.start(e),r.start(e),s.stop(e+i+.02),r.stop(e+i+.02),s.onended=()=>{try{r.disconnect(),a.disconnect(),s.disconnect(),o.disconnect()}catch{}}}catch{}}playVoice(t,e={}){const i=this.getReadyContext();if(!i){e.onFallback?.();return}const s=Math.max(0,Math.min(1,e.gain??.55)),r=e.rate&&e.rate>0?e.rate:1;this.loadVoiceBuffer(t,i,!1).then(a=>{if(!a){e.onFallback?.();return}if(!(this.ctx!==i||!this.enabled||this.isEffectivelyMuted()))try{const o=i.currentTime+.01,l=a.duration/r,c=i.createBufferSource();c.buffer=a,c.playbackRate.value=r;const h=i.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.linearRampToValueAtTime(s,o+.012),h.gain.setValueAtTime(s,Math.max(o+.02,o+l-.06)),h.gain.linearRampToValueAtTime(1e-4,o+l),c.connect(h),h.connect(this.getMasterOutput(i)),c.onended=()=>{try{c.disconnect(),h.disconnect()}catch{}},c.start(o)}catch{e.onFallback?.()}})}setLoopVoice(t,e,i=.5){const s=t&&this.enabled&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,e)):0;if(!t||s<=.01){if(!this.loopVoiceName&&!this.loopVoiceSource)return;this.fadeOutLoopVoice();return}const r=this.getReadyContext();if(!r){this.stopLoopVoice();return}if(this.loopVoiceName===t){this.loopVoiceTarget=s*i,this.loopVoiceGain&&this.applyLoopGain(r,this.loopVoiceTarget);return}this.stopLoopVoice(),this.loopVoiceTarget=s*i,this.loopVoiceName=t,this.loadVoiceBuffer(t,r,!0).then(a=>{if(this.loopVoiceName===t){if(!a){this.loopVoiceGain||(this.loopVoiceName=null);return}this.startLoopBuffer(r,a)}})}startLoopBuffer(t,e){if(this.ctx===t&&!(!this.enabled||this.isEffectivelyMuted()))try{const i=t.createBufferSource();i.buffer=e,i.loop=!0;const s=t.createGain();s.gain.value=1e-4,i.connect(s),s.connect(this.getMasterOutput(t)),i.start(),this.loopVoiceSource=i,this.loopVoiceGain=s,this.applyLoopGain(t,this.loopVoiceTarget)}catch{}}applyLoopGain(t,e){const i=this.loopVoiceGain;if(i)try{i.gain.setTargetAtTime(Math.max(0,e),t.currentTime,.18)}catch{try{i.gain.value=e}catch{}}}fadeOutLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain,i=this.ctx;if(this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null,!t&&!e)return;try{i&&e&&e.gain.setTargetAtTime(1e-4,i.currentTime,.12)}catch{}const s=()=>{try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}};typeof window<"u"?window.setTimeout(s,420):s()}stopLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain;this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null;try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}}loadVoiceBuffer(t,e,i){const s=`${i?"loop":"one"}:${t}`,r=this.voiceBuffers.get(s);if(r)return Promise.resolve(r);const a=this.voiceLoads.get(s);if(a)return a;const o=typeof performance<"u"?performance.now():Date.now(),l=this.voiceRetryAt.get(s)??0;if(o<l)return Promise.resolve(null);const c=(async()=>{try{const h=await gn.decodeAudioBuffer(e,await this.fetchAudioWithCache(Gl(t)));if(this.ctx!==e)return null;const u=i?gn.buildSeamlessLoopBuffer(e,h):h;return this.voiceBuffers.set(s,u),this.voiceRetryAt.delete(s),u}catch{return this.voiceRetryAt.set(s,o+5e3),null}})().finally(()=>{this.voiceLoads.get(s)===c&&this.voiceLoads.delete(s)});return this.voiceLoads.set(s,c),c}playHiss(){this.playRecordedFirst(Xs("cat","hiss"),.5,()=>this.playHissSynth())}playHissSynth(){const t=this.getReadyContext();if(t)try{const i=Math.max(1,Math.floor(t.sampleRate*.55)),s=t.createBuffer(1,i,t.sampleRate),r=s.getChannelData(0);for(let c=0;c<i;c++){const h=c/t.sampleRate,u=Math.min(1,h/.04)*Math.exp(-h*3.4);r[c]=(Math.random()*2-1)*u}const a=t.createBufferSource();a.buffer=s;const o=t.createBiquadFilter();o.type="highpass",o.frequency.value=2400;const l=t.createGain();l.gain.value=.32,a.connect(o),o.connect(l),l.connect(this.getMasterOutput(t)),a.onended=()=>{try{a.disconnect(),o.disconnect(),l.disconnect()}catch{}},a.start()}catch{}}playYawn(t="cat"){const e=t==="cat"?.82:.85;this.playRecordedFirst(Gi(t,"yawn"),.35,()=>this.playYawnSynth(t),e)}playYawnSynth(t="cat"){const e=this.getReadyContext();if(e)try{const i=e.currentTime+.01,s=t==="dog"?1.45:1.1,r=t==="dog"?185:520,a=this.getMasterOutput(e),o=e.createOscillator();o.type="sawtooth",o.frequency.setValueAtTime(r,i),o.frequency.linearRampToValueAtTime(r*1.32,i+s*.32),o.frequency.linearRampToValueAtTime(r*.74,i+s);const l=e.createBiquadFilter();l.type="lowpass",l.Q.value=3,l.frequency.setValueAtTime(900,i),l.frequency.linearRampToValueAtTime(1700,i+s*.3),l.frequency.linearRampToValueAtTime(480,i+s);const c=e.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.085,i+.18),c.gain.setValueAtTime(.075,i+s*.62),c.gain.exponentialRampToValueAtTime(1e-4,i+s),o.connect(l),l.connect(c),c.connect(a),o.start(i),o.stop(i+s+.02);const h=Math.max(1,Math.floor(e.sampleRate*s)),u=e.createBuffer(1,h,e.sampleRate),f=u.getChannelData(0);for(let m=0;m<h;m++){const g=m/e.sampleRate,y=Math.sin(g/s*Math.PI)**1.5;f[m]=(Math.random()*2-1)*y*.5}const d=e.createBufferSource();d.buffer=u;const p=e.createBiquadFilter();p.type="bandpass",p.frequency.value=1100,p.Q.value=.7;const x=e.createGain();x.gain.value=.12,d.connect(p),p.connect(x),x.connect(a),d.start(i),o.onended=()=>{try{o.disconnect(),l.disconnect(),c.disconnect(),d.disconnect(),p.disconnect(),x.disconnect()}catch{}}}catch{}}playFightYowl(){this.playRecordedFirst(Gi("cat","fight"),.5,()=>this.playFightYowlSynth())}playFightYowlSynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.01,i=.95,s=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain(),l=t.createBiquadFilter();s.type="sawtooth",s.frequency.setValueAtTime(520,e),s.frequency.exponentialRampToValueAtTime(980,e+i*.35),s.frequency.exponentialRampToValueAtTime(400,e+i),r.type="sine",r.frequency.value=7.5,a.gain.value=42,r.connect(a),a.connect(s.frequency),l.type="lowpass",l.frequency.value=2200,l.Q.value=1.4,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.1,e+.06),o.gain.setValueAtTime(.09,e+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,e+i),s.connect(l),l.connect(o),o.connect(this.getMasterOutput(t)),s.start(e),r.start(e),s.stop(e+i+.02),r.stop(e+i+.02),s.onended=()=>{try{s.disconnect(),r.disconnect(),a.disconnect(),l.disconnect(),o.disconnect()}catch{}}}catch{}}}const jv=.96,dr=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],_o=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function tx(n){if(n<0||n>=jv)return{open:0,width:1};const t=n/.04,e=Math.min(dr.length-1,Math.floor(t)),i=Math.min(dr.length-1,e+1),s=t-e;return{open:dr[e]+(dr[i]-dr[e])*s,width:_o[e]+(_o[i]-_o[e])*s}}const Nt=new gn,jn=16,ex=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function $e(n,t){if(!n)return{hex:t};const e=n.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const s=Math.min(255,parseInt(i[1],10)),r=Math.min(255,parseInt(i[2],10)),a=Math.min(255,parseInt(i[3],10)),o=`#${s.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function ix(n,t){const e=t==="3d",i=n.accentColor||"#d4f044",s=n.accentSideColor||"#92ba12",a=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(n.builtin!==!1)switch(n.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#1a1a1a",eyeBottom:"#2b2b2b",pupil:"#000000",lid:"#2a2a2e",squintLine:"#8f8f96",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:s};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:a,accentSide:s};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:a,accentSide:s};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:a,accentSide:s};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:s};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:a,accentSide:s}}{const o=n.pattern||"solid",l=$e(n.furColor,"#f2a452").hex,c=new Vt(l),h=.299*c.r+.587*c.g+.114*c.b<.16,u=$e(n.whiskerColor,h?"#d8dce4":"#7f7268"),f=n.blushColor?$e(n.blushColor,"#f4889e").hex:null;return{id:n.id||"custom",fur:l,light:$e(n.bellyBibColor,"#faf8f2").hex,dark:$e(n.stripeColor||n.furSecondaryColor||l,"#664422").hex,patchA:$e(n.maskColor,"#ea9445").hex,patchB:$e(n.calicoPatchColor,"#2e2927").hex,point:$e(n.maskColor||n.earOuterColor,"#5a4436").hex,earOuter:n.earOuterColor&&n.earOuterColor.toLowerCase()!==l.toLowerCase()?$e(n.earOuterColor,l).hex:null,earTip:n.earTipColor&&n.earTipColor.toLowerCase()!==(n.earOuterColor||l).toLowerCase()?$e(n.earTipColor,l).hex:null,tailBase:n.tailColor&&n.tailColor.toLowerCase()!==l.toLowerCase()?$e(n.tailColor,l).hex:null,tailTip:n.tailTipColor&&n.tailTipColor.toLowerCase()!==l.toLowerCase()?$e(n.tailTipColor,l).hex:null,tailStripes:n.tailStripes||o==="tabby"?1:0,armColor:n.armColor&&n.armColor.toLowerCase()!==l.toLowerCase()?$e(n.armColor,l).hex:null,blush:f,inner:$e(n.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:n.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:n.earInnerColor?.9:0,shade:e?.86:0,paw:$e(n.pawColor||l,"#faf8f2").hex,pawTuckLine:h?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:u.hex,whiskerOpacity:u.opacity??.6,nose:n.noseColor?$e(n.noseColor,"#ee8e9e").hex:h?null:"#ee8e9e",mouth:n.mouthColor?$e(n.mouthColor,"#5e5550").hex:h?null:"#5e5550",eyebrow:$e(n.eyebrowColor,h?"#e8e2d4":n.outlineColor||"#4a3d35").hex,eyeTop:$e(n.eyeColorTop,"#4a88d8").hex,eyeBottom:$e(n.eyeColorBottom||n.eyeColorTop,"#a3d2f2").hex,rightEyeTop:n.rightEyeColorTop?$e(n.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:n.rightEyeColorBottom||n.rightEyeColorTop?$e(n.rightEyeColorBottom||n.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:$e(n.pupilColor,"#10141c").hex,lid:$e(n.squintColor,"#282c36").hex,squintLine:$e(n.squintColor,"#282c36").hex,eyeCatchlight:n.eyeCatchlight!==!1,isDarkFur:h,lightContour:h?null:$e(n.outlineColor,"#6b5e54").hex,accent:i,accentRight:a,accentSide:s}}}class nx{uniforms;constructor(){this.uniforms={uFur:{value:new Vt("#141315")},uLight:{value:new Vt("#f7f5ee")},uDark:{value:new Vt("#141315")},uPatchA:{value:new Vt("#141315")},uPatchB:{value:new Vt("#141315")},uPoint:{value:new Vt("#141315")},uInner:{value:new Vt("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uRimColor:{value:new Vt("#7fd4e8")},uPawColor:{value:new Vt("#151417")},uEarOuter:{value:new Vt("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new Vt("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new Vt("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new Vt("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new Vt("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uDogMask:{value:0},uDogBrow:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:jn},()=>new ni)},uSpotCol:{value:Array.from({length:jn},()=>new ni)},uSpotMeta:{value:Array.from({length:jn},()=>new ni)},uBend:{value:new ni(0,0,0,0)},uHeadRot:{value:new E(-.04,0,0)},uCatStance:{value:0},uStanceDrop:{value:0},uCatHeadFwd:{value:0},uHeadPivotZ:{value:0}}}setBodyDeform(t,e,i,s,r,a,o,l=0,c=0,h=0,u=0){this.uniforms.uBend.value.set(t,e,i,s),this.uniforms.uHeadRot.value.set(r,a,o),this.uniforms.uCatStance.value=l,this.uniforms.uStanceDrop.value=c,this.uniforms.uCatHeadFwd.value=h,this.uniforms.uHeadPivotZ.value=u}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const s=`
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

          float headW = smoothstep(1.14, 1.44, y0);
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
          ${ex}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,r=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip, uRimColor;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform float uDogMask, uDogBrow;
      uniform int uSpotCount;
      uniform vec4 uSpotPos[${jn}];
      uniform vec4 uSpotCol[${jn}];
      uniform vec4 uSpotMeta[${jn}];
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
            for (int si = 0; si < ${jn}; si++) {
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
    `;return new Ln({uniforms:this.uniforms,vertexShader:s,fragmentShader:r,defines:i})}applyPalette(t,e=[]){const i=(c,h)=>{this.uniforms[c].value.set(h)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,i("uRimColor",t.isDarkFur?"#7fd4e8":"#4a3d35"),t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const s=Array.isArray(e)?e.slice(0,jn):[],r=this.uniforms.uSpotPos.value,a=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new Vt;this.uniforms.uSpotCount.value=s.length;for(let c=0;c<s.length;c++){const h=s[c],u=h.part==="head"?0:h.part==="body"?1:h.part==="leftArm"?2:3;u===0?r[c].set(h.x,-h.y,Math.max(.06,h.rx/55),Math.max(.06,h.ry/45)):u===1?r[c].set(h.x,-h.y,Math.max(.06,h.rx/65),Math.max(.06,h.ry/65)):r[c].set(Math.max(.08,Math.min(.92,h.x)),h.y||0,Math.max(.06,h.rx/95),Math.max(.06,h.ry/30));try{l.set(h.color||"#3c3634")}catch{l.set("#3c3634")}a[c].set(l.r,l.g,l.b,h.opacity??.85),o[c].set(u,-(h.rotation||0),0,0)}}}class mi{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,s=Math.max(1,Math.ceil(e*240)),r=e/s;for(let a=0;a<s;a++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*r,this.x+=this.v*r;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class sx{x;v=new E;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,s=Math.max(1,Math.ceil(e*240)),r=e/s;for(let a=0;a<s;a++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*r,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*r,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*r,this.x.x+=this.v.x*r,this.x.y+=this.v.y*r,this.x.z+=this.v.z*r;return this.x}}const Kt=(n,t)=>1-Math.exp(-n*t),Lt=(n,t,e)=>Math.max(t,Math.min(e,n)),Tt=(n,t,e)=>n+(t-n)*e,Xt=(n,t,e)=>{const i=Lt((e-n)/(t-n),0,1);return i*i*(3-2*i)};function gs(n){let t=0,e=0,i=!1;const s=n.map(({geo:d,matrix:p,color:x})=>{const m=d.clone();p&&m.applyMatrix4(p),m.attributes.normal||m.computeVertexNormals(),x!==void 0&&(i=!0);const g=m.attributes.position,y=m.getIndex();return t+=g.count,e+=y?y.count:g.count,{g:m,color:x}}),r=new Float32Array(t*3),a=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new Vt;let h=0,u=0;for(const{g:d,color:p}of s){const x=d.attributes.position,m=d.attributes.normal,g=x.count;for(let b=0;b<g;b++){const _=(h+b)*3;r[_]=x.getX(b),r[_+1]=x.getY(b),r[_+2]=x.getZ(b),a[_]=m.getX(b),a[_+1]=m.getY(b),a[_+2]=m.getZ(b)}if(o){c.set(p??"#ffffff");for(let b=0;b<g;b++){const _=(h+b)*3;o[_]=c.r,o[_+1]=c.g,o[_+2]=c.b}}const y=d.getIndex();if(y)for(let b=0;b<y.count;b++)l[u++]=y.getX(b)+h;else for(let b=0;b<g;b++)l[u++]=h+b;h+=g,d.dispose()}const f=new di;return f.setAttribute("position",new ai(r,3)),f.setAttribute("normal",new ai(a,3)),o&&f.setAttribute("color",new ai(o,3)),f.setIndex(new ai(l,1)),f}class xs{mesh;n;m;pts;cosTable;sinTable;T=new E;N=new E;B=new E;tmp=new E;constructor(t,e,i,s=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const r=new di,a=(t+1)*e;r.setAttribute("position",new ai(new Float32Array(a*3),3)),r.setAttribute("normal",new ai(new Float32Array(a*3),3)),r.setAttribute("along",new ai(Float32Array.from({length:a},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const h=l*e+c,u=l*e+(c+1)%e,f=h+e,d=u+e;o.push(h,u,f,u,d,f)}r.setIndex(o),this.mesh=new Pt(r,i),this.mesh.renderOrder=s,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new E)}update(t,e,i=0){const{n:s,m:r,pts:a,cosTable:o,sinTable:l,T:c,N:h,B:u,tmp:f}=this;for(let m=0;m<=s;m++)t(m/s,a[m]);const d=this.mesh.geometry.attributes.position.array,p=this.mesh.geometry.attributes.normal.array,x=typeof i=="function";for(let m=0;m<=s;m++){c.subVectors(a[Math.min(s,m+1)],a[Math.max(0,m-1)]).normalize(),m===0?(f.set(0,1,0),Math.abs(c.dot(f))>.9&&f.set(1,0,0),h.crossVectors(c,f).normalize()):(u.crossVectors(h,c),h.crossVectors(c,u).normalize()),u.crossVectors(c,h).normalize();const g=m/s,y=x?i(g):i,b=Math.max(8e-4,e(g)+y),_=a[m].x,T=a[m].y,A=a[m].z,v=h.x,M=h.y,I=h.z,L=u.x,N=u.y,U=u.z;for(let z=0;z<r;z++){const P=o[z],Y=l[z],J=P*b,O=Y*b,Q=(m*r+z)*3;d[Q]=_+v*J+L*O,d[Q+1]=T+M*J+N*O,d[Q+2]=A+I*J+U*O,p[Q]=v*P+L*Y,p[Q+1]=M*P+N*Y,p[Q+2]=I*P+U*Y}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}function rx(n,t){const e=new Le,i=new Pt(new Li(.165,.135,.02,24),n);i.position.y=.01;const s=new Pt(new An(.165,.012,8,24),t);return s.rotation.x=Math.PI/2,s.position.y=.02,e.add(i,s),e.traverse(r=>{r.isMesh&&(r.castShadow=!1,r.receiveShadow=!1)}),e}function ax(n){const t=new Le,e=new Pt(new Li(.1,.1,.14,20),n);e.position.y=.07;const i=new Pt(new Li(.101,.101,.05,20,1,!0),new Jt({color:"#d9694a"}));i.position.y=.075;const s=new Pt(new Li(.1,.1,.008,20),new Jt({color:"#cfcfcf",transparent:!0}));return s.position.y=.144,t.add(e,i,s),t.traverse(r=>{r.isMesh&&(r.castShadow=!1,r.receiveShadow=!1)}),{group:t,lid:s}}function ox(n,t=.22){const e=new Le,i=new Pt(new Li(.9,.9,t,40,1,!0,-Math.PI/2,Math.PI),n.front);i.position.y=t/2;const s=new Pt(new Li(.9,.9,t*.45,40,1,!0,Math.PI/2,Math.PI),n.back);s.position.y=t*.45/2;const r=new Pt(new rs(.9,40),n.bottom);r.rotation.x=-Math.PI/2,r.position.y=.004;const a=new Pt(new An(.9,.018,8,40),n.rim);a.rotation.x=Math.PI/2,a.position.y=t;const o=new Pt(new rs(.84,40),new Jt({color:"#8fd0e8",transparent:!0,opacity:.72}));return o.rotation.x=-Math.PI/2,o.position.y=.1,e.add(i,s,r,a,o),e.traverse(l=>{l.isMesh&&(l.castShadow=!1,l.receiveShadow=!1)}),{group:e,water:o}}function lx(n,t){const e=new Pt(new on(.12,.06,.08),n);if(t){const i=new Pt(new on(.12,.012,.08),t);i.position.y=.036,i.castShadow=!1,i.receiveShadow=!1,e.add(i)}return e.castShadow=!1,e.receiveShadow=!1,e}function cx(n,t){const e=new Pt(new on(.9,.02,.5),n);if(t)for(const i of[-.25,.25]){const s=new Pt(new on(.1,.021,.5),t);s.position.x=i,s.castShadow=!1,s.receiveShadow=!1,e.add(s)}return e.castShadow=!1,e.receiveShadow=!1,e}function nh(n){const t=new Le,e=n.ringRadius??.86,i=n.ballRadius??.15,s=n.lowFx?Math.max(2,Math.round((n.count??4)/2)):n.count??4,r=new Vt(n.color??"#e8f4f8"),a=new Vt(n.highlight??"#ffffff"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Vt,h=new ke(i,12,10),u=h.attributes.position,f=new Float32Array(u.count*3);for(let p=0;p<u.count;p++){l.set(u.getX(p),u.getY(p),u.getZ(p)).normalize();const x=Math.pow(Math.max(0,l.dot(o)),6);c.copy(r).lerp(a,x*.85),f[p*3]=c.r,f[p*3+1]=c.g,f[p*3+2]=c.b}h.setAttribute("color",new ai(f,3));const d=new Jt({vertexColors:!0,transparent:!0,opacity:n.opacity??.9});for(let p=0;p<s;p++){const x=p/s*Math.PI*2-Math.PI/2,m=new Pt(h,d);m.position.set(Math.cos(x)*e,.22+p%2*.1,Math.sin(x)*e),m.castShadow=!1,m.receiveShadow=!1,t.add(m)}return t}const hx={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},wa=.175,Aa=.16,Hs=.82,ua=1.98,bn=1.56,da=.9,ux=34.9,dx=8,sh=.42,rh=.4,ah=1.15,oh=1.1,Xi=2.4,Vs=.66,fx=.82,Mo=(.032+.115*.62)*Xi,lh=1;function ch(n){const t=new ke(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new ai(new Float32Array(e).fill(n),1)),t}function So(n,t){const e=t.order??0,i=new xs(t.segments,t.radial,t.fill,e);n.add(i.mesh);const s=[],r=[];t.capStart!==!1&&r.push(0),t.capEnd!==!1&&r.push(1);for(let o=0;o<r.length;o++){const l=new Pt(r[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,n.add(l),s.push(l)}const a=new E;return{fill:i,caps:s,update(o,l){i.update(o,l),r.forEach((c,h)=>{o(c,a);const u=Math.max(.002,l(c));s[h].position.copy(a),s[h].scale.setScalar(u)})}}}function fa(n,t){return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},n}const ln=new Map;function px(){for(const n of ln.values())n.tex.dispose();ln.clear()}function hh(n,t=!1){const e=`name:${t?"guest:":""}${n}`,i=ln.get(e);i&&(i.tex.dispose(),ln.delete(e))}function bo(n){const t=`fx:${n}`,e=ln.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const s=i.getContext("2d");if(n==="z")s.font='800 84px "Segoe UI", system-ui, sans-serif',s.textAlign="center",s.textBaseline="middle",s.lineJoin="round",s.lineWidth=14,s.strokeStyle="#15161c",s.strokeText("Z",64,68),s.fillStyle="#f8f8f2",s.fillText("Z",64,68);else if(n==="anger"){s.lineCap="round";const a=()=>{for(const[o,l,c,h]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])s.beginPath(),s.arc(o,l,31,c,h),s.stroke()};s.strokeStyle="#14151a",s.lineWidth=28,a(),s.stroke(),s.strokeStyle="#e5483d",s.lineWidth=14,a(),s.stroke()}else if(n==="bang"){s.beginPath();for(let a=0;a<20;a++){const o=a/20*Math.PI*2,l=a%2?26:58;a===0?s.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):s.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}s.closePath(),s.fillStyle="#fbfaf3",s.fill(),s.strokeStyle="#1d1d1b",s.lineWidth=7,s.stroke()}else if(n==="heart")s.beginPath(),s.moveTo(64,108),s.bezierCurveTo(6,62,16,12,64,42),s.bezierCurveTo(112,12,122,62,64,108),s.closePath(),s.fillStyle="#ffcb52",s.fill(),s.strokeStyle="#241f1c",s.lineWidth=9,s.lineJoin="round",s.stroke();else if(n==="sparkle"){s.beginPath();for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=a%2===0?54:15;a===0?s.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):s.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}s.closePath(),s.fillStyle="#fff5b8",s.fill(),s.strokeStyle="#332e22",s.lineWidth=6,s.lineJoin="round",s.stroke()}else if(n==="sneeze")s.beginPath(),s.arc(64,64,38,0,Math.PI*2),s.fillStyle="#e7f5ff",s.fill(),s.strokeStyle="#fbfaf3",s.lineWidth=10,s.stroke();else if(n==="sweat")s.beginPath(),s.moveTo(64,14),s.bezierCurveTo(92,54,102,76,94,96),s.bezierCurveTo(86,114,42,114,34,96),s.bezierCurveTo(26,76,36,54,64,14),s.closePath(),s.fillStyle="#58c8ff",s.fill(),s.strokeStyle="#182433",s.lineWidth=10,s.lineJoin="round",s.stroke(),s.beginPath(),s.ellipse(52,74,8,16,-.22,0,Math.PI*2),s.fillStyle="rgba(255,255,255,0.85)",s.fill();else if(n==="dizzyStar"){s.beginPath();for(let a=0;a<10;a++){const o=a/10*Math.PI*2-Math.PI/2,l=a%2===0?52:23,c=64+Math.cos(o)*l,h=64+Math.sin(o)*l;a===0?s.moveTo(c,h):s.lineTo(c,h)}s.closePath(),s.fillStyle="#ffe14d",s.fill(),s.strokeStyle="#251d14",s.lineWidth=10,s.lineJoin="round",s.stroke(),s.beginPath(),s.arc(54,52,9,0,Math.PI*2),s.fillStyle="rgba(255, 255, 255, 0.78)",s.fill()}else n==="clash"?(s.beginPath(),s.moveTo(74,10),s.lineTo(36,62),s.lineTo(62,62),s.lineTo(48,118),s.lineTo(94,56),s.lineTo(68,56),s.closePath(),s.fillStyle="#ffd63b",s.fill(),s.strokeStyle="#201812",s.lineWidth=10,s.lineJoin="round",s.stroke()):n==="bubble"?(s.beginPath(),s.arc(64,64,42,0,Math.PI*2),s.fillStyle="rgba(255, 255, 255, 0.18)",s.fill(),s.strokeStyle="rgba(255, 255, 255, 0.92)",s.lineWidth=7,s.stroke(),s.beginPath(),s.arc(46,44,10,0,Math.PI*2),s.fillStyle="rgba(255, 255, 255, 0.95)",s.fill()):(s.beginPath(),s.arc(64,64,44,0,Math.PI*2),s.fillStyle="#f4f1e6",s.fill(),s.strokeStyle="#b9b4a4",s.lineWidth=8,s.stroke());const r=new Oa(i);return r.colorSpace=Ai,ln.set(t,{tex:r,aspect:1}),r}function mx(n,t=!1){const e=`name:${t?"guest:":""}${n}`,i=ln.get(e);if(i)return i;const s='700 44px "Segoe UI", system-ui, sans-serif',r=document.createElement("canvas").getContext("2d");r.font=s;const a=Math.ceil(r.measureText(n).width),l=Od.ceilPowerOfTwo(a+34*2),c=128,h=document.createElement("canvas");h.width=l,h.height=c;const u=h.getContext("2d"),f=l/2,d=c/2,p=30;u.fillStyle="rgba(18, 20, 28, 0.72)",u.beginPath(),u.moveTo(f-l/2+p,d-c/2),u.arcTo(f+l/2,d-c/2,f+l/2,d+c/2,p),u.arcTo(f+l/2,d+c/2,f-l/2,d+c/2,p),u.arcTo(f-l/2,d+c/2,f-l/2,d-c/2,p),u.arcTo(f-l/2,d-c/2,f+l/2,d-c/2,p),u.closePath(),u.fill(),u.font=s,u.textAlign="center",u.textBaseline="middle",u.lineJoin="round",u.lineWidth=8,u.strokeStyle="rgba(0, 0, 0, 0.9)",u.strokeText(n,f,d+2),u.fillStyle="#ffffff",u.fillText(n,f,d+2);const x=new Oa(h);x.colorSpace=Ai;const m={tex:x,aspect:l/c};return ln.set(e,m),m}function gx(){const n="shadow:cat",t=ln.get(n);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),s=i.createRadialGradient(128,128,28,128,128,122);s.addColorStop(0,"rgba(0, 0, 0, 0.50)"),s.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),s.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=s,i.fillRect(0,0,256,256);const r=new Oa(e);return r.colorSpace=Ai,ln.set(n,{tex:r,aspect:1}),r}function vx(){const n="blush:soft",t=ln.get(n);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),s=i.createRadialGradient(32,32,4,32,32,30);s.addColorStop(0,"rgba(255, 255, 255, 1)"),s.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),s.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=s,i.fillRect(0,0,64,64);const r=new Oa(e);return r.colorSpace=Ai,ln.set(n,{tex:r,aspect:1}),r}function xx(n){return new Ln({uniforms:{uSide:{value:n},uScale:{value:new At(.156/wa,.136/Aa)},uTilt:{value:n*-.09},uEyeTop:{value:new Vt("#d7f346")},uEyeBottom:{value:new Vt("#bde62c")},uPupilCol:{value:new Vt("#0c0d0f")},uLashCol:{value:new Vt("#0b0c10")},uPupilCenter:{value:new At(0,0)},uPupilRad:{value:new At(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:os,vertexShader:`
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
    `})}function pa(n,t=.22,e=.24,i="#8ea2c4"){return new Ln({uniforms:{uBase:{value:new Vt(n)},uRim:{value:new Vt(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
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
    `})}class yx{privacyMode=!1;canvas;renderer;scene=new Qd;camera;furSystem=new nx;catRoot=new Le;homePos=new E(.02,0,-.02);capGeoStart=ch(0);capGeoEnd=ch(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=xl(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=wa;eyePatchRy=Aa;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;blepMesh;eyebrowMat=new Jt({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new Jt({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new Le;yowlGroup=new Le;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new Le;headsetGroup=new Le;headsetShaderMats=[];headsetLedMat=new Jt({color:"#d4f53d"});headsetMicLedMat=new Jt({color:"#52f7d4"});sHeadset=new mi(0,5.4,.7);headsetOn=!1;collarGroup=new Le;collarMat;bellGroup=new Le;collarY=1.32;collarR;ears=[];eyes=[];faceGroup=new Le;pawMat;toeMat=new Jt({color:"#343640",depthTest:!0});lidArcMat=new Jt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new Jt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new Jt({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new Jt({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new Jt({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new Jt({color:"#f4889e",map:vx(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new Jt({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new E(.56,.24,-.14),new E(.84,.16,-.18),new E(1.1,.24,-.2),new E(1.26,.42,-.18),new E(1.36,.56,-.16),new E(1.48,.62,-.14)];tailSleepPts=[new E(.56,.12,-.14),new E(.96,.1,.02),new E(1.14,.1,.3),new E(1.04,.1,.58),new E(.82,.1,.72),new E(.56,.1,.76)];tailThumpPts=[new E(.56,.24,-.14),new E(.84,.12,-.12),new E(1.08,.06,-.02),new E(1.26,.05,.1),new E(1.42,.05,.18),new E(1.56,.06,.22)];tailStretchPts=[new E(.54,.28,-.16),new E(.76,.56,-.24),new E(.92,.92,-.28),new E(.98,1.24,-.26),new E(.9,1.46,-.2),new E(.76,1.54,-.14)];tailScruffPts=[new E(.5,.14,-.16),new E(.68,-.06,-.18),new E(.78,-.26,-.16),new E(.82,-.44,-.12),new E(.76,-.56,-.06),new E(.66,-.62,0)];tailHappyPts=[new E(.52,.26,-.16),new E(.66,.54,-.22),new E(.74,.88,-.26),new E(.74,1.2,-.28),new E(.66,1.46,-.26),new E(.54,1.62,-.22)];tailRecoilPts=[new E(.52,.16,-.12),new E(.68,.12,.04),new E(.72,.1,.22),new E(.62,.1,.36),new E(.46,.1,.42),new E(.32,.1,.42)];angerSprite;dizzyStars=[];fxList=[];petMeshes=[];raycaster=new $f;torsoBox=new tr;sShift=new mi(0,1.85,.72);sHunch=new mi(0,1.75,.78);sSquash=new mi(0,2.3,.54);sYaw=new mi(0,2.8,.72);sPitch=new mi(-.04,2.6,.7);sRoll=new mi(0,2.4,.62);sGazeX=new mi(0,9.2,.94);sGazeY=new mi(0,9.2,.94);sEars=new mi(0,5.2,.36);sCross=new mi(0,1.8,.88);sCurious=new mi(0,3.6,.74);sScruff=new mi(0,5,.72);sScruffSwing=new mi(0,2.9,.24);sTailRecoil=new mi(0,7.6,.42);sPeek=new mi(0,4.4,.72);sPeekHover=new mi(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new mi(0,4.2,.86);sOrbitEl=new mi(24.5,4.2,.86);camAnchor=new E(.06,.82,.36);currentSkin=null;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;quiet=!1;sfx(t){this.quiet||t()}renderScale=1;bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;idlePacingEnabled=!0;roamFacing=0;roamFacingTarget=0;exitTurn=0;exitTurnTarget=0;catQuadGroup=null;catQuadLegs=[];catQuadHits=[];catQuadTailPivot=null;stanceAmt=0;stanceHeadDrop=0;species="cat";dogBodyGroup=null;dogHitMeshes=[];eyesFollowCursor=!0;shadowEnabled=!0;muzzleMesh=null;muzzleAmt=0;faceSnoutZ=0;dogTraits={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,tailLength:ah,muzzle:.9*oh,tongue:!0,browMask:0};dogSitTarget=0;dogSitAmt=0;dogHeadDrop=0;dogHeadPitch=0;dogWagPhase=0;dogLegs=[];dogTailPivot=null;dogTailLift=0;dogBarkUntil=-100;dogBarkAmt=0;dogBarkPhase=0;dogWagUntil=-100;dogWagAmt=0;dogWagBoost=0;dogSniffUntil=-100;dogSniffAmt=0;dogBellyUpTarget=0;dogBellyUpAmt=0;dogBellyUpUntil=-100;dogRollStart=-100;dogRollDur=1.6;dogChaseStart=-100;dogChaseDur=2.2;dogShakeStart=-100;dogShakeDur=.9;dogHeadYaw=0;dogHeadRoll=0;dogHeadOffX=0;dogHeadOffY=0;dogHeadOffZ=0;paws;rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;cursorNdc=new At(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;sleepPose="curl";sleepRoll=0;tailRaiseAmt=0;tailRaiseUntil=-100;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;edgeFlickAt=-100;edgeFlickGapMin=40;edgeFlickGapMax=90;powerSave=!1;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;scratchAmt=0;scratchAmtL=0;scratchAmtR=0;scratchPhase=0;feedAmt=0;feedLickAmt=0;feedLickPhase=0;feedPhase=0;feedUntil=-100;feedItem="none";feedItemAmt=0;feedGroup=null;feedFishMesh=null;feedBowlMesh=null;feedBoneMesh=null;feedPlateMesh=null;feedCanMesh=null;feedCanLid=null;feedCanLidBaseY=.144;feedSparkleAt=0;feedSparkleCount=0;feedLidSound=!1;bathGroup=null;bathTub=null;bathWater=null;bathRimFoam=null;bathFoam=null;bathSponge=null;bathTowel=null;bathKind="basin";lastBathStyle="bubble";bathAmt=0;bathPhase=0;bathUntil=-100;bathDropAt=0;bathDropCount=0;bathWaterSound=!1;bathTowelSound=!1;bathEndSound=!1;bathShakeFired=!1;bathSparkleFired=!1;bathPurrActive=!1;bathSquint=0;bathPounce=0;bathPounceFired=!1;bathBubbleAt=0;bathBubbleCount=0;lastFeedStyle="can";feedChewAmt=0;feedFinishedFx=!1;feedPurrActive=!1;feedStageActive=!1;lowFx=!1;camPush=0;camLift=0;camShake=0;huntAmt=0;huntPhase=0;huntPounce=0;huntUntil=-100;huntStartAt=-100;huntGroup=null;huntMouseMesh=null;huntBallMesh=null;huntPropKind="mouse";travelAmt=0;travelTarget=0;travelGroup=null;ownNameplate=null;ownName="";nameplateAnchorY=.42;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new E;tmpV2=new E;tmpV3=new E;tmpV4=new E;tmpVec2=new At;tmpTailAttached=new E;tmpTailLoose=new E;tmpTailScratch=new E;tmpTailPath=[new E,new E,new E,new E];tmpPawLocal=new E;tmpPawQuatBase=new Wn;tmpPawQuatPriv=new Wn;tmpPawEuler=new Yn;tmpArmOff=new E;tmpFxPos=new E;tmpMat4=new Ye;tmpPeekC1=new E;tmpPeekC2=new E;fpsCap=0;dprCap=1.5;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;viewportSize=new At;cssViewportH=300;cssViewportW=300;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,this.quiet=!!e?.quiet,this.renderer=new Vv({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(this.dprCap,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=Ai,this.camera=new vn(22,1.35,.1,100),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.catRoot.rotation.order="YXZ",this.scene.add(this.catRoot),this.catShadow=new Pt(new as(2.15,1.75),new Jt({map:gx(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new mn([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,ua]].map(([d,p])=>new E(d,p,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const s=i.getSpacedPoints(48).map(d=>new At(Math.max(0,d.x),d.y));s[0].x=0,s[s.length-1].x=0,this.bodyGeo=new br(s,56);const r=this.bodyGeo.attributes.position;for(let d=0;d<r.count;d++)r.setZ(d,r.getZ(d)*Hs);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new Pt(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const a=this.makePlushPawGeo();for(const d of[-1,1]){const p=new Pt(a,this.pawMat);p.scale.set(.185,.11,.165);const x=d*.56,m=.065,g=.34;p.position.set(x,m,g),p.rotation.y=d*.24,this.catRoot.add(p),this.hindPaws.push({mesh:p,baseX:x,baseY:m,baseZ:g})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=fa(new Jt({color:"#d9483b"}),o);const l=fa(new Jt({color:"#edb938"}),o);So(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((d,p)=>{const x=Tt(-1.35,1.35,d);p.set(Math.sin(x)*(this.collarR+.012),.012*(1-Math.cos(x)),Math.cos(x)*(this.collarR+.012)*Hs)},d=>.032*(.28+.72*Xt(0,.22,Math.min(d,1-d))));{const p=new Pt(new ke(.068,20,14),l),x=_=>fa(new Jt({color:_,depthTest:!1}),o+.01),m=new Pt(new as(.068,.012),x("#1d1d1b"));m.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),m.rotation.x=-.33;const g=new Pt(new rs(.014,12),x("#fff6d8"));g.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),g.rotation.set(-.35,-.35,0);const y=new Pt(new An(.019,.006,8,16),fa(new Jt({color:"#1d1d1b"}),o));y.position.y=.068+.009;const b=new Le;b.position.y=-.084,b.add(p,m,g,y),this.bellGroup.add(b),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*Hs)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.headMount.position.set(0,bn,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const d of[-1,1]){const p=new Le;p.position.set(d*.295,.255,-.015),p.rotation.set(-.06,0,-d*.06),p.scale.set(1,1.04,1);const x=new Pt(this.earGeo,this.furSystem.createMaterial("EAR",d));x.scale.set(1,1,.56),p.add(x),this.headMount.add(p),this.ears.push({group:p,mesh:x,s:d,tilt:.06}),this.petMeshes.push(x)}this.refreshNameplateAnchor();for(const d of[-1,1]){const p=d*.232,x=.105,m=this.makeCurvedFacePatchGeo(p,x,wa,Aa,.024,20),g=xx(d),y=new Pt(m,g);y.renderOrder=10;const b=new xs(18,6,this.lidArcMat,14);b.update((M,I)=>{const L=p+Tt(-.132,.132,M),N=x-.042*Math.sin(M*Math.PI);I.set(L,N,this.surfaceZ(L,N)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),b.mesh.visible=!1;const _=new xs(18,6,this.squintMat,14);_.update((M,I)=>{const L=p+Tt(-.132,.132,M),N=x-.012*Math.sin(M*Math.PI)-d*(M-.5)*.016;I.set(L,N,this.surfaceZ(L,N)+.028)},M=>.011+.004*Math.sin(M*Math.PI)),_.mesh.visible=!1;const T=new xs(18,6,this.lidArcMat,14);T.update((M,I)=>{const L=p+Tt(-.128,.128,M),N=x-.014+.05*Math.sin(M*Math.PI);I.set(L,N,this.surfaceZ(L,N)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),T.mesh.visible=!1;const A=this.makeCurvedFacePatchGeo(p+d*.06,x-.155,.1,.056,.016,8),v=new Pt(A,this.blushMat);v.renderOrder=9,v.visible=!1,this.headMount.add(v,y,b.mesh,_.mesh,T.mesh),this.eyes.push({s:d,mesh:y,mat:g,closedArc:b.mesh,closedArcTube:b,squintSlit:_.mesh,squintSlitTube:_,happyArc:T.mesh,happyArcTube:T,blush:v})}this.whiskerMesh=new Pt(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new Pt(new di,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new Pt(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new xs(24,4,this.mouthMat,12),this.updateMouthTube("w",1,-.042,0);const p=new vs;p.moveTo(-.024,0),p.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),p.closePath(),this.blepMesh=new Pt(new es(p,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const x=-.092,m=Math.max(this.surfaceZ(0,x),this.surfaceZ(0,x-.06))+.03,g=new vs;g.moveTo(0,-.008),g.quadraticCurveTo(.036,.005,.068,-.014),g.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),g.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),g.quadraticCurveTo(-.036,.005,0,-.008);const y=new Pt(new es(g,18),new Jt({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));y.renderOrder=15;const b=new vs;b.moveTo(-.046,-.064),b.quadraticCurveTo(0,-.045,.046,-.064),b.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const _=new Pt(new es(b,14),new Jt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));_.position.set(0,0,.004),_.renderOrder=16,this.yawnGroup.add(y,_),this.yawnGroup.position.set(0,x,m),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const T=new vs;T.moveTo(0,-.009),T.quadraticCurveTo(.032,.004,.062,-.014),T.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),T.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),T.quadraticCurveTo(-.032,.004,0,-.009);const A=new Pt(new es(T,18),new Jt({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));A.renderOrder=16;const v=new vs;v.moveTo(-.039,-.056),v.quadraticCurveTo(0,-.04,.039,-.056),v.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const M=new Pt(new es(v,14),new Jt({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));M.position.set(0,0,.004),M.renderOrder=17,this.yowlGroup.add(A,M),this.yowlGroup.position.set(0,x,m+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new Pt(new rs(.04,16),new Jt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new mn(this.tailRestPts.map(d=>d.clone()),!1,"catmullrom",.5),this.tailLimb=So(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const h=new as(.024,.28);h.rotateX(-Math.PI/2);const u=gs([{geo:h,matrix:new Ye().makeTranslation(-.28,.68,.7)},{geo:h,matrix:new Ye().makeTranslation(.28,.68,.7)}]);h.dispose();for(const d of[-1,1]){const p=So(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",d),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),x=new Pt(a,this.pawMat);x.renderOrder=20;const m=new Pt(u,this.toeMat);m.renderOrder=21,x.add(m);const g=new Pt;g.visible=!1,this.scene.add(x),this.arms.push({s:d,limb:p,paw:x,tuckArc:g,shoulderLocal:new E(d*.54,.78,.22),shoulder:new E,c1:new E,c2:new E,hand:new E})}const f=d=>{const p=new E(d*.28,.34,.62);return{side:d,pos:p,from:p.clone(),last:p.clone(),spring:new sx(p,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:f(-1),R:f(1)},this.angerSprite=new Yr(new pr({map:bo("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let d=0;d<3;d++){const p=new Yr(new pr({map:bo("dizzyStar"),depthTest:!1,transparent:!0}));p.renderOrder=46,p.visible=!1,this.scene.add(p),this.dizzyStars.push(p)}this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=pa("#242934",.28,.28,"#8da4c9"),e=pa("#384050",.12,.16,"#7f8da6"),i=pa("#a2afc4",.58,.34,"#e6f0ff"),s=pa("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,s);const r=[],a=[],o=[],l=[],c=[],h=(U,z,P)=>{const Y=new Ye,J=new Wn().setFromEuler(new Yn(z[0],z[1],z[2]));return Y.compose(new E(...U),J,new E(...P)),Y},u=new mn([new E(-.675,.09,-.015),new E(-.635,.33,-.068),new E(-.36,.495,-.106),new E(0,.535,-.114),new E(.36,.495,-.106),new E(.635,.33,-.068),new E(.675,.09,-.015)],!1,"centripetal"),f=new Ys(u,28,.046,10,!1),d=f.attributes.position;for(let U=0;U<d.count;U++){const z=d.getZ(U),P=d.getY(U),Y=Xt(.18,.52,P);d.setZ(U,z-Y*.012)}f.computeVertexNormals(),r.push({geo:f}),c.push(f);const p=[];for(let U=0;U<=12;U++){const z=Tt(.24,.76,U/12),P=u.getPoint(z);p.push(new E(P.x*.96,P.y-.036,P.z+.012))}const x=new Ys(new mn(p,!1,"centripetal"),16,.032,8,!1);a.push({geo:x}),c.push(x);for(const U of[-1,1]){const z=[u.getPoint(U<0?.02:.98),u.getPoint(U<0?.09:.91),u.getPoint(U<0?.16:.84)],P=new Ys(new mn(z),8,.052,8,!1);o.push({geo:P}),c.push(P)}const m=new An(.145,.058,12,20);m.rotateY(Math.PI/2);const g=new ke(.185,16,12),y=new An(.155,.022,10,20);y.rotateY(Math.PI/2);const b=new An(.112,.015,8,22);b.rotateY(Math.PI/2);const _=new Li(.068,.078,.032,14);_.rotateZ(Math.PI/2);const T=new ke(.024,10,8),A=new Li(.036,.042,.09,10);c.push(m,g,y,b,_,T,A);for(const U of[-1,1]){const z=h([U*.652,.045,.012],[0,U*.08,-U*.1],[1,1,1]),P=(Y,J,O,Q,G)=>{Y.push({geo:J,matrix:z.clone().multiply(h(O,Q,G))})};P(a,m,[0,0,0],[0,0,0],[.95,1.18,.94]),P(r,g,[U*.048,0,0],[0,0,0],[.56,1.12,.9]),P(o,y,[U*.068,0,0],[0,0,0],[.85,1.12,.91]),P(o,_,[U*.132,0,0],[0,0,0],[1,1.08,.92]),P(l,b,[U*.138,0,0],[0,0,0],[1,1.1,.92]),P(l,T,[U*.15,0,0],[0,0,0],[.45,1,1]),P(o,A,[U*.032,.195,-.025],[0,0,U*.16],[1,1,1])}const v=new mn([new E(-.64,-.065,.075),new E(-.585,-.148,.31),new E(-.415,-.168,.495),new E(-.235,-.132,.562)]),M=new Pt(new Ys(v,16,.017,8,!1),s);this.headsetGroup.add(M);const I=new ke(.032,10,8);o.push({geo:I,matrix:h([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(I);const L=new ke(.044,12,10);a.push({geo:L,matrix:h([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(L),this.headsetGroup.add(new Pt(gs(r),t),new Pt(gs(a),e),new Pt(gs(o),i),new Pt(gs(l),this.headsetLedMat));for(const U of c)U.dispose();const N=new Pt(new ke(.014,8,6),this.headsetMicLedMat);N.position.set(-.172,-.118,.588),this.headsetGroup.add(N),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new ke(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const s=e.getX(i),r=e.getY(i),a=e.getZ(i);e.setXYZ(i,s*(1+.1*a),r<0?r*.48:r,a)}return t.computeVertexNormals(),t}radiusAtY(t){const e=Lt(t,0,ua),i=this.outlineSamplePts;for(let s=0;s<i.length-1;s++){const r=i[s],a=i[s+1];if(e>=r.y&&e<=a.y||e<=r.y&&e>=a.y){const o=a.y-r.y,l=Math.abs(o)>1e-6?Lt((e-r.y)/o,0,1):0;return Tt(r.x,a.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),s=new vs;return t==="round"?s.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(s.moveTo(-.06*i,.014*i),s.quadraticCurveTo(0,.028*i,.06*i,.014*i),s.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),s.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?s.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(s.moveTo(-.04*i,.011*i),s.quadraticCurveTo(0,.023*i,.04*i,.011*i),s.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),s.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),s.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new es(s,10)}get showRestTongue(){return this.mouthEnabled&&(this.currentContour.mouthShape==="blep"||this.species==="dog"&&this.dogTraits.tongue)}updateMouthTube(t,e,i,s){const r=Math.max(.5,Math.min(1.8,e)),a=i-.032-s*.048,o=.064*r,l=.005*Math.max(.8,Math.sqrt(r));if(t==="smile")this.mouthTube.update((c,h)=>{const u=Tt(-o*1.05,o*1.05,c),f=a+.006-.034*r*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="flat")this.mouthTube.update((c,h)=>{const u=Tt(-o*.95,o*.95,c),f=a-.008+.004*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="open"){const c=.03*r,h=.034*r,u=a-.018*r;this.mouthTube.update((f,d)=>{const p=f*Math.PI*2,x=Math.cos(p)*c,m=u+Math.sin(p)*h;d.set(x,m,this.surfaceZ(x,m)+.024+this.faceSnoutZ)},()=>l*1.05)}else this.mouthTube.update((c,h)=>{const u=Tt(-o,o,c),f=a-.02*r*Math.sin(Math.abs(u)/Math.max(.01,o)*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l)}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new di;const e=[],i=t.eyeScale,s=t.eyeAspect,a=.105-t.eyeOffsetY*.085+.136*i*s+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const h=c*.232*t.eyeSpacing,u=new xs(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?u.update((f,d)=>{const p=h+c*Tt(-.04,.026,f)*i,x=a+.01*Math.sin(f*Math.PI)+c*(f-.5)*.012;d.set(p,x,this.surfaceZ(p,x)+.028)},f=>(.014+.015*Math.sin(f*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?u.update((f,d)=>{const p=h+c*Tt(-o,o,f),x=a+Tt(-.028,.032,f);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.011+.005*Math.sin(f*Math.PI)):t.eyebrowStyle==="worried"?u.update((f,d)=>{const p=h+c*Tt(-o,o,f),x=a+Tt(.028,-.028,f)+.008*Math.sin(f*Math.PI);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.009+.004*Math.sin(f*Math.PI)):u.update((f,d)=>{const p=h+c*Tt(-o,o,f),x=a-.008+.028*Math.sin(f*Math.PI);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.008+.003*Math.sin(f*Math.PI)),e.push({geo:u.mesh.geometry})}const l=gs(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"erect":e=[[.3,-.07],[.306,.04],[.292,.15],[.262,.27],[.216,.37],[.158,.445],[.096,.492],[.042,.516],[0,.528]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new At(0,e[0][1]),...e.map(([r,a])=>new At(r,a))],s=new br(new Bl(i).getSpacedPoints(20),26);if(t==="folded"){const r=s.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=Xt(.06,.29,l),u=l-h*h*.14,f=c+h*.22;r.setXYZ(a,o,u,f)}s.computeVertexNormals()}else if(t==="floppy"){const r=s.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=Xt(.06,-.54,l);r.setXYZ(a,o,l,c*.82+h*.13)}s.computeVertexNormals()}return s.setAttribute("rest",s.attributes.position.clone()),s}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new di;const i=.38*Tt(1,t,.55),s=[];for(const a of[-1,1])for(let o=0;o<3;o++){const l=new xs(8,4,this.whiskerMat,12),c=-.085-o*.048,h=a*i,u=this.surfaceZ(h,c)+.012,f=new E(h,c,u),d=new E(a*(i+.1*e),c-(.008+o*.006)*e,u-.03*e),p=new E(a*(i+.2*e),c-(.022+o*.016)*e,u-.09*e);l.update((x,m)=>{const g=1-x;m.set(g*g*f.x+2*g*x*d.x+x*x*p.x,g*g*f.y+2*g*x*d.y+x*x*p.y,g*g*f.z+2*g*x*d.z+x*x*p.z)},x=>.0042*(1-.35*x)),s.push({geo:l.mesh.geometry})}const r=gs(s);for(const a of s)a.geo.dispose();return r}applyContourGeometry(t){const e=t.contour??xl(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy,this.headMount.scale.setScalar(this.species==="dog"?da:1);const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3),this.species].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i,this.faceSnoutZ=this.species==="dog"?.13*this.dogTraits.muzzle:0;const s=this.faceSnoutZ,r=e.headWidth,a=e.jawSquareness,o=e.bodyChubbiness,l=e.faceShape==="fox",c=e.faceShape==="wide",h=e.faceShape==="oval",u=[[0,0],[.46*Tt(1,o,.65),.006],[.6*o,.06],[.74*o,.19],[.8*o,.43],[.76*o,.67],[.68*o,.91],[.6*Tt(o,r,.25),1.12],[.57*Tt(o,r,.55)*(1+a*.06-(l?.08:0)),1.32],[.65*r*(l?.9:c?1.04:1)*(1+a*.05),1.5],[.61*r*(1+a*.08)*(h?.96:1),1.69],[.52*r*(1+a*.18)*(h?.95:1),1.87],[.34*r*(1+a*.38),1.948-a*.018+(h?.025:0)],[0,ua-a*.022+(h?.04:0)]],f=new mn((this.species==="dog"?u.map(([O,Q])=>{if(Q>=1.32)return[O*da,bn+(Q-bn)*da];const G=Xt(.86,1.32,Q);return[O*G,Q]}):u).map(([O,Q])=>new E(O,Q,0)),!1,"centripetal");this.outlineSamplePts=f.getSpacedPoints(360);const d=f.getSpacedPoints(48).map(O=>new At(Math.max(0,O.x),O.y));d[0].x=0,d[d.length-1].x=0;const p=new br(d,56),x=p.attributes.position;for(let O=0;O<x.count;O++){let Q=x.getX(O);const G=x.getY(O);let H=x.getZ(O);if(a>.02){const K=Xt(1.24,1.46,G)*(1-Xt(1.9,1.97,G)),ft=a*K;if(ft>.005){const Gt=Math.hypot(Q,H);if(Gt>1e-5){const Z=Math.abs(Q/Gt),pt=Math.abs(H/Gt),bt=Tt(2,4.4,ft),It=1/Math.pow(Math.pow(Z,bt)+Math.pow(pt,bt),1/bt);Q*=Tt(1,It,.85),H*=Tt(1,It,.72)}}}x.setXYZ(O,Q,G,H*Hs+this.dogHeadFwd(G))}p.computeVertexNormals(),p.setAttribute("rest",p.attributes.position.clone());const m=this.bodyGeo;this.bodyGeo=p,this.bodyMesh.geometry=p,m.dispose();const g=this.buildEarGeometry(e.earShape),y=this.earGeo;this.earGeo=g,this.earMountX=(e.earShape==="floppy"?.5*r+a*.05:.295*Tt(1,r,.78)+a*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.1+a*.04:.255+a*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(h?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:e.earShape==="erect"?.12:.06)+e.earTilt,this.earBaseScale=e.earScale;const b=this.species==="dog"?e.earShape==="floppy"?.55:.66:1;this.species==="dog"&&e.earShape==="floppy"&&(this.earMountY-=.05,this.earBaseScale*=1.15);for(const O of this.ears)O.mesh.geometry=g,O.tilt=this.earBaseTilt,O.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale*b);y.dispose(),this.refreshNameplateAnchor();const _=e.eyeScale,T=e.eyeAspect;this.eyePatchRx=wa*Math.max(1,_*1.05),this.eyePatchRy=Aa*Math.max(1,_*T*1.05);const A=.105-e.eyeOffsetY*.085,v=e.blushScale;for(const O of this.eyes){const Q=O.s*.232*e.eyeSpacing,G=A;O.mat.uniforms.uTilt.value=O.s*(this.species==="dog"?-.02:-.09);const H=O.mesh.geometry;O.mesh.geometry=this.makeCurvedFacePatchGeo(Q,G,this.eyePatchRx,this.eyePatchRy,.024,20),H.dispose();const K=O.blush.geometry;O.blush.geometry=this.makeCurvedFacePatchGeo(Q+O.s*(.06*r),G-.155,.1*v,.056*v,.016,8),K.dispose();const ft=.132*_;O.closedArcTube.update((Z,pt)=>{const bt=Q+Tt(-ft,ft,Z),It=G-.042*_*Math.sin(Z*Math.PI);pt.set(bt,It,this.surfaceZ(bt,It)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI)),O.squintSlitTube.update((Z,pt)=>{const bt=Q+Tt(-ft,ft,Z),It=G-.012*_*Math.sin(Z*Math.PI)-O.s*(Z-.5)*.016*_;pt.set(bt,It,this.surfaceZ(bt,It)+.028)},Z=>.011+.004*Math.sin(Z*Math.PI));const Gt=.128*_;O.happyArcTube.update((Z,pt)=>{const bt=Q+Tt(-Gt,Gt,Z),It=G-.014+.05*_*Math.sin(Z*Math.PI);pt.set(bt,It,this.surfaceZ(bt,It)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI))}const M=-.042-e.noseOffsetY*.055;this.noseBaseY=M;const I=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),I.dispose(),this.noseMesh.position.set(0,M,this.surfaceZ(0,M)+.024+s);const L=this.species==="dog"?1.45:1;this.noseMesh.scale.set(L,L*.94,1);const N=-.092-e.mouthOffsetY*.048,U=Math.max(this.surfaceZ(0,N),this.surfaceZ(0,N-.06))+.03+s;this.yawnGroup.position.set(0,N,U),this.yowlGroup.position.set(0,N,U+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032+s),this.updateMouthTube(e.mouthShape,e.mouthScale,M,e.mouthOffsetY);const z=M-.034-e.mouthOffsetY*.048,P=this.species==="dog"&&this.dogTraits.tongue?Math.max(.6,this.dogTraits.muzzle):0;if(P>0){const O=this.surfaceZ(0,-.062)+.024+s;this.blepMesh.position.set(0,-.062-.082*.62,O-.012),this.blepMesh.scale.set(e.mouthScale*(1+P*1),e.mouthScale*(1+P*.9),1),this.blepMesh.rotation.x=-.28}else this.blepMesh.position.set(0,z,this.surfaceZ(0,z-.02)+.022+s),this.blepMesh.scale.setScalar(e.mouthScale),this.blepMesh.rotation.x=0;const Y=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),Y.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01&&this.species!=="dog";const J=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),J.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}dogHeadFwd(t){return this.species!=="dog"?0:sh*Xt(1.02,1.42,t)}surfaceZ(t,e){const i=bn+e;let s=Math.max(.05,this.radiusAtY(i));this.species==="dog"&&i>=1.32&&(s/=da);const r=Lt(t/s,-.985,.985),a=this.currentContour.jawSquareness;if(a>.02){const o=Xt(1.24,1.46,i)*(1-Xt(1.9,1.97,i)),l=a*o;if(l>.005){const c=Tt(2,4.4,l),h=Math.pow(Math.max(0,1-Math.pow(Math.abs(r),c)),1/c);return s*Hs*h}}return s*Hs*Math.sqrt(Math.max(0,1-r*r))}makeCurvedFacePatchGeo(t,e,i,s,r,a=16){const o=new as(2,2,a,a),l=o.attributes.position;for(let c=0;c<l.count;c++){const h=l.getX(c),u=l.getY(c),f=t+h*i,d=e+u*s;l.setXYZ(c,f,d,this.surfaceZ(f,d)+r)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return Xt(.14,1.75,t)**1.45}sinkWeight(t){return Xt(.18,ua,t)}attachLocal(t,e){const i=this.spineWeight(t.y),s=1+this.bend.bellySwell*Xt(1.3,.65,t.y)*Xt(0,.25,t.y);return e.set(t.x*s+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*s+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){const t=this.stanceAmt*rh;this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll,this.species==="cat"?this.stanceAmt:0,this.stanceHeadDrop,this.species==="cat"?t:0,this.species==="cat"?t:sh)}placeHeadAndCollar(){const t=this.spineWeight(bn),e=this.sinkWeight(bn),i=this.species==="dog",s=this.stanceHeadDrop,r=this.species==="cat"?this.stanceAmt*rh:0;if(this.headMount.position.set(this.bend.x*t+this.dogHeadOffX,bn*(1-this.bend.squash*e)+(i?this.dogHeadDrop+this.dogHeadOffY:0)-s,this.bend.z*t+this.dogHeadFwd(bn)+this.dogHeadOffZ+r),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw+this.dogHeadYaw,this.headRot.roll+this.dogHeadRoll,"YXZ"),!this.collarGroup.visible)return;const a=this.collarY-.18*Lt(this.headRot.pitch+.06,0,.45)-s*.55,o=this.radiusAtY(a)/Math.max(.05,this.collarR);this.collarGroup.scale.set(o,1,o);const l=this.spineWeight(a),c=(this.spineWeight(a+.01)-this.spineWeight(a-.01))/.02;this.collarGroup.position.set(this.bend.x*l,a*(1-this.bend.squash*this.sinkWeight(a)),this.bend.z*l+this.dogHeadFwd(a)+r*Xt(1.14,1.44,a));const h=Lt(Math.atan(this.bend.z*c)*.45,-.16,.16),u=Lt(-Math.atan(this.bend.x*c)*.45,-.16,.16);this.collarGroup.rotation.set(h,0,u),this.bellGroup.rotation.set(-h,0,-u)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),s=Math.min(this.dprCap,window.devicePixelRatio||1),r=Math.abs(this.renderer.getPixelRatio()-s)>.001;r&&this.renderer.setPixelRatio(s),this.renderer.getSize(this.viewportSize),(r||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1),this.cssViewportH=i,this.cssViewportW=e,this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.lastCamKey=""}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setDprCap(t){const e=Math.min(1.5,Math.max(.5,t));Math.abs(e-this.dprCap)<1e-4||(this.dprCap=e,this.resize())}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const s of i)this.quiet||s.map?.dispose(),s.dispose();else i&&(this.quiet||i.map?.dispose(),i.dispose())}),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),this.quiet?this.ownName&&hh(this.ownName,!0):px(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const u=t-this.directRafMs;u>=2.5&&u<=25&&(this.refreshMs=Math.min(1e3/60,u))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const u=Math.min(2.2,this.refreshMs*.35);if(t+u<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const s=performance.now(),r=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(r),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const a=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.elapsed<this.curiousUntil||this.fxList.some(u=>u.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||a||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const d=performance.now()-s,p=Math.max(8,Math.round(42-d-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},p);return}const u=1e3/(i?30:60),f=this.nextActiveFrameMs;this.nextActiveFrameMs=f>0&&t-f<u?f+u:t+u,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-s,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,h=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},h)};setCatSkin(t){this.currentSkin=t,this.applyContourGeometry(t);const e=ix(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue,e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const s=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,r=e.isDarkFur?"#0b0c10":e.lid;for(const a of this.eyes){const o=a.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=a.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;a.mat.uniforms.uEyeTop.value.set(o),a.mat.uniforms.uEyeBottom.value.set(l),a.mat.uniforms.uPupilCol.value.set(e.pupil),a.mat.uniforms.uLashCol.value.set(r),a.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,a.mat.uniforms.uPupilShape.value=s,a.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,a.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.currentSkin&&this.setCatSkin(this.currentSkin)}setCollar(t){this.collarId=t,t==="none"?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(hx[t]),this.placeHeadAndCollar())}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new Vt(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=this.shadowEnabled&&Lt(this.peekAmt,0,1)<.35))}setRenderScale(t){const e=Lt(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?18:28}}setPrivacyMode(t){this.privacyMode=t,t&&(this.paws.L.down=!1,this.paws.R.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector()),this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=Lt(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=Lt(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(t=!0){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),t&&this.species!=="dog"&&this.sfx(()=>Nt.playHiss()),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45;const t=["curl","side","sprawl"];this.sleepPose=t[Math.floor(Math.random()*t.length)]??"curl",this.wakeRendering()}setSleepPose(t){this.sleepPose=t==="side"||t==="sprawl"?t:"curl",this.wakeRendering()}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.species!=="dog"?this.sfx(()=>Nt.playVoice(Gi("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})):(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.25,rate:1.04+Math.random()*.05}))),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.sleepPose="curl",this.endPropDemos(),this.wakeRendering()}endPropDemos(){this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.feedUntil=-100,this.feedItem="none",this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedGroup&&(this.feedGroup.visible=!1)}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,t==="yawn"&&this.sfx(()=>Nt.playYawn(this.species)),this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}setDogSit(t){this.dogSitTarget=Lt(t,0,1),this.wakeRendering()}triggerBarkDemo(t=1.4){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","angry")??"dog-angry-growl",{gain:.6,rate:.95+Math.random()*.1,onFallback:()=>Nt.playBark()})),this.wakeRendering())}triggerWagDemo(t=2.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Nt.playBark()})),this.wakeRendering())}triggerTailRaise(t=2.8){this.species!=="dog"&&(this.tailRaiseUntil=Math.max(this.tailRaiseUntil,this.elapsed+t),this.wakeRendering())}triggerGreetDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.species==="dog"?(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.9),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.45,onFallback:()=>Nt.playBark()}))):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.sfx(()=>Nt.playVoice(Gi("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})),this.triggerTailRaise(t)),this.wakeRendering()}exitGreet(){this.species==="dog"?this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.42,onFallback:()=>Nt.playBark()})):this.sfx(()=>Nt.playVoice(Gi("cat","happy")??"cat-happy-mew",{gain:.38,rate:.98+Math.random()*.06}))}triggerSniffDemo(t=2.8){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogSniffUntil=Math.max(this.dogSniffUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Nt.playBark()})),this.wakeRendering())}setDogBellyUp(t){this.dogBellyUpTarget=this.species==="dog"?Lt(t,0,1):0,this.wakeRendering()}triggerBellyUp(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=Math.max(this.dogBellyUpUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Nt.playBark()})),this.wakeRendering())}triggerRoll(t=1.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogRollDur=Math.max(.5,t),this.dogRollStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogRollDur+.8),this.wakeRendering())}triggerTailChase(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogChaseDur=Math.max(.8,t),this.dogChaseStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogChaseDur),this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Nt.playBark()})),this.wakeRendering())}triggerShake(t=.9){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogShakeDur=Math.max(.3,t),this.dogShakeStart=this.elapsed,this.wakeRendering())}triggerBathDemo(t,e){if(this.privacyMode)return;const i=t??this.nextBathStyle(),s=e??(i==="bubble"?6.5:6);this.resetStageProps(),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.dogSitTarget=0,this.bathKind=i,this.ensureBathProps(i),this.species==="dog"?this.setDogSit(.35):this.setProne(.55),this.species!=="dog"&&(this.sfx(()=>Nt.setPurrIntensity(.6,"normal")),this.bathPurrActive=!0),this.bathPhase=this.elapsed,this.bathUntil=this.elapsed+s,this.bathAmt=0,this.bathDropAt=0,this.bathDropCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathGroup&&(this.bathGroup.visible=!0,this.bathGroup.position.y=-.15,this.bathGroup.scale.setScalar(.2)),this.nextIdleAct=this.elapsed+s+4,this.wakeRendering()}nextBathStyle(){return this.lastBathStyle=this.lastBathStyle==="basin"?"bubble":"basin",this.lastBathStyle}ensureBathProps(t){if(this.bathGroup||(this.bathGroup=new Le,this.bathGroup.visible=!1,this.catRoot.add(this.bathGroup)),!this.bathTub){const{group:e,water:i}=ox({front:new Jt({color:"#dceae8",side:Yi}),back:new Jt({color:"#c4d9d6",side:Yi}),bottom:new Jt({color:"#f5faf8",side:Yi}),rim:new Jt({color:"#a8c5c2",side:Yi})});e.position.set(0,0,.08),this.bathTub=e,this.bathWater=i,this.bathGroup.add(e)}this.bathSponge||(this.bathSponge=lx(new Jt({color:"#f2d38a"}),new Jt({color:"#8fbf7a"})),this.bathSponge.visible=!1,this.bathGroup.add(this.bathSponge)),this.bathTowel||(this.bathTowel=cx(new Jt({color:"#dbe7f2"}),new Jt({color:"#ffffff"})),this.bathTowel.visible=!1,this.bathGroup.add(this.bathTowel)),this.bathRimFoam||(this.bathRimFoam=nh({lowFx:this.lowFx,ringRadius:.86,ballRadius:.15,count:4}),this.bathGroup.add(this.bathRimFoam)),this.bathFoam||(this.bathFoam=nh({lowFx:this.lowFx,ringRadius:.9,ballRadius:.18,count:8}),this.bathGroup.add(this.bathFoam)),this.bathRimFoam.visible=t==="basin",this.bathFoam.visible=t==="bubble",this.bathWater&&(this.bathWater.visible=t==="basin")}resetBathStage(){this.bathGroup&&(this.bathGroup.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathPhase=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathPurrActive&&(this.sfx(()=>Nt.setPurrIntensity(0)),this.bathPurrActive=!1),this.setProne(0),this.setDogSit(0)}updateBathStage(t,e){if(this.bathUntil<0)return;const i=this.bathUntil-this.bathPhase,s=e-this.bathPhase,r=i>.001?Lt(s/i,0,1):1;if(r>=1){this.bathEndSound||(this.bathEndSound=!0,this.sfx(()=>Nt.playYawn(this.species==="dog"?"dog":"cat"))),this.bathPurrActive&&(this.sfx(()=>Nt.setPurrIntensity(0)),this.bathPurrActive=!1),this.bathGroup&&(this.bathGroup.visible=!1),this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathSquint=0,this.bathPounce=0,this.camPush=0,this.camLift=0,this.camShake=0,this.setProne(0),this.setDogSit(0);return}const a=r>=.1?1:Xt(0,.1,r);if(this.bathAmt+=(a-this.bathAmt)*Kt(8,t),this.bathGroup&&(this.bathGroup.scale.setScalar(.2+.8*this.bathAmt),this.bathGroup.position.y=-.15*(1-this.bathAmt)),this.bathKind==="bubble"){const l=r>=.2&&r<.9?.6:0;if(this.bathSquint+=(l-this.bathSquint)*Kt(6,t),r>=.2&&r<.9&&e>=this.bathBubbleAt&&this.bathBubbleCount<(this.lowFx?4:8)){this.bathBubbleAt=e+.6,this.bathBubbleCount++,this.catRoot.updateMatrixWorld(!1);const h=Math.random()*Math.PI*2,u=.8+Math.random()*.12,f=new E(Math.cos(h)*u,.32+Math.random()*.35,Math.sin(h)*u).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("bubble",f,new E(0,.35,0),.14+Math.random()*.08,1.6)}this.species==="dog"&&r>=.18&&!this.bathPounceFired&&(this.bathPounceFired=!0,this.bathPounce=1,this.lowFx||(this.camShake=.006)),this.bathPounce=Math.max(0,this.bathPounce-t*3.5);const c=r>=.1&&r<.9?6:0;this.camLift+=(c-this.camLift)*Kt(6,t)}else this.bathSquint=0,this.bathPounce=0;if(this.bathKind==="basin"&&r>=.22&&r<.55){if(this.bathWaterSound||(this.bathWaterSound=!0,this.sfx(()=>Nt.playSoftLand(.5,this.species))),!this.lowFx&&this.bathSponge){const c=(r-.22)/.33*2%1;this.bathSponge.visible=!0,this.bathSponge.position.set(0,1.02,.3-.6*c),this.bathSponge.rotation.z=Math.sin(c*Math.PI)*.35}if(this.bathDropCount<(this.lowFx?2:999)&&e>=this.bathDropAt){this.bathDropAt=e+.16,this.bathDropCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()<.5?-1:1,c=new E(l*(.12+Math.random()*.24),1.25+Math.random()*.2,-.05+Math.random()*.3).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sweat",c,new E(l*.05,-.45,.03),.12,.55)}}else this.bathSponge&&(this.bathSponge.visible=!1);if(r>=.55&&r<.7&&!this.bathShakeFired&&(this.bathShakeFired=!0,this.species==="dog"?this.triggerShake(.7):(this.sSquash.kick(.9),this.sYaw.kick(1.1)),this.lowFx||(this.camShake=.01)),this.camShake>0&&(this.camShake=Math.max(0,this.camShake-t*.06)),this.bathKind==="basin"&&r>=.7&&r<.88&&!this.lowFx){if(this.bathTowelSound||(this.bathTowelSound=!0,this.sfx(()=>Nt.playTailFlick(!1,void 0,.4,this.species))),this.bathTowel){const c=(r-.7)/.18*2%1;this.bathTowel.visible=!0,this.bathTowel.position.set(0,1.05,.32-.64*c)}}else this.bathTowel&&(this.bathTowel.visible=!1);if(r>=.88&&!this.bathSparkleFired&&!this.lowFx){this.bathSparkleFired=!0,this.catRoot.updateMatrixWorld(!1);for(let l=0;l<3;l++){const c=new E(-.3+l*.3,.9,.2).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",c,new E(0,.2,0),.16,.7)}}const o=r<.1?.06:r>=.22&&r<.55?-.06:0;this.camPush+=(o-this.camPush)*Kt(6,t)}triggerScratchDemo(){this.startIdleVignette("scratch",3.8)}triggerEatFishDemo(t=5.2){this.startFeed("fish",t)}triggerDrinkDemo(t=4.4){this.startFeed("water",t)}triggerChewDemo(t=4.6){this.startFeed("bone",t)}triggerHuntDemo(t=6){this.startHunt("mouse",t)}triggerBallDemo(t=5.4){this.startHunt("ball",t)}startHunt(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.huntPropKind=t,this.ensureHuntProp(),this.huntUntil=this.elapsed+e,this.huntStartAt=this.elapsed,this.huntPounce=0,this.nextIdleAct=this.elapsed+e+3.4+Math.random()*3,this.wakeRendering())}setTravel(t){this.travelTarget=Lt(t,0,1),this.travelTarget>.001&&this.ensureTravelProp()}setOwnName(t){const e=(t??"").trim();if(e!==this.ownName){if(this.quiet&&this.ownName&&hh(this.ownName,!0),this.ownName=e,!e){this.ownNameplate&&(this.ownNameplate.visible=!1);return}this.ownNameplate||(this.ownNameplate=new Yr(new pr({transparent:!0,depthTest:!1})),this.ownNameplate.renderOrder=45,this.scene.add(this.ownNameplate)),this.applyNameplate(this.ownNameplate,e)}}applyNameplate(t,e){const{tex:i,aspect:s}=mx(e,this.quiet),r=t.material;r.map=i,r.needsUpdate=!0,t.userData.nameAspect=s,t.scale.set(.2*s,.2,1),t.visible=!0}refreshNameplateAnchor(){this.earGeo.computeBoundingBox();const t=(this.earGeo.boundingBox?.max.y??0)*this.earBaseScale*1.04+this.earMountY;this.nameplateAnchorY=Math.max(.42,t)}nameplateWorldPerPx(t){const e=this.camera.getWorldDirection(this.tmpV2),i=Math.max(.25,this.tmpV1.copy(t).sub(this.camera.position).dot(e)),s=Math.tan(this.camera.fov*Math.PI/360);return 2*i*s/Math.max(1,this.cssViewportH)}placeNameplate(t,e){const i=this.nameplateWorldPerPx(e),s=typeof t.userData.nameAspect=="number"?t.userData.nameAspect:1,r=ux,a=r*s,o=r*i;t.scale.set(o*s,o,1),this.camera.updateMatrixWorld();const l=this.tmpV3.setFromMatrixColumn(this.camera.matrixWorld,1).normalize();t.position.copy(e).addScaledVector(l,(dx+r/2)*i);const c=this.tmpV4.copy(t.position).project(this.camera),h=(c.x+1)*.5*this.cssViewportW,u=(1-c.y)*.5*this.cssViewportH,f=2;let d=0,p=0;if(h-a/2<f?d=f-(h-a/2):h+a/2>this.cssViewportW-f&&(d=this.cssViewportW-f-(h+a/2)),u-r/2<f?p=f-(u-r/2):u+r/2>this.cssViewportH-f&&(p=this.cssViewportH-f-(u+r/2)),d!==0||p!==0){const x=this.tmpV1.setFromMatrixColumn(this.camera.matrixWorld,0).normalize();t.position.addScaledVector(x,d*i).addScaledVector(l,-p*i)}}ensureTravelProp(){if(this.travelGroup)return;const t=new Le,e=new Jt({color:"#c4683f"}),i=new Jt({color:"#5a3722"}),s=new on(.15,.185,.075),r=new Pt(s,e),a=new An(.03,.0085,8,14,Math.PI),o=new Pt(a,i);o.position.set(0,.096,0);const l=new Pt(new on(.151,.022,.077),i);l.position.set(0,.032,0);const c=new Pt(new on(.151,.022,.077),i);c.position.set(0,-.032,0);const h=new ke(.017,10,8),u=new Pt(h,i);u.position.set(-.058,-.1,.02);const f=new Pt(h,i);f.position.set(.058,-.1,.02),t.add(r,o,l,c,u,f),t.position.set(0,-.235,this.surfaceZ(0,-.2)+.055),t.rotation.x=.18,t.visible=!1,this.headMount.add(t),this.travelGroup=t}ensureHuntProp(){if(this.huntGroup)return;const t=new Le;t.visible=!1,this.catRoot.add(t),this.huntGroup=t;const e=new Le,i=new Jt({color:"#9aa3ab"}),s=new Jt({color:"#e8b4b8"}),r=new ke(1,16,12);r.scale(1.55,.86,.92);const a=new Pt(r,i);a.scale.setScalar(.055);const o=new ke(1,10,8);o.scale(.86,1,.42);const l=new Pt(o,s);l.position.set(-.018,.052,.008),l.scale.setScalar(.03);const c=new Pt(o,s);c.position.set(.018,.052,.008),c.scale.setScalar(.03);const h=new Li(.0045,.0022,.115,8);h.rotateZ(Math.PI/2);const u=new Pt(h,s);u.position.set(-.1,.012,0),u.rotation.y=.34;const f=new ke(.006,8,6),d=new Jt({color:"#2a2a2a"}),p=new Pt(f,d);p.position.set(.042,.012,.045),e.add(a,l,c,u,p),e.scale.setScalar(Xi),t.add(e),this.huntMouseMesh=e;const x=this.buildBallProp();x.scale.setScalar(Xi),t.add(x),this.huntBallMesh=x}buildBallProp(){const t=new Le,e=new ke(.082,24,18),i=e.attributes.position,s=new Float32Array(i.count*3),r=new Vt("#e5533d"),a=new Vt("#f3e7cf"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Vt;for(let p=0;p<i.count;p++){l.set(i.getX(p),i.getY(p),i.getZ(p)).normalize();const x=Math.sin(Math.atan2(l.x,l.z)*2+Math.PI/2)>0?r:a,m=.55+.45*Math.max(0,l.dot(o));c.copy(x).multiplyScalar(m),s[p*3]=c.r,s[p*3+1]=c.g,s[p*3+2]=c.b}e.setAttribute("color",new ai(s,3));const h=new Pt(e,new Jt({vertexColors:!0})),u=new Jt({color:"#f7f1e3"}),f=new An(.0825,.011,8,28),d=new Pt(f,u);return d.rotation.set(Math.PI/2,0,.42),t.add(h,d),t}triggerFeedDemo(t){if(this.privacyMode)return;const e=t??this.nextFeedStyle();this.resetStageProps(),this.feedStageActive=!0,this.startFeed(e,e==="can"?5:4.5)}nextFeedStyle(){return this.lastFeedStyle=this.lastFeedStyle==="fish"?"can":"fish",this.lastFeedStyle}setLowFx(t){this.lowFx=t,this.wakeRendering()}resetStageProps(){this.feedItem="none",this.feedUntil=-100,this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedStageActive=!1,this.feedGroup&&(this.feedGroup.visible=!1),this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.camPush=0,this.camLift=0,this.camShake=0,this.feedPurrActive&&(this.sfx(()=>Nt.setPurrIntensity(0)),this.feedPurrActive=!1),this.resetBathStage()}startFeed(t,e){this.privacyMode||(this.species==="dog"&&t==="fish"&&(t="bone"),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.feedItem=t,this.ensureFeedProp(t),this.feedFishMesh&&(this.feedFishMesh.visible=t==="fish"),this.feedBowlMesh&&(this.feedBowlMesh.visible=t==="water"),this.feedBoneMesh&&(this.feedBoneMesh.visible=t==="bone"),this.feedPlateMesh&&(this.feedPlateMesh.visible=t==="fish"),this.feedFishMesh&&(this.feedFishMesh.position.y=Mo),this.feedCanMesh&&(this.feedCanMesh.visible=t==="can"),this.feedCanLid&&(this.feedCanLid.visible=!0,this.feedCanLid.position.y=this.feedCanLidBaseY,this.feedCanLid.rotation.y=0,this.feedCanLid.material.opacity=1),this.feedSparkleAt=0,this.feedSparkleCount=0,this.feedLidSound=!1,this.feedChewAmt=0,this.feedFinishedFx=!1,this.feedStageActive&&this.species!=="dog"&&(this.sfx(()=>Nt.setPurrIntensity(.5,"normal")),this.feedPurrActive=!0),this.feedUntil=this.elapsed+e,this.feedPhase=this.elapsed,this.nextIdleAct=this.elapsed+e+3.6+Math.random()*3,this.wakeRendering())}onFeedFinished(){if(this.feedPurrActive&&(this.sfx(()=>Nt.setPurrIntensity(0)),this.feedPurrActive=!1),!!this.feedStageActive&&(this.species==="dog"?(this.sfx(()=>Nt.playSoftLand(.45,this.species)),this.triggerWagDemo(1.2)):this.triggerGroomDemo(),!this.lowFx)){if(this.feedItem==="can"&&this.species==="dog"){this.catRoot.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.16-t*.12,.18*Xi,Vs-.1).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("dust",e,new E(t===0?.06:-.06,.12,0),.18,.8)}}this.headMount.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.06+t*.02,.02,.24).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("sparkle",e,new E(.04,.18,.02),.16,.7)}}}updateCanLid(t){const e=this.feedCanLid;if(!e)return;const i=Xt(.12,.2,t);if(i>.01&&!this.feedLidSound){this.feedLidSound=!0;const s=Xs(this.species,"can-pop");s?this.sfx(()=>Nt.playVoice(s,{gain:.5,onFallback:()=>Nt.playBoopSneezeSynth(.5)})):this.sfx(()=>Nt.playBoopSneezeSynth(.5))}e.visible=i<1,e.position.y=this.feedCanLidBaseY+.25*i,e.rotation.y=Math.PI*i,e.material.opacity=1-i}spawnCanSparkle(t,e){if(this.lowFx||this.feedSparkleCount>=3||e<=.22||e>=.82||(this.feedSparkleAt===0&&(this.feedSparkleAt=t),t<this.feedSparkleAt))return;this.feedSparkleAt=t+.7,this.feedSparkleCount++,this.catRoot.updateMatrixWorld(!1);const i=new E(.02,.16*Xi,Vs).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",i,new E(0,.25,0),.14,1.2)}ensureFeedProp(t){if(this.feedGroup||(this.feedGroup=new Le,this.feedGroup.visible=!1,this.catRoot.add(this.feedGroup)),t==="fish"&&!this.feedFishMesh){const e=new ke(1,18,12),i=e.attributes.position;for(let c=0;c<i.count;c++){const h=i.getX(c),u=i.getY(c),f=i.getZ(c);i.setXYZ(c,h*2.05,u*.62,f*(h>0?.72:.52))}e.computeVertexNormals();const s=new Pt(e,new Jt({color:"#c9cdd2"}));s.scale.setScalar(.115);const r=new Nl(1,1,3);r.scale(.045,.1,.016);const a=new Pt(r,new Jt({color:"#bfc5cb"}));a.position.set(-.28,0,0),a.rotation.z=-Math.PI/2;const o=new Pt(new ke(.045,8,6),new Jt({color:"#4a4f55"}));o.position.set(.9,.22,.58),s.add(o);const l=new Pt;l.add(s),l.add(a),l.position.set(.02,Mo,Vs),l.scale.setScalar(Xi),l.rotation.y=.22,this.feedFishMesh=l,this.feedGroup.add(l)}if(t==="fish"&&!this.feedPlateMesh){const e=rx(new Jt({color:"#f4efe4"}),new Jt({color:"#c9d6d3"}));e.position.set(.02,0,Vs),e.scale.setScalar(Xi),this.feedPlateMesh=e,this.feedGroup.add(e)}if(t==="can"&&!this.feedCanMesh){const{group:e,lid:i}=ax(new Jt({color:"#b9bcc2"}));e.position.set(.02,0,Vs),e.scale.setScalar(Xi),this.feedCanMesh=e,this.feedCanLid=i,this.feedGroup.add(e)}if(t==="water"&&!this.feedBowlMesh){const e=new Le,i=new Li(.15,.116,.085,22,1,!0),s=new Jt({color:"#dce6e0",side:Yi}),r=new Pt(i,s);r.position.y=.0425;const a=new rs(.116,22);a.rotateX(-Math.PI/2);const o=new Pt(a,s),l=new rs(.132,22);l.rotateX(-Math.PI/2);const c=new Jt({color:"#8fd0e8",transparent:!0,opacity:.86}),h=new Pt(l,c);h.position.y=.068,e.add(r,o,h),e.position.set(.02,.006,Vs),e.scale.setScalar(Xi),this.feedBowlMesh=e,this.feedGroup.add(e)}if(t==="bone"&&!this.feedBoneMesh){const e=new Le,i=new Jt({color:"#efe6d0"}),s=new Jt({color:"#ddd2b8"}),r=new Li(.026,.026,.205,12);r.rotateZ(Math.PI/2);const a=new Pt(r,i);e.add(a);const o=new ke(.04,12,10);for(const l of[-1,1])for(const c of[-1,1]){const h=new Pt(o,s);h.position.set(l*.102,c*.026,0),e.add(h)}e.position.set(.02,.075*Xi,fx),e.scale.setScalar(Xi),e.rotation.y=.22,e.rotation.z=.1,this.feedBoneMesh=e,this.feedGroup.add(e)}}setGait(t,e=1.6){this.gait.amt=Lt(t,0,1),this.gait.speed=Lt(e,0,6),this.gait.amt>.02&&this.asleep&&this.wake("gentle"),this.gait.amt<=.001&&(this.roamFacingTarget=0)}setIdlePacingEnabled(t){this.idlePacingEnabled=!!t,!t&&(this.idleAct=null,this.asleep=!1,this.dozeDoneThisIdle=!1,this.yawnDoneThisIdle=!1)}setRoamFacing(t){this.roamFacingTarget=Lt(t,-1,1)}setExitTurn(t){this.exitTurnTarget=Lt(t,0,1)}setProne(t){this.proneAmt=Lt(t,0,1)}setMuzzle(t){this.muzzleAmt=Lt(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=this.faceSnoutZ,e=.106,i=.09,s=.092,r=-.062,a=new ke(1,20,14),o=a.attributes.position;for(let h=0;h<o.count;h++){const u=o.getZ(h);u<0&&o.setZ(h,u*.55)}a.computeVertexNormals();const l=this.furSystem.createMaterial("PAW"),c=new Pt(a,l);c.renderOrder=10,c.position.set(0,r,this.surfaceZ(0,r)+.024+t-s),c.scale.set(e,i,s),this.muzzleMesh=c,this.headMount.add(c)}setSpecies(t){if(this.quiet||Nt.setSpecies(t),this.species===t)return;this.species=t,this.furSystem.uniforms.uDogMask.value=t==="dog"?1:0,this.furSystem.uniforms.uDogBrow.value=t==="dog"?this.dogTraits.browMask:0,this.dogSitTarget=0,this.dogSitAmt=0,this.dogBarkUntil=-100,this.dogWagUntil=-100,this.dogSniffUntil=-100,this.dogBellyUpTarget=0,this.dogBellyUpAmt=0,this.dogBellyUpUntil=-100,this.dogRollStart=-100,this.dogChaseStart=-100,this.dogShakeStart=-100,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogBodyGroup||this.buildDogBody(),this.dogBodyGroup&&(this.dogBodyGroup.visible=t==="dog");const e=this.dogHitMeshes;for(const i of e){const s=this.petMeshes.indexOf(i);t==="dog"?s<0&&this.petMeshes.push(i):s>=0&&this.petMeshes.splice(s,1)}this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.wakeRendering()}setEyesFollowCursor(t){this.eyesFollowCursor=!!t,this.eyesFollowCursor||(this.cursorNdc.set(0,0),this.cursorActiveAt=-100),this.wakeRendering()}setPowerSave(t){this.powerSave=!!t,this.wakeRendering()}setEdgeFlickGap(t,e){const i=Math.max(.5,Number(t)||40),s=Math.max(i,Number(e)||90);this.edgeFlickGapMin=i,this.edgeFlickGapMax=s,this.edgeFlickAt=this.elapsed+i+Math.random()*(s-i),this.wakeRendering()}setShadowEnabled(t){this.shadowEnabled=!!t,this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&this.peekAmt<.35,this.wakeRendering()}buildCatQuadBody(){const i=new Le;i.name="catQuadBody";const s=this.furSystem.createMaterial("QUADRUPED"),r=(g,y,b,_=[0,0,0,0],T)=>{const A=y.attributes.position.count;y.setAttribute("rest",y.attributes.position.clone());const v=new Float32Array(A),M=new Float32Array(A*4);for(let L=0;L<A;L++)v[L]=0,M[L*4]=_[0]??0,M[L*4+1]=_[1]??0,M[L*4+2]=_[2]??0,M[L*4+3]=_[3]??0;y.setAttribute("along",new ai(v,1)),y.setAttribute("quadPart",new ai(M,4));const I=new Pt(y,s);return I.position.set(b[0],b[1],b[2]),T&&I.scale.set(T[0],T[1],T[2]),I.frustumCulled=!1,g.add(I),this.catQuadHits.push(I),I},a=new ke(1,40,26);{const g=a.attributes.position,y=.52*.92,b=1*.92;for(let _=0;_<g.count;_++){const T=g.getX(_),A=g.getY(_),v=g.getZ(_),M=(v+1)*.5,I=Math.exp(-(((M-.78)/.3)**2)),L=Math.exp(-(((M-.16)/.28)**2)),U=Math.max(.95,.8+.2*Math.max(I,L*.98)),z=v<0?v*b:v*y;g.setX(_,T*U*.52*.96),g.setY(_,A*U*.44*.96+.94*.96),g.setZ(_,z)}g.needsUpdate=!0,a.computeVertexNormals()}r(i,a,[0,0,0]);const o=new ke(1,20,14);r(i,o,[0,1.38,.32],[0,0,0],[.15,.24,.26]);const l=.155,c=(g,y)=>{const _=new Le,T=y?.18:-.7*.92;_.position.set(g*(y?.235:.255),.864,T),i.add(_);const A=.864*.92,v=new Li(l*.86,l,A,12);v.translate(0,-A/2,0),r(_,v,[0,0,0],[1,0,0,0]);const M=new ke(1,14,10);r(_,M,[0,-.02,0],[1,0,0,0],[l*1.35,.22,l*1.4]);const I=new ke(1,14,10);r(_,I,[0,-A+.045,.03],[0,1,0,0],[l*1.28,.115,l*1.42]),this.catQuadLegs.push({pivot:_,side:g,front:y,baseY:.864})};for(const g of[-1,1])c(g,!0),c(g,!1);const h=new Le,u=-.98*.92;h.position.set(0,.9*.96,u),i.add(h);const f=[[0,.02,-.02,.09],[0,.16,-.2,.086],[0,.34,-.36,.078],[0,.54,-.4,.07],[0,.72,-.34,.062],[0,.84,-.22,.052]],d=new mn(f.map(([g,y,b])=>new E(g,y,b))),p=f.map(g=>g[3]),x=g=>{const y=g*(p.length-1),b=Math.min(p.length-2,Math.floor(y));return Tt(p[b],p[b+1],y-b)},m=16;for(let g=0;g<m;g++){const y=g/(m-1),b=d.getPoint(y),_=x(y),T=new ke(1,12,9),A=r(h,T,[b.x,b.y,b.z],[0,0,1,y],[_*1.05,_*.98,_*1.05]),v=T.attributes.position.count,M=T.attributes.quadPart,I=T.attributes.along;for(let L=0;L<v;L++)M.setW(L,y),I.setX(L,y);M.needsUpdate=!0,I.needsUpdate=!0,A.renderOrder=1}this.catQuadTailPivot=h,i.visible=!1,this.catRoot.add(i),this.catQuadGroup=i}buildDogBody(){const t=this.dogTraits,e=t.bodyLength,i=t.bodyHeight,s=new Le;s.name="dogBody";const r=this.furSystem.createMaterial("QUADRUPED"),a=(T,A,v,M=[0,0,0,0],I)=>{const L=A.attributes.position.count;A.setAttribute("rest",A.attributes.position.clone());const N=new Float32Array(L),U=new Float32Array(L*4);for(let P=0;P<L;P++)N[P]=0,U[P*4]=M[0]??0,U[P*4+1]=M[1]??0,U[P*4+2]=M[2]??0,U[P*4+3]=M[3]??0;A.setAttribute("along",new ai(N,1)),A.setAttribute("quadPart",new ai(U,4));const z=new Pt(A,r);return z.position.set(v[0],v[1],v[2]),I&&z.scale.set(I[0],I[1],I[2]),z.frustumCulled=!1,T.add(z),this.dogHitMeshes.push(z),z},o=new ke(1,44,28);{const T=o.attributes.position,A=.5*e,v=1.02*e;for(let M=0;M<T.count;M++){const I=T.getX(M),L=T.getY(M),N=T.getZ(M),U=(N+1)*.5,z=Math.exp(-(((U-.8)/.3)**2)),P=Math.exp(-(((U-.14)/.26)**2)),J=Math.max(.9,.8+.2*Math.max(z,P*.94)),O=N<0?N*v:N*A;T.setX(M,I*J*.45*i),T.setY(M,L*J*.37*i+.97*i),T.setZ(M,O)}T.needsUpdate=!0,o.computeVertexNormals()}a(s,o,[0,0,0]);const l=new ke(1,22,16);a(s,l,[0,1.4,.36],[0,0,0],[.16,.24,.36]);const c=.145/Math.sqrt(t.legLength),h=(T,A)=>{const v=.95*i,M=new Le;M.position.set(T*(A?.225:.245),v,A?.27:-.72*e),s.add(M);const I=v*.97*t.legLength,L=new Li(c*.8,c,I,12);L.translate(0,-I/2,0);const N=a(M,L,[0,0,0],[1,0,0,0]),U=new ke(1,16,12);a(M,U,[0,-.05,0],[1,0,0,0],[c*1.55,.3,c*1.6]);const z=new ke(1,16,12),P=a(M,z,[0,-I+.05,.045],[0,1,0,0],[c*1.34,.135,c*1.5]);this.dogLegs.push({pivot:M,shin:N,paw:P,side:T,front:A,baseY:v})};for(const T of[-1,1])h(T,!0),h(T,!1);const u=new Le,f=-1*e;u.position.set(0,1*i,f),s.add(u);const d=[[0,.02,.02,.105],[0,.14,-.1,.125],[0,.34,-.16,.14],[0,.52,-.1,.13],[0,.62,.06,.11],[0,.58,.2,.085]],p=[[0,-.02,-.02,.1],[0,-.14,-.16,.12],[0,-.34,-.26,.13],[0,-.54,-.28,.115],[0,-.7,-.34,.09]],x=t.tailLength>0?t.tailLength:ah,m=(t.tailStyle==="curl"?d:p).map(([T,A,v,M])=>[T,A*x,v*x,M]),g=new mn(m.map(([T,A,v])=>new E(T,A,v))),y=m.map(T=>T[3]),b=T=>{const A=T*(y.length-1),v=Math.min(y.length-2,Math.floor(A));return Tt(y[v],y[v+1],A-v)},_=t.tailStyle==="curl"?20:16;for(let T=0;T<_;T++){const A=T/(_-1),v=g.getPoint(A),M=b(A)*(.9+.32*t.tailFluff),I=new ke(1,14,10),L=a(u,I,[v.x,v.y,v.z],[0,0,1,A],[M*1.12,M*.96,M*(1.12+.22*t.tailFluff)]),N=I.attributes.position.count,U=I.attributes.quadPart,z=I.attributes.along;for(let P=0;P<N;P++)U.setW(P,A),z.setX(P,A);U.needsUpdate=!0,z.needsUpdate=!0,L.renderOrder=1}this.dogTailPivot=u,s.visible=!1,this.catRoot.add(s),this.dogBodyGroup=s}rebuildDogBody(){if(this.dogBodyGroup){for(const e of this.dogHitMeshes){const i=this.petMeshes.indexOf(e);i>=0&&this.petMeshes.splice(i,1)}this.dogHitMeshes.length=0,this.dogBodyGroup.traverse(e=>{const i=e;i.isMesh&&i.geometry&&i.geometry.dispose()}),this.catRoot.remove(this.dogBodyGroup),this.dogBodyGroup=null,this.dogLegs=[],this.dogTailPivot=null}this.buildDogBody();const t=this.dogBodyGroup;if(t&&(t.visible=this.species==="dog"),this.species==="dog")for(const e of this.dogHitMeshes)this.petMeshes.indexOf(e)<0&&this.petMeshes.push(e)}setDogTraits(t){this.dogTraits={...t,muzzle:t.muzzle*oh},this.furSystem.uniforms.uDogBrow.value=this.species==="dog"?t.browMask:0,(this.species==="dog"||this.dogBodyGroup)&&this.rebuildDogBody(),this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.muzzleMesh&&(this.muzzleMesh.geometry.dispose(),this.muzzleMesh.removeFromParent(),this.muzzleMesh=null),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.wakeRendering()}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.edgeFlickAt=this.elapsed+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin),this.sPeek.kick(1.4)):(this.sSquash.kick(.95),this.sfx(()=>Nt.playSoftLand(1,this.species))),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.species==="dog"?this.sfx(()=>Nt.playVoice("dog-scared-whine",{gain:.45})):this.sfx(()=>Nt.playVoice("cat-scared-mew",{gain:.45,rate:.95+Math.random()*.1})),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=Lt(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=Lt(t,-2.8,2.8),s=Lt(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,s,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const s=(o,l,c,h)=>{const u=Math.abs(o);if(u<.08)return{dir:l,opp:c,times:h,triggered:!1};const f=o>0?1:-1;if(l===0){const p=c+u;return p>=.8?{dir:f,opp:0,times:h,triggered:!1}:{dir:0,opp:p,times:h,triggered:!1}}if(f===l)return{dir:l,opp:Math.max(0,c-u*.5),times:h,triggered:!1};const d=c+u;if(d>=1.15){const p=h.length>0?h[h.length-1]:-100,x=h.filter(g=>i-g<=2.4);i-p>=.09&&x.push(i);const m=x.length>=3;return{dir:f,opp:0,times:m?x.slice(-2):x,triggered:m}}return{dir:l,opp:d,times:h,triggered:!1}},r=s(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=r.dir,this.scruffShakeXOpp=r.opp,this.scruffShakeXTimes=r.times;const a=s(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=a.dir,this.scruffShakeYOpp=a.opp,this.scruffShakeYTimes=a.times,(r.triggered||a.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,this.sfx(()=>Nt.playDizzy(this.species))),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),this.sfx(()=>Nt.playSoftLand(1,this.species));for(const t of[-1,1])this.spawnFx("dust",new E(this.homePos.x+t*.52,.1,this.homePos.z+.22),new E(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),this.species==="dog"?this.sfx(()=>Nt.playVoice(Gi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Nt.playBark()})):this.sfx(()=>Nt.playBoopSneeze()),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new mn(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new E(t.x,t.y+.14,t.z+.05),new E(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),this.species==="dog"?this.triggerBarkDemo(1.6):(this.sfx(()=>Nt.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()})),this.triggerCrossDemo(!1))):this.species==="dog"?this.sfx(()=>Nt.playVoice("dog-scared-whine",{gain:.35,rate:1.15})):this.sfx(()=>Nt.playTailFlick(!1,void 0,1,this.species)),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,s,r,a=r){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,h=1/0;for(let u=0;u<=o;u++){const f=u/o;t.getPoint(f,this.tmpV1),this.tmpV1.project(this.camera);const d=s.left+(this.tmpV1.x*.5+.5)*s.width,p=s.top+(-this.tmpV1.y*.5+.5)*s.height,x=Math.hypot(e-d,i-p);if(u===o&&x<=a)return!0;if(x<h&&(h=x),u>0){const m=d-l,g=p-c,y=m*m+g*g,b=y>1e-4?Lt(((e-l)*m+(i-c)*g)/y,0,1):0,_=Math.hypot(e-(l+m*b),i-(c+g*b));_<h&&(h=_)}l=d,c=p}return h<=r}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const s=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new At(s,r),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const a=this.raycaster.intersectObjects(this.petMeshes,!1);if(a.length===0)return null;if(this.species==="dog"&&this.dogTailPivot){let l=a[0].object;for(;l;){if(l===this.dogTailPivot)return"tail";l=l.parent}}this.headMount.updateMatrixWorld(!0);const o=a[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}hitTestRegionAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);if(i!=="body")return{zone:i,region:"upper"};const s=this.canvas.getBoundingClientRect();if(s.width<4||s.height<4)return{zone:i,region:"upper"};const r=(t-s.left)/s.width*2-1,a=-((e-s.top)/s.height*2-1);this.raycaster.setFromCamera(new At(r,a),this.camera);const o=this.raycaster.intersectObjects(this.petMeshes,!1),l=this.species==="dog"&&this.dogBodyGroup?this.dogBodyGroup:this.bodyMesh;this.torsoBox.setFromObject(l);const c=(this.torsoBox.min.y+this.torsoBox.max.y)/2,h=o.length>0?o[0].point.y:c;return{zone:i,region:h<c?"lower":"upper"}}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=Lt(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new E(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),s=new E(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),r=new E(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),a=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(r)},{zone:"nose",...e(i)},{zone:"chin",...e(s)},{zone:"tail",...e(a)}]}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),s=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<s)return;this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,this.wake("abrupt");const r=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&r>0&&r<=.14){const a=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);a>.0015&&a<.45&&this.pointerSamples.push({t:this.elapsed,dist:a})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,s){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const r=t-this.petStrokePrevX,a=e-this.petStrokePrevY,o=Math.hypot(r,a);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>s)return this.petStrokeCount>=1;const l=r/o,c=a/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){if(this.peekEdge!=="none"){const a=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=!1,this.peekHoveredNow=!1,!this.powerSave&&a>.0015&&(this.cursorNdc.set(Lt(t*2-1,-1.6,1.6),Lt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering());return}const s=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const r=this.peekEdge!=="none"&&i;r!==this.peekHoveredNow&&(this.peekHoveredNow=r,this.wakeRendering()),s>.0015&&(this.cursorNdc.set(Lt(t*2-1,-1.6,1.6),Lt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&this.elapsed>=this.boopUntil&&s>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Lt(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onPointerMove(t,e,i,s){const r=this.canvas.getBoundingClientRect();if(r.width<4||r.height<4)return!1;const a=(t-r.left)/r.width,o=(e-r.top)/r.height;this.cursorNdc.set(a*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,h=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&h>0&&h<=.14){const d=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);d>.0015&&d<.45&&this.pointerSamples.push({t:this.elapsed,dist:d})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.paws.L.lastActive=this.elapsed);let u=!1,f=!1;if(this.peekHoveredNow=!1,i&&s&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,r,28,32)&&(u=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const d=this.raycaster.intersectObjects(this.petMeshes,!1);if(d.length>0&&(this.peekAmt>.35||d[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const p=d[0].point.clone();this.headMount.worldToLocal(p),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(p.x)<.36&&p.y<=-.16&&p.y>-.52&&p.z>.04?(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||d[0].point.y>=1.15)&&(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Lt(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return f||this.resetPetRub(),u}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.idleAct?.kind==="scratch"?"后腿抓痒 🐾":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle,sleepPose:this.sleepPose}}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,s=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1),this.sleepPose="curl"),t==="abrupt"&&s&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}spawnFx(t,e,i,s,r){const a=new pr({map:bo(t),transparent:!0,depthTest:!1}),o=new Yr(a);o.position.copy(e),o.scale.set(s,s,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:r,size:s,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new E(t.x,t.y+.08,t.z+.04),new E(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new E(t.x+e*.07,t.y+.05,t.z+.06),new E(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const s=this.tmpMat4.elements,r=s[0]-t*s[3];return Math.abs(r)<1e-6?this.camAnchor.x:((t*s[7]-s[4])*e+(t*s[11]-s[8])*i+(t*s[15]-s[12]))/r}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,s=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,r=i*(1-Lt(this.peekAmt,0,1)),a=s+this.camLift*Math.PI/180,o=this.species==="dog"?.34*Lt(this.dogTailLift/1.35,0,1):0,l=`${r.toFixed(4)}|${a.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}|${o.toFixed(3)}|${this.camPush.toFixed(3)}|${this.camShake.toFixed(4)}`;if(l!==this.lastCamKey){this.lastCamKey=l;const R=8.1,st=1.56+o,ht=Math.tan(this.camera.fov*Math.PI/360),ee=st/(ht*Math.max(.55,this.camera.aspect)),ae=Math.max(R,ee)/Math.max(.25,this.renderScale)*(1+this.camPush);this.camera.position.set(this.camAnchor.x+Math.sin(r)*Math.cos(a)*ae,this.camAnchor.y+Math.sin(a)*ae,this.camAnchor.z+Math.cos(r)*Math.cos(a)*ae),this.camShake>0&&(this.camera.position.x+=Math.sin(this.elapsed*61)*this.camShake,this.camera.position.y+=Math.cos(this.elapsed*47)*this.camShake),this.camera.lookAt(this.camAnchor),this.camera.view?.enabled&&this.camera.clearViewOffset()}this.strokes=this.strokes.filter(R=>e-R<1);const c=this.strokes.length;this.excite+=(Math.min(1,c/7.5)-this.excite)*Kt(7.5,t);const h=!this.privacyMode&&this.peekPreviewEdge!=="none",u=!this.privacyMode&&!h&&(this.isDragging||e<this.scruffDemoUntil),f=!this.privacyMode&&(h||this.peekEdge!=="none"&&!u),d=h?.9:f?1:0;this.peekAmt=Lt(this.sPeek.step(d,t),0,1.06);const p=Lt(this.peekAmt,0,1),x=f&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||h?1:0;this.peekHover=Lt(this.sPeekHover.step(x,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=Lt(this.sScruff.step(u?1:0,t),0,1.12);const m=Lt(this.scruffAmt,0,1),g=u?Lt(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=Lt(this.sScruffSwing.step(g,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const y=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((y?1:0)-this.dizzyAmt)*Kt(y?14:5.5,t),this.dizzyAmt<.004&&!y&&(this.dizzyAmt=0);const b=Lt(this.dizzyAmt,0,1);b>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+b*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const _=!this.privacyMode&&!u&&e<this.boopUntil,T=_?e-this.boopStartAt:-1;if(this.boopAmt+=((_?1:0)-this.boopAmt)*Kt(_?18:8,t),this.boopAmt<.004&&!_&&(this.boopAmt=0),this.boopCrossEye=_&&T>=0&&T<1.62?Math.sin(Math.min(1,T/.08)*(Math.PI*.5))*(1-Math.max(0,(T-1.18)/.44)):0,_&&T>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const R of[-1,0,1]){const st=this.tmpFxPos.set(R*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",st,new E(R*.45,-.1+Math.random()*.12,.42),.16-Math.abs(R)*.03,.38)}}this.boopShake=_&&T>=.42&&T<.84?Math.sin((T-.42)*44)*.2*(1-(T-.42)/.42):0;const A=!this.privacyMode&&!this.isCross&&!u&&!_&&e<this.chinUntil;if(this.chinAmt+=((A?1:0)-this.chinAmt)*Kt(10,t),this.chinAmt<.004&&!A&&(this.chinAmt=0),A&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const R=Math.random()<.5?-1:1,st=this.tmpFxPos.set(R*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",st,new E(R*.08,.44,.02),.22,1.45)}this.tailRecoil=Lt(this.sTailRecoil.step(0,t),0,1.2);const v=!this.privacyMode&&!this.isCross&&!u&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((v?1:0)-this.tailGlanceAmt)*Kt(12,t),this.tailGlanceAmt<.004&&!v&&(this.tailGlanceAmt=0);const M=!this.privacyMode&&!u&&!_&&!y?tx(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(M.open-this.tailYowlAmt)*Kt(38,t),this.tailYowlAmt<.004&&M.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(M.width-this.tailYowlWidth)*Kt(28,t);const I=this.embedded?20:28,L=e-this.lastInput,N=u||y||f||_||A||this.petting||this.gait.amt>.001||this.idleAct!==null&&["doze","yawn","stretch","groom","knead"].includes(this.idleAct.kind);this.idlePacingEnabled&&!this.asleep&&!this.privacyMode&&!N&&L>I&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const U=this.asleep&&!this.privacyMode&&!u&&!y?1:0;this.sleepAmt+=(U-this.sleepAmt)*Kt(U?1.5:6.5,t),this.sleepAmt<.002&&!U&&(this.sleepAmt=0);const z=e<this.tailRaiseUntil&&!this.privacyMode&&!u&&!this.isCross&&this.sleepAmt<.5?1:0;this.tailRaiseAmt+=(z-this.tailRaiseAmt)*Kt(z?9:4,t),this.tailRaiseAmt<.004&&z===0&&(this.tailRaiseAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Kt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const P=this.petting&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y;this.pointerSamples=this.pointerSamples.filter(R=>e-R.t<=.22);const Y=this.pointerSamples.reduce((R,st)=>R+st.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y&&!A&&this.pointerSamples.length>=4&&Y>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const O=!this.asleep&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y&&e<this.curiousUntil,Q=Lt(this.sCurious.step(O?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!u?(c>8.5&&this.pokeAnnoy((c-8.5)*.055*t),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const G=Lt(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),this.peekEdge!=="none"&&!this.powerSave&&!this.idleAct&&e>=this.edgeFlickAt&&(this.idleAct={kind:"ear",t0:e,dur:.46,side:this.peekVisualEdge==="left"?-1:1},this.edgeFlickAt=e+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin)),!this.idleAct&&!this.asleep&&!this.privacyMode&&!u&&!f&&!_&&!y&&!A&&!P&&!this.isCross&&!O){if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(this.idlePacingEnabled){const R=new Date().getHours(),st=R>=23||R<5,ht=this.embedded?13.5:st?16:20.5,ee=this.embedded?10:st?11.5:14.5;if(!this.dozeDoneThisIdle&&L>ht&&L<I-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&L>ee&&L<ht)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&L>2.6){const ae=L>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],fe=ae[Math.floor(Math.random()*ae.length)],He={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8,scratch:3.8};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:fe,t0:e,dur:He[fe],side:Math.random()<.5?-1:1},this.nextIdleAct=e+He[fe]+3.2+Math.random()*4.2,fe==="yawn"&&this.sfx(()=>Nt.playYawn(this.species))}}}const H=this.idleAct,K=H?Lt((e-H.t0)/H.dur,0,1):0,ft=H?Xt(0,.25,K)*(1-Xt(.7,1,K)):0;let Gt=0,Z=0,pt=0,bt=0,It=0,wt=0,Yt=0,Ee=0,Et=0,pe=0,xe=0,re=0,Ue=0,Be=0,Je=0;if(H&&H.kind==="doze")if(K<.54){const R=K/.54,st=R<.42?Math.sin(R/.42*Math.PI)*.45:Xt(.38,1,R);Gt=Math.min(.86,.25+st*.65),Z=st,Je=H.side*.14*st}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const R=(K-.54)/.46;Gt=R>.72?Math.sin((R-.72)/.28*Math.PI)*.75:0,Z=-.18*(1-Xt(0,.35,R)),Je=-H.side*.12*Math.sin(Math.min(1,R/.55)*Math.PI)}else if(H&&H.kind==="yawn")pt=Xt(.06,.34,K)*(1-Xt(.68,.94,K)),K>.82&&K<.96&&(Je=Math.sin((K-.82)*58)*.09*(1-(K-.82)/.14));else if(H&&H.kind==="stretch")bt=Xt(.06,.28,K)*(1-Xt(.74,.96,K));else if(H&&H.kind==="groom"){if(It=Xt(0,.14,K)*(1-Xt(.86,1,K)),K>=.12&&K<.44){const R=(K-.12)/.32*2,st=Math.sin(R%1*Math.PI);wt=st,Ue=.16*st,Be=H.side*.14}else if(K>=.44&&K<.84){const st=(K-.44)/.4*2%1,ht=Math.sin(Xt(.18,.78,st)*Math.PI);H.side<0?Yt=ht:Ee=ht,Be=H.side*(-.12+Math.sin(st*Math.PI)*.18)}else if(K>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const R of[0,1]){const st=this.tmpFxPos.set(H.side*(.44+R*.14),.16-R*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",st,new E(H.side*.12,.26,.04),.22-R*.04,.65)}}}else if(H&&H.kind==="knead")Et=Xt(0,.14,K)*(1-Xt(.84,1,K)),this.kneadPhase+=t*4.4;else if(H&&H.kind==="scratch"){if(pe=Xt(0,.12,K)*(1-Xt(.86,1,K)),pe>.001&&(this.scratchPhase+=t*11.5),K>=.08&&K<.55){const R=Math.sin(Math.min(1,(K-.08)/.47)*Math.PI);H.side<0?xe=R:re=R}else if(K>=.55&&K<.92){const R=Math.sin(Math.min(1,(K-.55)/.37)*Math.PI);H.side<0?re=R:xe=R}}Gt=Math.max(Gt,this.bathSquint*.6),this.dozeLidClose+=(Gt-this.dozeLidClose)*Kt(12,t),this.dozeNod+=(Z-this.dozeNod)*Kt(9,t),this.yawnAmt+=(pt-this.yawnAmt)*Kt(12,t),this.stretchAmt+=(bt-this.stretchAmt)*Kt(8,t),this.groomAmt+=(It-this.groomAmt)*Kt(12,t),this.groomLickAmt+=(wt-this.groomLickAmt)*Kt(18,t),this.groomEarPressL+=(Yt-this.groomEarPressL)*Kt(16,t),this.groomEarPressR+=(Ee-this.groomEarPressR)*Kt(16,t),this.kneadAmt+=(Et-this.kneadAmt)*Kt(9,t),this.scratchAmt+=(pe-this.scratchAmt)*Kt(10,t),this.scratchAmtL+=(xe-this.scratchAmtL)*Kt(14,t),this.scratchAmtR+=(re-this.scratchAmtR)*Kt(14,t);let ze=0,wi=0,Ke=0,xi=0,yi=0;if(this.feedItem!=="none"&&e<this.feedUntil+1.6){const R=this.feedUntil-this.feedPhase,st=e-this.feedPhase,ht=R>.001?Lt(st/R,0,1):1;if(ze=Xt(0,.12,ht)*(1-Xt(.86,1,ht)),ht>.14&&ht<.84&&(wi=1),ht>=.35&&ht<=.75&&(Ke=1),this.feedItem==="fish"&&(xi=-.08*Xt(0,.12,ht)*(1-Xt(.86,1,ht)),this.feedFishMesh)){const ee=Xt(.12,.18,ht)*(1-Xt(.26,.36,ht));this.feedFishMesh.position.y=Mo+ee*.15*Xi}this.feedItem==="can"&&(yi=5*Xt(.12,.2,ht)*(1-Xt(.86,1,ht)),this.updateCanLid(ht),this.spawnCanSparkle(e,ht)),this.camPush+=(xi-this.camPush)*Kt(8,t),this.camLift+=(yi-this.camLift)*Kt(8,t),st>R&&(ze=Math.max(0,1-(st-R)/1.6),wi=0,Ke=0,this.feedFinishedFx||(this.feedFinishedFx=!0,this.onFeedFinished()),st>R+1.6&&(this.feedItem="none",this.camPush=0,this.camLift=0,this.feedGroup&&(this.feedGroup.visible=!1)))}this.feedAmt+=(ze-this.feedAmt)*Kt(7,t),this.feedLickAmt+=(wi-this.feedLickAmt)*Kt(9,t),this.feedChewAmt+=(Ke-this.feedChewAmt)*Kt(9,t),this.feedItemAmt+=((this.feedItem!=="none"?1:0)-this.feedItemAmt)*Kt(8,t),this.feedGroup&&(this.feedGroup.visible=this.feedItemAmt>.004,this.feedGroup.scale.setScalar(Math.max(.001,this.feedItemAmt))),this.feedAmt>.001&&(this.feedLickPhase=(this.feedLickPhase+t*(this.feedItem==="bone"?5.2:9)*this.feedAmt)%(Math.PI*2)),this.updateBathStage(t,e);let fi=0;if(this.huntUntil>-100){const R=e-this.huntStartAt,st=this.huntUntil-this.huntStartAt;R<=st?fi=Xt(0,.1,R/Math.max(.001,st))*(1-Xt(.88,1,R/Math.max(.001,st))):(fi=Math.max(0,1-(R-st)/1),R>st+1&&(this.huntUntil=-100,this.huntGroup&&(this.huntGroup.visible=!1))),fi>.001&&(this.huntPhase+=t*2.4);const ht=this.huntPhase%Math.PI;this.huntPounce=Math.max(0,Math.sin(ht)**6)}else this.huntPounce=0;if(this.huntAmt+=(fi-this.huntAmt)*Kt(8,t),this.travelAmt+=(this.travelTarget-this.travelAmt)*Kt(8,t),this.travelGroup&&(this.travelGroup.visible=this.travelAmt>.004,this.travelGroup.scale.setScalar(Math.max(.001,this.travelAmt))),this.huntGroup&&this.huntMouseMesh){const R=this.huntPropKind==="ball",st=R?1:.92,ht=Math.sin(this.huntPhase)*(R?.34:.4),ee=R?.082*Xi+Math.abs(Math.cos(this.huntPhase))*.155:.055*.86*Xi+Math.abs(Math.cos(this.huntPhase))*.045;if(this.huntGroup.visible=this.huntAmt>.004,this.huntGroup.position.set(ht,ee,st),this.huntGroup.scale.setScalar(Math.max(.001,this.huntAmt)),this.huntMouseMesh.visible=this.huntPropKind==="mouse",this.huntMouseMesh.visible&&(this.huntMouseMesh.rotation.y=Math.cos(this.huntPhase)>0?.5:-.5),this.huntBallMesh&&(this.huntBallMesh.visible=this.huntPropKind==="ball",this.huntBallMesh.visible)){const ae=this.huntPhase*1.7;this.huntBallMesh.rotation.x=ae,this.huntBallMesh.rotation.z=ae*.35}}const B=(P||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!u&&!_;this.squintAmt+=((B?1:0)-this.squintAmt)*Kt(_?32:12,t),this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&p<.35;const ye=1-p,oe=this.gait.amt*ye;oe>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const be=this.gait.phase,ut=this.proneAmt*ye;this.applyDogPose(t,be,oe,ut),this.applyCatStance(t,be,oe,ut);let qe=0;m>.08?qe=-this.scruffSwing*.19*m:f?qe=0:this.kneadAmt>.05&&(qe=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const Zt=m>.1?-.04*m:f?0:Q*.07+this.stretchAmt*.16+this.kneadAmt*.06+(P?-.05:0),Qt=this.sleepPose==="side"?.26:this.sleepPose==="sprawl"?.3:.2,C=this.sleepPose==="side"?.15:this.sleepPose==="sprawl"?.2:.095,S=(this.sleepAmt*Qt+(P?.06:0)+this.dozeNod*.07-Q*.04-this.yawnAmt*.06-this.stretchAmt*.12-m*.07)*ye+(P?.025*p:0)+Math.sin(e*2)*.014*(this.powerSave&&this.peekEdge!=="none"?0:1);this.bend.x=this.sShift.step(qe*ye,t)*ye,this.bend.z=this.sHunch.step(Zt*ye,t)*ye,this.bend.squash=this.sSquash.step(S,t),this.bend.bellySwell=(this.sleepAmt*C-m*.16-this.stretchAmt*.05)*ye,oe>.001&&(this.bend.x+=Math.sin(be)*.05*oe,this.bend.squash+=Math.sin(be*2)*.03*oe),ut>.001&&(this.bend.squash+=ut*.22,this.bend.bellySwell+=ut*.1);const X=(this.sleepPose==="side"?.28:this.sleepPose==="sprawl"?-.1:0)*this.sleepAmt*ye;this.sleepRoll+=(X-this.sleepRoll)*Kt(6,t),Math.abs(this.sleepRoll)<.001&&(this.sleepRoll=0);const ot=Lt(m*this.scruffSwing*.21,-.38,.38)+this.sleepRoll,nt=this.homePos.x+Math.sin(ot)*1.32,_t=this.homePos.y+m*.08+(1-Math.cos(ot))*.55+Math.abs(this.sleepRoll)*.22,gt=this.homePos.z,j=this.peekVisualEdge==="left"?-1:1,it=-j,Mt=this.camAnchor.y+.08,F=this.homePos.z+.35;if(p>.004){this.camera.updateMatrixWorld(!1);const R=bn*this.catRoot.scale.y,st=this.peekHover*.12,ht=this.frustumEdgeX(j,Mt,F),ee=j*1.28,fe=ht+it*(.34+st)+Math.sin(ee)*R,He=Mt-Math.cos(ee)*R;this.catRoot.position.set(Tt(nt,fe,p),Tt(_t,He,p),Tt(gt,F,p)),this.catRoot.rotation.z=Tt(ot,ee,p),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(nt,_t,gt),this.catRoot.rotation.z=ot;const et=this.species==="dog";this.roamFacing+=(this.roamFacingTarget-this.roamFacing)*Kt(9,t),this.roamFacingTarget===0&&Math.abs(this.roamFacing)<.001&&(this.roamFacing=0);const tt=Math.PI/2,xt=this.roamFacing*tt*ye;this.exitTurn+=(this.exitTurnTarget-this.exitTurn)*Kt(12,t),this.exitTurnTarget===0&&this.exitTurn<.001&&(this.exitTurn=0);const mt=this.exitTurn*Math.PI,ct=this.species==="cat"?this.stanceAmt:0,Ft=oe*.75*(1-ct);this.catRoot.rotation.x=et?ut*-.06:ut*-1.42+Ft+Math.sin(be*2)*.02*oe,this.catRoot.rotation.y=(et?0:ut*Math.PI)+xt+mt+(et?this.dogSitAmt*lh:0),(oe>.001||ut>.001)&&(this.catRoot.rotation.z+=Math.sin(be)*.03*oe*(et?.4:1),et||(this.catRoot.position.y+=oe*.28*(1-ct)+ut*.52,this.catRoot.position.z+=oe*.05*(1-ct)-ut*.42),this.catRoot.updateMatrixWorld(!0));const jt=Lt(this.scruffSwing,-1.6,1.6);for(let R=0;R<this.hindPaws.length;R++){const st=this.hindPaws[R],ht=be+(R===0?Math.PI:0),ee=Math.max(0,Math.sin(ht))*oe,ae=Math.cos(ht)*oe;st.mesh.visible=p<.3&&!et&&ct<.35,st.mesh.position.set(st.baseX*(1-m*.28+ut*.3)+m*jt*.04+ae*.085,st.baseY-m*.1+Math.abs(jt)*m*.015+ee*.075,st.baseZ+m*.05-ut*.28+ae*.055);const fe=R===0?this.scratchAmtL:this.scratchAmtR;if(fe>.001){const He=Math.sin(this.scratchPhase)*.045*fe,Si=-Math.sign(st.baseX)*.26*fe;st.mesh.position.x+=Si+He,st.mesh.position.y+=.3*fe,st.mesh.position.z+=.1*fe,st.mesh.position.y+=He*.5}st.mesh.rotation.x=m*.45+ee*.55-fe*1.15,st.mesh.rotation.z=m*jt*.14+fe*.35*-Math.sign(st.baseX)}const lt=Math.tanh(this.cursorNdc.x*1.45),Ht=Math.tanh(this.cursorNdc.y*1.35);let $t=lt,vt=Ht;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const R=Lt((this.lastMouseNX-.5)*2,-1,1),st=Lt((.5-this.lastMouseNY)*2,-1,1),ht=Math.tanh(R*1.15),ee=Math.tanh(st*(st>0?.82:1.05)),ae=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),fe=this.cursorOverCat?1:1-Xt(.38,.82,ae);$t=Tt(ht,lt,fe),vt=Tt(ee,Ht,fe)}const le=e-this.cursorActiveAt<2.5;let me=0,ce=-.03,we=0,Ze=0,si=0;if(this.privacyMode)ce=.09,we=.05;else if(this.asleep)this.sleepPose==="side"?(ce=.14,we=.2):this.sleepPose==="sprawl"?(ce=.24,we=-.06):(ce=.16,we=.08,me=-.1);else if(m>.15)ce=-.08,we=-this.scruffSwing*.1*m,Ze=Lt(this.scruffSwing*.45,-.75,.75),si=.15;else if(this.chinAmt>.2)this.rub+=t*3.6,ce=-.22*this.chinAmt,we=Math.sin(this.rub)*.11*this.chinAmt;else if(P)this.rub+=t*4.5,me=this.petX*.16,ce=-.1,we=Math.sin(this.rub)*.14;else if(this.peekEdge!=="none"&&this.eyesFollowCursor&&!this.powerSave){const R=this.peekVisualEdge==="left"?-1.28:1.28,st=Math.cos(R),ht=Math.sin(R),ee=this.peekVisualEdge==="left"?$t<0?$t*.3:$t:$t>0?$t*.3:$t;let ae=ee*st+vt*ht,fe=-ee*ht+vt*st;const He=Math.hypot(ae,fe);He>.5&&(ae=ae/He*.5,fe=fe/He*.5),Ze=ae,si=fe}else this.eyesFollowCursor&&le&&O&&(me=$t*(.2+Q*.14),ce=-.04-vt*.14,we=$t*(.05+Q*.13),Ze=$t,si=vt);if(H){if(H.kind==="tilt"&&(we+=H.side*.19*ft),H.kind==="look"&&(me+=H.side*.22*ft,Ze=Tt(Ze,H.side*.85,ft)),H.kind==="doze"&&(ce+=this.dozeNod*.3,we+=Je,K>=.54)){const R=(K-.54)/.46;Ze=Math.sin(Math.min(1,R/.65)*Math.PI*2)*.78,si=.12}H.kind==="yawn"&&(ce-=this.yawnAmt*.22,we+=Je),H.kind==="stretch"&&(ce-=this.stretchAmt*.16),H.kind==="groom"&&(ce+=Ue,we+=Be),H.kind==="knead"&&(ce+=.06*this.kneadAmt,we+=Math.sin(this.kneadPhase)*.08*this.kneadAmt),H.kind==="scratch"&&(me+=(this.scratchAmtL-this.scratchAmtR)*.26,ce+=.04*this.scratchAmt,we+=Math.sin(this.scratchPhase*.5)*.05*this.scratchAmt)}if(this.travelAmt>.001&&(ce+=.12*this.travelAmt,si-=.2*this.travelAmt),this.huntAmt>.001){const R=Math.sin(this.huntPhase);me+=R*.3*this.huntAmt,ce+=(.1+this.huntPounce*.16)*this.huntAmt,we+=R*.07*this.huntAmt,Ze=Tt(Ze,Lt(R*1.25,-1,1),this.huntAmt),si=Tt(si,-.32,this.huntAmt)}if(this.bathPounce>.001&&(ce+=this.bathPounce*.28,si-=this.bathPounce*.4),this.feedAmt>.001){const R=Math.sin(this.feedLickPhase)*.055*this.feedLickAmt*(this.feedItem==="bone"?.45:1);ce+=this.feedAmt*.3+R,this.feedItem==="can"&&this.species==="dog"&&(ce+=this.feedAmt*.1);const st=Math.sin(this.feedLickPhase*.5);ce+=st*.03*this.feedChewAmt,Yt+=st*.04*this.feedChewAmt,Ee+=st*.04*this.feedChewAmt,si-=this.feedAmt*.55,Ze*=1-this.feedAmt*.7}this.tailGlanceAmt>.05&&(me=Tt(me,.3,this.tailGlanceAmt*.82),Ze=Tt(Ze,.9,this.tailGlanceAmt*.85),si=Tt(si,-.32,this.tailGlanceAmt*.6)),G>.05&&(me=Tt(me,this.crossHuffDir*.2,G*.65),Ze=Tt(Ze,this.crossHuffDir*.72,G*.65)),this.tailYowlAmt>.02&&(ce-=this.tailYowlAmt*.1);const cn=e-this.wakeAt,Fn=cn>=0&&cn<.55?Math.sin(cn*36)*.2*(1-cn/.55):0,Fi=b*(1-m*.55);Fi>.01&&(we+=Math.sin(this.dizzyWobblePhase)*.2*Fi,me+=Math.cos(this.dizzyWobblePhase*.5)*.14*Fi,ce+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*Fi);const _i=this.dizzyUntil-e,cs=!u&&b>.12&&_i>0&&_i<.42?Math.sin((1-_i/.42)*Math.PI*6)*.24*(_i/.42):0;ut>.001&&(ce+=ut*(this.species==="dog"?0:.95)),this.species==="dog"&&(ce+=this.dogHeadPitch),this.species==="dog"&&this.dogSitAmt>.01&&(me-=this.dogSitAmt*lh),this.headRot.pitch=this.sPitch.step(ce,t),this.headRot.yaw=this.sYaw.step(me,t),this.headRot.roll=this.sRoll.step(we,t)+Fn+this.boopShake+cs,this.deformCatBody(),this.placeHeadAndCollar();const Mi=Math.max(this.yawnAmt,this.tailYowlAmt);if(Mi>.04){const R=Math.min(1,Mi);if(this.tailYowlAmt>this.yawnAmt){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const ee=(.48+.54*R)*this.tailYowlWidth,ae=.16+.86*R;this.yowlGroup.scale.set(ee,ae,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*R,.14+.86*R,1);const ht=this.mouthEnabled&&Mi<.09;this.mouthTube.mesh.visible=ht,this.blepMesh.visible=ht&&this.showRestTongue}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue;if(this.groomLickAmt>.08){this.lickTongueMesh.visible=!0;const R=this.surfaceZ(0,-.112)+.032,st=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,R),this.lickTongueMesh.scale.set(.88*st,1.08*st,1)}else this.lickTongueMesh.visible=!1;this.noseMesh&&(this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014);const Hi=Lt(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(Hi>.015){this.headsetGroup.visible=!0;const R=Math.min(1,Hi),st=(1-R)*.42,ht=Tt(.84,1,R)+Math.max(0,Hi-1)*.14;this.headsetGroup.position.set(0,st,0),this.headsetGroup.scale.setScalar(ht);const ee=.5+.5*Math.sin(e*2.3+this.excite*2),ae=.88+.12*Math.sin(e*5.2)+this.excite*.16,fe=Lt(Tt(.83,.24,ee*.58)*ae,0,1),He=Lt(Tt(.96,.95,ee*.58)*ae,0,1),Si=Lt(Tt(.24,.92,ee*.58)*ae,0,1);this.headsetLedMat.color.setRGB(fe,He,Si);const pi=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*pi,.97*pi,.82*pi)}else this.headsetGroup.visible=!1;const Un=this.powerSave&&this.peekEdge!=="none",hs=Un?this.sGazeX.x:this.sGazeX.step(Ze,t),hn=Un?this.sGazeY.x:this.sGazeY.step(si,t),Ss=.12*this.excite*(1-G)+.16*Q+.14*p*(.4+.6*this.peekHover)-(P?.15:0)-.56*G-.22*m-.28*b-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,yn=this.sEars.step(Ss,t),bs=H&&H.kind==="ear"?Math.sin(K*Math.PI*2)*.22:0,ws=this.currentContour.earShape==="floppy";for(const R of this.ears){const st=H&&H.kind==="ear"&&H.side===R.s?bs:0,ht=R.s<0?this.groomEarPressL:this.groomEarPressR,ee=G*.56+m*.16+ht*.52;ws?(R.group.rotation.z=-R.s*(R.tilt-ee*.25-yn*.24+st*.75),R.group.rotation.x=-.02+G*.08+Q*.06,R.group.rotation.y=this.species==="dog"?-R.s*.5:0,R.group.position.set(R.s*(this.earMountX+G*.03),this.earMountY-G*.02-ht*.02,.15)):(R.group.rotation.z=-R.s*(R.tilt+ee-yn*.28+st),R.group.rotation.x=-.06-G*.14-this.yawnAmt*.16+Q*.1,R.group.position.set(R.s*(this.earMountX+G*.06+m*.02),this.earMountY-G*.045-ht*.035,-.015))}(O||u||_||y)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let un=0;if(this.powerSave&&this.peekEdge!=="none")this.nextBlink=e+3;else if(e>=this.nextBlink){const R=e-this.nextBlink;R<.14?un=Math.sin(R/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}H&&H.kind==="slowBlink"&&(un=Math.max(un,Math.sin(K*Math.PI)));const Ki=this.dozeLidClose,Nn=Math.min(1,this.yawnAmt*1.45),w=Math.min(1,this.stretchAmt*1.25),k=Math.min(.85,this.groomAmt*.95),$=_||b>.05,V=this.sleepAmt>.45||this.privacyClose>.45,W=!V&&!$&&(Nn>.48||w>.52||this.chinAmt>.36&&un<.3),St=!V&&!$&&!W&&(this.squintAmt>.38||k>.48)&&un<.3,kt=!V&&!$&&!W&&!St&&un>.58,yt=!V&&!W&&!St&&!kt,Rt=this.currentContour.blushAlways?.38:0,zt=Math.max(Rt,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:P?.46:b>.15?.42*b:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(zt-this.blushMat.opacity)*Kt(8,t),this.blushMat.opacity<.004&&zt===0&&(this.blushMat.opacity=0);const te=this.blushMat.opacity>.004,ge=this.species==="dog",Ot=this.sleepAmt>.45&&this.gait.amt<.02,de=this.idleAct===null&&this.feedAmt<.02&&this.huntAmt<.02&&this.gait.amt<.02;this.quiet||(this.privacyMode||u||y||this.peekEdge!=="none"?(Nt.setPurrIntensity(0),Nt.setLoopVoice(null,0)):ge?(Nt.setPurrIntensity(0),Ot?Nt.setLoopVoice(ha("dog","sleep"),this.sleepAmt*.55):e<this.dogWagUntil&&e>=this.dogBarkUntil?Nt.setLoopVoice(ha("dog","happy"),.55):L>30&&de?Nt.setLoopVoice(ha("dog","happy"),Math.min(.45,(L-30)/30*.45)):Nt.setLoopVoice(null,0)):(Nt.setLoopVoice(null,0),Ot?(Nt.setPurrIntensity(0),Nt.setLoopVoice(ha("cat","sleep"),this.sleepAmt*.5)):this.chinAmt>.25?Nt.setPurrIntensity(this.chinAmt,"chin"):P?Nt.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?Nt.setPurrIntensity(this.kneadAmt*.72,"knead"):L>30&&de?Nt.setPurrIntensity(.4,"idle"):Nt.setPurrIntensity(0)));const Qe=this.currentPalette,Ie=Math.max(Q,m*.75,this.boopCrossEye*.65),Pe=Qe?.eyeCatchlight?1+Ie*.2:Math.min(1.16,Ie*1.25);for(const R of this.eyes)if(R.blush.visible=te,R.mesh.visible=yt,R.closedArc.visible=V||kt,R.happyArc.visible=W,R.squintSlit.visible=St,yt){const st=b>.05?0:Math.max(un*.8,Ki*.86),ht=this.species==="dog",ee=this.currentContour.eyeScale,ae=ht?1:this.currentContour.eyeAspect,fe=(ht?.15:.156)*ee*(1+Q*.06+m*.09+b*.05),He=Math.max(.018,(ht?.146:.136)*ee*ae*(1+Q*.09+m*.13+b*.08)*(1-st)),Si=1-this.boopCrossEye*.26,pi=this.currentContour.pupilScale*ee,Vi=this.currentContour.pupilShape;let Ui,Ni;if(Vi==="round"){const Ri=(.076+Q*.036+m*.03+this.excite*.006)*pi*(1-G*.24)*Si;Ui=Lt(Ri,.028,fe-.016),Ni=Lt(Ri,.028,He-.008)}else if(Vi==="slit")Ui=Lt((.03+Q*.048+m*.04+this.excite*.004)*pi*(1-G*.35)*Si,.016,fe-.018),Ni=Lt((.104+Q*.016+m*.018)*pi*ae*Si,.036,He-.006);else if(Vi==="dot"){const Ri=(.04+Q*.018+m*.016)*pi*Si;Ui=Lt(Ri,.018,fe-.018),Ni=Lt(Ri,.018,He-.008)}else Ui=Lt((.064+Q*.048+m*.036+this.excite*.008)*pi*(1-G*.32)*Si,.026,fe-.018),Ni=Lt((.094+Q*.02+m*.022)*pi*ae*(1-G*.08)*Si,.034,He-.008);const _n=Math.max(.02,fe-Ui-.012),ie=Math.max(.014,He-Ni-.008),ci=Tt(hs,-R.s*1,this.boopCrossEye),De=Tt(hn,-.5,this.boopCrossEye),Xe=Lt(ci*_n,-_n,_n),Wi=Lt(De*ie,-ie,ie);R.mat.uniforms.uScale.value.set(fe/this.eyePatchRx,He/this.eyePatchRy),R.mat.uniforms.uTilt.value=ht?R.s*-.01:R.s*-(.06*(1-m*.8)+this.currentContour.eyeTilt),R.mat.uniforms.uPupilCenter.value.set(Xe/fe,Wi/He),R.mat.uniforms.uPupilRad.value.set(Ui/fe,Ni/He),R.mat.uniforms.uCross.value=b>.2?0:Math.max(G,this.tailGlanceAmt*.42),R.mat.uniforms.uCurious.value=Math.max(Q,m*.55),R.mat.uniforms.uDizzy.value=b,R.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,R.mat.uniforms.uShineAmt.value=Pe}let je=0,Ut=0;if(G>.08){const R=this.thumpPhase;this.thumpPhase+=t*2.55;const st=Math.floor(this.thumpPhase),ht=this.thumpPhase-st,ee=st%4===3;ee||(je=ht<.58?Xt(0,.58,ht):ht<.72?1-((ht-.58)/.14)**2:0),Ut=Math.sin(this.thumpPhase*Math.PI*.5);const ae=st+.72;!ee&&this.isCross&&R<ae&&this.thumpPhase>=ae&&this.spawnSlamFx()}this.thumpLift+=(je-this.thumpLift)*Kt(38,t),this.thumpLash+=(Ut-this.thumpLash)*Kt(18,t);const oi=Tt(1,2.5,this.excite)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*oi)%(Math.PI*200);const Se=(1-.7*this.sleepAmt)*(1+.42*Q)+(H&&H.kind==="tail"?1.35*ft:0),en=this.tmpTailAttached,li=this.tmpTailLoose,ti=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let R=0;R<this.tailRestPts.length;R++){const st=R/(this.tailRestPts.length-1),ht=this.tailCurve.points[R].lerpVectors(this.tailRestPts[R],this.tailSleepPts[R],this.sleepAmt);this.tailRaiseAmt>.01&&(ti.copy(this.tailHappyPts[R]),ti.x+=Math.sin(this.tailPhase*1.9+R*.7)*.025*st*this.tailRaiseAmt,ht.lerp(ti,this.tailRaiseAmt)),this.stretchAmt>.01&&(ti.copy(this.tailStretchPts[R]),ti.x+=Math.sin(e*18)*.05*st*this.stretchAmt,ht.lerp(ti,this.stretchAmt)),m>.01&&(ti.copy(this.tailScruffPts[R]),ti.x+=this.scruffSwing*.48*st*m,ht.lerp(ti,m)),this.tailRecoil>.01&&ht.lerp(this.tailRecoilPts[R],Math.min(1,this.tailRecoil)),G>.01&&(ti.copy(this.tailThumpPts[R]),ti.y+=this.thumpLift*1.02*st**1.4,ti.x-=this.thumpLift*.18*st**2,ti.z+=this.thumpLash*.34*st**1.5,ht.lerp(ti,G)),ht.x+=Math.sin(this.tailPhase*1.5+R*.68)*.045*st*Se,ht.y+=Math.sin(this.tailPhase*1.25+R*.85)*.05*st*st*Se,this.attachLocal(ht,en),li.copy(ht).add(this.catRoot.position),ht.lerpVectors(en,li,Xt(.1,.7,st))}const Ji=this.tailFluffy?1.38:1,Ci=p<.5&&this.species==="cat"&&this.stanceAmt<.35;this.tailLimb.fill.mesh.visible=Ci;for(const R of this.tailLimb.caps)R.visible=Ci;Ci&&this.tailLimb.update((R,st)=>this.tailCurve.getPoint(R,st),R=>Tt(.068,.044,R)*Ji*(1-.12*Math.sin(R*Math.PI))),this.headMount.updateMatrixWorld(!1);const qt=Xt(.05,.92,this.privacyClose)*ye,ei=(R,st)=>{const ht=this.privacyClose>.05&&p<.25,ee=!ht&&m>.14&&!this.privacyMode,ae=!ht&&!ee&&p>.22,fe=!ht&&!ee&&!ae&&H!==null&&H.kind==="groom"&&(H.side<0&&st||H.side>0&&!st)&&this.groomAmt>.08,He=!ht&&!ee&&!ae&&this.stretchAmt>.1,Si=!ht&&!ee&&!ae&&this.kneadAmt>.1,pi=!ht&&!ee&&!ae&&this.huntAmt>.1,Vi=!ht&&!ee&&!ae&&!fe&&!He&&!Si&&!pi?1:0;R.tuckWeight+=(Vi-R.tuckWeight)*Kt(Vi?6.5:20,t);const Ui=this.sleepPose==="sprawl"?this.sleepAmt:0,Ni=this.sleepPose==="side"?this.sleepAmt:0;this.tmpPawLocal.set(R.side*(.24+Ui*.12-Ni*.05),.16-this.sleepAmt*.06+Ni*.05,.54+Ui*.06-Ni*.05);const _n=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(ht){const ie=this.currentContour.eyeSpacing,ci=this.currentContour.eyeOffsetY,De=R.side*.236*ie,Xe=.098-ci*.085,Wi=this.surfaceZ(De,Xe)+.096,Ri=0;this.tmpV1.set(De-R.side*Ri*.35,Xe+Ri,Wi+Ri*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),R.pos.lerp(this.tmpV1,Kt(20,t)),R.spring.x.copy(R.pos),R.spring.v.set(0,0,0),R.last.copy(R.pos);return}if(ee){const ie=jt*.045+Math.sin(e*5.2+R.side*.7)*.02,ci=Math.abs(jt)*.016+Math.cos(e*4.6+R.side)*.012;this.tmpPawLocal.set(R.side*.31+ie,.46-m*.06+ci,.6);const De=this.attachLocal(this.tmpPawLocal,this.tmpV1);R.pos.copy(R.spring.step(De,t)),R.last.copy(R.pos);return}if(ae){const ie=this.peekVisualEdge==="left"?R.side<0:R.side>0,ci=Math.sin(e*2.4+(ie?0:Math.PI))*.008,De=Mt+(ie?.64:-.55)+ci,Xe=F+.34,Wi=this.frustumEdgeX(j,De,Xe);this.tmpV1.set(Wi+it*.055,De,Xe),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(fe&&H){const ie=R.side;if(K<.44){const ci=K>.12?Math.sin((K-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(ie*.16,-.11+ci*.06,.56)}else{const De=Math.min(1.999,(K-.44)/.4*2)%1;if(De<.35){const Xe=De/.35;this.tmpV1.set(ie*Tt(.16,.44,Xe),Tt(-.1,.36,Xe),Tt(.56,.38,Xe))}else{const Xe=(De-.35)/.65;this.tmpV1.set(ie*Tt(.44,.24,Xe),Tt(.36,-.06,Xe),Tt(.38,.56,Xe))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(He){const ie=this.stretchAmt;this.tmpV1.set(this.homePos.x+R.side*(.28+ie*.26),.18+(1-ie)*.06,this.homePos.z+.54+ie*.62),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(Si){const ie=this.kneadPhase+(st?0:Math.PI),ci=Math.max(0,Math.sin(ie)),De=Math.max(0,-Math.sin(ie));this.tmpV1.set(this.homePos.x+R.side*.3,.19+ci*.14-De*.03,this.homePos.z+.86),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(pi){const ie=Math.sin(this.huntPhase)*(this.huntPropKind==="ball"?.34:.4),ci=.94*this.catRoot.scale.x,De=this.huntPounce*(st?ie<0?1:.35:ie>0?1:.35);this.tmpV1.set(ie*this.huntAmt+R.side*.14,.16+De*.2,this.homePos.z+ci-.2+De*.22),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(oe>.12){const ie=be+(st?Math.PI:0),ci=Math.max(0,Math.sin(ie))*oe,De=Math.cos(ie)*oe;this.tmpPawLocal.set(R.side*.28,.1+ci*.12,.52+De*.16);const Xe=this.attachLocal(this.tmpPawLocal,this.tmpV1);R.pos.copy(R.spring.step(Xe,t)),R.last.copy(R.pos);return}R.pos.copy(R.spring.step(_n,t)),R.last.copy(R.pos)};ei(this.paws.L,!0),ei(this.paws.R,!1);const Ce=m*ye,Ge=this.species!=="dog"?this.stanceAmt<.35:p>.02;for(const R of this.arms){R.limb.fill.mesh.visible=Ge;for(const ie of R.limb.caps)ie.visible=Ge;R.paw.visible=Ge;const st=R.s<0?this.paws.L:this.paws.R;this.attachLocal(R.shoulderLocal,R.shoulder),R.hand.copy(st.pos);const ht=st.tuckWeight,ee=R.shoulder.distanceTo(R.hand),ae=(1-ht*.85)*(1-Ce*.86),fe=Tt(.24,.06,Lt((ee-.85)/.85,0,1))*(1-ht*.65)*(1-Ce*.85)*ye;if(this.tmpArmOff.set(R.s*Tt(.14*ae,.2,qt)*ye,((-.06-.05*Ce)*(1-qt)-.04*qt)*ye+fe*.32*(1-qt),Tt(Tt(.18,.02,ht)*(1-Ce*.65)+.05*Ce,.14,qt)*ye),R.c1.copy(R.shoulder).lerp(R.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(R.s*Tt(.05*(1-ht)*(1-Ce*.85),.1,qt)*ye,(fe*.85-.02*Ce)*(1-qt)*ye-.07*qt*ye,Tt(Tt(.12,.02,ht)*(1-Ce*.65)+.03*Ce,.06,qt)*ye),R.c2.copy(R.shoulder).lerp(R.hand,.72).add(this.tmpArmOff),p>.004){const ie=this.frustumEdgeX(j,R.hand.y,R.hand.z);this.tmpPeekC1.set(ie+j*.34,R.hand.y,R.hand.z-.02),this.tmpPeekC2.set(ie+j*.12,R.hand.y,R.hand.z),R.c1.lerp(this.tmpPeekC1,p),R.c2.lerp(this.tmpPeekC2,p)}const He=R.hand.x+R.s*.015*qt,Si=R.hand.y-.055*qt,pi=R.hand.z-.025*qt;R.limb.update((ie,ci)=>{const De=1-ie,Xe=De*De,Wi=ie*ie;ci.set(Xe*De*R.shoulder.x+3*Xe*ie*R.c1.x+3*De*Wi*R.c2.x+Wi*ie*He,Xe*De*R.shoulder.y+3*Xe*ie*R.c1.y+3*De*Wi*R.c2.y+Wi*ie*Si,Xe*De*R.shoulder.z+3*Xe*ie*R.c1.z+3*De*Wi*R.c2.z+Wi*ie*pi)},ie=>Tt(.118,Tt(.082,.094,p),Xt(0,.88,ie))*Tt(1,.76,ht*(1-ie*.4))*Tt(1,.88,Ce*(1-ie*.35))*Tt(1,.96,p));const Vi=Tt(1,.94,ht);R.paw.position.set(R.hand.x,R.hand.y-.01*ye*(1-qt)+.028*qt,R.hand.z+.014*ye*(1-qt)+.024*qt),R.paw.scale.set(Tt(Tt(Tt(.126,.114,Ce),.102,p),.168,qt)*Vi,Tt(Tt(Tt(.08,.094,Ce),.142,p),.084,qt)*Vi,Tt(Tt(.118,.112,Ce),.158,qt)*Vi);const Ui=Ce*.64,Ni=Math.atan2(R.hand.x-R.c2.x,Math.max(.1,R.hand.z-R.c2.z))*.42*ye*(1-Ce*.65),_n=p>.01?j*Math.PI*.5*p:ot*.72*Ce;qt>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(Ui,Ni,_n)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-R.s*.14,Math.PI+R.s*.22)),R.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,qt)):R.paw.rotation.set(Ui,Ni,_n)}this.updateScreenEffects(t,e,G,b)}applyCatStance(t,e,i,s){const r=this.species==="cat"&&i>.02&&s<.05?1:0;this.stanceAmt+=(r-this.stanceAmt)*Kt(r>this.stanceAmt?7:9,t),this.stanceAmt<.001&&(this.stanceAmt=0);const a=this.stanceAmt;if(this.stanceHeadDrop=this.species==="cat"?a*-.13:-.12,!this.catQuadGroup){if(r===0)return;this.buildCatQuadBody()}const o=this.catQuadGroup;if(!o)return;const l=a>.002;if(o.visible=l,l){o.position.y=Tt(-.16,0,a),o.scale.setScalar(Tt(.94,1,a)),o.rotation.z=Math.sin(e)*.035*a;const h=this.catQuadTailPivot;h&&(h.rotation.y=Math.sin(e*.5)*.22*a,h.rotation.x=Math.sin(e)*.06*a);for(const u of this.catQuadLegs){const f=e+(u.front&&u.side<0||!u.front&&u.side>0?0:Math.PI),d=Math.cos(f)*.62*a,p=Math.max(0,Math.sin(f))*.7*a;u.pivot.rotation.x=u.front?-d:d,u.pivot.position.y=u.baseY+p*.075}}const c=l;for(const h of this.catQuadHits){const u=this.petMeshes.indexOf(h);c?u<0&&this.petMeshes.push(h):u>=0&&this.petMeshes.splice(u,1)}}applyDogPose(t,e,i,s){if(this.species!=="dog"||!this.dogBodyGroup){this.dogSitAmt=0,this.dogBarkAmt=0,this.dogWagAmt=0,this.dogSniffAmt=0,this.dogHeadDrop=0,this.dogHeadPitch=0,this.dogBellyUpAmt=0,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogTailLift=0,this.bodyMesh.position.set(0,0,0),this.bodyMesh.rotation.set(0,0,0);return}const r=this.elapsed,a=r<this.dogBarkUntil?1:0;this.dogBarkAmt+=(a-this.dogBarkAmt)*Kt(a>this.dogBarkAmt?22:7,t);const o=r<this.dogWagUntil?1:0;this.dogWagAmt+=(o-this.dogWagAmt)*Kt(o>this.dogWagAmt?10:4,t);const l=r<this.dogSniffUntil?1:0;this.dogSniffAmt+=(l-this.dogSniffAmt)*Kt(l>this.dogSniffAmt?8:5,t),this.dogSitAmt+=(this.dogSitTarget-this.dogSitAmt)*Kt(6,t);const c=this.dogBarkAmt,h=this.dogWagAmt,u=this.dogSniffAmt,f=this.dogSitAmt,d=s,p=i,x=Lt((r-this.dogRollStart)/this.dogRollDur,0,1),m=Lt((r-this.dogChaseStart)/this.dogChaseDur,0,1),g=Lt((r-this.dogShakeStart)/this.dogShakeDur,0,1),y=x<1?Math.sin(x*Math.PI):0,b=m<1?Math.sin(m*Math.PI):0,_=g<1?Math.sin(g*Math.PI):0,T=r<this.dogBellyUpUntil?1:this.dogBellyUpTarget;this.dogBellyUpAmt+=(T-this.dogBellyUpAmt)*Kt(6,t);const A=this.dogBellyUpAmt,v=x<1?Math.PI*2*Xt(0,1,x):0,M=m<1?Math.PI*4*Xt(0,1,m):0,I=1.3*A-v,L=M+Math.sin(r*42)*.12*_,N=Lt(A+y,0,1);if(this.dogWagPhase+=t*(2+h*7.5+c*4+p*3+f*2.5),this.dogTailPivot){const Et=.16+h*.55+c*.3+p*.3+f*.35,pe=this.dogTraits.tailStyle==="curl"?1:-1,xe=f*1.6*pe,re=f*.25*pe;this.dogTailPivot.rotation.y=Math.sin(this.dogWagPhase)*Et+xe,this.dogTailPivot.rotation.z=Math.sin(this.dogWagPhase*.5)*.1*Et+re;const Ue=this.dogTraits.tailStyle==="plume"?1.35*p:0;this.dogTailLift+=(Ue-this.dogTailLift)*Kt(Ue>this.dogTailLift?8:5,t),this.dogTailPivot.rotation.x=this.dogTailLift+f*.1}const U=.95*this.dogTraits.bodyHeight*.97*(1-this.dogTraits.legLength),z=d*.34+U,P=c*Math.abs(Math.sin(r*16))*.03+p*Math.abs(Math.sin(e*2))*.02,Y=-.74*f,J=.95*this.dogTraits.bodyHeight,O=.27,Q=Math.cos(Y),G=Math.sin(Y),H=J-(J*Q-O*G),K=O-(J*G+O*Q),ft=.55*this.dogTraits.bodyHeight,Gt=Math.cos(I),Z=Math.sin(I),pt=Math.cos(L),bt=Math.sin(L);this.dogBodyGroup.position.set(ft*Z*pt,-z+P+H+ft*(1-Gt),K-ft*Z*bt),this.dogBodyGroup.rotation.x=Y-d*.1-c*.04*Math.sin(r*16),this.dogBodyGroup.rotation.y=L,this.dogBodyGroup.rotation.z=I,this.bodyMesh.position.set(ft*Z*pt,ft-z+P-ft*Gt,-ft*Z*bt),this.bodyMesh.rotation.set(0,L,I,"YXZ");const It=d*.5;for(const Et of this.dogLegs){const pe=e+(Et.front&&Et.side<0||!Et.front&&Et.side>0?0:Math.PI),xe=Math.cos(pe)*.55*p,re=Math.max(0,Math.sin(pe))*.65*p;let Ue=Et.front?-xe:xe;Ue+=Et.front?-Y-.4*d:.72*f-1.2*d,Ue+=.45*N+Math.sin(r*26+(Et.front?0:Math.PI)+(Et.side>0?.9:0))*.5*b,Et.pivot.rotation.x=Ue;let Be=1-.58*d;Be*=1-.52*f*(Et.front?0:1),Be*=1-.35*N,Et.pivot.scale.y=Be,Et.pivot.position.y=Et.baseY-It+re*.1*(1-d)+(Et.front?0:.1*f),Et.pivot.position.x=Et.side*(Et.front?.225:.245)*(1+d*.08)}const wt=-z+P-u*.06+c*.02;this.dogHeadDrop+=(wt-this.dogHeadDrop)*Kt(14,t);const Yt=-f*.1-d*.26-c*.22+u*.38;this.dogHeadPitch+=(Yt-this.dogHeadPitch)*Kt(12,t);const Ee=ft-bn;this.dogHeadOffX=Ee*Z*pt,this.dogHeadOffY=Ee*(1-Gt),this.dogHeadOffZ=-Ee*Z*bt,this.dogHeadYaw=L,this.dogHeadRoll=I}updateScreenEffects(t,e,i,s){if(i>.25){this.angerSprite.visible=!0;const r=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*r*Xt(.25,.65,i))}else this.angerSprite.visible=!1;if(s>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const r=Xt(.08,.35,s);for(let a=0;a<this.dizzyStars.length;a++){const o=this.dizzyStars[a],l=this.dizzyStarPhase+a*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const h=(.175+c*.065)*(.65+.35*r);o.scale.setScalar(h),o.material.opacity=r*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+a}}else for(const r of this.dizzyStars)r.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const r=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",r,new E(.08,.36,0),.22,2.3)}this.updateNameplates(),this.updateTransientFx(t,e)}updateNameplates(){const t=this.peekEdge!=="none"||this.privacyMode;if(this.ownNameplate&&(this.ownNameplate.visible=!t&&this.ownName.length>0,this.ownNameplate.visible)){this.headMount.updateWorldMatrix(!0,!1);const e=this.tmpFxPos.set(0,this.nameplateAnchorY,.02).applyMatrix4(this.headMount.matrixWorld);this.placeNameplate(this.ownNameplate,e),this.ownNameplate.material.opacity=1}}updateTransientFx(t,e){for(let i=this.fxList.length-1;i>=0;i--){const s=this.fxList[i],r=(e-s.t0)/s.dur;if(r>=1){this.scene.remove(s.sprite),s.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(s.sprite.position.addScaledVector(s.vel,t),s.kind==="z"){s.sprite.position.x=s.baseX+Math.sin(r*Math.PI*2.2)*.08+r*.14;const a=s.size*(.65+.65*r);s.sprite.scale.set(a,a,1),s.sprite.material.opacity=Xt(0,.18,r)*(1-Xt(.62,1,r))}else if(s.kind==="heart"){s.sprite.position.x=s.baseX+Math.sin(r*Math.PI*2.8)*.09;const a=Xt(0,.18,r),o=s.size*(.65+.45*a)*(1-r*.15);s.sprite.scale.set(o,o,1),s.sprite.material.opacity=a*(1-Xt(.66,1,r))}else if(s.kind==="sparkle"){const a=Math.sin(r*Math.PI),o=s.size*(.45+.75*a);s.sprite.scale.set(o,o,1),s.sprite.material.opacity=a}else if(s.kind==="sneeze"){s.vel.multiplyScalar(1-Kt(3.5,t));const a=s.size*(.6+.8*r);s.sprite.scale.set(a,a,1),s.sprite.material.opacity=(1-r)*.9}else if(s.kind==="bang"){const a=s.size*(.55+.65*Xt(0,.4,r));s.sprite.scale.set(a,a,1),s.sprite.material.opacity=1-Xt(.35,1,r)}else if(s.kind==="clash"){const a=Math.sin(r*Math.PI),o=s.size*(.65+.55*a);s.sprite.scale.set(o,o,1),s.sprite.material.opacity=Lt(a*1.4,0,1)}else if(s.kind==="sweat"){s.vel.y-=1.6*t;const a=s.size*(.7+.35*(1-r));s.sprite.scale.set(a,a,1),s.sprite.material.opacity=1-Xt(.55,1,r)}else if(s.kind==="bubble"){s.sprite.position.x=s.baseX+Math.sin(r*3.2)*.05;const a=r>.8?1+(r-.8)*3:1,o=s.size*a;s.sprite.scale.set(o,o,1),s.sprite.material.opacity=r>.85?1-Xt(.85,1,r):.85}else{s.vel.multiplyScalar(1-Kt(3.2,t));const a=s.size*(.8+.9*r);s.sprite.scale.set(a,a,1),s.sprite.material.opacity=(1-r)*.85}}}}const _x={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class uh{engine;canvas;species="cat";fleeTimer=null;constructor(t,e,i=!1){this.canvas=t,this.engine=new yx(t,{embedded:!0,quiet:i}),this.engine.setIdlePacingEnabled(!1),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1),this.engine.setDprCap(t?1:1.5),this.engine.setLowFx(t),this.engine.setPowerSave(t)}setTravel(t){this.engine.setTravel(t)}setFacing(t){this.engine.setRoamFacing(t)}setExitTurn(t){this.engine.setExitTurn(t)}setGait(t,e=1.6){this.engine.setGait(t,e)}wakeIfAsleep(){this.engine.getSleepStatus().asleep&&this.engine.triggerWakeDemo()}getSleepStatus(){return this.engine.getSleepStatus()}setOwnName(t){this.engine.setOwnName(t)}applySpecies(t,e=yl,i=_l){this.species=t,this.engine.setSpecies(t);const s=Zv[i],a={...t==="dog"?s:qv[e],...Uu[t]},o=Yv(a);this.engine.setCatSkin(o),t==="dog"&&this.engine.setDogTraits(s.dog),this.engine.setMuzzle(t==="dog"?1:0)}setFpsCap(t){this.engine.setFpsCap(t)}setShadow(t){this.engine.setShadowEnabled(t)}setEyeTrack(t){this.engine.setEyesFollowCursor(t)}setTemperament(t){t==="gentle"?this.engine.setEdgeFlickGap(60,120):t==="lively"?this.engine.setEdgeFlickGap(20,50):this.engine.setEdgeFlickGap(40,90)}play(t){t!=="walk"&&t!=="run"&&t!=="lie"&&t!=="travel"&&(this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0)),t!=="hunt"&&t!=="ball"&&t!=="chew"&&t!=="eat"&&t!=="drink"&&this.engine.endPropDemos(),t!=="sit"&&this.engine.setDogSit(0);const e=this.species==="dog";switch(t){case"groom":e?this.engine.triggerWagDemo():this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerScratchDemo();return;case"eat":this.engine.triggerEatFishDemo();return;case"drink":this.engine.triggerDrinkDemo();return;case"hunt":e?this.engine.triggerBarkDemo():this.engine.triggerHuntDemo();return;case"ball":this.engine.triggerBallDemo();return;case"chew":this.engine.triggerChewDemo();return;case"stretch":this.engine.triggerStretchDemo();return;case"knead":e?this.engine.triggerSniffDemo():this.engine.triggerKneadDemo();return;case"bark":this.engine.triggerBarkDemo();return;case"wag":this.engine.triggerWagDemo();return;case"sniff":this.engine.triggerSniffDemo();return;case"bellyUp":e?this.engine.triggerBellyUp():this.engine.triggerWakeDemo();return;case"roll":e?this.engine.triggerRoll():this.engine.triggerWakeDemo();return;case"chase":e?this.engine.triggerTailChase():this.engine.triggerWakeDemo();return;case"shake":e?this.engine.triggerShake():this.engine.triggerWakeDemo();return;case"travel":this.engine.setTravel(1),this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"sit":this.engine.triggerWakeDemo(),e&&this.engine.setDogSit(1);return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){this.engine.setGait(0),this.engine.setProne(0);const e=this.species==="dog";switch(t){case"happy":e?this.engine.triggerWagDemo():this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":e?(this.engine.setDogSit(0),this.engine.triggerBarkDemo()):this.engine.triggerCrossDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:_x[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}hitTestRegion(t,e){return this.engine.hitTestRegionAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(t=1){this.species==="dog"?this.engine.triggerWagDemo(2*t):this.engine.applyRemotePet("head")}headTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerHappyDemo(1.8*t)}headDoubleTap(t=1){this.species==="dog"?this.engine.triggerBarkDemo(1.5*t):this.engine.triggerScruffDemo(2.2*t)}petChin(t=1){this.species==="dog"?this.engine.triggerSniffDemo(2.2*t):this.engine.applyRemotePet("chin")}bodyTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerGroomDemo()}bellyTap(t=1){this.species==="dog"?this.engine.triggerBellyUp(2.2*t):this.engine.triggerCrossDemo()}tailTap(t=1){this.species==="dog"?this.engine.triggerTailChase(2.2*t):this.engine.applyRemoteTap("tail")}bodyDoubleTap(t=1){this.species==="dog"?this.engine.triggerRoll(1.6*t):this.flee()}shake(){this.species==="dog"?this.engine.triggerShake():this.engine.triggerWakeDemo()}entranceGreet(){this.engine.triggerGreetDemo()}exitGreet(){this.engine.exitGreet()}feed(){this.engine.triggerFeedDemo()}bath(){this.engine.triggerBathDemo()}petStroke(){this.species==="dog"?this.engine.triggerWagDemo(1.6):this.engine.applyRemotePet("head")}flee(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.setProne(0),this.engine.setGait(1,3.4),this.fleeTimer=window.setTimeout(()=>{this.fleeTimer=null,this.engine.setGait(0),this.engine.triggerDizzyDemo(.8)},1200)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}resetIdlePose(){this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0),this.engine.setDogSit(0),this.engine.triggerWakeDemo()}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}const Mx=8e3;class Sx{timer=null;disposed=!1;lastSnapshot={friends:[],onlineCount:0};listeners=new Set;collect;constructor(t){this.collect=t}subscribe(t){return this.listeners.add(t),t(this.lastSnapshot),()=>this.listeners.delete(t)}start(){this.timer!==null||this.disposed||(this.poll(),this.timer=window.setInterval(()=>{document.hidden||this.poll()},Mx))}stop(){this.disposed=!0,this.timer!==null&&(window.clearInterval(this.timer),this.timer=null),this.listeners.clear(),Ar("/PetPresence/Leave",{},{blockOnAuth:!1}).catch(()=>{})}async poll(){if(this.disposed)return;const t=this.collect();if(t)try{await Ar("/PetPresence/Report",t,{blockOnAuth:!1});const e=await Ta("/PetPresence/Friends",void 0,{blockOnAuth:!1});if(this.disposed)return;this.lastSnapshot=e;for(const i of this.listeners)i(e)}catch{}}get snapshot(){return this.lastSnapshot}}const bx={wake:{bubbleEmoji:"☀️",bubbleText:"早安～"},come:{bubbleEmoji:"🐾",bubbleText:"来啦"},sit:{bubbleEmoji:""},pet:{bubbleEmoji:"♥"},feed:{bubbleEmoji:"🍖",bubbleText:"好吃！"},bath:{bubbleEmoji:"🛁"},praise:{bubbleEmoji:"✨"},apologize:{bubbleEmoji:"😿"},play:{bubbleEmoji:"🎾",bubbleText:"来玩！"},comfort:{bubbleEmoji:"🫶"},sleep:{bubbleEmoji:"💤"},hello:{bubbleEmoji:"👋",bubbleText:"喵～"},name_me:{bubbleEmoji:"🐾",bubbleText:"给我起个名？"}},wx=new Set(["wake","come","sit","pet","feed","bath","praise","apologize","play","comfort","sleep","hello","name_me"]);function wo(n){if(typeof n!="string")return null;const t=n.trim().toLowerCase();return wx.has(t)?t:null}function Ax(n){if(!n)return null;if(typeof n=="string")try{const t=JSON.parse(n);return wo(t?.intent)}catch{return wo(n.trim().toLowerCase())}return typeof n=="object"&&"intent"in n?wo(n.intent):null}function Tx(n,t,e,i){if(!(!n||!t)){if(i.suspended&&(e==="come"||e==="play")){n.mood("curious");return}switch(e){case"wake":n.wakeIfAsleep(),t.recordActivity("curious");break;case"come":n.setEyeTrack(!0),n.play("sit"),t.interact("sit","curious");break;case"sit":n.play("sit"),t.interact("sit","idle");break;case"pet":n.petStroke(),t.interactTransient("groom",3400,"happy");break;case"feed":n.feed(),t.recordActivity("happy");break;case"bath":n.bath(),t.recordActivity("curious");break;case"praise":n.mood("happy"),n.play("wag"),t.recordActivity("happy");break;case"apologize":n.mood("curious"),t.recordActivity("curious"),i.suspended&&t.setSuspended(!1);break;case"play":n.play("ball"),t.recordActivity("happy");break;case"comfort":n.petStroke(),n.mood("happy");break;case"sleep":n.play("sleep"),t.interact("sleep","bored");break;case"hello":n.entranceGreet(),t.recordActivity("happy");break;case"name_me":i.openSettings("desk-pet"),n.mood("curious");break}}}var Ex=Ei("<span class=desk-pet-bubble-text>"),Cx=Ei("<div class=desk-pet-bubble><span class=desk-pet-bubble-emoji>");const Rx=3e3,[Px,Ml]=ii([]);let Dx=0,wr=null;function Au(){wr&&(clearInterval(wr),wr=null)}function Lx(){Ml([]),Au()}function ma(n,t,e,i,s){if(!e)return;const r=performance.now(),a=Math.max(500,s?.ttlMs??Rx);Ml(o=>{const l={id:++Dx,x:n,y:t,emoji:e,text:i,createdAt:r,ttlMs:a},c=[...o,l];return c.length>5&&c.splice(0,c.length-5),c}),wr||(wr=setInterval(()=>{const o=performance.now();Ml(l=>{const c=l.filter(h=>o-h.createdAt<h.ttlMs);return c.length===0&&Au(),c})},300))}function Ix(){return Bi(bh,{get each(){return Px()},children:n=>(()=>{var t=Cx(),e=t.firstChild;return Ae(e,()=>n.emoji),Ae(t,Bi(sn,{get when(){return n.text},get children(){var i=Ex();return Ae(i,()=>n.text),i}}),null),wn(i=>{var s=`${n.x}px`,r=`${n.y}px`,a=`${n.ttlMs}ms`;return s!==i.e&&tn(t,"left",i.e=s),r!==i.t&&tn(t,"top",i.t=r),a!==i.a&&tn(t,"animation-duration",i.a=a),i},{e:void 0,t:void 0,a:void 0}),t})()})}const Fx={feed:"settings.deskPet.reminder.feed",nameFeed:"settings.deskPet.reminder.nameFeed",pet:"settings.deskPet.reminder.pet",tap:"settings.deskPet.reminder.tap",bath:"settings.deskPet.reminder.bath",invite:"settings.deskPet.reminder.invite",dock:"settings.deskPet.reminder.dock",settings:"settings.deskPet.reminder.settings"},Ux=[{id:"feed",emoji:"🍖",weight:3,available:n=>n.pointerInteract},{id:"nameFeed",emoji:"🐾",weight:2,available:n=>n.hasName},{id:"pet",emoji:"🤍",weight:2,available:n=>n.pointerInteract&&n.touchPet},{id:"tap",emoji:"👆",weight:2,available:n=>n.pointerInteract},{id:"bath",emoji:"🛁",weight:2,available:n=>n.pointerInteract},{id:"invite",emoji:"🐕",weight:1.5,available:n=>n.pointerInteract&&n.showFriends},{id:"dock",emoji:"📌",weight:1.5,available:n=>n.edgeDock&&!n.lockPosition},{id:"settings",emoji:"⚙️",weight:1,available:()=>!0}];function Nx(n,t=Math.random,e=null){const i=Ux.filter(o=>o.weight>0&&o.available(n));if(i.length===0)return null;const s=i.filter(o=>o.id!==e),r=s.length>0?s:i;let a=t()*r.reduce((o,l)=>o+l.weight,0);for(const o of r)if(a-=o.weight,a<=0)return o;return r[r.length-1]}async function kx(n){await Ar("/PetSocial/Invite",{toHandle:n},{blockOnAuth:!1})}async function dh(n,t){await Ar("/PetSocial/Respond",{fromHandle:n,accept:t},{blockOnAuth:!1})}async function Ox(){await Ar("/PetSocial/Stop",{},{blockOnAuth:!1})}async function Bx(){return Ta("/PetSocial/Poll",void 0,{blockOnAuth:!1})}var zx=Ei("<div class=desk-pet-fallback role=img>🐾"),Gx=Ei("<div class=desk-pet><canvas class=desk-pet-canvas>"),Hx=Ei("<div class=desk-pet-guest><canvas class=desk-pet-canvas>"),Vx=Ei("<div class=desk-pet-social-backdrop>"),Wx=Ei("<div class=desk-pet-social-note>"),Xx=Ei("<div class=desk-pet-social-list>"),Yx=Ei('<div class="desk-pet-social-note warn">'),qx=Ei("<div class=desk-pet-social role=dialog><div class=desk-pet-social-head><span class=desk-pet-social-title></span><button type=button class=desk-pet-social-close>"),Zx=Ei('<div class=desk-pet-menu role=menu><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><div class=desk-pet-menu-sep role=separator></div><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class="desk-pet-menu-item danger"role=menuitem>'),$x=Ei("<div class=desk-pet-social-empty>"),Kx=Ei("<div class=desk-pet-social-row><span class=desk-pet-social-dot aria-hidden=true></span><span class=desk-pet-social-name></span><span class=desk-pet-social-handle>#</span><span class=desk-pet-social-species></span><button type=button class=desk-pet-social-invite>"),Jx=Ei("<span class=desk-pet-social-hint>"),Qx=Ei("<div class=desk-pet-invite role=dialog><div class=desk-pet-invite-head><div class=desk-pet-invite-text><span class=desk-pet-social-handle>#</span><span class=desk-pet-invite-countdown></span></div><button type=button class=desk-pet-social-close></button></div><div class=desk-pet-invite-actions><button type=button class=desk-pet-social-invite></button><button type=button class=desk-pet-social-close>"),jx=Ei("<button type=button class=desk-pet-social-invite>"),ty=Ei("<div class=desk-pet-playbar role=status><span class=desk-pet-playbar-text></span><button type=button class=desk-pet-social-close>");const fh=300,Ao=6,ph=40,ey=450,iy=300,ny=200,sy=8e3,ry=1e3,mh=260,gh=300,ay=42,oy=130,ly=55,To=1.6,cy=3.4,hy=320,uy=260,dy=1600,fy=1200,vh=6e3,py=2e3,my=3,gy={cat:["hunt","ball","stretch","scratch","groom"],dog:["ball","chew","stretch","scratch"]},xh=["stretch","scratch"],vy=190,xy=200,yy=45e3;function ga(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0}function yh(n){return{daze:n.idleDazeMinutes,bored:n.idleBoredMinutes,wander:n.idleWanderMinutes,sleep:n.idleSleepMinutes}}function _h(n){const t=Object.entries(n);let e=Math.random()*t.reduce((i,[,s])=>i+s,0);for(const[i,s]of t)if(e-=s,e<=0)return i;return t[t.length-1][0]}function Mh(n,t){if(n.length===0)return t;const e=new Map(n.map(i=>[i.handle,i]));return t.map(i=>{const s=e.get(i.handle);return s&&s.name===i.name&&s.species===i.species?s:i})}function _y(n,t){const e={squint:1,happy:2,yawn:1};return n==="happy"?e.happy+=2:n==="bored"||n==="cry"?e.yawn+=2:n==="curious"&&(e.squint+=2),t==="gentle"?(e.squint+=2,e.yawn=Math.max(.2,e.yawn-.5)):t==="lively"&&(e.happy+=2,e.yawn=Math.max(.2,e.yawn-.5)),e}function My(n){return n==="gentle"?{cry:2,angry:.4,flee:.4}:n==="lively"?{cry:.4,angry:2,flee:2}:{cry:1,angry:1,flee:1}}function Sh(n){return n==="gentle"?1.2:n==="lively"?.8:1}function by(n){let t,e,i,s=null,r=null,a=0,o=null,l=null,c="",h=null,u=null,f=null,d=null,p=null,x=null,m=0,g="cat",y=null,b=!0,_="",T=n.settings.scale,A=n.settings.visible;function v(D){if(D.placed)return{x:D.x,y:D.y};const q=Math.round(mh*D.scale),rt=Math.round(gh*D.scale);return{x:Math.max(0,window.innerWidth-q-D.x),y:Math.max(0,window.innerHeight-rt-D.y)}}const[M,I]=ii(v(n.settings)),[L,N]=ii(!1),[U,z]=ii(!1),[P,Y]=ii(!1),[J,O]=ii(!1),[Q,G]=ii(null),[H,K]=ii(null),[ft,Gt]=ii(!1),[Z,pt]=ii(!1),[bt,It]=ii(!1),[wt,Yt]=ii(null),[Ee,Et]=ii(!1),[pe,xe]=ii([]),[re,Ue]=ii(null),[Be,Je]=ii([]),[ze,wi]=ii([]),[Ke,xi]=ii(Date.now()),[yi,fi]=ii(""),[B,ye]=ii([]),[oe,be]=ii([]),[ut,qe]=ii(!1),[Zt,Qt]=ii(""),[C,S]=ii("");let X=0,ot=0,nt=0,_t=0,gt=!1,j=0,it=0,Mt=0,F=null,et=null,tt=null,xt=!1,mt=0,ct=null,Ft=null,jt=0,lt=!1,Ht=1,$t=!0,vt=null,le=null,me=!1,ce=null,we=!1,Ze=null,si=null,cn=0,Fn=0,Fi=null;function _i(){return{w:Math.round(mh*n.settings.scale),h:Math.round(gh*n.settings.scale)}}function cs(D,q){const{w:rt,h:dt}=_i(),at=Math.max(0,window.innerWidth-rt),Ct=Math.max(0,window.innerHeight-dt);return{x:Math.min(at,Math.max(0,D)),y:Math.min(Ct,Math.max(0,q))}}function Mi(D){n.onChange({...n.settings,...D})}function Hi(){return Math.max(0,window.innerWidth-_i().w)}function Un(){return Math.max(0,window.innerHeight-_i().h)}function hs(){const D=cs(M().x,M().y);return y==="left"?{x:0,y:D.y}:y==="right"?{x:Hi(),y:D.y}:D}function hn(D,q){return D>=q-.5?0:q}function Ss(D){Nn(),ct=D,h?.setGait(1,D.gaitSpeed),Ft===null&&(lt=!1,jt=performance.now(),Ft=requestAnimationFrame(yn))}function yn(D){Ft=null;const q=ct;if(!q)return;const rt=Math.min(.05,Math.max(0,(D-jt)/1e3));if(jt=D,D<q.pauseUntil){Ft=requestAnimationFrame(yn);return}q.paused&&(q.paused=!1,h?.setGait(1,q.gaitSpeed));const dt=Hi(),at=Un(),Ct=M(),Bt=q.targetX-Ct.x,he=q.targetY-Ct.y,ve=Math.hypot(Bt,he),ne=q.speed*rt;if(ve<=Math.max(.5,ne)){I({x:Math.min(dt,Math.max(0,q.targetX)),y:Math.min(at,Math.max(0,q.targetY))}),lt=!0,bs(q,D);return}const Fe=Math.min(dt,Math.max(0,Ct.x+Bt/ve*ne)),hi=Math.min(at,Math.max(0,Ct.y+he/ve*ne));I({x:Fe,y:hi}),lt=!0,Math.abs(Bt)>.5&&h?.setFacing(Bt>0?1:-1),Ft=requestAnimationFrame(yn)}function bs(D,q){const rt=Hi(),dt=Un();h?.setGait(0),h?.setFacing(0),D.pauseUntil=q+hy,D.paused=!0,D.kind==="roam"?(Ht=hn(D.targetX,rt)===0?-1:1,D.targetX=Ht>0?rt:0,D.targetY=Math.min(dt,Math.max(0,M().y))):$t?($t=!1,D.targetX=hn(D.targetX,rt),D.targetY=dt):(D.targetX=hn(D.targetX,rt),D.targetY=dt),Ft=requestAnimationFrame(yn)}function ws(D,q){if(D<=0){Ki();return}if(y!==null)return;const rt=Hi(),dt=M();if(ct?.kind==="roam"){ct.speed=D,ct.gaitSpeed=q,ct.paused||h?.setGait(1,q);return}dt.x>=rt-.5?Ht=-1:dt.x<=.5&&(Ht=1),Ss({kind:"roam",speed:D,gaitSpeed:q,targetX:Ht>0?rt:0,targetY:dt.y,pauseUntil:0,paused:!1})}function un(){if(y!==null)return;const D=Hi(),q=M();$t=!0,Ss({kind:"travel",speed:ly,gaitSpeed:To,targetX:q.x<=D/2?D:0,targetY:Un(),pauseUntil:0,paused:!1})}function Ki(){Ft!==null&&(cancelAnimationFrame(Ft),Ft=null);const D=ct;if(ct=null,D&&(h?.setGait(0),h?.setFacing(0),D.kind==="travel"&&h?.setTravel(0)),!lt)return;lt=!1;const q=M();Mi({x:q.x,y:q.y})}function Nn(){vt!==null&&(cancelAnimationFrame(vt),vt=null)}function w(D,q){Ki(),Nn();const rt=M(),dt=performance.now(),at=Ct=>{const Bt=Math.min(1,(Ct-dt)/uy),he=Bt*Bt*(3-2*Bt);if(I({x:rt.x+(D-rt.x)*he,y:rt.y+(q-rt.y)*he}),Bt>=1){vt=null;return}vt=requestAnimationFrame(at)};vt=requestAnimationFrame(at)}function k(){me=!1,le!==null&&(cancelAnimationFrame(le),le=null),pt(!1)}function $(D){if(!h)return;if(k(),y!==null){u?.start(),D?.();return}if(ga()){h.play("sit"),u?.start(),h.entranceGreet(),D?.();return}const q=-Math.min(160,Math.max(70,M().y+40)),rt=.62,dt=performance.now();me=!0,pt(!0),G({scale:rt,dy:q}),h.setGait(1,To);const at=Ct=>{if(le=null,!me)return;const Bt=Math.min(1,(Ct-dt)/dy),he=Bt*Bt*(3-2*Bt);if(G({scale:rt+(1-rt)*he,dy:q*(1-he)}),Bt<1){le=requestAnimationFrame(at);return}V(D)};le=requestAnimationFrame(at)}function V(D){me&&(me=!1,le!==null&&(cancelAnimationFrame(le),le=null),G(null),pt(!1),h?.setGait(0),h?.setFacing(0),u?.start(),h?.entranceGreet(),D?.())}function W(D,q){Yt(null),Ki(),h?.wakeIfAsleep(),h?.exitGreet();const rt=()=>{It(!1),q&&(we=!1),D()};if(ga()){rt();return}h?.setFacing(0),h?.play("walk"),h?.setExitTurn(1);const dt=-Math.min(180,Math.max(80,M().y+40)),at=.45,Ct=performance.now();It(!0),G({scale:1,dy:0,opacity:1});const Bt=he=>{ce=null;const ve=Math.min(1,(he-Ct)/fy),ne=ve*ve*(3-2*ve);if(G({scale:1+(at-1)*ne,dy:dt*ne,opacity:1-ne}),ve<1){ce=requestAnimationFrame(Bt);return}rt()};ce=requestAnimationFrame(Bt)}function St(D,q=!0){we||(we=!0,k(),W(D,q))}function kt(D){if(!n.settings.pointerInteract||ht()||(D.preventDefault(),D.stopPropagation(),Z()||bt()))return;const q=Math.max(0,Math.min(D.clientX,window.innerWidth-vy)),rt=Math.max(0,Math.min(D.clientY,window.innerHeight-xy));Yt({x:q,y:rt})}function yt(D){if(Yt(null),u?.recordActivity(D==="feed"?"happy":void 0),D==="exit"){St(()=>{Mi({visible:!1}),n.onExited?.()},!1);return}if(D==="settings"){Yl("desk-pet");return}if(D==="mute"){Mi({sound:!n.settings.sound});return}Ki(),y!==null&&(y=null,O(!1),h?.setPeekEdge("none"),u?.setSuspended(!1)),D==="feed"?h?.feed():h?.bath()}function Rt(D){xe(q=>Mh(q,D.friends))}async function zt(){try{const q=(await Ta("/Pet/Mine",void 0,{blockOnAuth:!1}))?.name??"";fi(q),h?.setOwnName(q)}catch{}}function te(){zt()}function ge(){Ze||(Ze=new Sx(()=>({species:n.settings.species,scale:n.settings.scale,x:Math.round(M().x),y:Math.round(M().y),mood:u?.mood??"idle",action:u?.action??"sit",breed:n.settings.species==="dog"?n.settings.dogBreed:n.settings.catBreed})),Ze.subscribe(D=>Rt(D)),Ze.start())}function Ot(){Ze?.stop(),Ze=null,xe([])}function de(){return pe().filter(D=>(D.name??"").trim().length>0)}async function Qe(D){if(re()===null){Qt(""),Ue(D);try{await kx(D),ye(q=>[...q.filter(rt=>rt.toHandle!==D),{toHandle:D,state:"waiting"}])}catch(q){q instanceof ql&&(q.code===400||q.code===409)&&Qt(Ne("settings.deskPet.inviteFailed"))}finally{Ue(null)}}}async function Ie(){try{const D=await Ta("/PetPresence/Friends",void 0,{blockOnAuth:!1});xe(q=>Mh(q,D.friends))}catch{}}function Pe(){n.settings.showFriends||Ie(),Et(!0)}function je(){p!==null&&(window.clearTimeout(p),p=null),x!==null&&(window.clearTimeout(x),x=null),m=0}function Ut(){return us().left>=M().x?1:-1}function oi(D){je();const q=s;!q||d!=="inviter"||(me&&(k(),G(null)),Ki(),Yt(null),u?.setSuspended(!0),h?.wakeIfAsleep(),h?.setExitTurn(0),h?.play("sit"),h?.setFacing(Ut()),q.play("sit"),q.setFacing(Ut()===1?-1:1),Se(vh*.5))}function Se(D=vh+Math.random()*py){p!==null&&window.clearTimeout(p),p=window.setTimeout(()=>{p=null,en()&&Se()},D)}function en(){if(d!=="inviter"||!s||y!==null)return!1;if(document.hidden)return!0;m+=1;const D=s,q=Bt=>{Bt.mood("curious"),x!==null&&window.clearTimeout(x),x=window.setTimeout(()=>{x=null,d==="inviter"&&Bt.play("sit")},1500)};if(m%my===0){const Bt=xh[m%xh.length];h?.play(Bt),D.play(Bt);const{w:he,h:ve}=_i(),ne=us(),Fe=(M().x+he/2+ne.left+ne.width/2)/2,hi=Math.min(M().y,ne.top)+Math.min(ve,ne.height)*.12;return ma(Fe,Math.max(56,hi),m%2===0?"💞":"♪"),!0}const rt=m%2===1,dt=rt?h:D,at=rt?D:h;if(!dt||!at)return!0;const Ct=gy[rt?n.settings.species:g];return dt.play(Ct[Math.floor(Math.random()*Ct.length)]),q(at),!0}function li(){if(d!=="inviter"||!s)return;const D=Ut();h?.setFacing(D),s.setFacing(D===1?-1:1),h?.play("ball"),s.mood("curious");const{w:q,h:rt}=_i(),dt=us();ma((M().x+q/2+dt.left+dt.width/2)/2,Math.max(56,Math.min(M().y,dt.top)+Math.min(rt,dt.height)*.12),"💞"),Se()}function ti(){r&&(r.dispose(),r=null)}function Ji(D){if(we)return;o!==null&&cancelAnimationFrame(o),l!==null&&window.clearTimeout(l),o=null,l=null,ti();const q=++a;c=D.pairId;const rt=D.species==="dog"?"dog":"cat";if(g=rt,s){const dt=rt==="dog"?D.breed||_l:D.breed||yl;s.applySpecies(rt,dt,dt),s.setOwnName(D.name),oi();return}K(q),o=requestAnimationFrame(()=>{if(o=null,q!==a||d!=="inviter")return;const dt=i;if(!dt||!dt.isConnected||s)return;s=new uh(dt,rt,!0);const at=rt==="dog"?D.breed||_l:D.breed||yl;s.applySpecies(rt,at,at),s.setOwnName(D.name),s.start();const Ct=dt.parentElement,Bt=ga();Ct&&!Bt?(Ct.style.transition="none",Ct.style.opacity="0",Ct.style.transform="translateY(-70px) scale(0.7)",s.play("walk"),requestAnimationFrame(()=>{q!==a||!s||(Ct.style.transition="opacity 1000ms ease, transform 1000ms ease",Ct.style.opacity="1",Ct.style.transform="translateY(0) scale(1)")}),window.setTimeout(()=>{q!==a||!s||s.play("sit")},800)):s.play("sit"),window.setTimeout(()=>{if(q!==a||d!=="inviter")return;st()&&oi()},Bt?0:1e3)})}function Ci(){if(o!==null&&(cancelAnimationFrame(o),o=null),a+=1,je(),c="",y===null&&(h?.setExitTurn(0),h?.setFacing(0),u?.setSuspended(!1)),!s){ti(),K(null);return}r=s,s=null,r.play("walk"),r.setExitTurn(1);const D=i?.parentElement,q=()=>{l=null,r?.stop(),ti(),!s&&d!=="inviter"&&K(null),D&&(D.style.transition="",D.style.transform="")};D&&!ga()?(D.style.transition="opacity 1200ms ease, transform 1200ms ease",D.style.opacity="0",D.style.transform="translateY(-120px) scale(0.5)",l=window.setTimeout(q,1200)):q()}function qt(){ft()||bt()||we||(we=!0,k(),Gt(!0),u?.setSuspended(!0),W(()=>{G({scale:.45,dy:-120,opacity:0}),h?.stop()},!0))}function ei(D){ft()&&(Gt(!1),ce!==null&&(cancelAnimationFrame(ce),ce=null),we=!1,It(!1),G(null),h?.setExitTurn(0),h?.setFacing(0),h?.setGait(0),!D?.instant&&(h?.start(),u?.setSuspended(!1),$()))}const Ce=()=>Be().find(D=>!ze().includes(D.fromHandle)&&Date.parse(D.expiresAt)>Ke());function Ge(D){const q=Date.parse(D.expiresAt)-Ke();return q>0?Math.ceil(q/1e3):0}function R(D){wi(q=>q.includes(D)?q:[...q,D]),dh(D,!1).catch(()=>{})}const st=()=>oe().find(D=>D.pairId!==C()),ht=()=>d!==null||st()!==void 0;function ee(D){return B().find(q=>q.toHandle===D)?.state??null}const ae=new Set,fe=D=>`${D.fromHandle}|${D.expiresAt}`;function He(D){xi(Date.now());const q=D.invites.filter(Ct=>!!Ct.name),rt=D.plays.filter(Ct=>!!Ct.name);for(const Ct of q){const Bt=fe(Ct);if(ae.has(Bt)||(ae.add(Bt),y!==null))continue;const he=Ct.species==="dog",ve=Gi(he?"dog":"cat","happy");ve&&Nt.playVoice(ve,{gain:.8,onFallback:he?()=>Nt.playBark():void 0})}const dt=new Set(q.map(fe));for(const Ct of Array.from(ae))dt.has(Ct)||ae.delete(Ct);Je(q),ye(D.outgoing),be(rt);const at=q.length>0||rt.length>0;si!==null&&at!==Vi&&Ui(at),wi(Ct=>{const Bt=Ct.filter(he=>q.some(ve=>ve.fromHandle===he));return Bt.length===Ct.length?Ct:Bt})}function Si(){cn===0||Date.now()-cn<=yy||(oe().length>0&&be([]),B().some(D=>D.state==="waiting")&&ye(D=>D.filter(q=>q.state!=="waiting")))}async function pi(){if(!document.hidden)try{He(await Bx()),cn=Date.now()}catch{Si()}}let Vi=!1;function Ui(D){si!==null&&window.clearInterval(si),Vi=D;const q=D?ry:sy;si=window.setInterval(()=>{xi(Date.now()),document.hidden||Si(),pi()},q)}function Ni(){si===null&&(pi(),Ui(!1))}function _n(){si!==null&&(window.clearInterval(si),si=null,Vi=!1)}function ie(){return!(document.hidden||!b||y!==null||ft()||ht()||me||we||L()||ct!==null||vt!==null||wt()||Ee()||Ce()||u?.asleep||u?.tier==="sleep")}function ci(){const D=Date.now();if(D<Fn)return;if(!ie()){Fn=D+5e3;return}const q=Nx({pointerInteract:n.settings.pointerInteract,touchPet:n.settings.touchPet,showFriends:n.settings.showFriends,edgeDock:n.settings.edgeDock,lockPosition:n.settings.lockPosition,hasName:yi().trim().length>0},Math.random,Fi);if(q){Fi=q.id;const{w:rt,h:dt}=_i(),at=Math.min(150,Math.max(16,window.innerWidth/2-8)),Ct=Math.max(at,Math.min(window.innerWidth-at,M().x+rt/2)),Bt=Math.max(56,M().y+Math.round(dt*.16));ma(Ct,Bt,q.emoji,Ne(Fx[q.id],q.id==="nameFeed"?{name:yi()}:void 0),{ttlMs:4500})}Fn=D+3e4+Math.random()*3e4}async function De(D){const q=Ce();if(!(!q||ut())){qe(!0);try{await dh(q.fromHandle,D),Je(rt=>rt.filter(dt=>dt.fromHandle!==q.fromHandle)),pi()}catch(rt){rt instanceof ql&&rt.code===409&&Je(dt=>dt.filter(at=>at.fromHandle!==q.fromHandle))}finally{qe(!1)}}}Du(()=>{const D=()=>Pe();if(window.addEventListener("deskpet:open-online",D),Xl(()=>window.removeEventListener("deskpet:open-online",D)),!t)return;h=new uh(t,n.settings.species),u=new zu({play:Wt=>{if(!we){if(n.settings.powerSave&&(Wt==="walk"||Wt==="run"||Wt==="travel")){Ki(),h?.play("sit");return}h?.play(Wt),Wt==="walk"?ws(ay*n.settings.scale,To):Wt==="run"?ws(oy*n.settings.scale,cy):Wt==="travel"?un():Ki()}},mood:Wt=>{we||(h?.mood(Wt),Ki())}},Math.random,{autoBehavior:n.settings.autoBehavior,behaviorRate:n.settings.behaviorRate,idleMinutes:yh(n.settings),species:n.settings.species}),Nt.setEnabled(n.settings.sound),Nt.setMasterVolume(n.settings.volume),Nt.setIdlePurrEnabled(!0),h.setPowerSave(n.settings.powerSave),h.setFpsCap(n.settings.fpsCap),h.setShadow(n.settings.showShadow),h.setEyeTrack(n.settings.eyeTrack),h.setTemperament(n.settings.temperament),h.applySpecies(n.settings.species,n.settings.catBreed,n.settings.dogBreed),_=`${n.settings.species}|${n.settings.catBreed}|${n.settings.dogBreed}`,n.settings.edge!=="none"&&n.settings.edgeDock&&(y=n.settings.edge,O(!0),h.setPeekEdge(y),h.resetIdlePose(),u?.setSuspended(!0)),n.settings.showFriends&&ge(),Ni(),Ga(()=>{const Wt=st();Ur(()=>{const Ve=Wt?.role??null,ki=Wt?.pairId??"";if(!(we&&!ft())){if(y!==null){d==="inviter"?Ci():d==="invitee"&&ei({instant:!0}),d=null,c="";return}if(!(Ve===d&&ki===c)){if(Ve==="inviter"&&d==="inviter"&&ki!==c){Wt&&Ji(Wt);return}d==="inviter"?Ci():d==="invitee"&&ei(),d=Ve,c=ki,Ve==="inviter"&&Wt?Ji(Wt):Ve==="invitee"&&qt()}}})}),zt(),window.addEventListener("deskpet:profile-changed",te),requestAnimationFrame(()=>{h?.start(),z(!0),$()}),n.settings.placed||Mi({placed:!0,x:M().x,y:M().y}),Fn=Date.now()+3e4,f=window.setInterval(()=>{we||L()||n.settings.powerSave&&(document.hidden||!b)||(u?.tick(),ci())},1e3);const q=()=>{document.hidden?h?.stop():!ft()&&(!n.settings.powerSave||b)&&h?.start()};document.addEventListener("visibilitychange",q);const rt=()=>{b=!1,n.settings.powerSave&&h?.stop(),Yt(null)},dt=()=>{b=!0,!document.hidden&&!ft()&&h?.start()};window.addEventListener("blur",rt),window.addEventListener("focus",dt);const at=()=>{if(h?.resize(),s?.resize(),L()||we)return;const Wt=hs();if(!(Wt.x===M().x&&Wt.y===M().y)){if(Z()||bt()){I(Wt);return}w(Wt.x,Wt.y),Mi({x:Wt.x,y:Wt.y})}};window.addEventListener("resize",at);const Ct=()=>Yt(null),Bt=Wt=>{Wt.key==="Escape"&&((wt()||Ee())&&u?.recordActivity(),Yt(null),Et(!1))};window.addEventListener("pointerdown",Ct),window.addEventListener("keydown",Bt);const he=Wt=>{if(Wt.key!=="Escape")return;const Ve=Ce();if(Ve){Wt.preventDefault(),Wt.stopPropagation(),R(Ve.fromHandle);return}Ee()&&(Wt.preventDefault(),Wt.stopPropagation(),Et(!1))};window.addEventListener("keydown",he,!0);const ve=Wt=>{Wt.preventDefault(),Y(!0),h?.stop()},ne=()=>{Y(!1),h?.resize(),!document.hidden&&!ft()&&(b||!n.settings.powerSave)&&h?.start()};t.addEventListener("webglcontextlost",ve,!1),t.addEventListener("webglcontextrestored",ne,!1);const Fe=Wt=>{if(!h||!t)return;const Ve=t.getBoundingClientRect(),ki=(Wt.clientX-Ve.left)/Math.max(1,Ve.width),As=(Wt.clientY-Ve.top)/Math.max(1,Ve.height),Wl=ki>=0&&ki<=1&&As>=0&&As<=1;h.onWindowCursor(ki,As,Wl),Wl&&n.settings.pointerInteract&&u?.asleep!==!0&&!ht()&&u?.recordActivity()};window.addEventListener("pointermove",Fe);const hi=Wt=>{if(!h||ht()||!n.settings.pointerInteract||!n.settings.touchPet)return;Wt.preventDefault();const Ve=performance.now();Ve-mt<ny||(mt=Ve,h.wakeIfAsleep(),h.petStroke(),u?.recordActivity("happy"))};e?.addEventListener("wheel",hi,{passive:!1}),Xl(()=>{document.removeEventListener("visibilitychange",q),window.removeEventListener("blur",rt),window.removeEventListener("focus",dt),window.removeEventListener("resize",at),window.removeEventListener("pointerdown",Ct),window.removeEventListener("deskpet:profile-changed",te),window.removeEventListener("keydown",Bt),window.removeEventListener("keydown",he,!0),t?.removeEventListener("webglcontextlost",ve,!1),t?.removeEventListener("webglcontextrestored",ne,!1),window.removeEventListener("pointermove",Fe),e?.removeEventListener("wheel",hi),f!==null&&window.clearInterval(f),Lx(),je(),o!==null&&cancelAnimationFrame(o),l!==null&&window.clearTimeout(l),a+=1,ti(),s?.dispose(),s=null,F!==null&&window.clearTimeout(F),Ri(),Ft!==null&&cancelAnimationFrame(Ft),Ft=null,vt!==null&&cancelAnimationFrame(vt),vt=null,me=!1,le!==null&&cancelAnimationFrame(le),le=null,ce!==null&&cancelAnimationFrame(ce),ce=null,Ze?.stop(),Ze=null,_n(),h?.dispose(),h=null,u=null})});const Xe=new Map;Ga(()=>{const D=n.sessionId;if(!D||!h||!u)return;Xe.has(D)||Xe.set(D,new Set);const q=Xe.get(D),rt=Iu(D);for(const dt of rt.items())if(dt.kind==="assistant")for(const at of dt.blocks){if(at.kind!=="tool")continue;const Ct=at.tool;if(Ct.name!=="PetReact"||Ct.status!=="running"||q.has(Ct.callId)||(q.add(Ct.callId),ht()))continue;const Bt=Ax(Ct.argumentsText);if(!Bt)continue;Tx(h,u,Bt,{suspended:u.isSuspended,openSettings:Yl});const he=bx[Bt];he.bubbleEmoji&&ma(M().x+10,M().y-20,he.bubbleEmoji,he.bubbleText)}}),Ga(()=>{const D=n.settings;if(!U())return;Nt.setEnabled(D.sound),Nt.setMasterVolume(D.volume),h?.setPowerSave(D.powerSave),D.powerSave?(document.hidden||!b)&&h?.stop():!document.hidden&&!ft()&&h?.start(),h?.setFpsCap(D.fpsCap),h?.setShadow(D.showShadow),h?.setEyeTrack(D.eyeTrack),h?.setTemperament(D.temperament),D.visible!==A&&(A=D.visible,!D.visible&&ft()&&ei({instant:!0}),!D.visible&&d==="inviter"&&Ci(),D.visible||Ur(()=>St(()=>{Mi({visible:!1}),n.onExited?.()},!1)));const q=`${D.species}|${D.catBreed}|${D.dogBreed}`;if(q!==_){_=q;const rt=()=>h?.applySpecies(D.species,D.catBreed,D.dogBreed);ft()?rt():D.visible&&!we?(Ur(()=>St(()=>{rt(),h?.setExitTurn(0),$(()=>{if(d!=="inviter")return;const dt=st();dt?oi(dt):Ci()})},!0)),d==="inviter"&&je()):rt()}if(u?.updateOptions({autoBehavior:D.autoBehavior,behaviorRate:D.behaviorRate,idleMinutes:yh(D),species:D.species}),D.showFriends?ge():Ot(),!D.edgeDock&&y!==null&&(y=null,O(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),Mi({edge:"none"})),D.scale!==T){T=D.scale;const rt=Ur(hs);(rt.x!==M().x||rt.y!==M().y)&&(w(rt.x,rt.y),Mi({x:rt.x,y:rt.y})),requestAnimationFrame(()=>{h?.resize(),s?.resize()})}});function Wi(D,q){ht()||!n.settings.pointerInteract||!n.settings.touchPet||h?.hitTest(D,q)&&(Ri(),xt=!0,h.petStroke(),u?.recordActivity("happy"),tt=window.setInterval(()=>{xt&&(h?.petStroke(),u?.recordActivity("happy"))},iy*Sh(n.settings.temperament)))}function Ri(){const D=xt;xt=!1,tt!==null&&(window.clearInterval(tt),tt=null),et!==null&&(window.clearTimeout(et),et=null),D&&u?.recordActivity("happy")}function Tu(D){if(!e||ht()||D.button!==0)return;D.preventDefault(),e.setPointerCapture(D.pointerId),Nn(),h?.wakeIfAsleep(),u?.recordActivity(),X=D.clientX,ot=D.clientY;const q=M();if(nt=q.x,_t=q.y,gt=!1,Ri(),n.settings.pointerInteract&&n.settings.touchPet){const rt=D.clientX,dt=D.clientY;et=window.setTimeout(()=>{et=null,!gt&&Wi(rt,dt)},ey)}}function Eu(D){if(!e||!e.hasPointerCapture(D.pointerId)||ht())return;const q=D.clientX-X,rt=D.clientY-ot;if(!gt&&Math.hypot(q,rt)>Ao&&Ri(),!gt&&!n.settings.lockPosition&&Math.hypot(q,rt)>Ao&&(gt=!0,y!==null&&(y=null,O(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),Mi({edge:"none"})),N(!0),h?.setDragging(!0),Ki(),Nn()),!gt)return;const dt=cs(nt+q,_t+rt);I(dt),h?.updateDragVelocity(n.settings.dragPhysics?q:q*.2)}function Hl(D){if(!e||D.button!==0&&D.type!=="pointercancel")return;e.releasePointerCapture?.(D.pointerId);const q=xt;if(Ri(),gt){if(N(!1),h?.setDragging(!1),ht())return;n.settings.dragPhysics&&(h?.shake(),Nt.playSoftLand(1,n.settings.species)),Cu();return}q||Ru(D.clientX,D.clientY)}function Cu(){if(ht())return;u?.recordActivity();const D=M(),{w:q}=_i(),rt=n.settings.edgeDock&&D.x<=ph,dt=n.settings.edgeDock&&D.x+q>=window.innerWidth-ph;let at="none",Ct=D.x;if(rt?(at="left",Ct=0):dt&&(at="right",Ct=Math.max(0,window.innerWidth-q)),at!=="none"){const Bt={x:Ct,y:D.y};I(Bt),y=at,O(!0),h?.setPeekEdge(at),h?.resetIdlePose(),u?.setSuspended(!0),Mi({x:Bt.x,y:Bt.y,edge:at})}else y=null,O(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),Mi({x:D.x,y:D.y,edge:"none"})}function Ru(D,q){if(!n.settings.pointerInteract||ht())return;const rt=n.settings,dt=rt.species==="dog",at=Sh(rt.temperament),Ct=performance.now(),Bt=Ct-j<=fh&&Math.hypot(D-it,q-Mt)<=Ao,he=()=>h?.hitTestRegion(D,q)??null;if(Bt){F!==null&&(window.clearTimeout(F),F=null),j=0;const ne=he()?.zone??null;if(!ne||ne==="tail"&&!rt.tailPrank)return;if(ne==="head"){if(dt){h?.headDoubleTap(at),u?.recordActivity("angry");return}const Fe=_h(My(rt.temperament));Fe==="cry"?(h?.headDoubleTap(at),u?.recordActivity("cry")):Fe==="angry"?(h?.mood("angry"),u?.recordActivity("angry")):(h?.flee(),u?.recordActivity());return}if(ne==="body"){dt||Nt.playHiss(),h?.bodyDoubleTap(at),u?.recordActivity(dt?"happy":"angry");return}u?.recordActivity("angry");return}j=Ct,it=D,Mt=q,F!==null&&window.clearTimeout(F),F=window.setTimeout(()=>{F=null;const ve=he();if(ve?.zone&&!(ve.zone==="tail"&&!rt.tailPrank))switch(ve.zone){case"head":{const ne=_h(_y(u?.mood??"idle",rt.temperament));ne==="squint"?(h?.petHead(at),u?.recordActivity("happy")):ne==="happy"?(h?.headTap(at),u?.recordActivity("happy")):(h?.play("yawn"),u?.recordActivity("bored"));return}case"nose":h?.tapZone("nose"),u?.recordActivity("curious");return;case"chin":h?.petChin(at),u?.recordActivity("happy");return;case"tail":h?.tailTap(at),u?.recordActivity(dt?"curious":"angry");return;case"body":default:ve.region==="lower"?(h?.bellyTap(at),u?.recordActivity(dt?"happy":"angry")):(h?.bodyTap(at),u?.recordActivity("happy"));return}},fh)}const Vl=()=>_i();function us(){const{w:D,h:q}=_i(),rt=Math.round(D*.86),dt=Math.round(q*.86),at=12,Ct=M().x+D+at,Bt=M().x-rt-at,he=Ct+rt<=window.innerWidth-8,ve=Bt>=8,ne=he?Ct:ve?Bt:Math.max(8,window.innerWidth-rt-8);return{left:Math.max(8,Math.min(window.innerWidth-rt-8,ne)),top:Math.max(8,Math.min(window.innerHeight-dt-8,M().y+q-dt)),width:rt,height:dt}}return[Bi(Ix,{}),(()=>{var D=Gx(),q=D.firstChild;D.$$contextmenu=kt,D.addEventListener("pointercancel",Hl),D.$$pointerup=Hl,D.$$pointermove=Eu,D.$$pointerdown=Tu;var rt=e;typeof rt=="function"?Ha(rt,D):e=D;var dt=t;return typeof dt=="function"?Ha(dt,q):t=q,Ae(D,Bi(sn,{get when(){return P()},get children(){var at=zx();return wn(()=>ir(at,"aria-label",Ne("settings.tab.deskPet"))),at}}),null),wn(at=>{var Ct=!!L(),Bt=!!U(),he=!!Z(),ve=!!bt(),ne=!!ft(),Fe=!!ht(),hi=`${Vl().w}px`,Wt=`${Vl().h}px`,Ve=`translate3d(${M().x}px, ${M().y+(Q()?.dy??0)}px, 0) scale(${Q()?.scale??1})`,ki=Q()?.opacity;return Ct!==at.e&&D.classList.toggle("dragging",at.e=Ct),Bt!==at.t&&D.classList.toggle("loaded",at.t=Bt),he!==at.a&&D.classList.toggle("entering",at.a=he),ve!==at.o&&D.classList.toggle("exiting",at.o=ve),ne!==at.i&&D.classList.toggle("away",at.i=ne),Fe!==at.n&&D.classList.toggle("paired",at.n=Fe),hi!==at.s&&tn(D,"width",at.s=hi),Wt!==at.h&&tn(D,"height",at.h=Wt),Ve!==at.r&&tn(D,"transform",at.r=Ve),ki!==at.d&&tn(D,"opacity",at.d=ki),at},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0,h:void 0,r:void 0,d:void 0}),D})(),Bi(sn,{get when(){return H()},keyed:!0,get children(){var D=Hx(),q=D.firstChild,rt=i;return typeof rt=="function"?Ha(rt,q):i=q,wn(dt=>{var at=`${us().left}px`,Ct=`${us().top}px`,Bt=`${us().width}px`,he=`${us().height}px`;return at!==dt.e&&tn(D,"left",dt.e=at),Ct!==dt.t&&tn(D,"top",dt.t=Ct),Bt!==dt.a&&tn(D,"width",dt.a=Bt),he!==dt.o&&tn(D,"height",dt.o=he),dt},{e:void 0,t:void 0,a:void 0,o:void 0}),D}}),Bi(sn,{get when(){return wt()},children:D=>(()=>{var q=Zx(),rt=q.firstChild,dt=rt.nextSibling,at=dt.nextSibling,Ct=at.nextSibling,Bt=Ct.nextSibling,he=Bt.nextSibling,ve=he.nextSibling;return q.$$contextmenu=ne=>{ne.preventDefault(),ne.stopPropagation()},q.$$pointerdown=ne=>ne.stopPropagation(),rt.$$click=()=>yt("feed"),Ae(rt,()=>Ne("settings.deskPet.menu.feed")),dt.$$click=()=>yt("bath"),Ae(dt,()=>Ne("settings.deskPet.menu.bath")),Ct.$$click=()=>yt("settings"),Ae(Ct,()=>Ne("settings.deskPet.menu.settings")),Bt.$$click=()=>{Yt(null),Pe()},Ae(Bt,()=>Ne("settings.deskPet.onlineList")),he.$$click=()=>yt("mute"),Ae(he,(()=>{var ne=nr(()=>!!n.settings.sound);return()=>ne()?Ne("settings.deskPet.menu.mute"):Ne("settings.deskPet.menu.unmute")})()),ve.$$click=()=>yt("exit"),Ae(ve,()=>Ne("settings.deskPet.menu.exit")),wn(ne=>{var Fe=`${D().x}px`,hi=`${D().y}px`;return Fe!==ne.e&&tn(q,"left",ne.e=Fe),hi!==ne.t&&tn(q,"top",ne.t=hi),ne},{e:void 0,t:void 0}),q})()}),Bi(sn,{get when(){return Ee()},get children(){return[(()=>{var D=Vx();return D.$$pointerdown=()=>Et(!1),D})(),(()=>{var D=qx(),q=D.firstChild,rt=q.firstChild,dt=rt.nextSibling;return D.$$contextmenu=at=>{at.preventDefault(),at.stopPropagation()},D.$$pointerdown=at=>at.stopPropagation(),Ae(rt,()=>Ne("settings.deskPet.onlineList")),dt.$$click=()=>Et(!1),Ae(dt,()=>Ne("common.close")),Ae(D,Bi(sn,{get when(){return!n.settings.showFriends},get children(){var at=Wx();return Ae(at,()=>Ne("settings.deskPet.onlineNeedsFriends")),at}}),null),Ae(D,Bi(sn,{get when(){return de().length>0},get fallback(){return(()=>{var at=$x();return Ae(at,()=>Ne("settings.deskPet.onlineEmpty")),at})()},get children(){var at=Xx();return Ae(at,Bi(bh,{get each(){return de()},children:Ct=>(()=>{var Bt=Kx(),he=Bt.firstChild,ve=he.nextSibling,ne=ve.nextSibling;ne.firstChild;var Fe=ne.nextSibling,hi=Fe.nextSibling;return Ae(ve,()=>Ct.name),Ae(ne,()=>Ct.handle.slice(0,4),null),Ae(Fe,(()=>{var Wt=nr(()=>Ct.species==="dog");return()=>Wt()?Ne("settings.deskPet.dog"):Ne("settings.deskPet.cat")})()),Ae(Bt,Bi(sn,{get when(){return ee(Ct.handle)},children:Wt=>(()=>{var Ve=Jx();return Ae(Ve,(()=>{var ki=nr(()=>Wt()==="waiting");return()=>ki()?Ne("settings.deskPet.inviteWaiting"):nr(()=>Wt()==="expired")()?Ne("settings.deskPet.inviteExpired"):Ne("settings.deskPet.inviteRejected")})()),wn(()=>Ve.classList.toggle("warn",Wt()!=="waiting")),Ve})()}),hi),hi.$$click=()=>void Qe(Ct.handle),Ae(hi,()=>Ne("settings.deskPet.invite")),wn(Wt=>{var Ve=ee(Ct.handle)!==null,ki=Ct.name,As=re()!==null||!n.settings.showFriends||ee(Ct.handle)==="waiting";return Ve!==Wt.e&&Bt.classList.toggle("pending",Wt.e=Ve),ki!==Wt.t&&ir(ve,"title",Wt.t=ki),As!==Wt.a&&(hi.disabled=Wt.a=As),Wt},{e:void 0,t:void 0,a:void 0}),Bt})()})),at}}),null),Ae(D,Bi(sn,{get when(){return Zt()},get children(){var at=Yx();return Ae(at,Zt),at}}),null),wn(()=>ir(D,"aria-label",Ne("settings.deskPet.onlineList"))),D})()]}}),Bi(sn,{get when(){return Ce()},children:D=>(()=>{var q=Qx(),rt=q.firstChild,dt=rt.firstChild,at=dt.firstChild;at.firstChild;var Ct=at.nextSibling,Bt=dt.nextSibling,he=rt.nextSibling,ve=he.firstChild,ne=ve.nextSibling;return q.$$contextmenu=Fe=>{Fe.preventDefault(),Fe.stopPropagation()},q.$$pointerdown=Fe=>Fe.stopPropagation(),Ae(dt,()=>Ne("settings.deskPet.inviteIncoming",{name:D().name}),at),Ae(at,()=>D().fromHandle.slice(0,4),null),Ae(Ct,()=>Ne("settings.deskPet.inviteCountdown",{seconds:Ge(D())})),Bt.$$click=()=>R(D().fromHandle),Ae(Bt,()=>Ne("common.close")),ve.$$click=()=>void De(!0),Ae(ve,()=>Ne("settings.deskPet.inviteAccept")),ne.$$click=()=>void De(!1),Ae(ne,()=>Ne("settings.deskPet.inviteDecline")),wn(Fe=>{var hi=Ne("settings.deskPet.inviteIncoming",{name:D().name}),Wt=ut(),Ve=ut();return hi!==Fe.e&&ir(q,"aria-label",Fe.e=hi),Wt!==Fe.t&&(ve.disabled=Fe.t=Wt),Ve!==Fe.a&&(ne.disabled=Fe.a=Ve),Fe},{e:void 0,t:void 0,a:void 0}),q})()}),Bi(sn,{get when(){return nr(()=>!!J())()?void 0:st()},children:D=>(()=>{var q=ty(),rt=q.firstChild,dt=rt.nextSibling;return Ae(rt,()=>Ne("settings.deskPet.playingWith",{name:D().name})),Ae(q,Bi(sn,{get when(){return D().role==="inviter"},get children(){var at=jx();return at.$$click=()=>li(),Ae(at,()=>Ne("settings.deskPet.playTogether")),at}}),dt),dt.$$click=()=>{S(D().pairId),Ox().catch(()=>{})},Ae(dt,()=>Ne("common.close")),wn(()=>ir(rt,"title",D().name)),q})()})]}function wy(){return Lu()}Fu(["pointerdown","pointermove","pointerup","contextmenu","click"]);export{by as DeskPet,Ey as SCALE_MAX,Cy as SCALE_MIN,wy as readDeskPetSettings,Ry as saveSettings};
