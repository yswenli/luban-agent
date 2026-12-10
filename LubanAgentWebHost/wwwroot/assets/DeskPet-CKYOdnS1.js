import{D as td,r as lc,a as Vo,b as ed,c as cc,C as id,d as nd,n as Wo,p as Oa,g as zr,e as Yi,i as Te,S as dn,f as Un,s as cn,F as Hh,t as Di,h as ii,o as sd,j as no,k as so,u as bs,l as fa,m as Fe,q as Ka,v as pa,w as ad,x as ao,A as hc,y as uc,z as rd,B as od,I as dc,E as ld,G as cd}from"./index-C-oIMWLU.js";import{H as qM,J as ZM,K as $M}from"./index-C-oIMWLU.js";const hd={cat:{},dog:{}},ud={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","eat","drink","scratch","chew","yawn"],daze:["sit","lie","yawn"]},dd={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","chew","drink","scratch","sniff","yawn"],daze:["sit","lie","yawn"]},fd={low:{min:2e4,span:2e4},normal:{min:8e3,span:12e3},high:{min:3e3,span:5e3}},pd={groom:3400,scratch:3800,yawn:2500,stretch:2700,knead:4e3,eat:5200,drink:4400,hunt:6e3,ball:5400,chew:4600,bark:1400,wag:2600,sniff:2800,sing:5200,dance:5600};class md{hooks;options;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;suspended=!1;get isSuspended(){return this.suspended}constructor(t,e=Math.random,i={}){this.hooks=t,this.reroll=e,this.options={autoBehavior:i.autoBehavior??!0,behaviorRate:i.behaviorRate??"normal",idleMinutes:i.idleMinutes??{...td},species:i.species??"cat"}}start(){if(this.lastActivityAt=Date.now(),this.applyMood("idle"),this.suspended){this.curAction="sit",this.actionUntil=0;return}this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}get asleep(){return this.sleeping}updateOptions(t){const e=this.options;this.options={...e,...t};const i=e.autoBehavior&&t.autoBehavior===!1,n=!e.autoBehavior&&t.autoBehavior===!0,a=t.behaviorRate!==void 0&&t.behaviorRate!==e.behaviorRate;t.species!==void 0&&t.species!==e.species?(this.nextIdleActAt=0,this.suspended||this.playAction("sit",0)):i?(this.nextIdleActAt=0,!this.suspended&&this.curAction!=="sit"&&this.playAction("sit",0)):(n||a)&&(this.nextIdleActAt=0)}setSuspended(t){const e=!!t;e!==this.suspended&&(this.suspended=e,this.lastActivityAt=Date.now(),this.idleTier="active",this.nextIdleActAt=0,this.actionUntil=0,this.sleeping=!1,this.curAction="sit",this.applyMood("idle"),e||this.playAction("sit",0))}restartIdleTimeline(){const t=this.sleeping||this.curAction==="sleep";this.lastActivityAt=Date.now(),this.sleeping=!1,this.idleTier="active",this.nextIdleActAt=0,t&&(this.curAction="sit",this.actionUntil=0,this.applyMood("idle"))}interact(t,e){this.restartIdleTimeline(),e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.restartIdleTimeline(),i&&this.applyMood(i),this.playAction(t,e)}recordActivity(t){this.restartIdleTimeline(),t&&this.applyMood(t)}tick(t=Date.now()){if(this.suspended)return;const e=this.sleeping?"sleep":this.stageFor(t),i=e!==this.idleTier;if(i&&(this.idleTier=e,e!=="active"&&(this.nextIdleActAt=0)),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),!this.options.autoBehavior||(i&&(e==="sleep"?this.playAction("sleep",0):e==="daze"?this.applyMood("idle"):e==="bored"||e==="wander"?this.applyMood("bored"):(this.applyMood("idle"),this.curAction==="sleep"&&(this.curAction="sit",this.actionUntil=0))),e==="sleep"||this.sleeping)||e==="active"||t<this.nextIdleActAt)return;const n=(this.options.species==="dog"?dd:ud)[e],a=n[Math.floor(this.reroll()*n.length)%n.length],r=fd[this.options.behaviorRate];this.nextIdleActAt=t+r.min+this.reroll()*r.span,this.playAction(a,pd[a]??0)}stageFor(t){if(t<this.lastActivityAt)return"active";const e=t-this.lastActivityAt,i=this.options.idleMinutes,n=a=>a*6e4;return e>=n(i.sleep)?"sleep":e>=n(i.daze)?"daze":e>=n(i.bored)?"bored":e>=n(i.wander)?"wander":"active"}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const kl="187",gd=0,fc=1,vd=2,Dr=1,xd=2,Ta=3,xs=0,nn=1,tn=2,na=0,Ca=1,pc=2,mc=3,gc=4,Md=5,ea=100,yd=101,_d=102,Sd=103,wd=104,bd=200,Ad=201,Td=202,Ed=203,Vh=204,Wh=205,Pd=206,Rd=207,Cd=208,Dd=209,Ld=210,Id=211,Fd=212,Nd=213,Ud=214,Xo=0,Yo=1,qo=2,Ba=3,Zo=4,$o=5,Ko=6,Jo=7,Xh=0,kd=1,Od=2,es=0,Yh=1,qh=2,Zh=3,$h=4,Kh=5,Jh=6,Qh=7,jh=300,aa=301,za=302,ro=303,oo=304,Qo=1e3,ts=1001,jo=1002,Ui=1003,Bd=1004,Ja=1005,en=1006,lo=1007,ms=1008,pn=1009,tu=1010,eu=1011,Ga=1012,Ol=1013,Gn=1014,On=1015,Hn=1016,Bl=1017,zl=1018,ra=1020,iu=35902,nu=35899,su=1021,au=1022,Bn=1023,Ms=1026,gs=1027,ru=1028,Gl=1029,Ds=1030,Hl=1031,Vl=1033,Lr=33776,Ir=33777,Fr=33778,Nr=33779,tl=35840,el=35841,il=35842,nl=35843,sl=36196,al=37492,rl=37496,ol=37488,ll=37489,Gr=37490,cl=37491,hl=37808,ul=37809,dl=37810,fl=37811,pl=37812,ml=37813,gl=37814,vl=37815,xl=37816,Ml=37817,yl=37818,_l=37819,Sl=37820,wl=37821,bl=36492,Al=36494,Tl=36495,El=36283,Pl=36284,Hr=36285,Rl=36286,zd=3200,vc=0,Gd=1,ps="",Ci="srgb",Vr="srgb-linear",Wr="linear",qe="srgb",co=7680,Hd=519,Vd=512,Wd=513,Xd=514,ou=515,Yd=516,qd=517,lu=518,cu=519,hu=35044,xc="300 es",Pn=2e3,Xr=2001;function Zd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Yr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function $d(){const s=Yr("canvas");return s.style.display="block",s}const Mc={};function qr(...s){const t="THREE."+s.shift();console.log(t,...s)}function uu(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function le(...s){s=uu(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function De(...s){s=uu(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Ur(...s){const t=s.join(" ");t in Mc||(Mc[t]=!0,le(...s))}function Kd(s,t,e){return new Promise(function(i,n){function a(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(a,e);break;default:i()}}setTimeout(a,e)})}const Jd={[Xo]:Xo,[qo]:Ko,[Zo]:Zo,[Ba]:$o,[Yo]:Yo,[Ko]:qo,[Jo]:Jo,[$o]:Ba};class Is{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const a=n.indexOf(e);a!==-1&&n.splice(a,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let a=0,r=n.length;a<r;a++)n[a].call(this,t);t.target=null}}}const Oi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let yc=1234567;const Da=Math.PI/180,Ha=180/Math.PI;function ss(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Oi[s&255]+Oi[s>>8&255]+Oi[s>>16&255]+Oi[s>>24&255]+"-"+Oi[t&255]+Oi[t>>8&255]+"-"+Oi[t>>16&15|64]+Oi[t>>24&255]+"-"+Oi[e&63|128]+Oi[e>>8&255]+"-"+Oi[e>>16&255]+Oi[e>>24&255]+Oi[i&255]+Oi[i>>8&255]+Oi[i>>16&255]+Oi[i>>24&255]).toLowerCase()}function _e(s,t,e){return Math.max(t,Math.min(e,s))}function Wl(s,t){return(s%t+t)%t}function Qd(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function jd(s,t,e){return s!==t?(e-s)/(t-s):0}function La(s,t,e){return(1-e)*s+e*t}function tf(s,t,e,i){return La(s,t,1-Math.exp(-e*i))}function ef(s,t=1){return t-Math.abs(Wl(s,t*2)-t)}function nf(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function sf(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function af(s,t){return s+Math.floor(Math.random()*(t-s+1))}function rf(s,t){return s+Math.random()*(t-s)}function of(s){return s*(.5-Math.random())}function lf(s){s!==void 0&&(yc=s);let t=yc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function cf(s){return s*Da}function hf(s){return s*Ha}function uf(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function df(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function du(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function ff(s,t,e,i,n){const a=Math.cos,r=Math.sin,o=a(e/2),l=r(e/2),c=a((t+i)/2),u=r((t+i)/2),h=a((t-i)/2),d=r((t-i)/2),f=a((i-t)/2),p=r((i-t)/2);switch(n){case"XYX":s.set(o*u,l*h,l*d,o*c);break;case"YZY":s.set(l*d,o*u,l*h,o*c);break;case"ZXZ":s.set(l*h,l*d,o*u,o*c);break;case"XZX":s.set(o*u,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*u,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*u,o*c);break;default:le("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Jr(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Xl(s,t){if(t.constructor===Float32Array)return s;const e=Jr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Yl(s,t){if(t.constructor===Float32Array)return s;const e=Jr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const pf={DEG2RAD:Da,RAD2DEG:Ha,generateUUID:ss,clamp:_e,euclideanModulo:Wl,mapLinear:Qd,inverseLerp:jd,lerp:La,damp:tf,pingpong:ef,smoothstep:nf,smootherstep:sf,randInt:af,randFloat:rf,randFloatSpread:of,seededRandom:lf,degToRad:cf,radToDeg:hf,isPowerOfTwo:uf,ceilPowerOfTwo:df,floorPowerOfTwo:du,setQuaternionFromProperEuler:ff,normalize:Yl,denormalize:Xl};class Pt{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=_e(this.x,t.x,e.x),this.y=_e(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=_e(this.x,t,e),this.y=_e(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(_e(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(_e(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),a=this.x-t.x,r=this.y-t.y;return this.x=a*i-r*n+t.x,this.y=a*n+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class fn{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,a,r,o){let l=i[n+0],c=i[n+1],u=i[n+2],h=i[n+3],d=a[r+0],f=a[r+1],p=a[r+2],x=a[r+3];if(h!==x||l!==d||c!==f||u!==p){let m=l*d+c*f+u*p+h*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const y=Math.acos(m),_=Math.sin(y);g=Math.sin(g*y)/_,o=Math.sin(o*y)/_,l=l*g+d*o,c=c*g+f*o,u=u*g+p*o,h=h*g+x*o}else{l=l*g+d*o,c=c*g+f*o,u=u*g+p*o,h=h*g+x*o;const y=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=y,c*=y,u*=y,h*=y}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,n,a,r){const o=i[n],l=i[n+1],c=i[n+2],u=i[n+3],h=a[r],d=a[r+1],f=a[r+2],p=a[r+3];return t[e]=o*p+u*h+l*f-c*d,t[e+1]=l*p+u*d+c*h-o*f,t[e+2]=c*p+u*f+o*d-l*h,t[e+3]=u*p-o*h-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,a=t._z,r=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(n/2),h=o(a/2),d=l(i/2),f=l(n/2),p=l(a/2);switch(r){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:le("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],a=e[8],r=e[1],o=e[5],l=e[9],c=e[2],u=e[6],h=e[10],d=i+o+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(a-c)*f,this._z=(r-n)*f}else if(i>o&&i>h){const f=2*Math.sqrt(1+i-o-h);this._w=(u-l)/f,this._x=.25*f,this._y=(n+r)/f,this._z=(a+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-i-h);this._w=(a-c)/f,this._x=(n+r)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-i-o);this._w=(r-n)/f,this._x=(a+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(_e(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,a=t._z,r=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+r*o+n*c-a*l,this._y=n*u+r*l+a*o-i*c,this._z=a*u+r*c+i*l-n*o,this._w=r*u-i*o-n*l-a*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,a=t._z,r=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,a=-a,r=-r,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),a=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class T{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(_c.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(_c.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,a=t.elements;return this.x=a[0]*e+a[3]*i+a[6]*n,this.y=a[1]*e+a[4]*i+a[7]*n,this.z=a[2]*e+a[5]*i+a[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,a=t.elements,r=1/(a[3]*e+a[7]*i+a[11]*n+a[15]);return this.x=(a[0]*e+a[4]*i+a[8]*n+a[12])*r,this.y=(a[1]*e+a[5]*i+a[9]*n+a[13])*r,this.z=(a[2]*e+a[6]*i+a[10]*n+a[14])*r,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,a=t.x,r=t.y,o=t.z,l=t.w,c=2*(r*n-o*i),u=2*(o*e-a*n),h=2*(a*i-r*e);return this.x=e+l*c+r*h-o*u,this.y=i+l*u+o*c-a*h,this.z=n+l*h+a*u-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n,this.y=a[1]*e+a[5]*i+a[9]*n,this.z=a[2]*e+a[6]*i+a[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=_e(this.x,t.x,e.x),this.y=_e(this.y,t.y,e.y),this.z=_e(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=_e(this.x,t,e),this.y=_e(this.y,t,e),this.z=_e(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(_e(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,a=t.z,r=e.x,o=e.y,l=e.z;return this.x=n*l-a*o,this.y=a*r-i*l,this.z=i*o-n*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ho.copy(this).projectOnVector(t),this.sub(ho)}reflect(t){return this.sub(ho.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(_e(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ho=new T,_c=new fn;class ge{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,a,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,a,r,o,l,c)}set(t,e,i,n,a,r,o,l,c){const u=this.elements;return u[0]=t,u[1]=n,u[2]=o,u[3]=e,u[4]=a,u[5]=l,u[6]=i,u[7]=r,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,a=this.elements,r=i[0],o=i[3],l=i[6],c=i[1],u=i[4],h=i[7],d=i[2],f=i[5],p=i[8],x=n[0],m=n[3],g=n[6],y=n[1],_=n[4],M=n[7],A=n[2],E=n[5],v=n[8];return a[0]=r*x+o*y+l*A,a[3]=r*m+o*_+l*E,a[6]=r*g+o*M+l*v,a[1]=c*x+u*y+h*A,a[4]=c*m+u*_+h*E,a[7]=c*g+u*M+h*v,a[2]=d*x+f*y+p*A,a[5]=d*m+f*_+p*E,a[8]=d*g+f*M+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*r*u-e*o*c-i*a*u+i*o*l+n*a*c-n*r*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=u*r-o*c,d=o*l-u*a,f=c*a-r*l,p=e*h+i*d+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=h*x,t[1]=(n*c-u*i)*x,t[2]=(o*i-n*r)*x,t[3]=d*x,t[4]=(u*e-n*l)*x,t[5]=(n*a-o*e)*x,t[6]=f*x,t[7]=(i*l-c*e)*x,t[8]=(r*e-i*a)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(i*l,i*c,-i*(l*r+c*o)+r+t,-n*c,n*l,-n*(-c*r+l*o)+o+e,0,0,1),this}scale(t,e){return Ur("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(uo.makeScale(t,e)),this}rotate(t){return Ur("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(uo.makeRotation(-t)),this}translate(t,e){return Ur("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(uo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const uo=new ge,Sc=new ge().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wc=new ge().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function mf(){const s={enabled:!0,workingColorSpace:Vr,spaces:{},convert:function(n,a,r){return this.enabled===!1||a===r||!a||!r||(this.spaces[a].transfer===qe&&(n.r=is(n.r),n.g=is(n.g),n.b=is(n.b)),this.spaces[a].primaries!==this.spaces[r].primaries&&(n.applyMatrix3(this.spaces[a].toXYZ),n.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===qe&&(n.r=sa(n.r),n.g=sa(n.g),n.b=sa(n.b))),n},workingToColorSpace:function(n,a){return this.convert(n,this.workingColorSpace,a)},colorSpaceToWorking:function(n,a){return this.convert(n,a,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===ps?Wr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,a=this.workingColorSpace){return n.fromArray(this.spaces[a].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,a,r){return n.copy(this.spaces[r].fromXYZ).multiply(this.spaces[a].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Vr]:{primaries:t,whitePoint:i,transfer:Wr,toXYZ:Sc,fromXYZ:wc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ci},outputColorSpaceConfig:{drawingBufferColorSpace:Ci}},[Ci]:{primaries:t,whitePoint:i,transfer:qe,toXYZ:Sc,fromXYZ:wc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ci}}}),s}const Ce=mf();function is(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function sa(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Us;class gf{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Us===void 0&&(Us=Yr("canvas")),Us.width=t.width,Us.height=t.height;const n=Us.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Us}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Yr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),a=n.data;for(let r=0;r<a.length;r++)a[r]=is(a[r]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(is(e[i]/255)*255):e[i]=is(e[i]);return{data:e,width:t.width,height:t.height}}else return le("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let vf=0;class ql{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:vf++}),this.uuid=ss(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let a;if(Array.isArray(n)){a=[];for(let r=0,o=n.length;r<o;r++)n[r].isDataTexture?a.push(fo(n[r].image)):a.push(fo(n[r]))}else a=fo(n);i.url=a}return e||(t.images[this.uuid]=i),i}}function fo(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?gf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(le("Texture: Unable to serialize Texture."),{})}let xf=0;const po=new T;class Gi extends Is{constructor(t=Gi.DEFAULT_IMAGE,e=Gi.DEFAULT_MAPPING,i=ts,n=ts,a=en,r=ms,o=Bn,l=pn,c=Gi.DEFAULT_ANISOTROPY,u=ps){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=ss(),this.name="",this.source=new ql(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Pt(0,0),this.repeat=new Pt(1,1),this.center=new Pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ge,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(po).x}get height(){return this.source.getSize(po).y}get depth(){return this.source.getSize(po).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){le(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){le(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==jh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Qo:t.x=t.x-Math.floor(t.x);break;case ts:t.x=t.x<0?0:1;break;case jo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Qo:t.y=t.y-Math.floor(t.y);break;case ts:t.y=t.y<0?0:1;break;case jo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Gi.DEFAULT_IMAGE=null;Gi.DEFAULT_MAPPING=jh;Gi.DEFAULT_ANISOTROPY=1;class ri{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,a=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n+r[12]*a,this.y=r[1]*e+r[5]*i+r[9]*n+r[13]*a,this.z=r[2]*e+r[6]*i+r[10]*n+r[14]*a,this.w=r[3]*e+r[7]*i+r[11]*n+r[15]*a,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,a;const l=t.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const _=(c+1)/2,M=(f+1)/2,A=(g+1)/2,E=(u+d)/4,v=(h+x)/4,w=(p+m)/4;return _>M&&_>A?_<.01?(i=0,n=.707106781,a=.707106781):(i=Math.sqrt(_),n=E/i,a=v/i):M>A?M<.01?(i=.707106781,n=0,a=.707106781):(n=Math.sqrt(M),i=E/n,a=w/n):A<.01?(i=.707106781,n=.707106781,a=0):(a=Math.sqrt(A),i=v/a,n=w/a),this.set(i,n,a,e),this}let y=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(h-x)/y,this.z=(d-u)/y,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=_e(this.x,t.x,e.x),this.y=_e(this.y,t.y,e.y),this.z=_e(this.z,t.z,e.z),this.w=_e(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=_e(this.x,t,e),this.y=_e(this.y,t,e),this.z=_e(this.z,t,e),this.w=_e(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(_e(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Mf extends Is{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ri(0,0,t,e),this.scissorTest=!1,this.viewport=new ri(0,0,t,e),this.textures=[];const n=i.count;for(let a=0;a<n;a++)this.textures[a]=new Gi({width:t,height:e,depth:i.depth}),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:en,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,a=this.textures.length;n<a;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new ql(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zn extends Mf{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class fu extends Gi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ui,this.minFilter=Ui,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class yf extends Gi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ui,this.minFilter=Ui,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Ve{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m)}set(t,e,i,n,a,r,o,l,c,u,h,d,f,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=a,g[5]=r,g[9]=o,g[13]=l,g[2]=c,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ve().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,n=1/ks.setFromMatrixColumn(t,0).length(),a=1/ks.setFromMatrixColumn(t,1).length(),r=1/ks.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*a,e[5]=i[5]*a,e[6]=i[6]*a,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,a=t.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),u=Math.cos(a),h=Math.sin(a);if(t.order==="XYZ"){const d=r*u,f=r*h,p=o*u,x=o*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=r*l}else if(t.order==="YXZ"){const d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d+x*o,e[4]=p*o-f,e[8]=r*c,e[1]=r*h,e[5]=r*u,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=r*l}else if(t.order==="ZXY"){const d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d-x*o,e[4]=-r*h,e[8]=p+f*o,e[1]=f+p*o,e[5]=r*u,e[9]=x-d*o,e[2]=-r*c,e[6]=o,e[10]=r*l}else if(t.order==="ZYX"){const d=r*u,f=r*h,p=o*u,x=o*h;e[0]=l*u,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*h,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=r*l}else if(t.order==="YZX"){const d=r*l,f=r*c,p=o*l,x=o*c;e[0]=l*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=r*u,e[9]=-o*u,e[2]=-c*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){const d=r*l,f=r*c,p=o*l,x=o*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=d*h+x,e[5]=r*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=o*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(_f,t,Sf)}lookAt(t,e,i){const n=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),as.crossVectors(i,on),as.lengthSq()===0&&(Math.abs(i.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),as.crossVectors(i,on)),as.normalize(),Qa.crossVectors(on,as),n[0]=as.x,n[4]=Qa.x,n[8]=on.x,n[1]=as.y,n[5]=Qa.y,n[9]=on.y,n[2]=as.z,n[6]=Qa.z,n[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,a=this.elements,r=i[0],o=i[4],l=i[8],c=i[12],u=i[1],h=i[5],d=i[9],f=i[13],p=i[2],x=i[6],m=i[10],g=i[14],y=i[3],_=i[7],M=i[11],A=i[15],E=n[0],v=n[4],w=n[8],I=n[12],D=n[1],U=n[5],F=n[9],N=n[13],C=n[2],V=n[6],$=n[10],B=n[14],K=n[3],W=n[7],G=n[11],J=n[15];return a[0]=r*E+o*D+l*C+c*K,a[4]=r*v+o*U+l*V+c*W,a[8]=r*w+o*F+l*$+c*G,a[12]=r*I+o*N+l*B+c*J,a[1]=u*E+h*D+d*C+f*K,a[5]=u*v+h*U+d*V+f*W,a[9]=u*w+h*F+d*$+f*G,a[13]=u*I+h*N+d*B+f*J,a[2]=p*E+x*D+m*C+g*K,a[6]=p*v+x*U+m*V+g*W,a[10]=p*w+x*F+m*$+g*G,a[14]=p*I+x*N+m*B+g*J,a[3]=y*E+_*D+M*C+A*K,a[7]=y*v+_*U+M*V+A*W,a[11]=y*w+_*F+M*$+A*G,a[15]=y*I+_*N+M*B+A*J,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],a=t[12],r=t[1],o=t[5],l=t[9],c=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=l*f-c*d,_=o*f-c*h,M=o*d-l*h,A=r*f-c*u,E=r*d-l*u,v=r*h-o*u;return e*(x*y-m*_+g*M)-i*(p*y-m*A+g*E)+n*(p*_-x*A+g*v)-a*(p*M-x*E+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],n=t[8],a=t[1],r=t[5],o=t[9],l=t[2],c=t[6],u=t[10];return e*(r*u-o*c)-i*(a*u-o*l)+n*(a*c-r*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*o-i*r,_=e*l-n*r,M=e*c-a*r,A=i*l-n*o,E=i*c-a*o,v=n*c-a*l,w=u*x-h*p,I=u*m-d*p,D=u*g-f*p,U=h*m-d*x,F=h*g-f*x,N=d*g-f*m,C=y*N-_*F+M*U+A*D-E*I+v*w;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const V=1/C;return t[0]=(o*N-l*F+c*U)*V,t[1]=(n*F-i*N-a*U)*V,t[2]=(x*v-m*E+g*A)*V,t[3]=(d*E-h*v-f*A)*V,t[4]=(l*D-r*N-c*I)*V,t[5]=(e*N-n*D+a*I)*V,t[6]=(m*M-p*v-g*_)*V,t[7]=(u*v-d*M+f*_)*V,t[8]=(r*F-o*D+c*w)*V,t[9]=(i*D-e*F-a*w)*V,t[10]=(p*E-x*M+g*y)*V,t[11]=(h*M-u*E-f*y)*V,t[12]=(o*I-r*U-l*w)*V,t[13]=(e*U-i*I+n*w)*V,t[14]=(x*_-p*A-m*y)*V,t[15]=(u*A-h*_+d*y)*V,this}scale(t){const e=this.elements,i=t.x,n=t.y,a=t.z;return e[0]*=i,e[4]*=n,e[8]*=a,e[1]*=i,e[5]*=n,e[9]*=a,e[2]*=i,e[6]*=n,e[10]*=a,e[3]*=i,e[7]*=n,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),a=1-i,r=t.x,o=t.y,l=t.z,c=a*r,u=a*o;return this.set(c*r+i,c*o-n*l,c*l+n*o,0,c*o+n*l,u*o+i,u*l-n*r,0,c*l-n*o,u*l+n*r,a*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,a,r){return this.set(1,i,a,0,t,1,r,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,a=e._x,r=e._y,o=e._z,l=e._w,c=a+a,u=r+r,h=o+o,d=a*c,f=a*u,p=a*h,x=r*u,m=r*h,g=o*h,y=l*c,_=l*u,M=l*h,A=i.x,E=i.y,v=i.z;return n[0]=(1-(x+g))*A,n[1]=(f+M)*A,n[2]=(p-_)*A,n[3]=0,n[4]=(f-M)*E,n[5]=(1-(d+g))*E,n[6]=(m+y)*E,n[7]=0,n[8]=(p+_)*v,n[9]=(m-y)*v,n[10]=(1-(d+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];const a=this.determinantAffine();if(a===0)return i.set(1,1,1),e.identity(),this;let r=ks.set(n[0],n[1],n[2]).length();const o=ks.set(n[4],n[5],n[6]).length(),l=ks.set(n[8],n[9],n[10]).length();a<0&&(r=-r),_n.copy(this);const c=1/r,u=1/o,h=1/l;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=u,_n.elements[5]*=u,_n.elements[6]*=u,_n.elements[8]*=h,_n.elements[9]*=h,_n.elements[10]*=h,e.setFromRotationMatrix(_n),i.x=r,i.y=o,i.z=l,this}makePerspective(t,e,i,n,a,r,o=Pn,l=!1){const c=this.elements,u=2*a/(e-t),h=2*a/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n);let p,x;if(l)p=a/(r-a),x=r*a/(r-a);else if(o===Pn)p=-(r+a)/(r-a),x=-2*r*a/(r-a);else if(o===Xr)p=-r/(r-a),x=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,a,r,o=Pn,l=!1){const c=this.elements,u=2/(e-t),h=2/(i-n),d=-(e+t)/(e-t),f=-(i+n)/(i-n);let p,x;if(l)p=1/(r-a),x=r/(r-a);else if(o===Pn)p=-2/(r-a),x=-(r+a)/(r-a);else if(o===Xr)p=-1/(r-a),x=-a/(r-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const ks=new T,_n=new Ve,_f=new T(0,0,0),Sf=new T(1,1,1),as=new T,Qa=new T,on=new T,bc=new Ve,Ac=new fn;class ns{constructor(t=0,e=0,i=0,n=ns.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,a=n[0],r=n[4],o=n[8],l=n[1],c=n[5],u=n[9],h=n[2],d=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(_e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-_e(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,a),this._z=0);break;case"ZXY":this._x=Math.asin(_e(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-_e(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(_e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,a)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-_e(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-u,f),this._y=0);break;default:le("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return bc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(bc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ac.setFromEuler(this),this.setFromQuaternion(Ac,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ns.DEFAULT_ORDER="XYZ";class Zl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let wf=0;const Tc=new T,Os=new fn,qn=new Ve,ja=new T,ma=new T,bf=new T,Af=new fn,Ec=new T(1,0,0),Pc=new T(0,1,0),Rc=new T(0,0,1),Cc={type:"added"},Tf={type:"removed"},Bs={type:"childadded",child:null},mo={type:"childremoved",child:null};class sn extends Is{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wf++}),this.uuid=ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=sn.DEFAULT_UP.clone();const t=new T,e=new ns,i=new fn,n=new T(1,1,1);function a(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(a),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Ve},normalMatrix:{value:new ge}}),this.matrix=new Ve,this.matrixWorld=new Ve,this.matrixAutoUpdate=sn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Os.setFromAxisAngle(t,e),this.quaternion.multiply(Os),this}rotateOnWorldAxis(t,e){return Os.setFromAxisAngle(t,e),this.quaternion.premultiply(Os),this}rotateX(t){return this.rotateOnAxis(Ec,t)}rotateY(t){return this.rotateOnAxis(Pc,t)}rotateZ(t){return this.rotateOnAxis(Rc,t)}translateOnAxis(t,e){return Tc.copy(t).applyQuaternion(this.quaternion),this.position.add(Tc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ec,t)}translateY(t){return this.translateOnAxis(Pc,t)}translateZ(t){return this.translateOnAxis(Rc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(qn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ja.copy(t):ja.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),ma.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qn.lookAt(ma,ja,this.up):qn.lookAt(ja,ma,this.up),this.quaternion.setFromRotationMatrix(qn),n&&(qn.extractRotation(n.matrixWorld),Os.setFromRotationMatrix(qn),this.quaternion.premultiply(Os.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(De("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Cc),Bs.child=t,this.dispatchEvent(Bs),Bs.child=null):De("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tf),mo.child=t,this.dispatchEvent(mo),mo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),qn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),qn.multiply(t.parent.matrixWorld)),t.applyMatrix4(qn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Cc),Bs.child=t,this.dispatchEvent(Bs),Bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let a=0,r=n.length;a<r;a++)n[a].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ma,t,bf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ma,Af,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,n=t.z,a=this.matrix.elements;a[12]+=e-a[0]*e-a[4]*i-a[8]*n,a[13]+=i-a[1]*e-a[5]*i-a[9]*n,a[14]+=n-a[2]*e-a[6]*i-a[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const a=this.children;for(let r=0,o=a.length;r<o;r++)a[r].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=a(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];a(t.shapes,h)}else a(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(t.materials,this.material[l]));n.material=o}else n.material=a(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];n.animations.push(a(t.animations,l))}}if(e){const o=r(t.geometries),l=r(t.materials),c=r(t.textures),u=r(t.images),h=r(t.shapes),d=r(t.skeletons),f=r(t.animations),p=r(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function r(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}sn.DEFAULT_UP=new T(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Re extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Ef={type:"move"};class go{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Re,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Re,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Re,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,i),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&a!==null&&(n=a),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ef)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Re;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const pu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},rs={h:0,s:0,l:0},tr={h:0,s:0,l:0};function vo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Yt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ci){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ce.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,Ce.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Ce.workingColorSpace){if(t=Wl(t,1),e=_e(e,0,1),i=_e(i,0,1),e===0)this.r=this.g=this.b=i;else{const a=i<=.5?i*(1+e):i+e-i*e,r=2*i-a;this.r=vo(r,a,t+1/3),this.g=vo(r,a,t),this.b=vo(r,a,t-1/3)}return Ce.colorSpaceToWorking(this,n),this}setStyle(t,e=Ci){function i(a){a!==void 0&&parseFloat(a)<1&&le("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let a;const r=n[1],o=n[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(100,parseFloat(a[1]))/100,Math.min(100,parseFloat(a[2]))/100,Math.min(100,parseFloat(a[3]))/100,e);break;case"hsl":case"hsla":if(a=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:le("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const a=n[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(a,16),e);le("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ci){const i=pu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):le("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=is(t.r),this.g=is(t.g),this.b=is(t.b),this}copyLinearToSRGB(t){return this.r=sa(t.r),this.g=sa(t.g),this.b=sa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ci){return Ce.workingToColorSpace(Bi.copy(this),t),Math.round(_e(Bi.r*255,0,255))*65536+Math.round(_e(Bi.g*255,0,255))*256+Math.round(_e(Bi.b*255,0,255))}getHexString(t=Ci){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ce.workingColorSpace){Ce.workingToColorSpace(Bi.copy(this),e);const i=Bi.r,n=Bi.g,a=Bi.b,r=Math.max(i,n,a),o=Math.min(i,n,a);let l,c;const u=(o+r)/2;if(o===r)l=0,c=0;else{const h=r-o;switch(c=u<=.5?h/(r+o):h/(2-r-o),r){case i:l=(n-a)/h+(n<a?6:0);break;case n:l=(a-i)/h+2;break;case a:l=(i-n)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Ce.workingColorSpace){return Ce.workingToColorSpace(Bi.copy(this),e),t.r=Bi.r,t.g=Bi.g,t.b=Bi.b,t}getStyle(t=Ci){Ce.workingToColorSpace(Bi.copy(this),t);const e=Bi.r,i=Bi.g,n=Bi.b;return t!==Ci?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(rs),this.setHSL(rs.h+t,rs.s+e,rs.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(rs),t.getHSL(tr);const i=La(rs.h,tr.h,e),n=La(rs.s,tr.s,e),a=La(rs.l,tr.l,e);return this.setHSL(i,n,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,a=t.elements;return this.r=a[0]*e+a[3]*i+a[6]*n,this.g=a[1]*e+a[4]*i+a[7]*n,this.b=a[2]*e+a[5]*i+a[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Bi=new Yt;Yt.NAMES=pu;class Pf extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ns,this.environmentIntensity=1,this.environmentRotation=new ns,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Sn=new T,Zn=new T,xo=new T,$n=new T,zs=new T,Gs=new T,Dc=new T,Mo=new T,yo=new T,_o=new T,So=new ri,wo=new ri,bo=new ri;class mn{constructor(t=new T,e=new T,i=new T){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Sn.subVectors(t,e),n.cross(Sn);const a=n.lengthSq();return a>0?n.multiplyScalar(1/Math.sqrt(a)):n.set(0,0,0)}static getBarycoord(t,e,i,n,a){Sn.subVectors(n,e),Zn.subVectors(i,e),xo.subVectors(t,e);const r=Sn.dot(Sn),o=Sn.dot(Zn),l=Sn.dot(xo),c=Zn.dot(Zn),u=Zn.dot(xo),h=r*c-o*o;if(h===0)return a.set(0,0,0),null;const d=1/h,f=(c*l-o*u)*d,p=(r*u-o*l)*d;return a.set(1-f-p,p,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(t,e,i,n,a,r,o,l){return this.getBarycoord(t,e,i,n,$n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,$n.x),l.addScaledVector(r,$n.y),l.addScaledVector(o,$n.z),l)}static getInterpolatedAttribute(t,e,i,n,a,r){return So.setScalar(0),wo.setScalar(0),bo.setScalar(0),So.fromBufferAttribute(t,e),wo.fromBufferAttribute(t,i),bo.fromBufferAttribute(t,n),r.setScalar(0),r.addScaledVector(So,a.x),r.addScaledVector(wo,a.y),r.addScaledVector(bo,a.z),r}static isFrontFacing(t,e,i,n){return Sn.subVectors(i,e),Zn.subVectors(t,e),Sn.cross(Zn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Sn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Sn.cross(Zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return mn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return mn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,a){return mn.getInterpolation(t,this.a,this.b,this.c,e,i,n,a)}containsPoint(t){return mn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return mn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,a=this.c;let r,o;zs.subVectors(n,i),Gs.subVectors(a,i),Mo.subVectors(t,i);const l=zs.dot(Mo),c=Gs.dot(Mo);if(l<=0&&c<=0)return e.copy(i);yo.subVectors(t,n);const u=zs.dot(yo),h=Gs.dot(yo);if(u>=0&&h<=u)return e.copy(n);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return r=l/(l-u),e.copy(i).addScaledVector(zs,r);_o.subVectors(t,a);const f=zs.dot(_o),p=Gs.dot(_o);if(p>=0&&f<=p)return e.copy(a);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(Gs,o);const m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return Dc.subVectors(a,n),o=(h-u)/(h-u+(f-p)),e.copy(n).addScaledVector(Dc,o);const g=1/(m+x+d);return r=x*g,o=d*g,e.copy(i).addScaledVector(zs,r).addScaledVector(Gs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class ha{constructor(t=new T(1/0,1/0,1/0),e=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const a=i.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,o=a.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,wn):wn.fromBufferAttribute(a,r),wn.applyMatrix4(t.matrixWorld),this.expandByPoint(wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),er.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),er.copy(i.boundingBox)),er.applyMatrix4(t.matrixWorld),this.union(er)}const n=t.children;for(let a=0,r=n.length;a<r;a++)this.expandByObject(n[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,wn),wn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ga),ir.subVectors(this.max,ga),Hs.subVectors(t.a,ga),Vs.subVectors(t.b,ga),Ws.subVectors(t.c,ga),os.subVectors(Vs,Hs),ls.subVectors(Ws,Vs),As.subVectors(Hs,Ws);let e=[0,-os.z,os.y,0,-ls.z,ls.y,0,-As.z,As.y,os.z,0,-os.x,ls.z,0,-ls.x,As.z,0,-As.x,-os.y,os.x,0,-ls.y,ls.x,0,-As.y,As.x,0];return!Ao(e,Hs,Vs,Ws,ir)||(e=[1,0,0,0,1,0,0,0,1],!Ao(e,Hs,Vs,Ws,ir))?!1:(nr.crossVectors(os,ls),e=[nr.x,nr.y,nr.z],Ao(e,Hs,Vs,Ws,ir))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Kn=[new T,new T,new T,new T,new T,new T,new T,new T],wn=new T,er=new ha,Hs=new T,Vs=new T,Ws=new T,os=new T,ls=new T,As=new T,ga=new T,ir=new T,nr=new T,Ts=new T;function Ao(s,t,e,i,n){for(let a=0,r=s.length-3;a<=r;a+=3){Ts.fromArray(s,a);const o=n.x*Math.abs(Ts.x)+n.y*Math.abs(Ts.y)+n.z*Math.abs(Ts.z),l=t.dot(Ts),c=e.dot(Ts),u=i.dot(Ts);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const xi=new T,sr=new Pt;let Rf=0;class hi extends Is{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=hu,this.updateRanges=[],this.gpuType=On,this.version=0,this._normalizationScale=t!==void 0?Jr(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,a=this.itemSize;n<a;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)sr.fromBufferAttribute(this,e),sr.applyMatrix3(t),this.setXY(e,sr.x,sr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.applyMatrix3(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.applyMatrix4(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.applyNormalMatrix(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)xi.fromBufferAttribute(this,e),xi.transformDirection(t),this.setXYZ(e,xi.x,xi.y,xi.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,a){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),a=this._normalize(a)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Xl(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Yl(t,this.array)}}class mu extends hi{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class gu extends hi{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class We extends hi{constructor(t,e,i){super(new Float32Array(t),e,i)}}const Cf=new ha,va=new T,To=new T;class $l{constructor(t=new T,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Cf.setFromPoints(t).getCenter(i);let n=0;for(let a=0,r=t.length;a<r;a++)n=Math.max(n,i.distanceToSquared(t[a]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;va.subVectors(t,this.center);const e=va.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(va,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(To.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(va.copy(t.center).add(To)),this.expandByPoint(va.copy(t.center).sub(To))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Df=0;const un=new Ve,Eo=new sn,Xs=new T,ln=new ha,xa=new ha,Ri=new T;class yi extends Is{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Zd(t)?gu:mu)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const a=new ge().getNormalMatrix(t);i.applyNormalMatrix(a),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,i){return un.makeTranslation(t,e,i),this.applyMatrix4(un),this}scale(t,e,i){return un.makeScale(t,e,i),this.applyMatrix4(un),this}lookAt(t){return Eo.lookAt(t),Eo.updateMatrix(),this.applyMatrix4(Eo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,a=t.length;n<a;n++){const r=t[n];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new We(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const a=t[n];e.setXYZ(n,a.x,a.y,a.z||0)}t.length>e.count&&le("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ha);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){De("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const a=e[i];ln.setFromBufferAttribute(a),this.morphTargetsRelative?(Ri.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Ri),Ri.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Ri)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&De('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $l);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){De("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(t){const i=this.boundingSphere.center;if(ln.setFromBufferAttribute(t),e)for(let a=0,r=e.length;a<r;a++){const o=e[a];xa.setFromBufferAttribute(o),this.morphTargetsRelative?(Ri.addVectors(ln.min,xa.min),ln.expandByPoint(Ri),Ri.addVectors(ln.max,xa.max),ln.expandByPoint(Ri)):(ln.expandByPoint(xa.min),ln.expandByPoint(xa.max))}ln.getCenter(i);let n=0;for(let a=0,r=t.count;a<r;a++)Ri.fromBufferAttribute(t,a),n=Math.max(n,i.distanceToSquared(Ri));if(e)for(let a=0,r=e.length;a<r;a++){const o=e[a],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Ri.fromBufferAttribute(o,c),l&&(Xs.fromBufferAttribute(t,c),Ri.add(Xs)),n=Math.max(n,i.distanceToSquared(Ri))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&De('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){De("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,a=e.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new hi(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));const o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new T,l[I]=new T;const u=new T,h=new T,d=new T,f=new Pt,p=new Pt,x=new Pt,m=new T,g=new T;function y(I,D,U){c[I]=c[D]=c[U]=1,u.fromBufferAttribute(i,I),h.fromBufferAttribute(i,D),d.fromBufferAttribute(i,U),f.fromBufferAttribute(a,I),p.fromBufferAttribute(a,D),x.fromBufferAttribute(a,U),h.sub(u),d.sub(u),p.sub(f),x.sub(f);const F=1/(p.x*x.y-x.x*p.y);isFinite(F)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(F),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(F),o[I].add(m),o[D].add(m),o[U].add(m),l[I].add(g),l[D].add(g),l[U].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let I=0,D=_.length;I<D;++I){const U=_[I],F=U.start,N=U.count;for(let C=F,V=F+N;C<V;C+=3)y(t.getX(C+0),t.getX(C+1),t.getX(C+2))}const M=new T,A=new T,E=new T,v=new T;function w(I){E.fromBufferAttribute(n,I),v.copy(E);const D=o[I];M.copy(D),M.sub(E.multiplyScalar(E.dot(D))).normalize(),A.crossVectors(v,D);const F=A.dot(l[I])<0?-1:1;r.setXYZW(I,M.x,M.y,M.z,F)}for(let I=0,D=i.count;I<D;++I)c[I]&&w(I);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new hi(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const n=new T,a=new T,r=new T,o=new T,l=new T,c=new T,u=new T,h=new T;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);n.fromBufferAttribute(e,p),a.fromBufferAttribute(e,x),r.fromBufferAttribute(e,m),u.subVectors(r,a),h.subVectors(n,a),u.cross(h),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)n.fromBufferAttribute(e,d+0),a.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),u.subVectors(r,a),h.subVectors(n,a),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ri.fromBufferAttribute(t,e),Ri.normalize(),t.setXYZ(e,Ri.x,Ri.y,Ri.z)}toNonIndexed(){function t(o,l){const c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u);let f=0,p=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*u;for(let g=0;g<u;g++)d[p++]=c[f++]}return new hi(d,u,h)}if(this.index===null)return le("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new yi,i=this.index.array,n=this.attributes;for(const o in n){const l=n[o],c=t(l,i);e.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(t.data))}u.length>0&&(n[l]=u,a=!0)}a&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const n=t.attributes;for(const c in n){const u=n[c];this.setAttribute(c,u.clone(e))}const a=t.morphAttributes;for(const c in a){const u=[],h=a[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,u=r.length;c<u;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Lf{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=hu,this.updateRanges=[],this.version=0,this.uuid=ss()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,a=this.stride;n<a;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Lc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Lc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function Lc(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=ss()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const Xi=new T;class Zr{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?Jr(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.applyMatrix4(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.applyNormalMatrix(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Xi.fromBufferAttribute(this,e),Xi.transformDirection(t),this.setXYZ(e,Xi.x,Xi.y,Xi.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,a){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),a=this._normalize(a)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=a,this}clone(t){if(t===void 0){qr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[n+a])}return new hi(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Zr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){qr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[n+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Xl(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Yl(t,this.data.array)}}const Po=new T,If=new T,Ff=new ge;class ds{constructor(t=new T(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=Po.subVectors(i,e).cross(If.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const n=t.delta(Po),a=this.normal.dot(n);if(a===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/a;return i===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Ff.getNormalMatrix(t),n=this.coplanarPoint(Po).applyMatrix4(t),a=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let Nf=0;class Ya extends Is{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=ss(),this.name="",this.type="Material",this.blending=Ca,this.side=xs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vh,this.blendDst=Wh,this.blendEquation=ea,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Yt(0,0,0),this.blendAlpha=0,this.depthFunc=Ba,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=co,this.stencilZFail=co,this.stencilZPass=co,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){le(`Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){le(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(a=>a.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(e){const a=n(t.textures),r=n(t.images);a.length>0&&(i.textures=a),r.length>0&&(i.images=r)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Yt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ds().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Pt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Pt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let a=0;a!==n;++a)i[a]=e[a].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ea extends Ya{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Yt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ys;const Ma=new T,qs=new T,Zs=new T,$s=new Pt,ya=new Pt,vu=new Ve,ar=new T,_a=new T,rr=new T,Ic=new Pt,Ro=new Pt,Fc=new Pt;class or extends sn{constructor(t=new Ea){if(super(),this.isSprite=!0,this.type="Sprite",Ys===void 0){Ys=new yi;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Lf(e,5);Ys.setIndex([0,1,2,0,2,3]),Ys.setAttribute("position",new Zr(i,3,0,!1)),Ys.setAttribute("uv",new Zr(i,2,3,!1))}this.geometry=Ys,this.material=t,this.center=new Pt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&De('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),qs.setFromMatrixScale(this.matrixWorld),vu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Zs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&qs.multiplyScalar(-Zs.z);const i=this.material.rotation;let n,a;i!==0&&(a=Math.cos(i),n=Math.sin(i));const r=this.center;lr(ar.set(-.5,-.5,0),Zs,r,qs,n,a),lr(_a.set(.5,-.5,0),Zs,r,qs,n,a),lr(rr.set(.5,.5,0),Zs,r,qs,n,a),Ic.set(0,0),Ro.set(1,0),Fc.set(1,1);let o=t.ray.intersectTriangle(ar,_a,rr,!1,Ma);if(o===null&&(lr(_a.set(-.5,.5,0),Zs,r,qs,n,a),Ro.set(0,1),o=t.ray.intersectTriangle(ar,rr,_a,!1,Ma),o===null))return;const l=t.ray.origin.distanceTo(Ma);l<t.near||l>t.far||e.push({distance:l,point:Ma.clone(),uv:mn.getInterpolation(Ma,ar,_a,rr,Ic,Ro,Fc,new Pt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function lr(s,t,e,i,n,a){$s.subVectors(s,e).addScalar(.5).multiply(i),n!==void 0?(ya.x=a*$s.x-n*$s.y,ya.y=n*$s.x+a*$s.y):ya.copy($s),s.copy(t),s.x+=ya.x,s.y+=ya.y,s.applyMatrix4(vu)}const Jn=new T,Co=new T,cr=new T,hr=new T;class xu{constructor(t=new T,e=new T(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Jn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Jn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Jn.copy(this.origin).addScaledVector(this.direction,e),Jn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Co.copy(t).add(e).multiplyScalar(.5),cr.copy(e).sub(t).normalize(),hr.copy(this.origin).sub(Co);const a=t.distanceTo(e)*.5,r=-this.direction.dot(cr),o=hr.dot(this.direction),l=-hr.dot(cr),c=hr.lengthSq(),u=Math.abs(1-r*r);let h,d,f,p;if(u>0)if(h=r*l-o,d=r*o-l,p=a*u,h>=0)if(d>=-p)if(d<=p){const x=1/u;h*=x,d*=x,f=h*(h+r*d+2*o)+d*(r*h+d+2*l)+c}else d=a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;else d=-a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-r*a+o)),d=h>0?-a:Math.min(Math.max(-a,-l),a),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-a,-l),a),f=d*(d+2*l)+c):(h=Math.max(0,-(r*a+o)),d=h>0?a:Math.min(Math.max(-a,-l),a),f=-h*h+d*(d+2*l)+c);else d=r>0?-a:a,h=Math.max(0,-(r*d+o)),f=-h*h+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),n&&n.copy(Co).addScaledVector(cr,d),f}intersectSphere(t,e){if(t.radius<0)return null;Jn.subVectors(t.center,this.origin);const i=Jn.dot(this.direction),n=Jn.dot(Jn)-i*i,a=t.radius*t.radius;if(n>a)return null;const r=Math.sqrt(a-n),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,a,r,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),u>=0?(a=(t.min.y-d.y)*u,r=(t.max.y-d.y)*u):(a=(t.max.y-d.y)*u,r=(t.min.y-d.y)*u),i>r||a>n||((a>i||isNaN(i))&&(i=a),(r<n||isNaN(n))&&(n=r),h>=0?(o=(t.min.z-d.z)*h,l=(t.max.z-d.z)*h):(o=(t.max.z-d.z)*h,l=(t.min.z-d.z)*h),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Jn)!==null}intersectTriangle(t,e,i,n,a){const r=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,h=t.x-r.x,d=t.y-r.y,f=t.z-r.z,p=e.x-r.x,x=e.y-r.y,m=e.z-r.z,g=i.x-r.x,y=i.y-r.y,_=i.z-r.z,M=Math.abs(l),A=Math.abs(c),E=Math.abs(u);let v,w,I,D,U,F,N,C,V,$,B,K;if(M>=A&&M>=E?(I=l,F=h,V=p,K=g,l>=0?(v=c,w=u,D=d,U=f,N=x,C=m,$=y,B=_):(v=u,w=c,D=f,U=d,N=m,C=x,$=_,B=y)):A>=E?(I=c,F=d,V=x,K=y,c>=0?(v=u,w=l,D=f,U=h,N=m,C=p,$=_,B=g):(v=l,w=u,D=h,U=f,N=p,C=m,$=g,B=_)):(I=u,F=f,V=m,K=_,u>=0?(v=l,w=c,D=h,U=d,N=p,C=x,$=g,B=y):(v=c,w=l,D=d,U=h,N=x,C=p,$=y,B=g)),I===0)return null;const W=v/I,G=w/I,J=1/I,pt=D-W*F,Ht=U-G*F,Z=N-W*V,vt=C-G*V,St=$-W*K,Ft=B-G*K,bt=St*vt-Ft*Z,Wt=pt*Ft-Ht*St,Qt=Z*Ht-vt*pt;if(n){if(bt<0||Wt<0||Qt<0)return null}else if((bt<0||Wt<0||Qt<0)&&(bt>0||Wt>0||Qt>0))return null;const Bt=bt+Wt+Qt;if(Bt===0)return null;const fe=J*(bt*F+Wt*V+Qt*K);return(Bt>0?fe<0:fe>0)?null:this.at(fe/Bt,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class qt extends Ya{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Yt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ns,this.combine=Xh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Nc=new Ve,Es=new xu,ur=new $l,Uc=new T,dr=new T,fr=new T,pr=new T,Do=new T,mr=new T,kc=new T,gr=new T;class At extends sn{constructor(t=new yi,e=new qt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=n.length;a<r;a++){const o=n[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,a=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const o=this.morphTargetInfluences;if(a&&o){mr.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const u=o[l],h=a[l];u!==0&&(Do.fromBufferAttribute(h,t),r?mr.addScaledVector(Do,u):mr.addScaledVector(Do.sub(e),u))}e.add(mr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,n=this.material,a=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ur.copy(i.boundingSphere),ur.applyMatrix4(a),Es.copy(t.ray).recast(t.near),!(ur.containsPoint(Es.origin)===!1&&(Es.intersectSphere(ur,Uc)===null||Es.origin.distanceToSquared(Uc)>(t.far-t.near)**2))&&(Nc.copy(a).invert(),Es.copy(t.ray).applyMatrix4(Nc),!(i.boundingBox!==null&&Es.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Es)))}_computeIntersections(t,e,i){let n;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,u=a.attributes.uv1,h=a.attributes.normal,d=a.groups,f=a.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=r[m.materialIndex],y=Math.max(m.start,f.start),_=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,A=_;M<A;M+=3){const E=o.getX(M),v=o.getX(M+1),w=o.getX(M+2);n=vr(this,g,t,i,c,u,h,E,v,w),n&&(n.faceIndex=Math.floor(M/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const y=o.getX(m),_=o.getX(m+1),M=o.getX(m+2);n=vr(this,r,t,i,c,u,h,y,_,M),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(r))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=r[m.materialIndex],y=Math.max(m.start,f.start),_=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,A=_;M<A;M+=3){const E=M,v=M+1,w=M+2;n=vr(this,g,t,i,c,u,h,E,v,w),n&&(n.faceIndex=Math.floor(M/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const y=m,_=m+1,M=m+2;n=vr(this,r,t,i,c,u,h,y,_,M),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}}function Uf(s,t,e,i,n,a,r,o){let l;if(t.side===nn?l=i.intersectTriangle(r,a,n,!0,o):l=i.intersectTriangle(n,a,r,t.side===xs,o),l===null)return null;gr.copy(o),gr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(gr);return c<e.near||c>e.far?null:{distance:c,point:gr.clone(),object:s}}function vr(s,t,e,i,n,a,r,o,l,c){s.getVertexPosition(o,dr),s.getVertexPosition(l,fr),s.getVertexPosition(c,pr);const u=Uf(s,t,e,i,dr,fr,pr,kc);if(u){const h=new T;mn.getBarycoord(kc,dr,fr,pr,h),n&&(u.uv=mn.getInterpolatedAttribute(n,o,l,c,h,new Pt)),a&&(u.uv1=mn.getInterpolatedAttribute(a,o,l,c,h,new Pt)),r&&(u.normal=mn.getInterpolatedAttribute(r,o,l,c,h,new T),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new T,materialIndex:0};mn.getNormal(dr,fr,pr,d.normal),u.face=d,u.barycoord=h}return u}class kf extends Gi{constructor(t=null,e=1,i=1,n,a,r,o,l,c=Ui,u=Ui,h,d){super(null,r,o,l,c,u,n,a,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Ps=new $l,Of=new Pt(.5,.5),xr=new T;class $r{constructor(t=new ds,e=new ds,i=new ds,n=new ds,a=new ds,r=new ds){this.planes=[t,e,i,n,a,r]}set(t,e,i,n,a,r){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(a),o[5].copy(r),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Pn,i=!1){const n=this.planes,a=t.elements,r=a[0],o=a[1],l=a[2],c=a[3],u=a[4],h=a[5],d=a[6],f=a[7],p=a[8],x=a[9],m=a[10],g=a[11],y=a[12],_=a[13],M=a[14],A=a[15];if(n[0].setComponents(c-r,f-u,g-p,A-y).normalize(),n[1].setComponents(c+r,f+u,g+p,A+y).normalize(),n[2].setComponents(c+o,f+h,g+x,A+_).normalize(),n[3].setComponents(c-o,f-h,g-x,A-_).normalize(),i)n[4].setComponents(l,d,m,M).normalize(),n[5].setComponents(c-l,f-d,g-m,A-M).normalize();else if(n[4].setComponents(c-l,f-d,g-m,A-M).normalize(),e===Pn)n[5].setComponents(c+l,f+d,g+m,A+M).normalize();else if(e===Xr)n[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ps.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(t){Ps.center.set(0,0,0);const e=Of.distanceTo(t.center);return Ps.radius=.7071067811865476+e,Ps.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(xr.x=n.normal.x>0?t.max.x:t.min.x,xr.y=n.normal.y>0?t.max.y:t.min.y,xr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(xr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Oc=new Ve;class Kl{constructor(){this.coordinateSystem=Pn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){const a=e[n];Oc.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),i[n]===void 0&&(i[n]=new $r),i[n].setFromProjectionMatrix(Oc,a.coordinateSystem,a.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new $r),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new Kl().copy(this)}}class Mu extends Gi{constructor(t=[],e=aa,i,n,a,r,o,l,c,u){super(t,e,i,n,a,r,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class qa extends Gi{constructor(t,e,i,n,a,r,o,l,c){super(t,e,i,n,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class oa extends Gi{constructor(t,e,i=Gn,n,a,r,o=Ui,l=Ui,c,u=Ms,h=1){if(u!==Ms&&u!==gs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:h};super(d,n,a,r,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ql(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class yu extends oa{constructor(t,e=Gn,i=aa,n,a,r=Ui,o=Ui,l,c=Ms){const u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,i,n,a,r,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class _u extends Gi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class gn extends yi{constructor(t=1,e=1,i=1,n=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:a,depthSegments:r};const o=this;n=Math.floor(n),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],u=[],h=[];let d=0,f=0;p("z","y","x",-1,-1,i,e,t,r,a,0),p("z","y","x",1,-1,i,e,-t,r,a,1),p("x","z","y",1,1,t,i,e,n,r,2),p("x","z","y",1,-1,t,i,-e,n,r,3),p("x","y","z",1,-1,t,e,i,n,a,4),p("x","y","z",-1,-1,t,e,-i,n,a,5),this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(u,3)),this.setAttribute("uv",new We(h,2));function p(x,m,g,y,_,M,A,E,v,w,I){const D=M/v,U=A/w,F=M/2,N=A/2,C=E/2,V=v+1,$=w+1;let B=0,K=0;const W=new T;for(let G=0;G<$;G++){const J=G*U-N;for(let pt=0;pt<V;pt++){const Ht=pt*D-F;W[x]=Ht*y,W[m]=J*_,W[g]=C,c.push(W.x,W.y,W.z),W[x]=0,W[m]=0,W[g]=E>0?1:-1,u.push(W.x,W.y,W.z),h.push(pt/v),h.push(1-G/w),B+=1}}for(let G=0;G<w;G++)for(let J=0;J<v;J++){const pt=d+J+V*G,Ht=d+J+V*(G+1),Z=d+(J+1)+V*(G+1),vt=d+(J+1)+V*G;l.push(pt,Ht,vt),l.push(Ht,Z,vt),K+=6}o.addGroup(f,K,I),f+=K,d+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class vs extends yi{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const a=[],r=[],o=[],l=[],c=new T,u=new Pt;r.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){const f=i+h/e*n;c.x=t*Math.cos(f),c.y=t*Math.sin(f),r.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(r[d]/t+1)/2,u.y=(r[d+1]/t+1)/2,l.push(u.x,u.y)}for(let h=1;h<=e;h++)a.push(h,h+1,0);this.setIndex(a),this.setAttribute("position",new We(r,3)),this.setAttribute("normal",new We(o,3)),this.setAttribute("uv",new We(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Mi extends yi{constructor(t=1,e=1,i=1,n=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;n=Math.floor(n),a=Math.floor(a);const u=[],h=[],d=[],f=[];let p=0;const x=[],m=i/2;let g=0;y(),r===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(u),this.setAttribute("position",new We(h,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function y(){const M=new T,A=new T;let E=0;const v=(e-t)/i;for(let w=0;w<=a;w++){const I=[],D=w/a,U=D*(e-t)+t;for(let F=0;F<=n;F++){const N=F/n,C=N*l+o,V=Math.sin(C),$=Math.cos(C);A.x=U*V,A.y=-D*i+m,A.z=U*$,h.push(A.x,A.y,A.z),M.set(V,v,$).normalize(),d.push(M.x,M.y,M.z),f.push(N,1-D),I.push(p++)}x.push(I)}for(let w=0;w<n;w++)for(let I=0;I<a;I++){const D=x[I][w],U=x[I+1][w],F=x[I+1][w+1],N=x[I][w+1];(t>0||I!==0)&&(u.push(D,U,N),E+=3),(e>0||I!==a-1)&&(u.push(U,F,N),E+=3)}c.addGroup(g,E,0),g+=E}function _(M){const A=p,E=new Pt,v=new T;let w=0;const I=M===!0?t:e,D=M===!0?1:-1;for(let F=1;F<=n;F++)h.push(0,m*D,0),d.push(0,D,0),f.push(.5,.5),p++;const U=p;for(let F=0;F<=n;F++){const C=F/n*l+o,V=Math.cos(C),$=Math.sin(C);v.x=I*$,v.y=m*D,v.z=I*V,h.push(v.x,v.y,v.z),d.push(0,D,0),E.x=V*.5+.5,E.y=$*.5*D+.5,f.push(E.x,E.y),p++}for(let F=0;F<n;F++){const N=A+F,C=U+F;M===!0?u.push(C,C+1,N):u.push(C+1,C,N),w+=3}c.addGroup(g,w,M===!0?1:2),g+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Jl extends Mi{constructor(t=1,e=1,i=32,n=1,a=!1,r=0,o=Math.PI*2){super(0,t,e,i,n,a,r,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(t){return new Jl(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Wn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){le("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,n=this.getPoint(0),a=0;e.push(0);for(let r=1;r<=t;r++)i=this.getPoint(r/t),a+=i.distanceTo(n),e.push(a),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let n=0;const a=i.length;let r;e?r=e:r=t*i[a-1];let o=0,l=a-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-r,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===r)return n/(a-1);const u=i[n],d=i[n+1]-u,f=(r-u)/d;return(n+f)/(a-1)}getTangent(t,e){let n=t-1e-4,a=t+1e-4;n<0&&(n=0),a>1&&(a=1);const r=this.getPoint(n),o=this.getPoint(a),l=e||(r.isVector2?new Pt:new T);return l.copy(o).sub(r).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new T,n=[],a=[],r=[],o=new T,l=new Ve;for(let f=0;f<=t;f++){const p=f/t;n[f]=this.getTangentAt(p,new T)}a[0]=new T,r[0]=new T;let c=Number.MAX_VALUE;const u=Math.abs(n[0].x),h=Math.abs(n[0].y),d=Math.abs(n[0].z);u<=c&&(c=u,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),a[0].crossVectors(n[0],o),r[0].crossVectors(n[0],a[0]);for(let f=1;f<=t;f++){if(a[f]=a[f-1].clone(),r[f]=r[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(_e(n[f-1].dot(n[f]),-1,1));a[f].applyMatrix4(l.makeRotationAxis(o,p))}r[f].crossVectors(n[f],a[f])}if(e===!0){let f=Math.acos(_e(a[0].dot(a[t]),-1,1));f/=t,n[0].dot(o.crossVectors(a[0],a[t]))>0&&(f=-f);for(let p=1;p<=t;p++)a[p].applyMatrix4(l.makeRotationAxis(n[p],f*p)),r[p].crossVectors(n[p],a[p])}return{tangents:n,normals:a,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Ql extends Wn{constructor(t=0,e=0,i=1,n=1,a=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=a,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Pt){const i=e,n=Math.PI*2;let a=this.aEndAngle-this.aStartAngle;const r=Math.abs(a)<Number.EPSILON;for(;a<0;)a+=n;for(;a>n;)a-=n;a<Number.EPSILON&&(r?a=0:a=n),this.aClockwise===!0&&!r&&(a===n?a=-n:a=a-n);const o=this.aStartAngle+t*a;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Bf extends Ql{constructor(t,e,i,n,a,r){super(t,e,i,i,n,a,r),this.isArcCurve=!0,this.type="ArcCurve"}}function jl(){let s=0,t=0,e=0,i=0;function n(a,r,o,l){s=a,t=o,e=-3*a+3*r-2*o-l,i=2*a-2*r+o+l}return{initCatmullRom:function(a,r,o,l,c){n(r,o,c*(o-a),c*(l-r))},initNonuniformCatmullRom:function(a,r,o,l,c,u,h){let d=(r-a)/c-(o-a)/(c+u)+(o-r)/u,f=(o-r)/u-(l-r)/(u+h)+(l-o)/h;d*=u,f*=u,n(r,o,d,f)},calc:function(a){const r=a*a,o=r*a;return s+t*a+e*r+i*o}}}const Bc=new T,zc=new T,Lo=new jl,Io=new jl,Fo=new jl;class bn extends Wn{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new T){const i=e,n=this.points,a=n.length,r=(a-(this.closed?0:1))*t;let o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/a)+1)*a:l===0&&o===a-1&&(o=a-2,l=1);let c,u;this.closed||o>0?c=n[(o-1)%a]:(zc.subVectors(n[0],n[1]).add(n[0]),c=zc);const h=n[o%a],d=n[(o+1)%a];if(this.closed||o+2<a?u=n[(o+2)%a]:(Bc.subVectors(n[a-1],n[a-2]).add(n[a-1]),u=Bc),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),Lo.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,p,x,m),Io.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,p,x,m),Fo.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,p,x,m)}else this.curveType==="catmullrom"&&(Lo.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),Io.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Fo.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return i.set(Lo.calc(l),Io.calc(l),Fo.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new T().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Gc(s,t,e,i,n){const a=(i-t)*.5,r=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+a+r)*l+(-3*e+3*i-2*a-r)*o+a*s+e}function zf(s,t){const e=1-s;return e*e*t}function Gf(s,t){return 2*(1-s)*s*t}function Hf(s,t){return s*s*t}function Ia(s,t,e,i){return zf(s,t)+Gf(s,e)+Hf(s,i)}function Vf(s,t){const e=1-s;return e*e*e*t}function Wf(s,t){const e=1-s;return 3*e*e*s*t}function Xf(s,t){return 3*(1-s)*s*s*t}function Yf(s,t){return s*s*s*t}function Fa(s,t,e,i,n){return Vf(s,t)+Wf(s,e)+Xf(s,i)+Yf(s,n)}class Su extends Wn{constructor(t=new Pt,e=new Pt,i=new Pt,n=new Pt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new Pt){const i=e,n=this.v0,a=this.v1,r=this.v2,o=this.v3;return i.set(Fa(t,n.x,a.x,r.x,o.x),Fa(t,n.y,a.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class qf extends Wn{constructor(t=new T,e=new T,i=new T,n=new T){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new T){const i=e,n=this.v0,a=this.v1,r=this.v2,o=this.v3;return i.set(Fa(t,n.x,a.x,r.x,o.x),Fa(t,n.y,a.y,r.y,o.y),Fa(t,n.z,a.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class wu extends Wn{constructor(t=new Pt,e=new Pt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Pt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Pt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Zf extends Wn{constructor(t=new T,e=new T){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new T){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new T){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bu extends Wn{constructor(t=new Pt,e=new Pt,i=new Pt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Pt){const i=e,n=this.v0,a=this.v1,r=this.v2;return i.set(Ia(t,n.x,a.x,r.x),Ia(t,n.y,a.y,r.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Au extends Wn{constructor(t=new T,e=new T,i=new T){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new T){const i=e,n=this.v0,a=this.v1,r=this.v2;return i.set(Ia(t,n.x,a.x,r.x),Ia(t,n.y,a.y,r.y),Ia(t,n.z,a.z,r.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class tc extends Wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Pt){const i=e,n=this.points,a=(n.length-1)*t,r=Math.floor(a),o=a-r,l=n[r===0?r:r-1],c=n[r],u=n[r>n.length-2?n.length-1:r+1],h=n[r>n.length-3?n.length-1:r+2];return i.set(Gc(o,l.x,c.x,u.x,h.x),Gc(o,l.y,c.y,u.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new Pt().fromArray(n))}return this}}var Cl=Object.freeze({__proto__:null,ArcCurve:Bf,CatmullRomCurve3:bn,CubicBezierCurve:Su,CubicBezierCurve3:qf,EllipseCurve:Ql,LineCurve:wu,LineCurve3:Zf,QuadraticBezierCurve:bu,QuadraticBezierCurve3:Au,SplineCurve:tc});class $f extends Wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Cl[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),n=this.getCurveLengths();let a=0;for(;a<n.length;){if(n[a]>=i){const r=n[a]-i,o=this.curves[a],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,e)}a++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let n=0,a=this.curves;n<a.length;n++){const r=a[n],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(new Cl[n.type]().fromJSON(n))}return this.cacheLengths=null,this}}class Hc extends $f{constructor(t){super(),this.type="Path",this.currentPoint=new Pt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new wu(this.currentPoint.clone(),new Pt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){const a=new bu(this.currentPoint.clone(),new Pt(t,e),new Pt(i,n));return this.curves.push(a),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,a,r){const o=new Su(this.currentPoint.clone(),new Pt(t,e),new Pt(i,n),new Pt(a,r));return this.curves.push(o),this.currentPoint.set(a,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new tc(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,a,r){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,a,r),this}absarc(t,e,i,n,a,r){return this.absellipse(t,e,i,i,n,a,r),this}ellipse(t,e,i,n,a,r,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,i,n,a,r,o,l),this}absellipse(t,e,i,n,a,r,o,l){const c=new Ql(t,e,i,n,a,r,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Rs extends Hc{constructor(t){super(t),this.uuid=ss(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(new Hc().fromJSON(n))}return this}}function Kf(s,t,e=2){const i=t&&t.length,n=i?t[0]*e:s.length;let a=Tu(s,0,n,e,!0);const r=[];if(!a||a.next===a.prev)return r;let o,l,c;if(i&&(a=ep(s,t,a,e)),s.length>80*e){o=s[0],l=s[1];let u=o,h=l;for(let d=e;d<n;d+=e){const f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>u&&(u=f),p>h&&(h=p)}c=Math.max(u-o,h-l),c=c!==0?32767/c:0}return Va(a,r,e,o,l,c,0),r}function Tu(s,t,e,i,n){let a;if(n===dp(s,t,e,i)>0)for(let r=t;r<e;r+=i)a=Vc(r/i|0,s[r],s[r+1],a);else for(let r=e-i;r>=t;r-=i)a=Vc(r/i|0,s[r],s[r+1],a);return a&&la(a,a.next)&&(Xa(a),a=a.next),a}function Ls(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(la(e,e.next)||ui(e.prev,e,e.next)===0)){if(Xa(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Va(s,t,e,i,n,a,r){if(!s)return;!r&&a&&rp(s,i,n,a);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(a?Qf(s,i,n,a):Jf(s)){t.push(l.i,s.i,c.i),Xa(s),s=c.next,o=c.next;continue}if(s=c,s===o){r?r===1?(s=jf(Ls(s),t),Va(s,t,e,i,n,a,2)):r===2&&tp(s,t,e,i,n,a):Va(Ls(s),t,e,i,n,a,1);break}}}function Jf(s){const t=s.prev,e=s,i=s.next;if(ui(t,e,i)>=0)return!1;const n=t.x,a=e.x,r=i.x,o=t.y,l=e.y,c=i.y,u=Math.min(n,a,r),h=Math.min(o,l,c),d=Math.max(n,a,r),f=Math.max(o,l,c);let p=i.next;for(;p!==t;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&Pa(n,o,a,l,r,c,p.x,p.y)&&ui(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Qf(s,t,e,i){const n=s.prev,a=s,r=s.next;if(ui(n,a,r)>=0)return!1;const o=n.x,l=a.x,c=r.x,u=n.y,h=a.y,d=r.y,f=Math.min(o,l,c),p=Math.min(u,h,d),x=Math.max(o,l,c),m=Math.max(u,h,d),g=Dl(f,p,t,e,i),y=Dl(x,m,t,e,i);let _=s.prevZ,M=s.nextZ;for(;_&&_.z>=g&&M&&M.z<=y;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==n&&_!==r&&Pa(o,u,l,h,c,d,_.x,_.y)&&ui(_.prev,_,_.next)>=0||(_=_.prevZ,M.x>=f&&M.x<=x&&M.y>=p&&M.y<=m&&M!==n&&M!==r&&Pa(o,u,l,h,c,d,M.x,M.y)&&ui(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;_&&_.z>=g;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==n&&_!==r&&Pa(o,u,l,h,c,d,_.x,_.y)&&ui(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;M&&M.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=m&&M!==n&&M!==r&&Pa(o,u,l,h,c,d,M.x,M.y)&&ui(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function jf(s,t){let e=s;do{const i=e.prev,n=e.next.next;!la(i,n)&&Pu(i,e,e.next,n)&&Wa(i,n)&&Wa(n,i)&&(t.push(i.i,e.i,n.i),Xa(e),Xa(e.next),e=s=n),e=e.next}while(e!==s);return Ls(e)}function tp(s,t,e,i,n,a){let r=s;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&cp(r,o)){let l=Ru(r,o);r=Ls(r,r.next),l=Ls(l,l.next),Va(r,t,e,i,n,a,0),Va(l,t,e,i,n,a,0);return}o=o.next}r=r.next}while(r!==s)}function ep(s,t,e,i){const n=[];for(let a=0,r=t.length;a<r;a++){const o=t[a]*i,l=a<r-1?t[a+1]*i:s.length,c=Tu(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(lp(c))}n.sort(ip);for(let a=0;a<n.length;a++)e=np(n[a],e);return e}function ip(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function np(s,t){const e=sp(s,t);if(!e)return t;const i=Ru(e,s);return Ls(i,i.next),Ls(e,e.next)}function sp(s,t){let e=t;const i=s.x,n=s.y;let a=-1/0,r;if(la(s,e))return e;do{if(la(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){const h=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=i&&h>a&&(a=h,r=e.x<e.next.x?e:e.next,h===i))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,l=r.x,c=r.y;let u=1/0;e=r;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Eu(n<c?i:a,n,l,c,n<c?a:i,n,e.x,e.y)){const h=Math.abs(n-e.y)/(i-e.x);Wa(e,s)&&(h<u||h===u&&(e.x>r.x||e.x===r.x&&ap(r,e)))&&(r=e,u=h)}e=e.next}while(e!==o);return r}function ap(s,t){return ui(s.prev,s,t.prev)<0&&ui(t.next,s,s.next)<0}function rp(s,t,e,i){let n=s;do n.z===0&&(n.z=Dl(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,op(n)}function op(s){let t,e=1;do{let i=s,n;s=null;let a=null;for(t=0;i;){t++;let r=i,o=0;for(let c=0;c<e&&(o++,r=r.nextZ,!!r);c++);let l=e;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||i.z<=r.z)?(n=i,i=i.nextZ,o--):(n=r,r=r.nextZ,l--),a?a.nextZ=n:s=n,n.prevZ=a,a=n;i=r}a.nextZ=null,e*=2}while(t>1);return s}function Dl(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function lp(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Eu(s,t,e,i,n,a,r,o){return(n-r)*(t-o)>=(s-r)*(a-o)&&(s-r)*(i-o)>=(e-r)*(t-o)&&(e-r)*(a-o)>=(n-r)*(i-o)}function Pa(s,t,e,i,n,a,r,o){return!(s===r&&t===o)&&Eu(s,t,e,i,n,a,r,o)}function cp(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!hp(s,t)&&(Wa(s,t)&&Wa(t,s)&&up(s,t)&&(ui(s.prev,s,t.prev)||ui(s,t.prev,t))||la(s,t)&&ui(s.prev,s,s.next)>0&&ui(t.prev,t,t.next)>0)}function ui(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function la(s,t){return s.x===t.x&&s.y===t.y}function Pu(s,t,e,i){const n=yr(ui(s,t,e)),a=yr(ui(s,t,i)),r=yr(ui(e,i,s)),o=yr(ui(e,i,t));return!!(n!==a&&r!==o||n===0&&Mr(s,e,t)||a===0&&Mr(s,i,t)||r===0&&Mr(e,s,i)||o===0&&Mr(e,t,i))}function Mr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function yr(s){return s>0?1:s<0?-1:0}function hp(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Pu(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Wa(s,t){return ui(s.prev,s,s.next)<0?ui(s,t,s.next)>=0&&ui(s,s.prev,t)>=0:ui(s,t,s.prev)<0||ui(s,s.next,t)<0}function up(s,t){let e=s,i=!1;const n=(s.x+t.x)/2,a=(s.y+t.y)/2;do e.y>a!=e.next.y>a&&e.next.y!==e.y&&n<(e.next.x-e.x)*(a-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Ru(s,t){const e=Ll(s.i,s.x,s.y),i=Ll(t.i,t.x,t.y),n=s.next,a=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,a.next=i,i.prev=a,i}function Vc(s,t,e,i){const n=Ll(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Xa(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Ll(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function dp(s,t,e,i){let n=0;for(let a=t,r=e-i;a<e;a+=i)n+=(s[r]-s[a])*(s[a+1]+s[r+1]),r=a;return n}class fp{static triangulate(t,e,i=2){return Kf(t,e,i)}}class Na{static area(t){const e=t.length;let i=0;for(let n=e-1,a=0;a<e;n=a++)i+=t[n].x*t[a].y-t[a].x*t[n].y;return i*.5}static isClockWise(t){return Na.area(t)<0}static triangulateShape(t,e){const i=[],n=[],a=[];Wc(t),Xc(i,t);let r=t.length;e.forEach(Wc);for(let l=0;l<e.length;l++)n.push(r),r+=e[l].length,Xc(i,e[l]);const o=fp.triangulate(i,n);for(let l=0;l<o.length;l+=3)a.push(o.slice(l,l+3));return a}}function Wc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Xc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Ua extends yi{constructor(t=[new Pt(0,-.5),new Pt(.5,0),new Pt(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=_e(n,0,Math.PI*2);const a=[],r=[],o=[],l=[],c=[],u=1/e,h=new T,d=new Pt,f=new T,p=new T,x=new T;let m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,f.x=g*1,f.y=-m,f.z=g*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let y=0;y<=e;y++){const _=i+y*u*n,M=Math.sin(_),A=Math.cos(_);for(let E=0;E<=t.length-1;E++){h.x=t[E].x*M,h.y=t[E].y,h.z=t[E].x*A,r.push(h.x,h.y,h.z),d.x=y/e,d.y=E/(t.length-1),o.push(d.x,d.y);const v=l[3*E+0]*M,w=l[3*E+1],I=l[3*E+0]*A;c.push(v,w,I)}}for(let y=0;y<e;y++)for(let _=0;_<t.length-1;_++){const M=_+y*t.length,A=M,E=M+t.length,v=M+t.length+1,w=M+1;a.push(A,E,w),a.push(v,w,E)}this.setIndex(a),this.setAttribute("position",new We(r,3)),this.setAttribute("uv",new We(o,2)),this.setAttribute("normal",new We(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ua(t.points,t.segments,t.phiStart,t.phiLength)}}class jn extends yi{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const a=t/2,r=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,u=l+1,h=t/o,d=e/l,f=[],p=[],x=[],m=[];for(let g=0;g<u;g++){const y=g*d-r;for(let _=0;_<c;_++){const M=_*h-a;p.push(M,-y,0),x.push(0,0,1),m.push(_/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){const _=y+c*g,M=y+c*(g+1),A=y+1+c*(g+1),E=y+1+c*g;f.push(_,M,E),f.push(M,A,E)}this.setIndex(f),this.setAttribute("position",new We(p,3)),this.setAttribute("normal",new We(x,3)),this.setAttribute("uv",new We(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jn(t.width,t.height,t.widthSegments,t.heightSegments)}}class fs extends yi{constructor(t=new Rs([new Pt(0,.5),new Pt(-.5,-.5),new Pt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],n=[],a=[],r=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new We(n,3)),this.setAttribute("normal",new We(a,3)),this.setAttribute("uv",new We(r,2));function c(u){const h=n.length/3,d=u.extractPoints(e);let f=d.shape;const p=d.holes;Na.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const y=p[m];Na.isClockWise(y)===!0&&(p[m]=y.reverse())}const x=Na.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const y=p[m];f=f.concat(y)}for(let m=0,g=f.length;m<g;m++){const y=f[m];n.push(y.x,y.y,0),a.push(0,0,1),r.push(y.x,y.y)}for(let m=0,g=x.length;m<g;m++){const y=x[m],_=y[0]+h,M=y[1]+h,A=y[2]+h;i.push(_,M,A),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return pp(e,t)}static fromJSON(t,e){const i=[];for(let n=0,a=t.shapes.length;n<a;n++){const r=e[t.shapes[n]];i.push(r)}return new fs(i,t.curveSegments)}}function pp(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){const n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}class Ne extends yi{constructor(t=1,e=32,i=16,n=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:a,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(r+o,Math.PI);let c=0;const u=[],h=new T,d=new T,f=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const y=[],_=g/i,M=r+_*o,A=t*Math.cos(M),E=Math.sqrt(t*t-A*A);let v=0;g===0&&r===0?v=.5/e:g===i&&l===Math.PI&&(v=-.5/e);for(let w=0;w<=e;w++){const I=w/e,D=n+I*a;h.x=-E*Math.cos(D),h.y=A,h.z=E*Math.sin(D),p.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),m.push(I+v,1-_),y.push(c++)}u.push(y)}for(let g=0;g<i;g++)for(let y=0;y<e;y++){const _=u[g][y+1],M=u[g][y],A=u[g+1][y],E=u[g+1][y+1];(g!==0||r>0)&&f.push(_,M,E),(g!==i-1||l<Math.PI)&&f.push(M,A,E)}this.setIndex(f),this.setAttribute("position",new We(p,3)),this.setAttribute("normal",new We(x,3)),this.setAttribute("uv",new We(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ne(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Tn extends yi{constructor(t=1,e=.4,i=12,n=48,a=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:a,thetaStart:r,thetaLength:o},i=Math.floor(i),n=Math.floor(n);const l=[],c=[],u=[],h=[],d=new T,f=new T,p=new T;for(let x=0;x<=i;x++){const m=r+x/i*o;for(let g=0;g<=n;g++){const y=g/n*a;f.x=(t+e*Math.cos(m))*Math.cos(y),f.y=(t+e*Math.cos(m))*Math.sin(y),f.z=e*Math.sin(m),c.push(f.x,f.y,f.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),p.subVectors(f,d).normalize(),u.push(p.x,p.y,p.z),h.push(g/n),h.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=n;m++){const g=(n+1)*x+m-1,y=(n+1)*(x-1)+m-1,_=(n+1)*(x-1)+m,M=(n+1)*x+m;l.push(g,y,M),l.push(y,_,M)}this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(u,3)),this.setAttribute("uv",new We(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tn(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Cs extends yi{constructor(t=new Au(new T(-1,-1,0),new T(-1,1,0),new T(1,1,0)),e=64,i=1,n=8,a=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:a};const r=t.computeFrenetFrames(e,a);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const o=new T,l=new T,c=new Pt;let u=new T;const h=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new We(h,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function x(){for(let _=0;_<e;_++)m(_);m(a===!1?e:0),y(),g()}function m(_){u=t.getPointAt(_/e,u);const M=r.normals[_],A=r.binormals[_];for(let E=0;E<=n;E++){const v=E/n*Math.PI*2,w=Math.sin(v),I=-Math.cos(v);l.x=I*M.x+w*A.x,l.y=I*M.y+w*A.y,l.z=I*M.z+w*A.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=u.x+i*l.x,o.y=u.y+i*l.y,o.z=u.z+i*l.z,h.push(o.x,o.y,o.z)}}function g(){for(let _=1;_<=e;_++)for(let M=1;M<=n;M++){const A=(n+1)*(_-1)+(M-1),E=(n+1)*_+(M-1),v=(n+1)*_+M,w=(n+1)*(_-1)+M;p.push(A,E,w),p.push(E,v,w)}}function y(){for(let _=0;_<=e;_++)for(let M=0;M<=n;M++)c.x=_/e,c.y=M/n,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Cs(new Cl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function ca(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];if(Yc(n))n.isRenderTargetTexture?(le("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Yc(n[0])){const a=[];for(let r=0,o=n.length;r<o;r++)a[r]=n[r].clone();t[e][i]=a}else t[e][i]=n.slice();else t[e][i]=n}}return t}function qi(s){const t={};for(let e=0;e<s.length;e++){const i=ca(s[e]);for(const n in i)t[n]=i[n]}return t}function Yc(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function mp(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Cu(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ce.workingColorSpace}const gp={clone:ca,merge:qi};var vp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Vn extends Ya{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vp,this.fragmentShader=xp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ca(t.uniforms),this.uniformsGroups=mp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const r=this.uniforms[n].value;r&&r.isTexture?e.uniforms[n]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[n]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[n]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[n]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[n]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[n]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[n]={type:"m4",value:r.toArray()}:e.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Yt().setHex(n.value);break;case"v2":this.uniforms[i].value=new Pt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new T().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ri().fromArray(n.value);break;case"m3":this.uniforms[i].value=new ge().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Ve().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Mp extends Vn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class yp extends Ya{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _p extends Ya{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const _r=new T,Sr=new fn,In=new T;class Du extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ve,this.projectionMatrix=new Ve,this.projectionMatrixInverse=new Ve,this.coordinateSystem=Pn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(_r,Sr,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_r,Sr,In.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(_r,Sr,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_r,Sr,In.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const cs=new T,qc=new Pt,Zc=new Pt;class En extends Du{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ha*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Da*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ha*2*Math.atan(Math.tan(Da*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){cs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(cs.x,cs.y).multiplyScalar(-t/cs.z),cs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(cs.x,cs.y).multiplyScalar(-t/cs.z)}getViewSize(t,e){return this.getViewBounds(t,qc,Zc),e.subVectors(Zc,qc)}setViewOffset(t,e,i,n,a,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Da*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,a=-.5*n;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*n/l,e-=r.offsetY*i/c,n*=r.width/l,i*=r.height/c}const o=this.filmOffset;o!==0&&(a+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Sp extends Du{constructor(t=-1,e=1,i=1,n=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let a=i-t,r=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ks=-90,Js=1;class Il extends sn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new En(Ks,Js,t,e);n.layers=this.layers,this.add(n);const a=new En(Ks,Js,t,e);a.layers=this.layers,this.add(a);const r=new En(Ks,Js,t,e);r.layers=this.layers,this.add(r);const o=new En(Ks,Js,t,e);o.layers=this.layers,this.add(o);const l=new En(Ks,Js,t,e);l.layers=this.layers,this.add(l);const c=new En(Ks,Js,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,a,r,o,l]=e;for(const c of e)this.remove(c);if(t===Pn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class wp extends En{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const $c=new Ve;class bp{constructor(t,e,i=0,n=1/0){this.ray=new xu(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Zl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):De("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return $c.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4($c),this}intersectObject(t,e=!0,i=[]){return Fl(t,this,i,e),i.sort(Kc),i}intersectObjects(t,e=!0,i=[]){for(let n=0,a=t.length;n<a;n++)Fl(t[n],this,i,e);return i.sort(Kc),i}}function Kc(s,t){return s.distance-t.distance}function Fl(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const a=s.children;for(let r=0,o=a.length;r<o;r++)Fl(a[r],t,e,!0)}}function Jc(s,t,e,i){const n=Ap(i);switch(e){case su:return s*t;case ru:return s*t/n.components*n.byteLength;case Gl:return s*t/n.components*n.byteLength;case Ds:return s*t*2/n.components*n.byteLength;case Hl:return s*t*2/n.components*n.byteLength;case au:return s*t*3/n.components*n.byteLength;case Bn:return s*t*4/n.components*n.byteLength;case Vl:return s*t*4/n.components*n.byteLength;case Lr:case Ir:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Fr:case Nr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case el:case nl:return Math.max(s,16)*Math.max(t,8)/4;case tl:case il:return Math.max(s,8)*Math.max(t,8)/2;case sl:case al:case ol:case ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case rl:case Gr:case cl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case hl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ul:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case dl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case fl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case pl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ml:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case gl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case vl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case xl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Ml:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case yl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case _l:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Sl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case wl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case bl:case Al:case Tl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case El:case Pl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Hr:case Rl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ap(s){switch(s){case pn:case tu:return{byteLength:1,components:1};case Ga:case eu:case Hn:return{byteLength:2,components:1};case Bl:case zl:return{byteLength:2,components:4};case Gn:case Ol:case On:return{byteLength:4,components:1};case iu:case nu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:kl}}));typeof window<"u"&&(window.__THREE__?le("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=kl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Lu(){let s=null,t=!1,e=null,i=null;function n(a,r){i=s.requestAnimationFrame(n),e(a,r)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(a){e=a},setContext:function(a){s=a}}}function Tp(s){const t=new WeakMap;function e(o,l){const c=o.array,u=o.usage,h=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){const u=l.array,h=l.updateRanges;if(s.bindBuffer(c,o),h.length===0)s.bufferSubData(c,0,u);else{h.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<h.length;f++){const p=h[d],x=h[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,p=h.length;f<p;f++){const x=h[f];s.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:a,update:r}}var Ep=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pp=`#ifdef USE_ALPHAHASH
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
#endif`,Rp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ip=`#ifdef USE_AOMAP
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
#endif`,Fp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Np=`#ifdef USE_BATCHING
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
#endif`,Up=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,kp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Op=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,zp=`#ifdef USE_IRIDESCENCE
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
#endif`,Gp=`#ifdef USE_BUMPMAP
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
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,qp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Zp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,$p=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Kp=`#define PI 3.141592653589793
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
} // validated`,Jp=`vec3 transformedNormal = objectNormal;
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
#endif`,Qp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,t0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,e0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,i0="gl_FragColor = linearToOutputTexel( gl_FragColor );",n0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,s0=`#ifdef USE_ENVMAP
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
#endif`,a0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,r0=`#ifdef USE_ENVMAP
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
#endif`,o0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,l0=`#ifdef USE_ENVMAP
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
#endif`,c0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,h0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,u0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,d0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,f0=`#ifdef USE_GRADIENTMAP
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
}`,p0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,m0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,g0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,v0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,x0=`#ifdef USE_ENVMAP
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
#endif`,M0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,y0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,S0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,w0=`PhysicalMaterial material;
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
#endif`,b0=`uniform sampler2D dfgLUT;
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
}`,A0=`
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
#endif`,T0=`#if defined( RE_IndirectDiffuse )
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
#endif`,E0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,P0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,R0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,C0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,L0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,I0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,F0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,N0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,U0=`#if defined( USE_POINTS_UV )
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
#endif`,k0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,O0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,B0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,z0=`#if defined( USE_MORPHCOLORS )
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
#endif`,G0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H0=`#ifdef USE_MORPHTARGETS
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
#endif`,V0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,W0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,X0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Y0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Z0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$0=`#ifdef USE_NORMALMAP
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
#endif`,K0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,J0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Q0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,j0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,em=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,im=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,nm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,sm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,am=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,rm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,om=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,um=`float getShadowMask() {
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
}`,dm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fm=`#ifdef USE_SKINNING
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
#endif`,pm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mm=`#ifdef USE_SKINNING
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
#endif`,gm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ym=`#ifdef USE_TRANSMISSION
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
#endif`,_m=`#ifdef USE_TRANSMISSION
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
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Am=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Tm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Em=`uniform sampler2D t2D;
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
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rm=`uniform float backgroundBlurriness;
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
}`,Dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`#include <common>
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
}`,Im=`#if DEPTH_PACKING == 3200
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
}`,Fm=`#define DISTANCE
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
}`,Nm=`#define DISTANCE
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
}`,Um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,km=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Om=`uniform float scale;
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
}`,Bm=`uniform vec3 diffuse;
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
}`,zm=`#include <common>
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
}`,Gm=`uniform vec3 diffuse;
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
}`,Hm=`#define LAMBERT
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
}`,Vm=`#define LAMBERT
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
}`,Wm=`#define MATCAP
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
}`,Xm=`#define MATCAP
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
}`,Ym=`#define NORMAL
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
}`,qm=`#define NORMAL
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
}`,Zm=`#define PHONG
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
}`,$m=`#define PHONG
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
}`,Km=`#define STANDARD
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
}`,Jm=`#define STANDARD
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
}`,Qm=`#define TOON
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
}`,jm=`#define TOON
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
}`,tg=`uniform float size;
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
}`,eg=`uniform vec3 diffuse;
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
}`,ig=`#include <common>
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
}`,ng=`uniform vec3 color;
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
}`,sg=`uniform float rotation;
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
}`,ag=`uniform vec3 diffuse;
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
}`,ye={alphahash_fragment:Ep,alphahash_pars_fragment:Pp,alphamap_fragment:Rp,alphamap_pars_fragment:Cp,alphatest_fragment:Dp,alphatest_pars_fragment:Lp,aomap_fragment:Ip,aomap_pars_fragment:Fp,batching_pars_vertex:Np,batching_vertex:Up,begin_vertex:kp,beginnormal_vertex:Op,bsdfs:Bp,iridescence_fragment:zp,bumpmap_pars_fragment:Gp,clipping_planes_fragment:Hp,clipping_planes_pars_fragment:Vp,clipping_planes_pars_vertex:Wp,clipping_planes_vertex:Xp,color_fragment:Yp,color_pars_fragment:qp,color_pars_vertex:Zp,color_vertex:$p,common:Kp,defaultnormal_vertex:Jp,displacementmap_pars_vertex:Qp,displacementmap_vertex:jp,emissivemap_fragment:t0,emissivemap_pars_fragment:e0,colorspace_fragment:i0,colorspace_pars_fragment:n0,envmap_fragment:s0,envmap_common_pars_fragment:a0,envmap_pars_fragment:r0,envmap_pars_vertex:o0,envmap_physical_pars_fragment:x0,envmap_vertex:l0,fog_vertex:c0,fog_pars_vertex:h0,fog_fragment:u0,fog_pars_fragment:d0,gradientmap_pars_fragment:f0,lightmap_pars_fragment:p0,lights_lambert_fragment:m0,lights_lambert_pars_fragment:g0,lights_pars_begin:v0,lights_toon_fragment:M0,lights_toon_pars_fragment:y0,lights_phong_fragment:_0,lights_phong_pars_fragment:S0,lights_physical_fragment:w0,lights_physical_pars_fragment:b0,lights_fragment_begin:A0,lights_fragment_maps:T0,lights_fragment_end:E0,lightprobes_pars_fragment:P0,logdepthbuf_fragment:R0,logdepthbuf_pars_fragment:C0,logdepthbuf_pars_vertex:D0,logdepthbuf_vertex:L0,map_fragment:I0,map_pars_fragment:F0,map_particle_fragment:N0,map_particle_pars_fragment:U0,metalnessmap_fragment:k0,metalnessmap_pars_fragment:O0,morphinstance_vertex:B0,morphcolor_vertex:z0,morphnormal_vertex:G0,morphtarget_pars_vertex:H0,morphtarget_vertex:V0,normal_fragment_begin:W0,normal_fragment_maps:X0,normal_pars_fragment:Y0,normal_pars_vertex:q0,normal_vertex:Z0,normalmap_pars_fragment:$0,clearcoat_normal_fragment_begin:K0,clearcoat_normal_fragment_maps:J0,clearcoat_pars_fragment:Q0,iridescence_pars_fragment:j0,opaque_fragment:tm,packing:em,premultiplied_alpha_fragment:im,project_vertex:nm,dithering_fragment:sm,dithering_pars_fragment:am,roughnessmap_fragment:rm,roughnessmap_pars_fragment:om,shadowmap_pars_fragment:lm,shadowmap_pars_vertex:cm,shadowmap_vertex:hm,shadowmask_pars_fragment:um,skinbase_vertex:dm,skinning_pars_vertex:fm,skinning_vertex:pm,skinnormal_vertex:mm,specularmap_fragment:gm,specularmap_pars_fragment:vm,tonemapping_fragment:xm,tonemapping_pars_fragment:Mm,transmission_fragment:ym,transmission_pars_fragment:_m,uv_pars_fragment:Sm,uv_pars_vertex:wm,uv_vertex:bm,worldpos_vertex:Am,background_vert:Tm,background_frag:Em,backgroundCube_vert:Pm,backgroundCube_frag:Rm,cube_vert:Cm,cube_frag:Dm,depth_vert:Lm,depth_frag:Im,distance_vert:Fm,distance_frag:Nm,equirect_vert:Um,equirect_frag:km,linedashed_vert:Om,linedashed_frag:Bm,meshbasic_vert:zm,meshbasic_frag:Gm,meshlambert_vert:Hm,meshlambert_frag:Vm,meshmatcap_vert:Wm,meshmatcap_frag:Xm,meshnormal_vert:Ym,meshnormal_frag:qm,meshphong_vert:Zm,meshphong_frag:$m,meshphysical_vert:Km,meshphysical_frag:Jm,meshtoon_vert:Qm,meshtoon_frag:jm,points_vert:tg,points_frag:eg,shadow_vert:ig,shadow_frag:ng,sprite_vert:sg,sprite_frag:ag},Dt={common:{diffuse:{value:new Yt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ge}},envmap:{envMap:{value:null},envMapRotation:{value:new ge},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ge},normalScale:{value:new Pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Yt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Yt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0},uvTransform:{value:new ge}},sprite:{diffuse:{value:new Yt(16777215)},opacity:{value:1},center:{value:new Pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}}},kn={basic:{uniforms:qi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.fog]),vertexShader:ye.meshbasic_vert,fragmentShader:ye.meshbasic_frag},lambert:{uniforms:qi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Yt(0)},envMapIntensity:{value:1}}]),vertexShader:ye.meshlambert_vert,fragmentShader:ye.meshlambert_frag},phong:{uniforms:qi([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Yt(0)},specular:{value:new Yt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ye.meshphong_vert,fragmentShader:ye.meshphong_frag},standard:{uniforms:qi([Dt.common,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.roughnessmap,Dt.metalnessmap,Dt.fog,Dt.lights,{emissive:{value:new Yt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag},toon:{uniforms:qi([Dt.common,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.gradientmap,Dt.fog,Dt.lights,{emissive:{value:new Yt(0)}}]),vertexShader:ye.meshtoon_vert,fragmentShader:ye.meshtoon_frag},matcap:{uniforms:qi([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,{matcap:{value:null}}]),vertexShader:ye.meshmatcap_vert,fragmentShader:ye.meshmatcap_frag},points:{uniforms:qi([Dt.points,Dt.fog]),vertexShader:ye.points_vert,fragmentShader:ye.points_frag},dashed:{uniforms:qi([Dt.common,Dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ye.linedashed_vert,fragmentShader:ye.linedashed_frag},depth:{uniforms:qi([Dt.common,Dt.displacementmap]),vertexShader:ye.depth_vert,fragmentShader:ye.depth_frag},normal:{uniforms:qi([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,{opacity:{value:1}}]),vertexShader:ye.meshnormal_vert,fragmentShader:ye.meshnormal_frag},sprite:{uniforms:qi([Dt.sprite,Dt.fog]),vertexShader:ye.sprite_vert,fragmentShader:ye.sprite_frag},background:{uniforms:{uvTransform:{value:new ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ye.background_vert,fragmentShader:ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ge}},vertexShader:ye.backgroundCube_vert,fragmentShader:ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ye.cube_vert,fragmentShader:ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ye.equirect_vert,fragmentShader:ye.equirect_frag},distance:{uniforms:qi([Dt.common,Dt.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ye.distance_vert,fragmentShader:ye.distance_frag},shadow:{uniforms:qi([Dt.lights,Dt.fog,{color:{value:new Yt(0)},opacity:{value:1}}]),vertexShader:ye.shadow_vert,fragmentShader:ye.shadow_frag}};kn.physical={uniforms:qi([kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ge},clearcoatNormalScale:{value:new Pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ge},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ge},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ge},sheen:{value:0},sheenColor:{value:new Yt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ge},transmissionSamplerSize:{value:new Pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ge},attenuationDistance:{value:0},attenuationColor:{value:new Yt(0)},specularColor:{value:new Yt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ge},anisotropyVector:{value:new Pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ge}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag};const wr={r:0,b:0,g:0},rg=new Ve,Iu=new ge;Iu.set(-1,0,0,0,1,0,0,0,1);function og(s,t,e,i,n,a){const r=new Yt(0);let o=n===!0?0:1,l,c,u=null,h=0,d=null;function f(y){let _=y.isScene===!0?y.background:null;if(_&&_.isTexture){const M=y.backgroundBlurriness>0;_=t.get(_,M)}return _}function p(y){let _=!1;const M=f(y);M===null?m(r,o):M&&M.isColor&&(m(M,1),_=!0);const A=s.xr.getEnvironmentBlendMode();A==="additive"?e.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,a),(s.autoClear||_)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,_){const M=f(_);M&&M.isCubeTexture?(c===void 0&&(c=new At(new gn(1,1,1),new Vn({name:"BackgroundCubeMaterial",uniforms:ca(kn.backgroundCube.uniforms),vertexShader:kn.backgroundCube.vertexShader,fragmentShader:kn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,E,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(rg.makeRotationFromEuler(_.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Iu),c.material.toneMapped=Ce.getTransfer(M.colorSpace)!==qe,(u!==M||h!==M.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=M,h=M.version,d=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new At(new jn(2,2),new Vn({name:"BackgroundMaterial",uniforms:ca(kn.background.uniforms),vertexShader:kn.background.vertexShader,fragmentShader:kn.background.fragmentShader,side:xs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Ce.getTransfer(M.colorSpace)!==qe,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||h!==M.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,u=M,h=M.version,d=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,_){y.getRGB(wr,Cu(s)),e.buffers.color.setClear(wr.r,wr.g,wr.b,_,a)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(y,_=1){r.set(y),o=_,m(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,m(r,o)},render:p,addToRenderList:x,dispose:g}}function lg(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null);let a=n,r=!1;function o(U,F,N,C,V){let $=!1;const B=h(U,C,N,F);a!==B&&(a=B,c(a.object)),$=f(U,C,N,V),$&&p(U,C,N,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),($||r)&&(r=!1,M(U,F,N,C),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(U){return s.bindVertexArray(U)}function u(U){return s.deleteVertexArray(U)}function h(U,F,N,C){const V=C.wireframe===!0;let $=i[F.id];$===void 0&&($={},i[F.id]=$);const B=U.isInstancedMesh===!0?U.id:0;let K=$[B];K===void 0&&(K={},$[B]=K);let W=K[N.id];W===void 0&&(W={},K[N.id]=W);let G=W[V];return G===void 0&&(G=d(l()),W[V]=G),G}function d(U){const F=[],N=[],C=[];for(let V=0;V<e;V++)F[V]=0,N[V]=0,C[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:N,attributeDivisors:C,object:U,attributes:{},index:null}}function f(U,F,N,C){const V=a.attributes,$=F.attributes;let B=0;const K=N.getAttributes();for(const W in K)if(K[W].location>=0){const J=V[W];let pt=$[W];if(pt===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(pt=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(pt=U.instanceColor)),J===void 0||J.attribute!==pt||pt&&J.data!==pt.data)return!0;B++}return a.attributesNum!==B||a.index!==C}function p(U,F,N,C){const V={},$=F.attributes;let B=0;const K=N.getAttributes();for(const W in K)if(K[W].location>=0){let J=$[W];J===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(J=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(J=U.instanceColor));const pt={};pt.attribute=J,J&&J.data&&(pt.data=J.data),V[W]=pt,B++}a.attributes=V,a.attributesNum=B,a.index=C}function x(){const U=a.newAttributes;for(let F=0,N=U.length;F<N;F++)U[F]=0}function m(U){g(U,0)}function g(U,F){const N=a.newAttributes,C=a.enabledAttributes,V=a.attributeDivisors;N[U]=1,C[U]===0&&(s.enableVertexAttribArray(U),C[U]=1),V[U]!==F&&(s.vertexAttribDivisor(U,F),V[U]=F)}function y(){const U=a.newAttributes,F=a.enabledAttributes;for(let N=0,C=F.length;N<C;N++)F[N]!==U[N]&&(s.disableVertexAttribArray(N),F[N]=0)}function _(U,F,N,C,V,$,B){B===!0?s.vertexAttribIPointer(U,F,N,V,$):s.vertexAttribPointer(U,F,N,C,V,$)}function M(U,F,N,C){x();const V=C.attributes,$=N.getAttributes(),B=F.defaultAttributeValues;for(const K in $){const W=$[K];if(W.location>=0){let G=V[K];if(G===void 0&&(K==="instanceMatrix"&&U.instanceMatrix&&(G=U.instanceMatrix),K==="instanceColor"&&U.instanceColor&&(G=U.instanceColor)),G!==void 0){const J=G.normalized,pt=G.itemSize,Ht=t.get(G);if(Ht===void 0)continue;const Z=Ht.buffer,vt=Ht.type,St=Ht.bytesPerElement,Ft=vt===s.INT||vt===s.UNSIGNED_INT||G.gpuType===Ol;if(G.isInterleavedBufferAttribute){const bt=G.data,Wt=bt.isInterleavedBuffer===!0?bt.stride:bt.itemSize,Qt=G.offset;if(bt.isInstancedInterleavedBuffer||bt.isInstancedBufferAttribute){for(let Bt=0;Bt<W.locationSize;Bt++)g(W.location+Bt,bt.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=bt.meshPerAttribute*bt.count)}else for(let Bt=0;Bt<W.locationSize;Bt++)m(W.location+Bt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let Bt=0;Bt<W.locationSize;Bt++)_(W.location+Bt,pt/W.locationSize,vt,J,Wt*St,(Qt+pt/W.locationSize*Bt)*St,Ft)}else{if(G.isInstancedBufferAttribute){for(let bt=0;bt<W.locationSize;bt++)g(W.location+bt,G.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let bt=0;bt<W.locationSize;bt++)m(W.location+bt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let bt=0;bt<W.locationSize;bt++)_(W.location+bt,pt/W.locationSize,vt,J,pt*St,pt/W.locationSize*bt*St,Ft)}}else if(B!==void 0){const J=B[K];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(W.location,J);break;case 3:s.vertexAttrib3fv(W.location,J);break;case 4:s.vertexAttrib4fv(W.location,J);break;default:s.vertexAttrib1fv(W.location,J)}}}}y()}function A(){I();for(const U in i){const F=i[U];for(const N in F){const C=F[N];for(const V in C){const $=C[V];for(const B in $)u($[B].object),delete $[B];delete C[V]}}delete i[U]}}function E(U){if(i[U.id]===void 0)return;const F=i[U.id];for(const N in F){const C=F[N];for(const V in C){const $=C[V];for(const B in $)u($[B].object),delete $[B];delete C[V]}}delete i[U.id]}function v(U){for(const F in i){const N=i[F];for(const C in N){const V=N[C];if(V[U.id]===void 0)continue;const $=V[U.id];for(const B in $)u($[B].object),delete $[B];delete V[U.id]}}}function w(U){for(const F in i){const N=i[F],C=U.isInstancedMesh===!0?U.id:0,V=N[C];if(V!==void 0){for(const $ in V){const B=V[$];for(const K in B)u(B[K].object),delete B[K];delete V[$]}delete N[C],Object.keys(N).length===0&&delete i[F]}}}function I(){D(),r=!0,a!==n&&(a=n,c(a.object))}function D(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:I,resetDefaultState:D,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfObject:w,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function cg(s,t,e){let i;function n(l){i=l}function a(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function r(l,c,u){u!==0&&(s.drawArraysInstanced(i,l,c,u),e.update(c,i,u))}function o(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];e.update(d,i,1)}this.setMode=n,this.render=a,this.renderInstances=r,this.renderMultiDraw=o}function hg(s,t,e,i){let n;function a(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(v){return!(v!==Bn&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const w=v===Hn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==pn&&v!==On&&!w&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(le("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&le("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&le("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),_=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=s.getParameter(s.MAX_SAMPLES),E=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:M,maxSamples:A,samples:E}}function ug(s){const t=this;let e=null,i=0,n=!1,a=!1;const r=new ds,o=new ge,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||n;return n=d,i=h.length,f},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){const p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=s.get(h);if(!n||p===null||p.length===0||a&&!m)a?u(null):c();else{const y=a?0:i,_=y*4;let M=g.clippingState||null;l.value=M,M=u(p,d,_,f);for(let A=0;A!==_;++A)M[A]=e[A];g.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,f,p){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=l.value,p!==!0||m===null){const g=f+x*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let _=0,M=f;_!==x;++_,M+=4)r.copy(h[_]).applyMatrix4(y,o),r.normal.toArray(m,M),m[M+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}class ec extends zn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Mu(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new gn(5,5,5),a=new Vn({name:"CubemapFromEquirect",uniforms:ca(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:na});a.uniforms.tEquirect.value=e;const r=new At(n,a),o=e.minFilter;return e.minFilter===ms&&(e.minFilter=en),new Il(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){const a=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,n);t.setRenderTarget(a)}}const Qc=256,dg=3,fg=20,Fu=256,Nu=16,pg=3,mg=new T,gg=new Yt;class Kr{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Il(1,10,null),this._boxMesh=new At(new gn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,a={}){const{size:r=256,position:o=mg}=a,l=this._renderer;this._setSize(r);const c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);const h=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(gg));const m=new Il(i,n,u);return m.position.copy(o),m.update(l,t),l.autoClear=h,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=eh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=th(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Qc,du(t))}_fromTexture(t,e){t.mapping===aa||t.mapping===za?this._setSize(t.image.length===0?Qc:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=jc(t,!1,!1),i=Math.log2(t)-dg;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=jc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const n=this._boxMesh,a=this._cubeCamera;n.material=i,a.renderTarget=t,a.activeMipmapLevel=e;const r=t.width>>e;t.viewport.set(0,0,r,r),a.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===aa||t.mapping===za?(this._cubemapMaterial===null&&(this._cubemapMaterial=eh()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=th()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=vg(),this._integrationMaterial=xg());const e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;const a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(e/Nu);for(let r=0;r<=i;r++){const o=Kr.lodToRoughness(r,i);if(r>i-pg)a.roughness.value=o,this._renderCube(t,r,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(Fu*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Mg());const i=this._blurMaterial,n=i.uniforms,a=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=a.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(a,0,i)}}function jc(s,t,e){return new ec(s,{minFilter:ms,generateMipmaps:t,type:Hn,colorSpace:Vr,depthBuffer:e})}function Za(s,t,e){return new Vn({name:s,uniforms:t,vertexShader:ye.cube_vert,fragmentShader:e,side:nn,blending:na,depthTest:!1,depthWrite:!1})}function vg(){return Za("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Fu}u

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
	`)}function xg(){return Za("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Nu}},`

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
	`)}function Mg(){return Za("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fg}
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
	`)}function yg(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?r(d):a(d)}function a(d){if(d&&d.isTexture){const f=d.mapping;if(f===ro||f===oo)if(t.has(d)){const p=t.get(d).texture;return o(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const x=new ec(p.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function r(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===ro||f===oo,x=f===aa||f===za;if(p||x){let m=e.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new Kr(s)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const y=d.image;return p&&y&&y.height>0||x&&y&&l(y)?(i===null&&(i=new Kr(s)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function o(d,f){return f===ro?d.mapping=aa:f===oo&&(d.mapping=za),d}function l(d){let f=0;const p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:h}}function _g(s){const t={};function e(i){if(t[i]!==void 0)return t[i];const n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&Ur("WebGLRenderer: "+i+" extension not supported."),n}}}function Sg(s,t,e,i){const n={},a=new WeakMap,r=new FinalizationRegistry(p=>delete n[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete n[p.id],r.unregister(p);const x=a.get(p);x&&(t.remove(x),a.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),r.register(x,x.id,x),e.memory.geometries++),x}function u(p){const x=p.attributes;for(const m in x)t.update(x[m],s.ARRAY_BUFFER)}function h(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const y=x!==null?x.array.length:m.array.length/3-1,_=m.count>=65535?gu:mu,M=new _(Math.ceil(y/3)*6,1),A=M.array;if(x!==null){const v=x.array;g=x.version;for(let w=0,I=0;w<y;w+=3){const D=v[w+0],U=v[w+1],F=v[w+2];A[I++]=D,A[I++]=U,A[I++]=U,A[I++]=F,A[I++]=F,A[I++]=D}}else{g=m.version;for(let v=0,w=0;v<y;v+=3){const I=v+0,D=v+1,U=v+2;A[w++]=I,A[w++]=D,A[w++]=D,A[w++]=U,A[w++]=U,A[w++]=I}}M.version=g;const E=a.get(p);E&&t.remove(E),a.set(p,M)}function d(p){const x=a.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return a.get(p)}function f(){for(const p in n){const x=n[p].deref();x!==void 0&&l(x)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function wg(s,t,e){let i;function n(h){i=h}let a,r;function o(h){a=h.type,r=h.bytesPerElement}function l(h,d){s.drawElements(i,d,a,h*r),e.update(d,i,1)}function c(h,d,f){f!==0&&(s.drawElementsInstanced(i,d,a,h*r,f),e.update(d,i,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,a,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function bg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,r,o){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=o*(a/3);break;case s.LINES:e.lines+=o*(a/2);break;case s.LINE_STRIP:e.lines+=o*(a-1);break;case s.LINE_LOOP:e.lines+=o*a;break;case s.POINTS:e.points+=o*a;break;default:De("WebGLInfo: Unknown draw mode:",r);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Ag(s,t,e){const i=new WeakMap,n=new ri;function a(r,o,l){const c=r.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(o);if(d===void 0||d.count!==h){let I=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let _=0;f===!0&&(_=1),p===!0&&(_=2),x===!0&&(_=3);let M=o.attributes.position.count*_,A=1;M>t.maxTextureSize&&(A=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const E=new Float32Array(M*A*4*h),v=new fu(E,M,A,h);v.type=On,v.needsUpdate=!0;const w=_*4;for(let D=0;D<h;D++){const U=m[D],F=g[D],N=y[D],C=M*A*4*D;for(let V=0;V<U.count;V++){const $=V*w;f===!0&&(n.fromBufferAttribute(U,V),E[C+$+0]=n.x,E[C+$+1]=n.y,E[C+$+2]=n.z,E[C+$+3]=0),p===!0&&(n.fromBufferAttribute(F,V),E[C+$+4]=n.x,E[C+$+5]=n.y,E[C+$+6]=n.z,E[C+$+7]=0),x===!0&&(n.fromBufferAttribute(N,V),E[C+$+8]=n.x,E[C+$+9]=n.y,E[C+$+10]=n.z,E[C+$+11]=N.itemSize===4?n.w:1)}}d={count:h,texture:v,size:new Pt(M,A)},i.set(o,d),o.addEventListener("dispose",I)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:a}}function Tg(s,t,e,i,n){let a=new WeakMap;function r(c){const u=n.render.frame,h=c.geometry,d=t.get(c,h);if(a.get(d)!==u&&(t.update(d),a.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),a.get(c)!==u&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),a.set(c,u))),c.isSkinnedMesh){const f=c.skeleton;a.get(f)!==u&&(f.update(),a.set(f,u))}return d}function o(){a=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:r,dispose:o}}const Eg={[Yh]:"LINEAR_TONE_MAPPING",[qh]:"REINHARD_TONE_MAPPING",[Zh]:"CINEON_TONE_MAPPING",[$h]:"ACES_FILMIC_TONE_MAPPING",[Jh]:"AGX_TONE_MAPPING",[Qh]:"NEUTRAL_TONE_MAPPING",[Kh]:"CUSTOM_TONE_MAPPING"};function Pg(s,t,e,i,n,a){const r=new zn(t,e,{type:s,depthBuffer:n,stencilBuffer:a,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new yi;u.setAttribute("position",new We([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new We([0,2,0,0,2,0],2));const h=new Mp({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new At(u,h),f=new Sp(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,y=null,_=[],M=!1;this.setSize=function(A,E){r.setSize(A,E),o!==null&&o.setSize(A,E),l!==null&&l.setSize(A,E);for(let v=0;v<_.length;v++){const w=_[v];w.setSize&&w.setSize(A,E)}},this.setEffects=function(A){_=A,M=_.length>0&&_[0].isRenderPass===!0;const E=r.width,v=r.height;_.length>0&&o===null&&(o=new zn(E,v,{type:Hn,depthBuffer:!1,stencilBuffer:!1}),l=new zn(E,v,{type:Hn,depthBuffer:!1,stencilBuffer:!1}));const w=n===!0&&_.some(I=>I.needsDepthTexture===!0);w!==(r.depthTexture!==null)&&(w===!0&&c===null&&(c=new oa(E,v),a===!0&&(c.format=gs,c.type=ra)),r.dispose(),r.depthTexture=w?c:null,r.resolveDepthBuffer=w,r.storeMultisampledDepthBuffer=w);for(let I=0;I<_.length;I++){const D=_[I];D.setSize&&D.setSize(E,v),w&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(A,E){if(m||A.toneMapping===es&&_.length===0)return!1;if(y=E,E!==null){const v=E.width,w=E.height;(r.width!==v||r.height!==w)&&this.setSize(v,w)}return M===!1&&A.setRenderTarget(r),g=A.toneMapping,A.toneMapping=es,!0},this.hasRenderPass=function(){return M},this.end=function(A,E){A.toneMapping=g,m=!0;let v=r,w=o;for(let I=0;I<_.length;I++){const D=_[I];D.enabled!==!1&&(D.render(A,w,v,E),D.needsSwap!==!1&&(v=w,w=w===o?l:o))}if(p!==A.outputColorSpace||x!==A.toneMapping){p=A.outputColorSpace,x=A.toneMapping,h.defines={},Ce.getTransfer(p)===qe&&(h.defines.SRGB_TRANSFER="");const I=Eg[x];I&&(h.defines[I]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=v.texture,A.setRenderTarget(y),A.render(d,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const Uu=new Gi,ku=new oa(1,1),Ou=new yu(1),Bu=new fu,zu=new yf,Gu=new Mu,ih=[],nh=[],sh=new Float32Array(16),ah=new Float32Array(9),rh=new Float32Array(4);function ua(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let a=ih[n];if(a===void 0&&(a=new Float32Array(n),ih[n]=a),t!==0){i.toArray(a,0);for(let r=1,o=0;r!==t;++r)o+=e,s[r].toArray(a,o)}return a}function Ti(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ei(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Qr(s,t){let e=nh[t];e===void 0&&(e=new Int32Array(t),nh[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Rg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Cg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ti(e,t))return;s.uniform2fv(this.addr,t),Ei(e,t)}}function Dg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ti(e,t))return;s.uniform3fv(this.addr,t),Ei(e,t)}}function Lg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ti(e,t))return;s.uniform4fv(this.addr,t),Ei(e,t)}}function Ig(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ti(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ei(e,t)}else{if(Ti(e,i))return;rh.set(i),s.uniformMatrix2fv(this.addr,!1,rh),Ei(e,i)}}function Fg(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ti(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ei(e,t)}else{if(Ti(e,i))return;ah.set(i),s.uniformMatrix3fv(this.addr,!1,ah),Ei(e,i)}}function Ng(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ti(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ei(e,t)}else{if(Ti(e,i))return;sh.set(i),s.uniformMatrix4fv(this.addr,!1,sh),Ei(e,i)}}function Ug(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function kg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ti(e,t))return;s.uniform2iv(this.addr,t),Ei(e,t)}}function Og(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ti(e,t))return;s.uniform3iv(this.addr,t),Ei(e,t)}}function Bg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ti(e,t))return;s.uniform4iv(this.addr,t),Ei(e,t)}}function zg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Gg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ti(e,t))return;s.uniform2uiv(this.addr,t),Ei(e,t)}}function Hg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ti(e,t))return;s.uniform3uiv(this.addr,t),Ei(e,t)}}function Vg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ti(e,t))return;s.uniform4uiv(this.addr,t),Ei(e,t)}}function jr(s){return s.version===0&&(s.compareFunction=cu,s.needsUpdate=!0),s}function Wg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let a;this.type===s.SAMPLER_2D_SHADOW?a=jr(ku):a=Uu,e.setTexture2D(t||a,n)}function Xg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||zu,n)}function Yg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let a;this.type===s.SAMPLER_CUBE_SHADOW?a=jr(Ou):a=Gu,e.setTextureCube(t||a,n)}function qg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Bu,n)}function Zg(s){switch(s){case 5126:return Rg;case 35664:return Cg;case 35665:return Dg;case 35666:return Lg;case 35674:return Ig;case 35675:return Fg;case 35676:return Ng;case 5124:case 35670:return Ug;case 35667:case 35671:return kg;case 35668:case 35672:return Og;case 35669:case 35673:return Bg;case 5125:return zg;case 36294:return Gg;case 36295:return Hg;case 36296:return Vg;case 35678:case 36198:case 36298:case 36306:case 35682:return Wg;case 35679:case 36299:case 36307:return Xg;case 35680:case 36300:case 36308:case 36293:return Yg;case 36289:case 36303:case 36311:case 36292:return qg}}function $g(s,t){s.uniform1fv(this.addr,t)}function Kg(s,t){const e=ua(t,this.size,2);s.uniform2fv(this.addr,e)}function Jg(s,t){const e=ua(t,this.size,3);s.uniform3fv(this.addr,e)}function Qg(s,t){const e=ua(t,this.size,4);s.uniform4fv(this.addr,e)}function jg(s,t){const e=ua(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function tv(s,t){const e=ua(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function ev(s,t){const e=ua(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function iv(s,t){s.uniform1iv(this.addr,t)}function nv(s,t){s.uniform2iv(this.addr,t)}function sv(s,t){s.uniform3iv(this.addr,t)}function av(s,t){s.uniform4iv(this.addr,t)}function rv(s,t){s.uniform1uiv(this.addr,t)}function ov(s,t){s.uniform2uiv(this.addr,t)}function lv(s,t){s.uniform3uiv(this.addr,t)}function cv(s,t){s.uniform4uiv(this.addr,t)}function hv(s,t,e){const i=this.cache,n=t.length,a=Qr(e,n);Ti(i,a)||(s.uniform1iv(this.addr,a),Ei(i,a));let r;this.type===s.SAMPLER_2D_SHADOW?r=jr(ku):r=Uu;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||r,a[o])}function uv(s,t,e){const i=this.cache,n=t.length,a=Qr(e,n);Ti(i,a)||(s.uniform1iv(this.addr,a),Ei(i,a));for(let r=0;r!==n;++r)e.setTexture3D(t[r]||zu,a[r])}function dv(s,t,e){const i=this.cache,n=t.length,a=Qr(e,n);Ti(i,a)||(s.uniform1iv(this.addr,a),Ei(i,a));let r;this.type===s.SAMPLER_CUBE_SHADOW?r=jr(Ou):r=Gu;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||r,a[o])}function fv(s,t,e){const i=this.cache,n=t.length,a=Qr(e,n);Ti(i,a)||(s.uniform1iv(this.addr,a),Ei(i,a));for(let r=0;r!==n;++r)e.setTexture2DArray(t[r]||Bu,a[r])}function pv(s){switch(s){case 5126:return $g;case 35664:return Kg;case 35665:return Jg;case 35666:return Qg;case 35674:return jg;case 35675:return tv;case 35676:return ev;case 5124:case 35670:return iv;case 35667:case 35671:return nv;case 35668:case 35672:return sv;case 35669:case 35673:return av;case 5125:return rv;case 36294:return ov;case 36295:return lv;case 36296:return cv;case 35678:case 36198:case 36298:case 36306:case 35682:return hv;case 35679:case 36299:case 36307:return uv;case 35680:case 36300:case 36308:case 36293:return dv;case 36289:case 36303:case 36311:case 36292:return fv}}class mv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Zg(e.type)}}class gv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=pv(e.type)}}class vv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let a=0,r=n.length;a!==r;++a){const o=n[a];o.setValue(t,e[o.id],i)}}}const No=/(\w+)(\])?(\[|\.)?/g;function oh(s,t){s.seq.push(t),s.map[t.id]=t}function xv(s,t,e){const i=s.name,n=i.length;for(No.lastIndex=0;;){const a=No.exec(i),r=No.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===n){oh(e,c===void 0?new mv(o,s,t):new gv(o,s,t));break}else{let h=e.map[o];h===void 0&&(h=new vv(o),oh(e,h)),e=h}}}class kr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const o=t.getActiveUniform(e,r),l=t.getUniformLocation(e,o.name);xv(o,l,this)}const n=[],a=[];for(const r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(r):a.push(r);n.length>0&&(this.seq=n.concat(a))}setValue(t,e,i,n){const a=this.map[e];a!==void 0&&a.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let a=0,r=e.length;a!==r;++a){const o=e[a],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,a=t.length;n!==a;++n){const r=t[n];r.id in e&&i.push(r)}return i}}function lh(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const Mv=37297;let yv=0;function _v(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),a=Math.min(t+6,e.length);for(let r=n;r<a;r++){const o=r+1;i.push(`${o===t?">":" "} ${o}: ${e[r]}`)}return i.join(`
`)}const ch=new ge;function Sv(s){Ce._getMatrix(ch,Ce.workingColorSpace,s);const t=`mat3( ${ch.elements.map(e=>e.toFixed(4))} )`;switch(Ce.getTransfer(s)){case Wr:return[t,"LinearTransferOETF"];case qe:return[t,"sRGBTransferOETF"];default:return le("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function hh(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),a=(s.getShaderInfoLog(t)||"").trim();if(i&&a==="")return"";const r=/ERROR: 0:(\d+)/.exec(a);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+a+`

`+_v(s.getShaderSource(t),o)}else return a}function wv(s,t){const e=Sv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const bv={[Yh]:"Linear",[qh]:"Reinhard",[Zh]:"Cineon",[$h]:"ACESFilmic",[Jh]:"AgX",[Qh]:"Neutral",[Kh]:"Custom"};function Av(s,t){const e=bv[t];return e===void 0?(le("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const br=new T;function Tv(){Ce.getLuminanceCoefficients(br);const s=br.x.toFixed(4),t=br.y.toFixed(4),e=br.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ev(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ra).join(`
`)}function Pv(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Rv(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const a=s.getActiveAttrib(t,n),r=a.name;let o=1;a.type===s.FLOAT_MAT2&&(o=2),a.type===s.FLOAT_MAT3&&(o=3),a.type===s.FLOAT_MAT4&&(o=4),e[r]={type:a.type,location:s.getAttribLocation(t,r),locationSize:o}}return e}function Ra(s){return s!==""}function uh(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function dh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Cv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nl(s){return s.replace(Cv,Dv)}function Dv(s,t){const e=ye[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Nl(e)}const Lv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fh(s){return s.replace(Lv,Iv)}function Iv(s,t,e,i){let n="";for(let a=parseInt(t);a<parseInt(e);a++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return n}function ph(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}const Fv={[Dr]:"SHADOWMAP_TYPE_PCF",[Ta]:"SHADOWMAP_TYPE_VSM"};function Nv(s){return Fv[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Uv={[za]:"ENVMAP_MODE_REFRACTION"};function kv(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Uv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Ov={[Xh]:"ENVMAP_BLENDING_MULTIPLY",[kd]:"ENVMAP_BLENDING_MIX",[Od]:"ENVMAP_BLENDING_ADD"};function Bv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Ov[s.combine]||"ENVMAP_BLENDING_NONE"}function zv(s,t,e,i){const n=s.getContext(),a=e.defines;let r=e.vertexShader,o=e.fragmentShader;const l=Nv(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=kv(e),h=Bv(e),d=Ev(e),f=Pv(a),p=n.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ra).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ra).join(`
`),m.length>0&&(m+=`
`)):(x=[ph(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ra).join(`
`),m=[ph(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==es?"#define TONE_MAPPING":"",e.toneMapping!==es?ye.tonemapping_pars_fragment:"",e.toneMapping!==es?Av("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ye.colorspace_pars_fragment,wv("linearToOutputTexel",e.outputColorSpace),Tv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ra).join(`
`)),r=Nl(r),r=uh(r,e),r=dh(r,e),o=Nl(o),o=uh(o,e),o=dh(o,e),r=fh(r),o=fh(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===xc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=g+x+r,_=g+m+o,M=lh(n,n.VERTEX_SHADER,y),A=lh(n,n.FRAGMENT_SHADER,_);n.attachShader(p,M),n.attachShader(p,A),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function E(D){if(s.debug.checkShaderErrors){const U=n.getProgramInfoLog(p)||"",F=n.getShaderInfoLog(M)||"",N=n.getShaderInfoLog(A)||"",C=U.trim(),V=F.trim(),$=N.trim();let B=!0,K=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(B=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,M,A);else{const W=hh(n,M,"vertex"),G=hh(n,A,"fragment");De("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+C+`
`+W+`
`+G)}else C!==""?le("WebGLProgram: Program Info Log:",C):(V===""||$==="")&&(K=!1);K&&(D.diagnostics={runnable:B,programLog:C,vertexShader:{log:V,prefix:x},fragmentShader:{log:$,prefix:m}})}n.deleteShader(M),n.deleteShader(A),v=new kr(n,p),w=Rv(n,p)}let v;this.getUniforms=function(){return v===void 0&&E(this),v};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(p,Mv)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=yv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=A,this}let Gv=0;class Hv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Vv(t),e.set(t,i)),i}}class Vv{constructor(t){this.id=Gv++,this.code=t,this.usedTimes=0}}function Wv(s){return s===Ds||s===Gr||s===Hr}function Xv(s,t,e,i,n,a){const r=new Zl,o=new Hv,l=new Set,c=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,w,I,D,U,F){const N=D.fog,C=U.geometry,V=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?D.environment:null,$=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,B=t.get(v.envMap||V,$),K=d[v.type];let W=i.precision;v.precision!==null&&(W=i.getMaxPrecision(v.precision),W!==v.precision&&le("WebGLProgram.getParameters:",v.precision,"not supported, using",W,"instead."));const G=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,J=G!==void 0?G.length:0;let pt=0;C.morphAttributes.position!==void 0&&(pt=1),C.morphAttributes.normal!==void 0&&(pt=2),C.morphAttributes.color!==void 0&&(pt=3);let Ht,Z,vt,St;if(K){const Rt=kn[K];Ht=Rt.vertexShader,Z=Rt.fragmentShader}else{Ht=v.vertexShader,Z=v.fragmentShader;const Rt=o.getVertexShaderStage(v),ie=o.getFragmentShaderStage(v);o.update(v,Rt,ie),vt=Rt.id,St=ie.id}const Ft=s.getRenderTarget(),bt=s.state.buffers.depth.getReversed(),Wt=U.isInstancedMesh===!0,Qt=U.isBatchedMesh===!0,Bt=!!v.map,fe=!!v.matcap,xe=!!B,se=xe&&B.isPMREMTexture===!0,Xe=!!v.aoMap,Se=!!v.lightMap,Ze=!!v.bumpMap&&v.wireframe===!1,Pe=!!v.normalMap,pi=!!v.displacementMap,$e=!!v.emissiveMap,_i=!!v.metalnessMap,Si=!!v.roughnessMap,Li=v.anisotropy>0,z=v.clearcoat>0,wi=v.diffuseRoughness>0,Ye=v.dispersion>0,te=v.retroreflectivity>0,ut=v.iridescence>0,Le=v.sheen>0,Nt=v.transmission>0,Jt=Li&&!!v.anisotropyMap,R=z&&!!v.clearcoatMap,S=z&&!!v.clearcoatNormalMap,Y=z&&!!v.clearcoatRoughnessMap,lt=wi&&!!v.diffuseRoughnessMap,st=ut&&!!v.iridescenceMap,gt=ut&&!!v.iridescenceThicknessMap,_t=Le&&!!v.sheenColorMap,et=Le&&!!v.sheenRoughnessMap,it=!!v.specularMap,ft=!!v.specularColorMap,k=!!v.specularIntensityMap,nt=Nt&&!!v.transmissionMap,j=Nt&&!!v.thicknessMap,dt=!!v.gradientMap,mt=!!v.alphaMap,xt=v.alphaTest>0,Xt=!!v.alphaHash,$t=!!v.extensions;let ct=es;v.toneMapped&&(Ft===null||Ft.isXRRenderTarget===!0)&&(ct=s.toneMapping);const Vt=se?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,ee={shaderID:K,shaderType:v.type,shaderName:v.name,vertexShader:Ht,fragmentShader:Z,defines:v.defines,customVertexShaderID:vt,customFragmentShaderID:St,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:W,batching:Qt,batchingColor:Qt&&U._colorsTexture!==null,instancing:Wt,instancingColor:Wt&&U.instanceColor!==null,instancingMorph:Wt&&U.morphTexture!==null,outputColorSpace:Ft===null?s.outputColorSpace:Ft.isXRRenderTarget===!0?Ft.texture.colorSpace:Ce.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Bt,matcap:fe,envMap:xe,envMapMode:xe&&B.mapping,envMapPMREM:se,envMapMaxLod:se?Vt.length-1:null,envMapSize:se?Vt[0].width:null,aoMap:Xe,lightMap:Se,bumpMap:Ze,normalMap:Pe,displacementMap:pi,emissiveMap:$e,normalMapObjectSpace:Pe&&v.normalMapType===Gd,normalMapTangentSpace:Pe&&v.normalMapType===vc,packedNormalMap:Pe&&v.normalMapType===vc&&Wv(v.normalMap.format),metalnessMap:_i,roughnessMap:Si,anisotropy:Li,anisotropyMap:Jt,clearcoat:z,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:Y,diffuseRoughness:wi,diffuseRoughnessMap:lt,dispersion:Ye,retroreflection:te,iridescence:ut,iridescenceMap:st,iridescenceThicknessMap:gt,sheen:Le,sheenColorMap:_t,sheenRoughnessMap:et,specularMap:it,specularColorMap:ft,specularIntensityMap:k,transmission:Nt,transmissionMap:nt,thicknessMap:j,gradientMap:dt,opaque:v.transparent===!1&&v.blending===Ca&&v.alphaToCoverage===!1,alphaMap:mt,alphaTest:xt,alphaHash:Xt,combine:v.combine,mapUv:Bt&&f(v.map.channel),aoMapUv:Xe&&f(v.aoMap.channel),lightMapUv:Se&&f(v.lightMap.channel),bumpMapUv:Ze&&f(v.bumpMap.channel),normalMapUv:Pe&&f(v.normalMap.channel),displacementMapUv:pi&&f(v.displacementMap.channel),emissiveMapUv:$e&&f(v.emissiveMap.channel),metalnessMapUv:_i&&f(v.metalnessMap.channel),roughnessMapUv:Si&&f(v.roughnessMap.channel),anisotropyMapUv:Jt&&f(v.anisotropyMap.channel),clearcoatMapUv:R&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:lt&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:st&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:gt&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:et&&f(v.sheenRoughnessMap.channel),specularMapUv:it&&f(v.specularMap.channel),specularColorMapUv:ft&&f(v.specularColorMap.channel),specularIntensityMapUv:k&&f(v.specularIntensityMap.channel),transmissionMapUv:nt&&f(v.transmissionMap.channel),thicknessMapUv:j&&f(v.thicknessMap.channel),alphaMapUv:mt&&f(v.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(Pe||Li),vertexNormals:!!C.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!C.attributes.uv&&(Bt||mt),fog:!!N,useFog:v.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||C.attributes.normal===void 0&&Pe===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:bt,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:pt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:F.filter(Rt=>Rt.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:ct,decodeVideoTexture:Bt&&v.map.isVideoTexture===!0&&Ce.getTransfer(v.map.colorSpace)===qe,decodeVideoTextureEmissive:$e&&v.emissiveMap.isVideoTexture===!0&&Ce.getTransfer(v.emissiveMap.colorSpace)===qe,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===tn,flipSided:v.side===nn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:$t&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($t&&v.extensions.multiDraw===!0||Qt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return ee.vertexUv1s=l.has(1),ee.vertexUv2s=l.has(2),ee.vertexUv3s=l.has(3),l.clear(),ee}function x(v){const w=[];if(v.shaderID?w.push(v.shaderID):(w.push(v.customVertexShaderID),w.push(v.customFragmentShaderID)),v.defines!==void 0)for(const I in v.defines)w.push(I),w.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(w,v),g(w,v),w.push(s.outputColorSpace)),w.push(v.customProgramCacheKey),w.join()}function m(v,w){v.push(w.precision),v.push(w.outputColorSpace),v.push(w.envMapMode),v.push(w.envMapPMREM),v.push(w.envMapMaxLod),v.push(w.envMapSize),v.push(w.mapUv),v.push(w.alphaMapUv),v.push(w.lightMapUv),v.push(w.aoMapUv),v.push(w.bumpMapUv),v.push(w.normalMapUv),v.push(w.displacementMapUv),v.push(w.emissiveMapUv),v.push(w.metalnessMapUv),v.push(w.roughnessMapUv),v.push(w.anisotropyMapUv),v.push(w.clearcoatMapUv),v.push(w.clearcoatNormalMapUv),v.push(w.clearcoatRoughnessMapUv),v.push(w.diffuseRoughnessMapUv),v.push(w.iridescenceMapUv),v.push(w.iridescenceThicknessMapUv),v.push(w.sheenColorMapUv),v.push(w.sheenRoughnessMapUv),v.push(w.specularMapUv),v.push(w.specularColorMapUv),v.push(w.specularIntensityMapUv),v.push(w.transmissionMapUv),v.push(w.thicknessMapUv),v.push(w.combine),v.push(w.fogExp2),v.push(w.sizeAttenuation),v.push(w.morphTargetsCount),v.push(w.numSunLights),v.push(w.numDirLights),v.push(w.numPointLights),v.push(w.numSpotLights),v.push(w.numSpotLightMaps),v.push(w.numHemiLights),v.push(w.numRectAreaLights),v.push(w.numSunLightShadows),v.push(w.numDirLightShadows),v.push(w.numPointLightShadows),v.push(w.numSpotLightShadows),v.push(w.numSpotLightShadowsWithMaps),v.push(w.numLightProbes),v.push(w.numLightProbeGrids),v.push(w.shadowMapType),v.push(w.toneMapping),v.push(w.numClippingPlanes),v.push(w.numClipIntersection),v.push(w.depthPacking)}function g(v,w){r.disableAll(),w.instancing&&r.enable(0),w.instancingColor&&r.enable(1),w.instancingMorph&&r.enable(2),w.matcap&&r.enable(3),w.envMap&&r.enable(4),w.normalMapObjectSpace&&r.enable(5),w.normalMapTangentSpace&&r.enable(6),w.clearcoat&&r.enable(7),w.iridescence&&r.enable(8),w.alphaTest&&r.enable(9),w.vertexColors&&r.enable(10),w.vertexAlphas&&r.enable(11),w.vertexUv1s&&r.enable(12),w.vertexUv2s&&r.enable(13),w.vertexUv3s&&r.enable(14),w.vertexTangents&&r.enable(15),w.anisotropy&&r.enable(16),w.alphaHash&&r.enable(17),w.batching&&r.enable(18),w.dispersion&&r.enable(19),w.retroreflection&&r.enable(24),w.diffuseRoughness&&r.enable(25),w.batchingColor&&r.enable(20),w.gradientMap&&r.enable(21),w.packedNormalMap&&r.enable(22),w.vertexNormals&&r.enable(23),v.push(r.mask),r.disableAll(),w.fog&&r.enable(0),w.useFog&&r.enable(1),w.flatShading&&r.enable(2),w.logarithmicDepthBuffer&&r.enable(3),w.reversedDepthBuffer&&r.enable(4),w.skinning&&r.enable(5),w.morphTargets&&r.enable(6),w.morphNormals&&r.enable(7),w.morphColors&&r.enable(8),w.premultipliedAlpha&&r.enable(9),w.shadowMapEnabled&&r.enable(10),w.doubleSided&&r.enable(11),w.flipSided&&r.enable(12),w.useDepthPacking&&r.enable(13),w.dithering&&r.enable(14),w.transmission&&r.enable(15),w.sheen&&r.enable(16),w.opaque&&r.enable(17),w.pointsUvs&&r.enable(18),w.decodeVideoTexture&&r.enable(19),w.decodeVideoTextureEmissive&&r.enable(20),w.alphaToCoverage&&r.enable(21),w.numLightProbeGrids>0&&r.enable(22),w.hasPositionAttribute&&r.enable(23),v.push(r.mask)}function y(v){const w=d[v.type];let I;if(w){const D=kn[w];I=gp.clone(D.uniforms)}else I=v.uniforms;return I}function _(v,w){let I=u.get(w);return I!==void 0?++I.usedTimes:(I=new zv(s,w,v,n),c.push(I),u.set(w,I)),I}function M(v){if(--v.usedTimes===0){const w=c.indexOf(v);c[w]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function A(v){o.remove(v)}function E(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:_,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:E}}function Yv(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let o=s.get(r);return o===void 0&&(o={},s.set(r,o)),o}function i(r){s.delete(r)}function n(r,o,l){s.get(r)[o]=l}function a(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:a}}function qv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function mh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function gh(){const s=[];let t=0;const e=[],i=[],n=[];function a(){t=0,e.length=0,i.length=0,n.length=0}function r(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,x,m,g){let y=s[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:r(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},s[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=r(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=m,y.group=g),t++,y}function l(d,f,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);const _=o(d,f,p,x,m,g);p.transmission>0?i.push(_):p.transparent===!0?n.push(_):e.push(_)}function c(d,f,p,x,m,g){const y=o(d,f,p,x,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):e.unshift(y)}function u(d,f){e.length>1&&e.sort(d||qv),i.length>1&&i.sort(f||mh),n.length>1&&n.sort(f||mh)}function h(){for(let d=t,f=s.length;d<f;d++){const p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:a,push:l,unshift:c,finish:h,sort:u}}function Zv(){let s=new WeakMap;function t(i,n){const a=s.get(i);let r;return a===void 0?(r=new gh,s.set(i,[r])):n>=a.length?(r=new gh,a.push(r)):r=a[n],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function $v(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new T,color:new Yt};break;case"SpotLight":e={position:new T,direction:new T,color:new Yt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new T,color:new Yt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new T,skyColor:new Yt,groundColor:new Yt};break;case"RectAreaLight":e={color:new Yt,position:new T,halfWidth:new T,halfHeight:new T};break}return s[t.id]=e,e}}}function Kv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let Jv=0;function Qv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function jv(s){const t=new $v,e=Kv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new T);const n=new T,a=new Ve,r=new Ve;function o(c){let u=0,h=0,d=0;for(let F=0;F<9;F++)i.probe[F].set(0,0,0);let f=0,p=0,x=0,m=0,g=0,y=0,_=0,M=0,A=0,E=0,v=0,w=0,I=0,D=0;c.sort(Qv);for(let F=0,N=c.length;F<N;F++){const C=c[F],V=C.color,$=C.intensity,B=C.distance;let K=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Ds?K=C.shadow.map.texture:K=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)u+=V.r*$,h+=V.g*$,d+=V.b*$;else if(C.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(C.sh.coefficients[W],$);D++}else if(C.isSunLight){const W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const G=C.shadow,J=e.get(C);J.shadowIntensity=G.intensity,J.shadowBias=G.bias,J.shadowNormalBias=G.normalBias,J.shadowRadius=G.radius,J.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[p]=J,i.sunShadowMap[p]=K;const pt=G.getViewportCount();for(let Ht=0;Ht<pt;Ht++)i.sunShadowMatrix[x+Ht]=G.getMatrix(Ht),i.sunShadowCascade[x+Ht]=G._cascadeData[Ht];x+=pt,p++}i.sun[f]=W,f++}else if(C.isDirectionalLight){const W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const G=C.shadow,J=e.get(C);J.shadowIntensity=G.intensity,J.shadowBias=G.bias,J.shadowNormalBias=G.normalBias,J.shadowRadius=G.radius,J.shadowMapSize=G.mapSize,i.directionalShadow[m]=J,i.directionalShadowMap[m]=K,i.directionalShadowMatrix[m]=C.shadow.matrix,A++}i.directional[m]=W,m++}else if(C.isSpotLight){const W=t.get(C);W.position.setFromMatrixPosition(C.matrixWorld),W.color.copy(V).multiplyScalar($),W.distance=B,W.coneCos=Math.cos(C.angle),W.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),W.decay=C.decay,i.spot[y]=W;const G=C.shadow;if(C.map&&(i.spotLightMap[w]=C.map,w++,G.updateMatrices(C),C.castShadow&&I++),i.spotLightMatrix[y]=G.matrix,C.castShadow){const J=e.get(C);J.shadowIntensity=G.intensity,J.shadowBias=G.bias,J.shadowNormalBias=G.normalBias,J.shadowRadius=G.radius,J.shadowMapSize=G.mapSize,i.spotShadow[y]=J,i.spotShadowMap[y]=K,v++}y++}else if(C.isRectAreaLight){const W=t.get(C);W.color.copy(V).multiplyScalar($),W.halfWidth.set(C.width*.5,0,0),W.halfHeight.set(0,C.height*.5,0),i.rectArea[_]=W,_++}else if(C.isPointLight){const W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),W.distance=C.distance,W.decay=C.decay,C.castShadow){const G=C.shadow,J=e.get(C);J.shadowIntensity=G.intensity,J.shadowBias=G.bias,J.shadowNormalBias=G.normalBias,J.shadowRadius=G.radius,J.shadowMapSize=G.mapSize,J.shadowCameraNear=G.camera.near,J.shadowCameraFar=G.camera.far,i.pointShadow[g]=J,i.pointShadowMap[g]=K,i.pointShadowMatrix[g]=C.shadow.matrix,E++}i.point[g]=W,g++}else if(C.isHemisphereLight){const W=t.get(C);W.skyColor.copy(C.color).multiplyScalar($),W.groundColor.copy(C.groundColor).multiplyScalar($),i.hemi[M]=W,M++}}_>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Dt.LTC_FLOAT_1,i.rectAreaLTC2=Dt.LTC_FLOAT_2):(i.rectAreaLTC1=Dt.LTC_HALF_1,i.rectAreaLTC2=Dt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const U=i.hash;(U.sunLength!==f||U.directionalLength!==m||U.pointLength!==g||U.spotLength!==y||U.rectAreaLength!==_||U.hemiLength!==M||U.numSunShadows!==p||U.numDirectionalShadows!==A||U.numPointShadows!==E||U.numSpotShadows!==v||U.numSpotMaps!==w||U.numLightProbes!==D)&&(i.sun.length=f,i.directional.length=m,i.spot.length=y,i.rectArea.length=_,i.point.length=g,i.hemi.length=M,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+w-I,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=D,U.sunLength=f,U.directionalLength=m,U.pointLength=g,U.spotLength=y,U.rectAreaLength=_,U.hemiLength=M,U.numSunShadows=p,U.numDirectionalShadows=A,U.numPointShadows=E,U.numSpotShadows=v,U.numSpotMaps=w,U.numLightProbes=D,i.version=Jv++)}function l(c,u){let h=0,d=0,f=0,p=0,x=0,m=0;const g=u.matrixWorldInverse;for(let y=0,_=c.length;y<_;y++){const M=c[y];if(M.isSunLight){const A=i.sun[h];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),h++}else if(M.isDirectionalLight){const A=i.directional[d];A.direction.setFromMatrixPosition(M.matrixWorld),n.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(n),A.direction.transformDirection(g),d++}else if(M.isSpotLight){const A=i.spot[p];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(M.matrixWorld),n.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(n),A.direction.transformDirection(g),p++}else if(M.isRectAreaLight){const A=i.rectArea[x];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),r.identity(),a.copy(M.matrixWorld),a.premultiply(g),r.extractRotation(a),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(r),A.halfHeight.applyMatrix4(r),x++}else if(M.isPointLight){const A=i.point[f];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){const A=i.hemi[m];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:i}}function vh(s){const t=new jv(s),e=[],i=[],n=[];function a(h){u.camera=h,e.length=0,i.length=0,n.length=0}function r(h){h.isLightProbeGrid?n.push(h):e.push(h)}function o(h){i.push(h)}function l(){t.setup(e),n.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){t.setupView(e,h)}const u={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:l,setupLightsView:c,pushLight:r,pushShadow:o}}function tx(s){let t=new WeakMap;function e(n,a=0){const r=t.get(n);let o;return r===void 0?(o=new vh(s),t.set(n,[o])):a>=r.length?(o=new vh(s),r.push(o)):o=r[a],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const ex=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ix=`uniform sampler2D shadow_pass;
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
}`,nx=[new T(1,0,0),new T(-1,0,0),new T(0,1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1)],sx=[new T(0,-1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1),new T(0,-1,0),new T(0,-1,0)],xh=new Ve,Sa=new T,Uo=new T;function ax(s,t,e){let i=new $r;const n=new Pt,a=new Pt,r=new ri,o=new yp,l=new _p,c={},u=e.maxTextureSize,h={[xs]:nn,[nn]:xs,[tn]:tn},d=new Vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pt},radius:{value:4}},vertexShader:ex,fragmentShader:ix}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new yi;p.setAttribute("position",new hi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new At(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dr;let g=this.type;this.render=function(E,v,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===xd&&(le("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Dr);const I=s.getRenderTarget(),D=s.getActiveCubeFace(),U=s.getActiveMipmapLevel(),F=s.state;F.setBlending(na),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const N=g!==this.type;N&&v.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(V=>V.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,V=E.length;C<V;C++){const $=E[C],B=$.shadow;if(B===void 0){le("WebGLShadowMap:",$,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;n.copy(B.mapSize);const K=B.getFrameExtents();n.multiply(K),a.copy(B.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(a.x=Math.floor(u/K.x),n.x=a.x*K.x,B.mapSize.x=a.x),n.y>u&&(a.y=Math.floor(u/K.y),n.y=a.y*K.y,B.mapSize.y=a.y));const W=s.state.buffers.depth.getReversed();if(B.camera._reversedDepth=W,B.map===null||N===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Ta){if($.isPointLight){le("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new zn(n.x,n.y,{format:Ds,type:Hn,minFilter:en,magFilter:en,generateMipmaps:!1}),B.map.texture.name=$.name+".shadowMap",B.map.depthTexture=new oa(n.x,n.y,On),B.map.depthTexture.name=$.name+".shadowMapDepth",B.map.depthTexture.format=Ms,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ui,B.map.depthTexture.magFilter=Ui}else $.isPointLight?(B.map=new ec(n.x),B.map.depthTexture=new yu(n.x,Gn)):(B.map=new zn(n.x,n.y),B.map.depthTexture=new oa(n.x,n.y,Gn)),B.map.depthTexture.name=$.name+".shadowMap",B.map.depthTexture.format=Ms,this.type===Dr?(B.map.depthTexture.compareFunction=W?lu:ou,B.map.depthTexture.minFilter=en,B.map.depthTexture.magFilter=en):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ui,B.map.depthTexture.magFilter=Ui);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==n.x||B.map.height!==n.y)&&B.map.setSize(n.x,n.y);const G=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();$.isPointLight!==!0&&B.updateMatrices($,w);const J=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:w.layers;for(let pt=0;pt<G;pt++){const Ht=B.getCamera(pt);if($.isPointLight){const Z=B.camera,vt=B.matrix,St=$.distance||Z.far;St!==Z.far&&(Z.far=St,Z.updateProjectionMatrix()),Sa.setFromMatrixPosition($.matrixWorld),Z.position.copy(Sa),Uo.copy(Z.position),Uo.add(nx[pt]),Z.up.copy(sx[pt]),Z.lookAt(Uo),Z.updateMatrixWorld(),vt.makeTranslation(-Sa.x,-Sa.y,-Sa.z),xh.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),B._frustum.setFromProjectionMatrix(xh,Z.coordinateSystem,Z.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)s.setRenderTarget(B.map,pt),s.clear();else{pt===0&&(s.setRenderTarget(B.map),s.clear());const Z=B.getViewport(pt);r.set(a.x*Z.x,a.y*Z.y,a.x*Z.z,a.y*Z.w),F.viewport(r)}i=B.getFrustum(pt),M(v,w,Ht,$,J,this.type)}B.isPointLightShadow!==!0&&this.type===Ta&&y(B,w),B.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(I,D,U)};function y(E,v){const w=t.update(x);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new zn(n.x,n.y,{format:Ds,type:Hn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),d.uniforms.shadow_pass.value=E.map.depthTexture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(v,null,w,d,x,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(v,null,w,f,x,null)}function _(E,v,w,I){let D=null;const U=w.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(U!==void 0)D=U;else if(D=w.isPointLight===!0?l:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const F=D.uuid,N=v.uuid;let C=c[F];C===void 0&&(C={},c[F]=C);let V=C[N];V===void 0&&(V=D.clone(),C[N]=V,v.addEventListener("dispose",A)),D=V}if(D.visible=v.visible,D.wireframe=v.wireframe,I===Ta?D.side=v.shadowSide!==null?v.shadowSide:v.side:D.side=v.shadowSide!==null?v.shadowSide:h[v.side],D.alphaMap=v.alphaMap,D.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,D.map=v.map,D.clipShadows=v.clipShadows,D.clippingPlanes=v.clippingPlanes,D.clipIntersection=v.clipIntersection,D.displacementMap=v.displacementMap,D.displacementScale=v.displacementScale,D.displacementBias=v.displacementBias,D.wireframeLinewidth=v.wireframeLinewidth,D.linewidth=v.linewidth,w.isPointLight===!0&&D.isMeshDistanceMaterial===!0){const F=s.properties.get(D);F.light=w}return D}function M(E,v,w,I,D,U){if(E.visible===!1)return;if(E.layers.test(D)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&U===Ta)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,E.matrixWorld);const C=t.update(E),V=E.material;if(Array.isArray(V)){const $=C.groups;for(let B=0,K=$.length;B<K;B++){const W=$[B],G=V[W.materialIndex];if(G&&G.visible){const J=_(E,G,I,U);E.onBeforeShadow(s,E,v,w,C,J,W),s.renderBufferDirect(w,null,C,J,E,W),E.onAfterShadow(s,E,v,w,C,J,W)}}}else if(V.visible){const $=_(E,V,I,U);E.onBeforeShadow(s,E,v,w,C,$,null),s.renderBufferDirect(w,null,C,$,E,null),E.onAfterShadow(s,E,v,w,C,$,null)}}const N=E.children;for(let C=0,V=N.length;C<V;C++)M(N[C],v,w,I,D,U)}function A(E){E.target.removeEventListener("dispose",A);for(const w in c){const I=c[w],D=E.target.uuid;D in I&&(I[D].dispose(),delete I[D])}}}function rx(s,t){function e(){let k=!1;const nt=new ri;let j=null;const dt=new ri(0,0,0,0);return{setMask:function(mt){j!==mt&&!k&&(s.colorMask(mt,mt,mt,mt),j=mt)},setLocked:function(mt){k=mt},setClear:function(mt,xt,Xt,$t,ct){ct===!0&&(mt*=$t,xt*=$t,Xt*=$t),nt.set(mt,xt,Xt,$t),dt.equals(nt)===!1&&(s.clearColor(mt,xt,Xt,$t),dt.copy(nt))},reset:function(){k=!1,j=null,dt.set(-1,0,0,0)}}}function i(){let k=!1,nt=!1,j=null,dt=null,mt=null;return{setReversed:function(xt){if(nt!==xt){const Xt=t.get("EXT_clip_control");xt?Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.ZERO_TO_ONE_EXT):Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.NEGATIVE_ONE_TO_ONE_EXT),nt=xt;const $t=mt;mt=null,this.setClear($t)}},getReversed:function(){return nt},setTest:function(xt){xt?bt(s.DEPTH_TEST):Wt(s.DEPTH_TEST)},setMask:function(xt){j!==xt&&!k&&(s.depthMask(xt),j=xt)},setFunc:function(xt){if(nt&&(xt=Jd[xt]),dt!==xt){switch(xt){case Xo:s.depthFunc(s.NEVER);break;case Yo:s.depthFunc(s.ALWAYS);break;case qo:s.depthFunc(s.LESS);break;case Ba:s.depthFunc(s.LEQUAL);break;case Zo:s.depthFunc(s.EQUAL);break;case $o:s.depthFunc(s.GEQUAL);break;case Ko:s.depthFunc(s.GREATER);break;case Jo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}dt=xt}},setLocked:function(xt){k=xt},setClear:function(xt){mt!==xt&&(mt=xt,nt&&(xt=1-xt),s.clearDepth(xt))},reset:function(){k=!1,j=null,dt=null,mt=null,nt=!1}}}function n(){let k=!1,nt=null,j=null,dt=null,mt=null,xt=null,Xt=null,$t=null,ct=null;return{setTest:function(Vt){k||(Vt?bt(s.STENCIL_TEST):Wt(s.STENCIL_TEST))},setMask:function(Vt){nt!==Vt&&!k&&(s.stencilMask(Vt),nt=Vt)},setFunc:function(Vt,ee,Rt){(j!==Vt||dt!==ee||mt!==Rt)&&(s.stencilFunc(Vt,ee,Rt),j=Vt,dt=ee,mt=Rt)},setOp:function(Vt,ee,Rt){(xt!==Vt||Xt!==ee||$t!==Rt)&&(s.stencilOp(Vt,ee,Rt),xt=Vt,Xt=ee,$t=Rt)},setLocked:function(Vt){k=Vt},setClear:function(Vt){ct!==Vt&&(s.clearStencil(Vt),ct=Vt)},reset:function(){k=!1,nt=null,j=null,dt=null,mt=null,xt=null,Xt=null,$t=null,ct=null}}}const a=new e,r=new i,o=new n;let l={};const c=new WeakMap;let u={},h={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,_=null,M=null,A=null,E=null,v=null,w=new Yt(0,0,0),I=0,D=!1,U=null,F=null,N=null,C=null,V=null;const $=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,K=0;const W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),B=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),B=K>=2);let G=null,J={};const pt=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),Z=new ri().fromArray(pt),vt=new ri().fromArray(Ht);function St(k,nt,j,dt){const mt=new Uint8Array(4),xt=s.createTexture();s.bindTexture(k,xt),s.texParameteri(k,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(k,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Xt=0;Xt<j;Xt++)k===s.TEXTURE_3D||k===s.TEXTURE_2D_ARRAY?s.texImage3D(nt,0,s.RGBA,1,1,dt,0,s.RGBA,s.UNSIGNED_BYTE,mt):s.texImage2D(nt+Xt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,mt);return xt}const Ft={};Ft[s.TEXTURE_2D]=St(s.TEXTURE_2D,s.TEXTURE_2D,1),Ft[s.TEXTURE_CUBE_MAP]=St(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ft[s.TEXTURE_2D_ARRAY]=St(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ft[s.TEXTURE_3D]=St(s.TEXTURE_3D,s.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),bt(s.DEPTH_TEST),r.setFunc(Ba),Ze(!1),Pe(fc),bt(s.CULL_FACE),Xe(na);function bt(k){u[k]!==!0&&(s.enable(k),u[k]=!0)}function Wt(k){u[k]!==!1&&(s.disable(k),u[k]=!1)}function Qt(k,nt){return d[k]!==nt?(s.bindFramebuffer(k,nt),d[k]=nt,k===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=nt),k===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=nt),!0):!1}function Bt(k,nt){let j=p,dt=!1;if(k){j=f.get(nt),j===void 0&&(j=[],f.set(nt,j));const mt=k.textures;if(j.length!==mt.length||j[0]!==s.COLOR_ATTACHMENT0){for(let xt=0,Xt=mt.length;xt<Xt;xt++)j[xt]=s.COLOR_ATTACHMENT0+xt;j.length=mt.length,dt=!0}}else j[0]!==s.BACK&&(j[0]=s.BACK,dt=!0);dt&&s.drawBuffers(j)}function fe(k){return x!==k?(s.useProgram(k),x=k,!0):!1}const xe={[ea]:s.FUNC_ADD,[yd]:s.FUNC_SUBTRACT,[_d]:s.FUNC_REVERSE_SUBTRACT};xe[Sd]=s.MIN,xe[wd]=s.MAX;const se={[bd]:s.ZERO,[Ad]:s.ONE,[Td]:s.SRC_COLOR,[Vh]:s.SRC_ALPHA,[Ld]:s.SRC_ALPHA_SATURATE,[Cd]:s.DST_COLOR,[Pd]:s.DST_ALPHA,[Ed]:s.ONE_MINUS_SRC_COLOR,[Wh]:s.ONE_MINUS_SRC_ALPHA,[Dd]:s.ONE_MINUS_DST_COLOR,[Rd]:s.ONE_MINUS_DST_ALPHA,[Id]:s.CONSTANT_COLOR,[Fd]:s.ONE_MINUS_CONSTANT_COLOR,[Nd]:s.CONSTANT_ALPHA,[Ud]:s.ONE_MINUS_CONSTANT_ALPHA};function Xe(k,nt,j,dt,mt,xt,Xt,$t,ct,Vt){if(k===na){m===!0&&(Wt(s.BLEND),m=!1);return}if(m===!1&&(bt(s.BLEND),m=!0),k!==Md){if(k!==g||Vt!==D){if((y!==ea||A!==ea)&&(s.blendEquation(s.FUNC_ADD),y=ea,A=ea),Vt)switch(k){case Ca:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pc:s.blendFunc(s.ONE,s.ONE);break;case mc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case gc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:De("WebGLState: Invalid blending: ",k);break}else switch(k){case Ca:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pc:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case mc:De("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gc:De("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:De("WebGLState: Invalid blending: ",k);break}_=null,M=null,E=null,v=null,w.set(0,0,0),I=0,g=k,D=Vt}return}mt=mt||nt,xt=xt||j,Xt=Xt||dt,(nt!==y||mt!==A)&&(s.blendEquationSeparate(xe[nt],xe[mt]),y=nt,A=mt),(j!==_||dt!==M||xt!==E||Xt!==v)&&(s.blendFuncSeparate(se[j],se[dt],se[xt],se[Xt]),_=j,M=dt,E=xt,v=Xt),($t.equals(w)===!1||ct!==I)&&(s.blendColor($t.r,$t.g,$t.b,ct),w.copy($t),I=ct),g=k,D=!1}function Se(k,nt){k.side===tn?Wt(s.CULL_FACE):bt(s.CULL_FACE);let j=k.side===nn;nt&&(j=!j),Ze(j),k.blending===Ca&&k.transparent===!1?Xe(na):Xe(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),r.setFunc(k.depthFunc),r.setTest(k.depthTest),r.setMask(k.depthWrite),a.setMask(k.colorWrite);const dt=k.stencilWrite;o.setTest(dt),dt&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),$e(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?bt(s.SAMPLE_ALPHA_TO_COVERAGE):Wt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ze(k){U!==k&&(k?s.frontFace(s.CW):s.frontFace(s.CCW),U=k)}function Pe(k){k!==gd?(bt(s.CULL_FACE),k!==F&&(k===fc?s.cullFace(s.BACK):k===vd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Wt(s.CULL_FACE),F=k}function pi(k){k!==N&&(B&&s.lineWidth(k),N=k)}function $e(k,nt,j){k?(bt(s.POLYGON_OFFSET_FILL),(C!==nt||V!==j)&&(C=nt,V=j,r.getReversed()&&(nt=-nt,j=-j),s.polygonOffset(nt,j))):Wt(s.POLYGON_OFFSET_FILL)}function _i(k){k?bt(s.SCISSOR_TEST):Wt(s.SCISSOR_TEST)}function Si(k){k===void 0&&(k=s.TEXTURE0+$-1),G!==k&&(s.activeTexture(k),G=k)}function Li(k,nt,j){j===void 0&&(G===null?j=s.TEXTURE0+$-1:j=G);let dt=J[j];dt===void 0&&(dt={type:void 0,texture:void 0},J[j]=dt),(dt.type!==k||dt.texture!==nt)&&(G!==j&&(s.activeTexture(j),G=j),s.bindTexture(k,nt||Ft[k]),dt.type=k,dt.texture=nt)}function z(){const k=J[G];k!==void 0&&k.type!==void 0&&(s.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function wi(){try{s.compressedTexImage2D(...arguments)}catch(k){De("WebGLState:",k)}}function Ye(){try{s.compressedTexImage3D(...arguments)}catch(k){De("WebGLState:",k)}}function te(){try{s.texSubImage2D(...arguments)}catch(k){De("WebGLState:",k)}}function ut(){try{s.texSubImage3D(...arguments)}catch(k){De("WebGLState:",k)}}function Le(){try{s.compressedTexSubImage2D(...arguments)}catch(k){De("WebGLState:",k)}}function Nt(){try{s.compressedTexSubImage3D(...arguments)}catch(k){De("WebGLState:",k)}}function Jt(){try{s.texStorage2D(...arguments)}catch(k){De("WebGLState:",k)}}function R(){try{s.texStorage3D(...arguments)}catch(k){De("WebGLState:",k)}}function S(){try{s.texImage2D(...arguments)}catch(k){De("WebGLState:",k)}}function Y(){try{s.texImage3D(...arguments)}catch(k){De("WebGLState:",k)}}function lt(k){return h[k]!==void 0?h[k]:s.getParameter(k)}function st(k,nt){h[k]!==nt&&(s.pixelStorei(k,nt),h[k]=nt)}function gt(k){Z.equals(k)===!1&&(s.scissor(k.x,k.y,k.z,k.w),Z.copy(k))}function _t(k){vt.equals(k)===!1&&(s.viewport(k.x,k.y,k.z,k.w),vt.copy(k))}function et(k,nt){let j=c.get(nt);j===void 0&&(j=new WeakMap,c.set(nt,j));let dt=j.get(k);dt===void 0&&(dt=s.getUniformBlockIndex(nt,k.name),s.uniformBlockBinding(nt,dt,dt),j.set(k,dt))}function it(k,nt,j){const mt=c.get(nt).get(k);l[mt]!==j&&(s.bindBufferBase(s.UNIFORM_BUFFER,mt,j),l[mt]=j)}function ft(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},h={},G=null,J={},d={},l={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,_=null,M=null,A=null,E=null,v=null,w=new Yt(0,0,0),I=0,D=!1,U=null,F=null,N=null,C=null,V=null,Z.set(0,0,s.canvas.width,s.canvas.height),vt.set(0,0,s.canvas.width,s.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:bt,disable:Wt,bindFramebuffer:Qt,drawBuffers:Bt,useProgram:fe,setBlending:Xe,setMaterial:Se,setFlipSided:Ze,setCullFace:Pe,setLineWidth:pi,setPolygonOffset:$e,setScissorTest:_i,activeTexture:Si,bindTexture:Li,unbindTexture:z,compressedTexImage2D:wi,compressedTexImage3D:Ye,texImage2D:S,texImage3D:Y,pixelStorei:st,getParameter:lt,updateUBOMapping:et,uniformBlockBinding:it,texStorage2D:Jt,texStorage3D:R,texSubImage2D:te,texSubImage3D:ut,compressedTexSubImage2D:Le,compressedTexSubImage3D:Nt,scissor:gt,viewport:_t,reset:ft}}function ox(s,t,e,i,n,a,r){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Pt,u=new WeakMap,h=new Set;let d;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(R=>p.delete(R));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,S){return m?new OffscreenCanvas(R,S):Yr("canvas")}function y(R,S,Y){let lt=1;const st=Jt(R);if((st.width>Y||st.height>Y)&&(lt=Y/Math.max(st.width,st.height)),lt<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const gt=Math.floor(lt*st.width),_t=Math.floor(lt*st.height);d===void 0&&(d=g(gt,_t));const et=S?g(gt,_t):d;return et.width=gt,et.height=_t,et.getContext("2d").drawImage(R,0,0,gt,_t),le("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+gt+"x"+_t+")."),et}else return"data"in R&&le("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),R;return R}function _(R){return R.generateMipmaps}function M(R){s.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function E(R,S,Y,lt,st,gt=!1){if(R!==null){if(s[R]!==void 0)return s[R];le("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let _t;lt&&(_t=t.get("EXT_texture_norm16"),_t||le("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let et=S;if(S===s.RED&&(Y===s.FLOAT&&(et=s.R32F),Y===s.HALF_FLOAT&&(et=s.R16F),Y===s.UNSIGNED_BYTE&&(et=s.R8),Y===s.UNSIGNED_SHORT&&_t&&(et=_t.R16_EXT),Y===s.SHORT&&_t&&(et=_t.R16_SNORM_EXT)),S===s.RED_INTEGER&&(Y===s.UNSIGNED_BYTE&&(et=s.R8UI),Y===s.UNSIGNED_SHORT&&(et=s.R16UI),Y===s.UNSIGNED_INT&&(et=s.R32UI),Y===s.BYTE&&(et=s.R8I),Y===s.SHORT&&(et=s.R16I),Y===s.INT&&(et=s.R32I)),S===s.RG&&(Y===s.FLOAT&&(et=s.RG32F),Y===s.HALF_FLOAT&&(et=s.RG16F),Y===s.UNSIGNED_BYTE&&(et=s.RG8),Y===s.UNSIGNED_SHORT&&_t&&(et=_t.RG16_EXT),Y===s.SHORT&&_t&&(et=_t.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(Y===s.UNSIGNED_BYTE&&(et=s.RG8UI),Y===s.UNSIGNED_SHORT&&(et=s.RG16UI),Y===s.UNSIGNED_INT&&(et=s.RG32UI),Y===s.BYTE&&(et=s.RG8I),Y===s.SHORT&&(et=s.RG16I),Y===s.INT&&(et=s.RG32I)),S===s.RGB_INTEGER&&(Y===s.UNSIGNED_BYTE&&(et=s.RGB8UI),Y===s.UNSIGNED_SHORT&&(et=s.RGB16UI),Y===s.UNSIGNED_INT&&(et=s.RGB32UI),Y===s.BYTE&&(et=s.RGB8I),Y===s.SHORT&&(et=s.RGB16I),Y===s.INT&&(et=s.RGB32I)),S===s.RGBA_INTEGER&&(Y===s.UNSIGNED_BYTE&&(et=s.RGBA8UI),Y===s.UNSIGNED_SHORT&&(et=s.RGBA16UI),Y===s.UNSIGNED_INT&&(et=s.RGBA32UI),Y===s.BYTE&&(et=s.RGBA8I),Y===s.SHORT&&(et=s.RGBA16I),Y===s.INT&&(et=s.RGBA32I)),S===s.RGB&&(Y===s.UNSIGNED_SHORT&&_t&&(et=_t.RGB16_EXT),Y===s.SHORT&&_t&&(et=_t.RGB16_SNORM_EXT),Y===s.UNSIGNED_INT_5_9_9_9_REV&&(et=s.RGB9_E5),Y===s.UNSIGNED_INT_10F_11F_11F_REV&&(et=s.R11F_G11F_B10F)),S===s.RGBA){const it=gt?Wr:Ce.getTransfer(st);Y===s.FLOAT&&(et=s.RGBA32F),Y===s.HALF_FLOAT&&(et=s.RGBA16F),Y===s.UNSIGNED_BYTE&&(et=it===qe?s.SRGB8_ALPHA8:s.RGBA8),Y===s.UNSIGNED_SHORT&&_t&&(et=_t.RGBA16_EXT),Y===s.SHORT&&_t&&(et=_t.RGBA16_SNORM_EXT),Y===s.UNSIGNED_SHORT_4_4_4_4&&(et=s.RGBA4),Y===s.UNSIGNED_SHORT_5_5_5_1&&(et=s.RGB5_A1)}return(et===s.R16F||et===s.R32F||et===s.RG16F||et===s.RG32F||et===s.RGBA16F||et===s.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function v(R,S){let Y;return R?S===null||S===Gn||S===ra?Y=s.DEPTH24_STENCIL8:S===On?Y=s.DEPTH32F_STENCIL8:S===Ga&&(Y=s.DEPTH24_STENCIL8,le("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Gn||S===ra?Y=s.DEPTH_COMPONENT24:S===On?Y=s.DEPTH_COMPONENT32F:S===Ga&&(Y=s.DEPTH_COMPONENT16),Y}function w(R,S){return _(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ui&&R.minFilter!==en?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function I(R){const S=new WeakRef(R);i.get(R).__ref=S,p.add(S),x.register(R,S,S)}function D(R){const S=i.get(R).__ref;S!==void 0&&(p.delete(S),x.unregister(S))}function U(R){N(R.target)}function F(R){C(R.target)}function N(R){R.removeEventListener("dispose",U),D(R),$(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&h.delete(R)}function C(R){R.removeEventListener("dispose",F),D(R),K(R)}function V(){for(const R of p){const S=R.deref();S!==void 0&&(S.isRenderTarget===!0?C(S):N(S))}p.clear(),h.clear()}function $(R){const S=i.get(R);if(S.__webglInit===void 0)return;const Y=R.source,lt=f.get(Y);if(lt){const st=lt[S.__cacheKey];st.usedTimes--,st.usedTimes===0&&B(R),Object.keys(lt).length===0&&f.delete(Y)}i.remove(R)}function B(R){const S=i.get(R);s.deleteTexture(S.__webglTexture);const Y=R.source,lt=f.get(Y);delete lt[S.__cacheKey],r.memory.textures--}function K(R){const S=i.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();const Y=R.depthTexture;if(Y&&Y.renderTarget===R&&N(Y),R.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(S.__webglFramebuffer[st]))for(let gt=0;gt<S.__webglFramebuffer[st].length;gt++)s.deleteFramebuffer(S.__webglFramebuffer[st][gt]);else s.deleteFramebuffer(S.__webglFramebuffer[st]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[st])}else{if(Array.isArray(S.__webglFramebuffer))for(let st=0;st<S.__webglFramebuffer.length;st++)s.deleteFramebuffer(S.__webglFramebuffer[st]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let st=0;st<S.__webglColorRenderbuffer.length;st++)S.__webglColorRenderbuffer[st]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[st]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const lt=R.textures;for(let st=0,gt=lt.length;st<gt;st++){const _t=i.get(lt[st]);_t.__webglTexture&&(s.deleteTexture(_t.__webglTexture),r.memory.textures--),i.remove(lt[st])}i.remove(R)}let W=0;function G(){W=0}function J(){return W}function pt(R){W=R}function Ht(){const R=W;return R>=n.maxTextures&&le("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),W+=1,R}function Z(R){const S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function vt(R,S){const Y=i.get(R);if(R.isVideoTexture&&Le(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&Y.__version!==R.version){const lt=R.image;if(lt===null)le("WebGLRenderer: Texture marked for update but no image data found.");else if(lt.complete===!1)le("WebGLRenderer: Texture marked for update but image is incomplete");else{Se(Y,R,S);return}}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,Y.__webglTexture,s.TEXTURE0+S)}function St(R,S){const Y=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){Se(Y,R,S);return}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,Y.__webglTexture,s.TEXTURE0+S)}function Ft(R,S){const Y=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){Se(Y,R,S);return}e.bindTexture(s.TEXTURE_3D,Y.__webglTexture,s.TEXTURE0+S)}function bt(R,S){const Y=i.get(R);if(R.version>0&&Y.__version!==R.version){Ze(Y,R,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture,s.TEXTURE0+S)}const Wt={[Qo]:s.REPEAT,[ts]:s.CLAMP_TO_EDGE,[jo]:s.MIRRORED_REPEAT},Qt={[Ui]:s.NEAREST,[Bd]:s.NEAREST_MIPMAP_NEAREST,[Ja]:s.NEAREST_MIPMAP_LINEAR,[en]:s.LINEAR,[lo]:s.LINEAR_MIPMAP_NEAREST,[ms]:s.LINEAR_MIPMAP_LINEAR},Bt={[Vd]:s.NEVER,[cu]:s.ALWAYS,[Wd]:s.LESS,[ou]:s.LEQUAL,[Xd]:s.EQUAL,[lu]:s.GEQUAL,[Yd]:s.GREATER,[qd]:s.NOTEQUAL};function fe(R,S){if(S.type===On&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===en||S.magFilter===lo||S.magFilter===Ja||S.magFilter===ms||S.minFilter===en||S.minFilter===lo||S.minFilter===Ja||S.minFilter===ms)&&le("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,Wt[S.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Wt[S.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Wt[S.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,Qt[S.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,Qt[S.minFilter]),S.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Bt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Ui||S.minFilter!==Ja&&S.minFilter!==ms||S.type===On&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const Y=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function xe(R,S){let Y=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",U),I(S));const lt=S.source;let st=f.get(lt);st===void 0&&(st={},f.set(lt,st));const gt=Z(S);if(gt!==R.__cacheKey){st[gt]===void 0&&(st[gt]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,Y=!0),st[gt].usedTimes++;const _t=st[R.__cacheKey];_t!==void 0&&(st[R.__cacheKey].usedTimes--,_t.usedTimes===0&&B(S)),R.__cacheKey=gt,R.__webglTexture=st[gt].texture}return Y}function se(R,S,Y){return Math.floor(Math.floor(R/Y)/S)}function Xe(R,S,Y,lt){const gt=R.updateRanges;if(gt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,Y,lt,S.data);else{gt.sort((k,nt)=>k.start-nt.start);let _t=0;for(let k=1;k<gt.length;k++){const nt=gt[_t],j=gt[k],dt=nt.start+nt.count,mt=se(j.start,S.width,4),xt=se(nt.start,S.width,4);j.start<=dt+1&&mt===xt&&se(j.start+j.count-1,S.width,4)===mt?nt.count=Math.max(nt.count,j.start+j.count-nt.start):(++_t,gt[_t]=j)}gt.length=_t+1;const et=e.getParameter(s.UNPACK_ROW_LENGTH),it=e.getParameter(s.UNPACK_SKIP_PIXELS),ft=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let k=0,nt=gt.length;k<nt;k++){const j=gt[k],dt=Math.floor(j.start/4),mt=Math.ceil(j.count/4),xt=dt%S.width,Xt=Math.floor(dt/S.width),$t=mt,ct=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,xt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Xt),e.texSubImage2D(s.TEXTURE_2D,0,xt,Xt,$t,ct,Y,lt,S.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,et),e.pixelStorei(s.UNPACK_SKIP_PIXELS,it),e.pixelStorei(s.UNPACK_SKIP_ROWS,ft)}}function Se(R,S,Y){let lt=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(lt=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(lt=s.TEXTURE_3D);const st=xe(R,S),gt=S.source;e.bindTexture(lt,R.__webglTexture,s.TEXTURE0+Y);const _t=i.get(gt);if(gt.version!==_t.__version||st===!0){if(e.activeTexture(s.TEXTURE0+Y),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){const ct=Ce.getPrimaries(Ce.workingColorSpace),Vt=S.colorSpace===ps?null:Ce.getPrimaries(S.colorSpace),ee=S.colorSpace===ps||ct===Vt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let it=y(S.image,!1,n.maxTextureSize);it=Nt(S,it);const ft=a.convert(S.format,S.colorSpace),k=a.convert(S.type);let nt=E(S.internalFormat,ft,k,S.normalized,S.colorSpace,S.isVideoTexture);fe(lt,S);let j;const dt=S.mipmaps,mt=S.isVideoTexture!==!0,xt=_t.__version===void 0||st===!0,Xt=gt.dataReady,$t=w(S,it);if(S.isDepthTexture)nt=v(S.format===gs,S.type),xt&&(mt?e.texStorage2D(s.TEXTURE_2D,1,nt,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,ft,k,null));else if(S.isDataTexture)if(dt.length>0){mt&&xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,dt[0].width,dt[0].height);for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],mt?Xt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,ft,k,j.data):e.texImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,ft,k,j.data);S.generateMipmaps=!1}else mt?(xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,it.width,it.height),Xt&&Xe(S,it,ft,k)):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,ft,k,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){mt&&xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,$t,nt,dt[0].width,dt[0].height,it.depth);for(let ct=0,Vt=dt.length;ct<Vt;ct++)if(j=dt[ct],S.format!==Bn)if(ft!==null)if(mt){if(Xt)if(S.layerUpdates.size>0){const ee=Jc(j.width,j.height,S.format,S.type);for(const Rt of S.layerUpdates){const ie=j.data.subarray(Rt*ee/j.data.BYTES_PER_ELEMENT,(Rt+1)*ee/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,Rt,j.width,j.height,1,ft,ie)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,0,j.width,j.height,it.depth,ft,j.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ct,nt,j.width,j.height,it.depth,0,j.data,0,0);else le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else mt?Xt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,ct,0,0,0,j.width,j.height,it.depth,ft,k,j.data):e.texImage3D(s.TEXTURE_2D_ARRAY,ct,nt,j.width,j.height,it.depth,0,ft,k,j.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{mt&&xt&&e.texStorage2D(s.TEXTURE_2D,$t,nt,dt[0].width,dt[0].height);for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],S.format!==Bn?ft!==null?mt?Xt&&e.compressedTexSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,ft,j.data):e.compressedTexImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,j.data):le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):mt?Xt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,j.width,j.height,ft,k,j.data):e.texImage2D(s.TEXTURE_2D,ct,nt,j.width,j.height,0,ft,k,j.data)}else if(S.isDataArrayTexture)if(mt){if(xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,$t,nt,it.width,it.height,it.depth),Xt)if(S.layerUpdates.size>0){const ct=Jc(it.width,it.height,S.format,S.type);for(const Vt of S.layerUpdates){const ee=it.data.subarray(Vt*ct/it.data.BYTES_PER_ELEMENT,(Vt+1)*ct/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Vt,it.width,it.height,1,ft,k,ee)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,ft,k,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,nt,it.width,it.height,it.depth,0,ft,k,it.data);else if(S.isData3DTexture)mt?(xt&&e.texStorage3D(s.TEXTURE_3D,$t,nt,it.width,it.height,it.depth),Xt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,ft,k,it.data)):e.texImage3D(s.TEXTURE_3D,0,nt,it.width,it.height,it.depth,0,ft,k,it.data);else if(S.isFramebufferTexture){if(xt)if(mt)e.texStorage2D(s.TEXTURE_2D,$t,nt,it.width,it.height);else{let ct=it.width,Vt=it.height;for(let ee=0;ee<$t;ee++)e.texImage2D(s.TEXTURE_2D,ee,nt,ct,Vt,0,ft,k,null),ct>>=1,Vt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in s){const ct=s.canvas;if(ct.hasAttribute("layoutsubtree")||ct.setAttribute("layoutsubtree","true"),it.parentNode!==ct){ct.appendChild(it),h.add(S),ct.onpaint=Vt=>{const ee=Vt.changedElements;for(const Rt of h)ee.includes(Rt.image)&&(Rt.needsUpdate=!0)},ct.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,it);else{const ee=s.RGBA,Rt=s.RGBA,ie=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,ee,Rt,ie,it)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(dt.length>0){if(mt&&xt){const ct=Jt(dt[0]);e.texStorage2D(s.TEXTURE_2D,$t,nt,ct.width,ct.height)}for(let ct=0,Vt=dt.length;ct<Vt;ct++)j=dt[ct],mt?Xt&&e.texSubImage2D(s.TEXTURE_2D,ct,0,0,ft,k,j):e.texImage2D(s.TEXTURE_2D,ct,nt,ft,k,j);S.generateMipmaps=!1}else if(mt){if(xt){const ct=Jt(it);e.texStorage2D(s.TEXTURE_2D,$t,nt,ct.width,ct.height)}Xt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ft,k,it)}else e.texImage2D(s.TEXTURE_2D,0,nt,ft,k,it);_(S)&&S.mipmapsAutoUpdate===!0&&M(lt),_t.__version=gt.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function Ze(R,S,Y){if(S.image.length!==6)return;const lt=xe(R,S),st=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+Y);const gt=i.get(st);if(st.version!==gt.__version||lt===!0){e.activeTexture(s.TEXTURE0+Y);const _t=Ce.getPrimaries(Ce.workingColorSpace),et=S.colorSpace===ps?null:Ce.getPrimaries(S.colorSpace),it=S.colorSpace===ps||_t===et?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);const ft=S.isCompressedTexture||S.image[0].isCompressedTexture,k=S.image[0]&&S.image[0].isDataTexture,nt=[];for(let Rt=0;Rt<6;Rt++)!ft&&!k?nt[Rt]=y(S.image[Rt],!0,n.maxCubemapSize):nt[Rt]=k?S.image[Rt].image:S.image[Rt],nt[Rt]=Nt(S,nt[Rt]);const j=nt[0],dt=a.convert(S.format,S.colorSpace),mt=a.convert(S.type);let xt=E(S.internalFormat,dt,mt,S.normalized,S.colorSpace);const Xt=S.isVideoTexture!==!0,$t=gt.__version===void 0||lt===!0,ct=st.dataReady;let Vt=w(S,j);fe(s.TEXTURE_CUBE_MAP,S);let ee;if(S.isDepthTexture){if(xt=v(S.format===gs,S.type),$t)if(Xt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,xt,j.width,j.height);else for(let Rt=0;Rt<6;Rt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,xt,j.width,j.height,0,dt,mt,null)}else if(ft){Xt&&$t&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Vt,xt,j.width,j.height);for(let Rt=0;Rt<6;Rt++){ee=nt[Rt].mipmaps;for(let ie=0;ie<ee.length;ie++){const be=ee[ie];S.format!==Bn?dt!==null?Xt?ct&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie,0,0,be.width,be.height,dt,be.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie,xt,be.width,be.height,0,be.data):le("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie,0,0,be.width,be.height,dt,mt,be.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie,xt,be.width,be.height,0,dt,mt,be.data)}}}else{if(ee=S.mipmaps,Xt&&$t){ee.length>0&&Vt++;const Rt=Jt(nt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Vt,xt,Rt.width,Rt.height)}for(let Rt=0;Rt<6;Rt++)if(k){Xt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,nt[Rt].width,nt[Rt].height,dt,mt,nt[Rt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,xt,nt[Rt].width,nt[Rt].height,0,dt,mt,nt[Rt].data);for(let ie=0;ie<ee.length;ie++){const Zi=ee[ie].image[Rt].image;Xt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie+1,0,0,Zi.width,Zi.height,dt,mt,Zi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie+1,xt,Zi.width,Zi.height,0,dt,mt,Zi.data)}}else{Xt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,dt,mt,nt[Rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,xt,dt,mt,nt[Rt]);for(let ie=0;ie<ee.length;ie++){const be=ee[ie];Xt?ct&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie+1,0,0,dt,mt,be.image[Rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,ie+1,xt,dt,mt,be.image[Rt])}}}_(S)&&S.mipmapsAutoUpdate===!0&&M(s.TEXTURE_CUBE_MAP),gt.__version=st.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function Pe(R,S,Y,lt,st,gt){const _t=a.convert(Y.format,Y.colorSpace),et=a.convert(Y.type),it=E(Y.internalFormat,_t,et,Y.normalized,Y.colorSpace),ft=i.get(S),k=i.get(Y);if(k.__renderTarget=S,!ft.__hasExternalTextures){const nt=Math.max(1,S.width>>gt),j=Math.max(1,S.height>>gt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,gt,it,nt,j,S.depth,0,_t,et,null):e.texImage2D(st,gt,it,nt,j,0,_t,et,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),ut(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,st,k.__webglTexture,0,te(S)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,lt,st,k.__webglTexture,gt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function pi(R,S,Y){if(s.bindRenderbuffer(s.RENDERBUFFER,R),S.depthBuffer){const lt=S.depthTexture,st=lt&&lt.isDepthTexture?lt.type:null,gt=v(S.stencilBuffer,st),_t=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ut(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,te(S),gt,S.width,S.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,te(S),gt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,gt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_t,s.RENDERBUFFER,R)}else{const lt=S.textures;for(let st=0;st<lt.length;st++){const gt=lt[st],_t=a.convert(gt.format,gt.colorSpace),et=a.convert(gt.type),it=E(gt.internalFormat,_t,et,gt.normalized,gt.colorSpace);ut(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,te(S),it,S.width,S.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,te(S),it,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,it,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function $e(R,S,Y){const lt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const st=i.get(S.depthTexture);st.__renderTarget=S;const gt=lt?S.depthTexture.image[0]:S.depthTexture.image;(!st.__webglTexture||gt.width!==S.width||gt.height!==S.height)&&(gt.width=S.width,gt.height=S.height,S.depthTexture.needsUpdate=!0),lt?bt(S.depthTexture,0):vt(S.depthTexture,0);const _t=st.__webglTexture,et=te(S),it=lt?s.TEXTURE_CUBE_MAP_POSITIVE_X+Y:s.TEXTURE_2D,ft=S.depthTexture.format===gs?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===Ms)ut(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,it,_t,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,ft,it,_t,0);else if(S.depthTexture.format===gs)ut(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,it,_t,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,ft,it,_t,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function _i(R){const S=i.get(R),Y=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){const lt=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),lt){const st=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,lt.removeEventListener("dispose",st)};lt.addEventListener("dispose",st),S.__depthDisposeCallback=st}S.__boundDepthTexture=lt}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(Y)for(let lt=0;lt<6;lt++)$e(S.__webglFramebuffer[lt],R,lt);else R.texture.mipmaps.length>0?$e(S.__webglFramebuffer[0],R,0):$e(S.__webglFramebuffer,R,0);else if(Y){S.__webglDepthbuffer=[];for(let lt=0;lt<6;lt++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[lt]),S.__webglDepthbuffer[lt]===void 0)S.__webglDepthbuffer[lt]=s.createRenderbuffer(),pi(S.__webglDepthbuffer[lt],R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=S.__webglDepthbuffer[lt];s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,gt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),pi(S.__webglDepthbuffer,R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,gt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Si(R,S,Y){const lt=i.get(R);S!==void 0&&Pe(lt.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Y!==void 0&&_i(R)}function Li(R){const S=R.texture,Y=i.get(R),lt=i.get(S);R.addEventListener("dispose",F),I(R);const st=R.textures,gt=R.isWebGLCubeRenderTarget===!0,_t=st.length>1;if(_t||(lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture()),lt.__version=S.version,r.memory.textures++),gt){Y.__webglFramebuffer=[];for(let et=0;et<6;et++)if(S.mipmaps.length>0){Y.__webglFramebuffer[et]=[];for(let it=0;it<S.mipmaps.length;it++)Y.__webglFramebuffer[et][it]=s.createFramebuffer()}else Y.__webglFramebuffer[et]=s.createFramebuffer()}else{if(S.mipmaps.length>0){Y.__webglFramebuffer=[];for(let et=0;et<S.mipmaps.length;et++)Y.__webglFramebuffer[et]=s.createFramebuffer()}else Y.__webglFramebuffer=s.createFramebuffer();if(_t)for(let et=0,it=st.length;et<it;et++){const ft=i.get(st[et]);ft.__webglTexture===void 0&&(ft.__webglTexture=s.createTexture(),r.memory.textures++)}if(R.samples>0&&ut(R)===!1){Y.__webglMultisampledFramebuffer=s.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let et=0;et<st.length;et++){const it=st[et];Y.__webglColorRenderbuffer[et]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Y.__webglColorRenderbuffer[et]);const ft=a.convert(it.format,it.colorSpace),k=a.convert(it.type),nt=E(it.internalFormat,ft,k,it.normalized,it.colorSpace,R.isXRRenderTarget===!0),j=te(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,nt,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+et,s.RENDERBUFFER,Y.__webglColorRenderbuffer[et])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(Y.__webglDepthRenderbuffer=s.createRenderbuffer(),pi(Y.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(gt){e.bindTexture(s.TEXTURE_CUBE_MAP,lt.__webglTexture),fe(s.TEXTURE_CUBE_MAP,S);for(let et=0;et<6;et++)if(S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)Pe(Y.__webglFramebuffer[et][it],R,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,it);else Pe(Y.__webglFramebuffer[et],R,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0);_(S)?M(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(_t){for(let et=0,it=st.length;et<it;et++){const ft=st[et],k=i.get(ft);let nt=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(nt=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(nt,k.__webglTexture),fe(nt,ft),Pe(Y.__webglFramebuffer,R,ft,s.COLOR_ATTACHMENT0+et,nt,0),_(ft)&&M(nt)}e.unbindTexture()}else{let et=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(et=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(et,lt.__webglTexture),fe(et,S),S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)Pe(Y.__webglFramebuffer[it],R,S,s.COLOR_ATTACHMENT0,et,it);else Pe(Y.__webglFramebuffer,R,S,s.COLOR_ATTACHMENT0,et,0);_(S)?M(et):S.mipmaps.length>0&&s.texParameteri(et,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&_i(R)}function z(R){const S=R.textures;for(let Y=0,lt=S.length;Y<lt;Y++){const st=S[Y];if(_(st)&&st.mipmapsAutoUpdate===!0){const gt=A(R),_t=i.get(st).__webglTexture;e.bindTexture(gt,_t),M(gt),e.unbindTexture()}}}const wi=[];function Ye(R){if(R.samples>0){if(ut(R)===!1){const S=R.textures,Y=R.width,lt=R.height;let st=s.COLOR_BUFFER_BIT;const gt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_t=i.get(R),et=S.length>1;if(et)for(let ft=0;ft<S.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ft=0;ft<S.length;ft++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),et){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);const k=i.get(S[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,k,0)}s.blitFramebuffer(0,0,Y,lt,0,0,Y,lt,st,s.NEAREST),l===!0&&(wi.length=0,wi.push(s.COLOR_ATTACHMENT0+ft),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&wi.push(gt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,wi))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),et)for(let ft=0;ft<S.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);const k=i.get(S[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,k,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const S=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function te(R){return Math.min(n.maxSamples,R.samples)}function ut(R){const S=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Le(R){const S=r.render.frame;u.get(R)!==S&&(u.set(R,S),R.update())}function Nt(R,S){const Y=R.colorSpace,lt=R.format,st=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||Y!==Vr&&Y!==ps&&(Ce.getTransfer(Y)===qe?(lt!==Bn||st!==pn)&&le("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):De("WebGLTextures: Unsupported texture color space:",Y)),S}function Jt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ht,this.resetTextureUnits=G,this.getTextureUnits=J,this.setTextureUnits=pt,this.setTexture2D=vt,this.setTexture2DArray=St,this.setTexture3D=Ft,this.setTextureCube=bt,this.rebindTextures=Si,this.setupRenderTarget=Li,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=Ye,this.setupDepthRenderbuffer=_i,this.setupFrameBufferTexture=Pe,this.useMultisampledRTT=ut,this.dispose=V}function lx(s,t){function e(i,n=ps){let a;const r=Ce.getTransfer(n);if(i===pn)return s.UNSIGNED_BYTE;if(i===Bl)return s.UNSIGNED_SHORT_4_4_4_4;if(i===zl)return s.UNSIGNED_SHORT_5_5_5_1;if(i===iu)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===nu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===tu)return s.BYTE;if(i===eu)return s.SHORT;if(i===Ga)return s.UNSIGNED_SHORT;if(i===Ol)return s.INT;if(i===Gn)return s.UNSIGNED_INT;if(i===On)return s.FLOAT;if(i===Hn)return s.HALF_FLOAT;if(i===su)return s.ALPHA;if(i===au)return s.RGB;if(i===Bn)return s.RGBA;if(i===Ms)return s.DEPTH_COMPONENT;if(i===gs)return s.DEPTH_STENCIL;if(i===ru)return s.RED;if(i===Gl)return s.RED_INTEGER;if(i===Ds)return s.RG;if(i===Hl)return s.RG_INTEGER;if(i===Vl)return s.RGBA_INTEGER;if(i===Lr||i===Ir||i===Fr||i===Nr)if(r===qe)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Lr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ir)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Fr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Nr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Lr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ir)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Fr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Nr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===tl||i===el||i===il||i===nl)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===tl)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===el)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===il)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===nl)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===sl||i===al||i===rl||i===ol||i===ll||i===Gr||i===cl)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(i===sl||i===al)return r===qe?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===rl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(i===ol)return a.COMPRESSED_R11_EAC;if(i===ll)return a.COMPRESSED_SIGNED_R11_EAC;if(i===Gr)return a.COMPRESSED_RG11_EAC;if(i===cl)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===hl||i===ul||i===dl||i===fl||i===pl||i===ml||i===gl||i===vl||i===xl||i===Ml||i===yl||i===_l||i===Sl||i===wl)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(i===hl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ul)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===dl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===fl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===pl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ml)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===gl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===vl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===xl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ml)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===yl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===_l)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Sl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===wl)return r===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bl||i===Al||i===Tl)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(i===bl)return r===qe?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Al)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Tl)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===El||i===Pl||i===Hr||i===Rl)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(i===El)return a.COMPRESSED_RED_RGTC1_EXT;if(i===Pl)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Hr)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Rl)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ra?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const cx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hx=`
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

}`;class ux{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new _u(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Vn({vertexShader:cx,fragmentShader:hx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new At(new jn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class dx extends Is{constructor(t,e){super();const i=this;let n=null,a=1,r=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new ux,g={},y=e.getContextAttributes();let _=null,M=null;const A=[],E=[],v=new Pt;let w=null,I=null;const D=new En;D.viewport=new ri;const U=new En;U.viewport=new ri;const F=[D,U],N=new wp;let C=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let vt=A[Z];return vt===void 0&&(vt=new go,A[Z]=vt),vt.getTargetRaySpace()},this.getControllerGrip=function(Z){let vt=A[Z];return vt===void 0&&(vt=new go,A[Z]=vt),vt.getGripSpace()},this.getHand=function(Z){let vt=A[Z];return vt===void 0&&(vt=new go,A[Z]=vt),vt.getHandSpace()};function $(Z){const vt=E.indexOf(Z.inputSource);if(vt===-1)return;const St=A[vt];St!==void 0&&(St.update(Z.inputSource,Z.frame,c||r),St.dispatchEvent({type:Z.type,data:Z.inputSource}))}function B(){n.removeEventListener("select",$),n.removeEventListener("selectstart",$),n.removeEventListener("selectend",$),n.removeEventListener("squeeze",$),n.removeEventListener("squeezestart",$),n.removeEventListener("squeezeend",$),n.removeEventListener("end",B),n.removeEventListener("inputsourceschange",K);for(let Z=0;Z<A.length;Z++){const vt=E[Z];vt!==null&&(E[Z]=null,A[Z].disconnect(vt))}C=null,V=null,m.reset();for(const Z in g)delete g[Z];if(t.setRenderTarget(_),f=null,d=null,h=null,n=null,M=null,Ht.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(v.width,v.height,!1),I!==null){const Z=I.camera;Z.fov=I.fov,Z.zoom=I.zoom,Z.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){a=Z,i.isPresenting===!0&&le("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&le("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(n,e)),h},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(Z){if(n=Z,n!==null){if(_=t.getRenderTarget(),n.addEventListener("select",$),n.addEventListener("selectstart",$),n.addEventListener("selectend",$),n.addEventListener("squeeze",$),n.addEventListener("squeezestart",$),n.addEventListener("squeezeend",$),n.addEventListener("end",B),n.addEventListener("inputsourceschange",K),y.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let St=null,Ft=null,bt=null;y.depth&&(bt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,St=y.stencil?gs:Ms,Ft=y.stencil?ra:Gn);const Wt={colorFormat:e.RGBA8,depthFormat:bt,scaleFactor:a};h=this.getBinding(),d=h.createProjectionLayer(Wt),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new zn(d.textureWidth,d.textureHeight,{format:Bn,type:pn,depthTexture:new oa(d.textureWidth,d.textureHeight,Ft,void 0,void 0,void 0,void 0,void 0,void 0,St),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const St={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:a};f=new XRWebGLLayer(n,e,St),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new zn(f.framebufferWidth,f.framebufferHeight,{format:Bn,type:pn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await n.requestReferenceSpace(o),Ht.setContext(n),Ht.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(Z){for(let vt=0;vt<Z.removed.length;vt++){const St=Z.removed[vt],Ft=E.indexOf(St);Ft>=0&&(E[Ft]=null,A[Ft].disconnect(St))}for(let vt=0;vt<Z.added.length;vt++){const St=Z.added[vt];let Ft=E.indexOf(St);if(Ft===-1){for(let Wt=0;Wt<A.length;Wt++)if(Wt>=E.length){E.push(St),Ft=Wt;break}else if(E[Wt]===null){E[Wt]=St,Ft=Wt;break}if(Ft===-1)break}const bt=A[Ft];bt&&bt.connect(St)}}function W(Z,vt){vt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(vt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(n===null)return;let vt=Z.near,St=Z.far;m.texture!==null&&(m.depthNear>0&&(vt=m.depthNear),m.depthFar>0&&(St=m.depthFar)),N.near=U.near=D.near=vt,N.far=U.far=D.far=St,(C!==N.near||V!==N.far)&&(n.updateRenderState({depthNear:N.near,depthFar:N.far}),C=N.near,V=N.far),N.layers.mask=Z.layers.mask|6,D.layers.mask=N.layers.mask&-5,U.layers.mask=N.layers.mask&-3;const Ft=Z.parent,bt=N.cameras;W(N,Ft);for(let Wt=0;Wt<bt.length;Wt++)W(bt[Wt],Ft);N.projectionMatrix.copy(D.projectionMatrix),N.projectionMatrixInverse.copy(D.projectionMatrixInverse),I===null&&Z.isPerspectiveCamera&&(I={camera:Z,fov:Z.fov,zoom:Z.zoom}),G(Z,N,Ft)};function G(Z,vt,St){St===null?Z.matrix.copy(vt.matrixWorld):(Z.matrix.copy(St.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(vt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(vt.projectionMatrix),Z.projectionMatrixInverse.copy(vt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Ha*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Z){return g[Z]};let J=null;function pt(Z,vt){if(u=vt.getViewerPose(c||r),p=vt,u!==null){const St=u.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Ft=!1;St.length!==N.cameras.length&&(N.cameras.length=0,Ft=!0);for(let Bt=0;Bt<St.length;Bt++){const fe=St[Bt];let xe=null;if(f!==null)xe=f.getViewport(fe);else{const Xe=h.getViewSubImage(d,fe);xe=Xe.viewport,Bt===0&&(t.setRenderTargetTextures(M,Xe.colorTexture,Xe.depthStencilTexture),t.setRenderTarget(M))}let se=F[Bt];se===void 0&&(se=new En,se.layers.enable(Bt),se.viewport=new ri,F[Bt]=se),se.matrix.fromArray(fe.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(fe.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(xe.x,xe.y,xe.width,xe.height),Bt===0&&(N.matrix.copy(se.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ft===!0&&N.cameras.push(se)}const bt=n.enabledFeatures;if(bt&&bt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const Bt=h.getDepthInformation(St[0]);Bt&&Bt.isValid&&Bt.texture&&m.init(Bt,n.renderState)}if(bt&&bt.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let Bt=0;Bt<St.length;Bt++){const fe=St[Bt].camera;if(fe){let xe=g[fe];xe||(xe=new _u,g[fe]=xe);const se=h.getCameraImage(fe);xe.sourceTexture=se}}}}for(let St=0;St<A.length;St++){const Ft=E[St],bt=A[St];Ft!==null&&bt!==void 0&&bt.update(Ft,vt,c||r)}J&&J(Z,vt),vt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:vt}),p=null}const Ht=new Lu;Ht.setAnimationLoop(pt),this.setAnimationLoop=function(Z){J=Z},this.dispose=function(){}}}const fx=new Ve,Hu=new ge;Hu.set(-1,0,0,0,1,0,0,0,1);function px(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Cu(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,y,_,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?a(m,g):g.isMeshLambertMaterial?(a(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(a(m,g),h(m,g)):g.isMeshPhongMaterial?(a(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(a(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(a(m,g),p(m,g)):g.isMeshDepthMaterial?a(m,g):g.isMeshDistanceMaterial?(a(m,g),x(m,g)):g.isMeshNormalMaterial?a(m,g):g.isLineBasicMaterial?(r(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,y,_):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function a(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===nn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===nn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const y=t.get(g),_=y.envMap,M=y.envMapRotation;_&&(m.envMap.value=_,m.envMapRotation.value.setFromMatrix4(fx.makeRotationFromEuler(M)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Hu),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function r(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,_){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=_*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===nn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function mx(s,t,e,i){let n={},a={};function r(y,_){const M=_.program;i.uniformBlockBinding(y,M,n[y.id])}function o(y,_){let M=n[y.id];M===void 0&&(p(y),M=l(y),n[y.id]=M,y.addEventListener("dispose",m));const A=_.program;i.updateUBOMapping(y,A);const E=t.render.frame;a[y.id]!==E&&(c(y),a[y.id]=E)}function l(y){const _=s.createBuffer(),M=y.__size,A=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,_),s.bufferData(s.UNIFORM_BUFFER,M,A),s.bindBuffer(s.UNIFORM_BUFFER,null),_}function c(y){const _=n[y.id],M=y.uniforms,A=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,_);for(let E=0,v=M.length;E<v;E++){const w=M[E];if(Array.isArray(w))for(let I=0,D=w.length;I<D;I++)u(w[I],E,I,A);else u(w,E,0,A)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(y,_,M,A){if(d(y,_,M,A)===!0){const E=y.__offset,v=y.value;if(Array.isArray(v)){let w=0;for(let I=0;I<v.length;I++){const D=v[I],U=x(D,!0);h(D,y.__data,w),w+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,E,y.__data)}}function h(y,_,M){typeof y=="number"||typeof y=="boolean"?_[M]=y:y.isMatrix3?(_[M]=y.elements[0],_[M+1]=y.elements[1],_[M+2]=y.elements[2],_[M+3]=0,_[M+4]=y.elements[3],_[M+5]=y.elements[4],_[M+6]=y.elements[5],_[M+7]=0,_[M+8]=y.elements[6],_[M+9]=y.elements[7],_[M+10]=y.elements[8],_[M+11]=0):ArrayBuffer.isView(y)?_.set(y.subarray(0,_.length-M),M):y.toArray(_,M)}function d(y,_,M,A){const E=y.value,v=_+"_"+M;if(Array.isArray(E)){A[v]===void 0&&(A[v]=[]);const w=A[v];let I=!1;for(let D=0;D<E.length;D++)f(E[D],w,D)===!0&&(I=!0);return I}return f(E,A,v)}function f(y,_,M){if(_[M]===void 0)return typeof y=="number"||typeof y=="boolean"?_[M]=y:ArrayBuffer.isView(y)?_[M]=y.slice():_[M]=y.clone(),!0;{const A=_[M];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return _[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function p(y){const _=y.uniforms;let M=0;const A=16;for(let v=0,w=_.length;v<w;v++){const I=Array.isArray(_[v])?_[v]:[_[v]];for(let D=0,U=I.length;D<U;D++){const F=I[D],N=Array.isArray(F.value)?F.value:[F.value],C=Array.isArray(_[v])||Array.isArray(F.value);let V=M;for(let B=0,K=N.length;B<K;B++){const W=N[B],G=x(W,C),J=M%A,pt=J%G.boundary,Ht=J+pt;M+=pt,Ht!==0&&A-Ht<G.storage&&(M+=A-Ht),B===0&&(V=M),M+=G.storage}const $=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new $((M-V)/Float32Array.BYTES_PER_ELEMENT),F.__offset=V}}const E=M%A;return E>0&&(M+=A-E),y.__size=M,y.__cache={},this}function x(y,_){const M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?le("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):le("WebGLRenderer: Unsupported uniform value type.",y),_===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(y){const _=y.target;_.removeEventListener("dispose",m),s.deleteBuffer(n[_.id]),delete n[_.id],delete a[_.id]}function g(){for(const y in n)s.deleteBuffer(n[y]);n={},a={}}return{bind:r,update:o,dispose:g}}const gx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Fn=null;function vx(){return Fn===null&&(Fn=new kf(gx,16,16,Ds,Hn),Fn.name="DFG_LUT",Fn.minFilter=en,Fn.magFilter=en,Fn.wrapS=ts,Fn.wrapT=ts,Fn.generateMipmaps=!1,Fn.needsUpdate=!0),Fn}class xx{constructor(t={}){const{canvas:e=$d(),context:i=null,depth:n=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=pn}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=r;const x=f,m=new Set([Vl,Hl,Gl]),g=new Set([pn,Gn,Ga,ra,Bl,zl]),y=new Uint32Array(4),_=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]};let A=null,E=null;const v=[],w=[];let I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=es,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const D=this;let U=!1,F=null,N=null,C=null,V=null;this._outputColorSpace=Ci;let $=0,B=0,K=null,W=-1,G=null;const J=new ri,pt=new ri;let Ht=null;const Z=new Yt(0);let vt=0,St=e.width,Ft=e.height,bt=1,Wt=null,Qt=null;const Bt=new ri(0,0,St,Ft),fe=new ri(0,0,St,Ft);let xe=!1;const se=new $r,Xe=new Kl;let Se=!1,Ze=!1;const Pe=new Ve,pi=new T,$e=new ri,_i={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Si=!1;function Li(){return K===null?bt:1}let z=i;function wi(b,O){return e.getContext(b,O)}let Ye,te,ut,Le,Nt,Jt,R,S,Y,lt,st,gt,_t,et,it,ft,k,nt,j,dt,mt,xt,Xt;try{const b={alpha:!0,depth:n,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${kl}`),e.addEventListener("webglcontextlost",Vt,!1),e.addEventListener("webglcontextrestored",ee,!1),e.addEventListener("webglcontextcreationerror",Rt,!1),z===null){const O="webgl2";if(z=wi(O,b),z===null)throw wi(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$t()}catch(b){throw e.removeEventListener("webglcontextlost",Vt,!1),e.removeEventListener("webglcontextrestored",ee,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),De("WebGLRenderer: "+b.message),b}function $t(){Ye=new _g(z),Ye.init(),mt=new lx(z,Ye),te=new hg(z,Ye,t,mt),ut=new rx(z,Ye),te.reversedDepthBuffer&&d&&ut.buffers.depth.setReversed(!0),N=z.createFramebuffer(),C=z.createFramebuffer(),V=z.createFramebuffer(),Le=new bg(z),Nt=new Yv,Jt=new ox(z,Ye,ut,Nt,te,mt,Le),R=new yg(D),S=new Tp(z),xt=new lg(z,S),Y=new Sg(z,S,Le,xt),lt=new Tg(z,Y,S,xt,Le),nt=new Ag(z,te,Jt),it=new ug(Nt),st=new Xv(D,R,Ye,te,xt,it),gt=new px(D,Nt),_t=new Zv,et=new tx(Ye),k=new og(D,R,ut,lt,p,l),ft=new ax(D,lt,te),Xt=new mx(z,Le,te,ut),j=new cg(z,Ye,Le),dt=new wg(z,Ye,Le),Le.programs=st.programs,D.capabilities=te,D.extensions=Ye,D.properties=Nt,D.renderLists=_t,D.shadowMap=ft,D.state=ut,D.info=Le}x!==pn&&(I=new Pg(x,e.width,e.height,o,n,a));const ct=new dx(D,z);this.xr=ct,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const b=Ye.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Ye.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return bt},this.setPixelRatio=function(b){b!==void 0&&(bt=b,this.setSize(St,Ft,!1))},this.getSize=function(b){return b.set(St,Ft)},this.setSize=function(b,O,Q=!0){if(ct.isPresenting){le("WebGLRenderer: Can't change size while VR device is presenting.");return}St=b,Ft=O,e.width=Math.floor(b*bt),e.height=Math.floor(O*bt),Q===!0&&(e.style.width=b+"px",e.style.height=O+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,b,O)},this.getDrawingBufferSize=function(b){return b.set(St*bt,Ft*bt).floor()},this.setDrawingBufferSize=function(b,O,Q){St=b,Ft=O,bt=Q,e.width=Math.floor(b*Q),e.height=Math.floor(O*Q),this.setViewport(0,0,b,O)},this.setEffects=function(b){if(x===pn){De("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let O=0;O<b.length;O++)if(b[O].isOutputPass===!0){le("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(J)},this.getViewport=function(b){return b.copy(Bt)},this.setViewport=function(b,O,Q,X){b.isVector4?Bt.set(b.x,b.y,b.z,b.w):Bt.set(b,O,Q,X),ut.viewport(J.copy(Bt).multiplyScalar(Li()).round())},this.getScissor=function(b){return b.copy(fe)},this.setScissor=function(b,O,Q,X){b.isVector4?fe.set(b.x,b.y,b.z,b.w):fe.set(b,O,Q,X),ut.scissor(pt.copy(fe).multiplyScalar(Li()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(b){ut.setScissorTest(xe=b)},this.setOpaqueSort=function(b){Wt=b},this.setTransparentSort=function(b){Qt=b},this.getClearColor=function(b){return b.copy(k.getClearColor())},this.setClearColor=function(){k.setClearColor(...arguments)},this.getClearAlpha=function(){return k.getClearAlpha()},this.setClearAlpha=function(){k.setClearAlpha(...arguments)},this.clear=function(b=!0,O=!0,Q=!0){let X=0;if(b){let q=!1;if(K!==null){const ht=K.texture.format;q=m.has(ht)}if(q){const ht=K.texture.type,Lt=g.has(ht),Mt=k.getClearColor(),Tt=k.getClearAlpha(),Ot=Mt.r,re=Mt.g,ve=Mt.b;Lt?(y[0]=Ot,y[1]=re,y[2]=ve,y[3]=Tt,z.clearBufferuiv(z.COLOR,0,y)):(_[0]=Ot,_[1]=re,_[2]=ve,_[3]=Tt,z.clearBufferiv(z.COLOR,0,_))}else X|=z.COLOR_BUFFER_BIT}O&&(X|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(X|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&z.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),F=b},this.dispose=function(){e.removeEventListener("webglcontextlost",Vt,!1),e.removeEventListener("webglcontextrestored",ee,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),k.dispose(),_t.dispose(),et.dispose(),Jt.dispose(),Nt.dispose(),R.dispose(),lt.dispose(),Y.dispose(),xt.dispose(),Xt.dispose(),st.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",Ke),ct.removeEventListener("sessionend",Je),oi.stop()};function Vt(b){b.preventDefault(),qr("WebGLRenderer: Context Lost."),U=!0}function ee(){qr("WebGLRenderer: Context Restored."),U=!1;const b=Le.autoReset,O=ft.enabled,Q=ft.autoUpdate,X=ft.needsUpdate,q=ft.type;$t(),Le.autoReset=b,ft.enabled=O,ft.autoUpdate=Q,ft.needsUpdate=X,ft.type=q}function Rt(b){De("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function ie(b){const O=b.target;O.removeEventListener("dispose",ie),be(O)}function be(b){Zi(b),Nt.remove(b)}function Zi(b){const O=Nt.get(b).programs;O!==void 0&&(O.forEach(function(Q){st.releaseProgram(Q)}),b.isShaderMaterial&&st.releaseShaderCache(b))}this.renderBufferDirect=function(b,O,Q,X,q,ht){O===null&&(O=_i);const Lt=q.isMesh&&q.matrixWorld.determinantAffine()<0,Mt=Cn(b,O,Q,X,q);ut.setMaterial(X,Lt);let Tt=Q.index,Ot=1;if(X.wireframe===!0){if(Tt=Y.getWireframeAttribute(Q),Tt===void 0)return;Ot=2}const re=Q.drawRange,ve=Q.attributes.position;let Ut=re.start*Ot,Me=(re.start+re.count)*Ot;ht!==null&&(Ut=Math.max(Ut,ht.start*Ot),Me=Math.min(Me,(ht.start+ht.count)*Ot)),Tt!==null?(Ut=Math.max(Ut,0),Me=Math.min(Me,Tt.count)):ve!=null&&(Ut=Math.max(Ut,0),Me=Math.min(Me,ve.count));const Qe=Me-Ut;if(Qe<0||Qe===1/0)return;xt.setup(q,X,Mt,Q,Tt);let Ae,Ue=j;if(Tt!==null&&(Ae=S.get(Tt),Ue=dt,Ue.setIndex(Ae)),q.isMesh)X.wireframe===!0?(ut.setLineWidth(X.wireframeLinewidth*Li()),Ue.setMode(z.LINES)):Ue.setMode(z.TRIANGLES);else if(q.isLine){let fi=X.linewidth;fi===void 0&&(fi=1),ut.setLineWidth(fi*Li()),q.isLineSegments?Ue.setMode(z.LINES):q.isLineLoop?Ue.setMode(z.LINE_LOOP):Ue.setMode(z.LINE_STRIP)}else q.isPoints?Ue.setMode(z.POINTS):q.isSprite&&Ue.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(Ye.get("WEBGL_multi_draw"))Ue.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const fi=q._multiDrawStarts,kt=q._multiDrawCounts,mi=q._multiDrawCount,Ee=Tt?S.get(Tt).bytesPerElement:1,an=Nt.get(X).currentProgram.getUniforms();for(let gi=0;gi<mi;gi++)an.setValue(z,"_gl_DrawID",gi),Ue.render(fi[gi]/Ee,kt[gi])}else if(q.isInstancedMesh)Ue.renderInstances(Ut,Qe,q.count);else if(Q.isInstancedBufferGeometry){const fi=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,kt=Math.min(Q.instanceCount,fi);Ue.renderInstances(Ut,Qe,kt)}else Ue.render(Ut,Qe)};function ai(b,O,Q,X){F!==null&&b.isNodeMaterial&&F.setObject(X,b),Se===!0&&it.setState(b,Q,!1),b.transparent===!0&&b.side===tn&&b.forceSinglePass===!1?(b.side=nn,b.needsUpdate=!0,Mn(b,O,X),b.side=xs,b.needsUpdate=!0,Mn(b,O,X),b.side=tn):Mn(b,O,X)}this.compile=function(b,O,Q=null){Q===null&&(Q=b),F!==null&&F.renderStart(b,O,Q),E=et.get(Q),E.init(O),w.push(E),Q.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(E.pushLight(q),q.castShadow&&E.pushShadow(q))}),b!==Q&&b.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(E.pushLight(q),q.castShadow&&E.pushShadow(q))}),E.setupLights(),F!==null&&F.updateLights(E.state.lightsArray),Ze=this.localClippingEnabled,Se=it.init(this.clippingPlanes,Ze),Se===!0&&it.setGlobalState(this.clippingPlanes,O),F!==null&&ft.render(E.state.shadowsArray,Q,O);const X=new Set;return b.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const ht=q.material;if(ht)if(Array.isArray(ht))for(let Lt=0;Lt<ht.length;Lt++){const Mt=ht[Lt];ai(Mt,Q,O,q),X.add(Mt)}else ai(ht,Q,O,q),X.add(ht)}),E=w.pop(),F!==null&&F.renderEnd(),X},this.compileAsync=function(b,O,Q=null){const X=this.compile(b,O,Q);return new Promise(q=>{function ht(){if(X.forEach(function(Lt){const Tt=Nt.get(Lt).currentProgram;(Tt===void 0||Tt.isReady())&&X.delete(Lt)}),X.size===0){q(b);return}setTimeout(ht,10)}Ye.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let we=null;function ti(b){we&&we(b)}function Ke(){oi.stop()}function Je(){oi.start()}const oi=new Lu;oi.setAnimationLoop(ti),typeof self<"u"&&oi.setContext(self),this.setAnimationLoop=function(b){we=b,ct.setAnimationLoop(b),b===null?oi.stop():oi.start()},ct.addEventListener("sessionstart",Ke),ct.addEventListener("sessionend",Je),this.render=function(b,O){if(O!==void 0&&O.isCamera!==!0){De("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;F!==null&&F.renderStart(b,O);const Q=ct.enabled===!0&&ct.isPresenting===!0,X=I!==null&&(K===null||Q)&&I.begin(D,K);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(O),O=ct.getCamera()),b.isScene===!0&&b.onBeforeRender(D,b,O,K),E=et.get(b,w.length),E.init(O),E.state.textureUnits=Jt.getTextureUnits(),w.push(E),Pe.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Xe.setFromArrayCamera(O):se.setFromProjectionMatrix(Pe,Pn,O.reversedDepth),Ze=this.localClippingEnabled,Se=it.init(this.clippingPlanes,Ze),A=_t.get(b,v.length),A.init(),v.push(A),this.info.render.frame++,ct.enabled===!0&&ct.isPresenting===!0){const Lt=D.xr.getDepthSensingMesh();Lt!==null&&Hi(Lt,O,-1/0,D.sortObjects)}Hi(b,O,0,D.sortObjects),A.finish(),F!==null&&F.updateLights(E.state.lightsArray),D.sortObjects===!0&&A.sort(Wt,Qt),Si=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Si&&k.addToRenderList(A,b),this.info.autoReset===!0&&this.info.reset(),Se===!0&&it.beginShadows();const q=E.state.shadowsArray;if(ft.render(q,b,O),Se===!0&&it.endShadows(),(X&&I.hasRenderPass())===!1){const Lt=A.opaque,Mt=A.transmissive;if(E.setupLights(),O.isArrayCamera){const Tt=O.cameras;if(Mt.length>0)for(let Ot=0,re=Tt.length;Ot<re;Ot++){const ve=Tt[Ot];ki(Lt,Mt,b,ve)}Si&&k.render(b);for(let Ot=0,re=Tt.length;Ot<re;Ot++){const ve=Tt[Ot];ni(A,b,ve,ve.viewport)}}else Mt.length>0&&ki(Lt,Mt,b,O),Si&&k.render(b),ni(A,b,O)}K!==null&&B===0&&(Jt.updateMultisampleRenderTarget(K),Jt.updateRenderTargetMipmap(K)),X&&I.end(D),b.isScene===!0&&b.onAfterRender(D,b,O),xt.resetDefaultState(),W=-1,G=null,w.pop(),w.length>0?(E=w[w.length-1],Jt.setTextureUnits(E.state.textureUnits),Se===!0&&it.setGlobalState(D.clippingPlanes,E.state.camera)):E=null,v.pop(),v.length>0?A=v[v.length-1]:A=null,F!==null&&F.renderEnd()};function Hi(b,O,Q,X){if(b.visible===!1)return;if(b.layers.test(O.layers)){if(b.isGroup)Q=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(O);else if(b.isLight)E.pushLight(b),b.castShadow&&E.pushShadow(b);else if(b.isSprite){const Lt=O.isArrayCamera?Xe:se;if(!b.frustumCulled||b.intersectsFrustum(Lt)){X&&$e.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Pe);const Mt=lt.update(b),Tt=b.material;Tt.visible&&A.push(b,Mt,Tt,Q,$e.z,null,O)}}else if(b.isMesh||b.isLine||b.isPoints){const Lt=O.isArrayCamera?Xe:se;if(!b.frustumCulled||b.intersectsFrustum(Lt)){const Mt=lt.update(b),Tt=b.material;if(X&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),$e.copy(b.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),$e.copy(Mt.boundingSphere.center)),$e.applyMatrix4(b.matrixWorld).applyMatrix4(Pe)),Array.isArray(Tt)){const Ot=Mt.groups;for(let re=0,ve=Ot.length;re<ve;re++){const Ut=Ot[re],Me=Tt[Ut.materialIndex];Me&&Me.visible&&A.push(b,Mt,Me,Q,$e.z,Ut,O)}}else Tt.visible&&A.push(b,Mt,Tt,Q,$e.z,null,O)}}}const ht=b.children;for(let Lt=0,Mt=ht.length;Lt<Mt;Lt++)Hi(ht[Lt],O,Q,X)}function ni(b,O,Q,X){const{opaque:q,transmissive:ht,transparent:Lt}=b;E.setupLightsView(Q),Se===!0&&it.setGlobalState(D.clippingPlanes,Q),X&&ut.viewport(J.copy(X)),q.length>0&&Vi(q,O,Q),ht.length>0&&Vi(ht,O,Q),Lt.length>0&&Vi(Lt,O,Q),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function ki(b,O,Q,X){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[X.id]===void 0){const Ut=Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[X.id]=new zn(1,1,{generateMipmaps:!0,type:Ut?Hn:pn,minFilter:ms,samples:Math.max(4,te.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ce.workingColorSpace})}const ht=E.state.transmissionRenderTarget[X.id],Lt=X.viewport||J;ht.setSize(Lt.z*D.transmissionResolutionScale,Lt.w*D.transmissionResolutionScale);const Mt=D.getRenderTarget(),Tt=D.getActiveCubeFace(),Ot=D.getActiveMipmapLevel();D.setRenderTarget(ht),D.getClearColor(Z),vt=D.getClearAlpha(),vt<1&&D.setClearColor(16777215,.5),D.clear(),Si&&k.render(Q);const re=D.toneMapping;D.toneMapping=es;const ve=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),E.setupLightsView(X),Se===!0&&it.setGlobalState(D.clippingPlanes,X),Vi(b,Q,X),Jt.updateMultisampleRenderTarget(ht),Jt.updateRenderTargetMipmap(ht),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let Me=0,Qe=O.length;Me<Qe;Me++){const Ae=O[Me],{object:Ue,geometry:fi,material:kt,group:mi}=Ae;if(kt.side===tn&&Ue.layers.test(X.layers)){const Ee=kt.side;kt.side=nn,kt.needsUpdate=!0,Rn(Ue,Q,X,fi,kt,mi),kt.side=Ee,kt.needsUpdate=!0,Ut=!0}}Ut===!0&&(Jt.updateMultisampleRenderTarget(ht),Jt.updateRenderTargetMipmap(ht))}D.setRenderTarget(Mt,Tt,Ot),D.setClearColor(Z,vt),ve!==void 0&&(X.viewport=ve),D.toneMapping=re}function Vi(b,O,Q){const X=O.isScene===!0?O.overrideMaterial:null;for(let q=0,ht=b.length;q<ht;q++){const Lt=b[q],{object:Mt,geometry:Tt,group:Ot}=Lt;let re=Lt.material;re.allowOverride===!0&&X!==null&&(re=X),Mt.layers.test(Q.layers)&&Rn(Mt,O,Q,Tt,re,Ot)}}function Rn(b,O,Q,X,q,ht){F!==null&&q.isNodeMaterial&&F.setObject(b,q),b.onBeforeRender(D,O,Q,X,q,ht),b.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),q.onBeforeRender(D,O,Q,X,b,ht),q.transparent===!0&&q.side===tn&&q.forceSinglePass===!1?(q.side=nn,q.needsUpdate=!0,D.renderBufferDirect(Q,O,X,q,b,ht),q.side=xs,q.needsUpdate=!0,D.renderBufferDirect(Q,O,X,q,b,ht),q.side=tn):D.renderBufferDirect(Q,O,X,q,b,ht),b.onAfterRender(D,O,Q,X,q,ht)}function xn(b){let O=0;for(const Q of b)Q.texture!==null&&O++;return O}function Mn(b,O,Q){O.isScene!==!0&&(O=_i);const X=Nt.get(b),q=E.state.lights,ht=E.state.shadowsArray,Lt=q.state.version,Mt=st.getParameters(b,q.state,ht,O,Q,E.state.lightProbeGridArray),Tt=st.getProgramCacheKey(Mt);let Ot=X.programs;X.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?O.environment:null,X.fog=O.fog;const re=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;X.envMap=R.get(b.envMap||X.environment,re),X.envMapRotation=X.environment!==null&&b.envMap===null?O.environmentRotation:b.envMapRotation,Ot===void 0&&(b.addEventListener("dispose",ie),Ot=new Map,X.programs=Ot,X.programVariants=new Map);let ve=Ot.get(Tt);if(ve!==void 0){if(X.currentProgram===ve&&X.lightsStateVersion===Lt)return di(b,Mt),ve}else Mt.uniforms=st.getUniforms(b),F!==null&&b.isNodeMaterial&&F.build(b,Q,Mt),b.onBeforeCompile(Mt,D),ve=st.acquireProgram(Mt,Tt),Ot.set(Tt,ve),X.uniforms=Mt.uniforms;const Ut=X.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Ut.clippingPlanes=it.uniform),di(b,Mt),X.needsLights=Fs(b),X.lightsStateVersion=Lt,X.needsLights&&(Ut.ambientLightColor.value=q.state.ambient,Ut.lightProbe.value=q.state.probe,Ut.sunLights.value=q.state.sun,Ut.sunLightShadows.value=q.state.sunShadow,Ut.directionalLights.value=q.state.directional,Ut.directionalLightShadows.value=q.state.directionalShadow,Ut.spotLights.value=q.state.spot,Ut.spotLightShadows.value=q.state.spotShadow,Ut.rectAreaLights.value=q.state.rectArea,Ut.ltc_1.value=q.state.rectAreaLTC1,Ut.ltc_2.value=q.state.rectAreaLTC2,Ut.pointLights.value=q.state.point,Ut.pointLightShadows.value=q.state.pointShadow,Ut.hemisphereLights.value=q.state.hemi,Ut.sunShadowMatrix.value=q.state.sunShadowMatrix,Ut.sunShadowCascade.value=q.state.sunShadowCascade,Ut.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ut.spotLightMatrix.value=q.state.spotLightMatrix,Ut.spotLightMap.value=q.state.spotLightMap,Ut.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=xn(E.state.lightProbeGridArray),X.currentProgram=ve,X.uniformsList=null,ve}function Ii(b,O,Q,X,q){const ht=Nt.get(b),Lt=ht.currentProgram.id+","+X+","+q;let Mt=ht.programVariants.get(Lt);return Mt===void 0?(Mt=Mn(b,O,Q),ht.programVariants.set(Lt,Mt)):(ht.currentProgram=Mt,ht.uniformsList=null,ht.outputColorSpace=X,ht.toneMapping=q),Mt}function ys(b){if(b.uniformsList===null){const O=b.currentProgram.getUniforms();b.uniformsList=kr.seqWithValue(O.seq,b.uniforms)}return b.uniformsList}function di(b,O){const Q=Nt.get(b);Q.outputColorSpace=O.outputColorSpace,Q.batching=O.batching,Q.batchingColor=O.batchingColor,Q.instancing=O.instancing,Q.instancingColor=O.instancingColor,Q.instancingMorph=O.instancingMorph,Q.skinning=O.skinning,Q.morphTargets=O.morphTargets,Q.morphNormals=O.morphNormals,Q.morphColors=O.morphColors,Q.morphTargetsCount=O.morphTargetsCount,Q.numClippingPlanes=O.numClippingPlanes,Q.numIntersection=O.numClipIntersection,Q.vertexAlphas=O.vertexAlphas,Q.vertexTangents=O.vertexTangents,Q.toneMapping=O.toneMapping}function Cn(b,O,Q,X,q){O.isScene!==!0&&(O=_i),Jt.resetTextureUnits();const ht=O.fog,Lt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?O.environment:null,Mt=K===null?D.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ce.workingColorSpace,Tt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Ot=R.get(X.envMap||Lt,Tt),re=X.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,ve=!!Q.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ut=!!Q.morphAttributes.position,Me=!!Q.morphAttributes.normal,Qe=!!Q.morphAttributes.color;let Ae=es;X.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ae=D.toneMapping);const Ue=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,fi=Ue!==void 0?Ue.length:0,kt=Nt.get(X),mi=E.state.lights;if(Se===!0&&(Ze===!0||b!==G)){const ce=b===G&&X.id===W;it.setState(X,b,ce)}let Ee=!1,an=!1;X.version===kt.__version?kt.needsLights&&kt.lightsStateVersion!==mi.state.version||q.isBatchedMesh&&kt.batching===!1||!q.isBatchedMesh&&kt.batching===!0||q.isBatchedMesh&&kt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&kt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&kt.instancing===!1||!q.isInstancedMesh&&kt.instancing===!0||q.isSkinnedMesh&&kt.skinning===!1||!q.isSkinnedMesh&&kt.skinning===!0||q.isInstancedMesh&&kt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&kt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&kt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&kt.instancingMorph===!1&&q.morphTexture!==null||kt.envMap!==Ot||X.fog===!0&&kt.fog!==ht||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==it.numPlanes||kt.numIntersection!==it.numIntersection)||kt.vertexAlphas!==re||kt.vertexTangents!==ve||kt.morphTargets!==Ut||kt.morphNormals!==Me||kt.morphColors!==Qe||kt.morphTargetsCount!==fi||kt.numLightProbeGrids!==xn(E.state.lightProbeGridArray)?Ee=!0:(kt.outputColorSpace!==Mt||kt.toneMapping!==Ae)&&(an=!0):(Ee=!0,kt.__version=X.version);let gi=kt.currentProgram;(Ee===!0||an===!0)&&(gi=an===!0?Ii(X,O,q,Mt,Ae):Mn(X,O,q),F&&X.isNodeMaterial&&F.onUpdateProgram(X,gi,kt));let Xn=!1,Ki=!1,Wi=!1;const jt=gi.getUniforms(),li=kt.uniforms;if(ut.useProgram(gi.program)&&(Xn=!0,Ki=!0,Wi=!0),X.id!==W&&(W=X.id,Ki=!0),Xn||G!==b){ut.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),jt.setValue(z,"projectionMatrix",b.projectionMatrix),jt.setValue(z,"viewMatrix",b.matrixWorldInverse);const ci=jt.map.cameraPosition;ci!==void 0&&ci.setValue(z,pi.setFromMatrixPosition(b.matrixWorld)),te.logarithmicDepthBuffer&&jt.setValue(z,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&jt.setValue(z,"isOrthographic",b.isOrthographicCamera===!0),G!==b&&(G=b,Ki=!0,Wi=!0)}if(kt.needsLights&&(mi.state.sunShadowMap.length>0&&jt.setValue(z,"sunShadowMap",mi.state.sunShadowMap,Jt),mi.state.directionalShadowMap.length>0&&jt.setValue(z,"directionalShadowMap",mi.state.directionalShadowMap,Jt),mi.state.spotShadowMap.length>0&&jt.setValue(z,"spotShadowMap",mi.state.spotShadowMap,Jt),mi.state.pointShadowMap.length>0&&jt.setValue(z,"pointShadowMap",mi.state.pointShadowMap,Jt)),q.isSkinnedMesh){jt.setOptional(z,q,"bindMatrix"),jt.setOptional(z,q,"bindMatrixInverse");const ce=q.skeleton;ce&&(ce.boneTexture===null&&ce.computeBoneTexture(),jt.setValue(z,"boneTexture",ce.boneTexture,Jt))}q.isBatchedMesh&&(jt.setOptional(z,q,"batchingTexture"),jt.setValue(z,"batchingTexture",q._matricesTexture,Jt),jt.setOptional(z,q,"batchingIdTexture"),jt.setValue(z,"batchingIdTexture",q._indirectTexture,Jt),jt.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&jt.setValue(z,"batchingColorTexture",q._colorsTexture,Jt));const bi=Q.morphAttributes;if((bi.position!==void 0||bi.normal!==void 0||bi.color!==void 0)&&nt.update(q,Q,gi),(Ki||kt.receiveShadow!==q.receiveShadow)&&(kt.receiveShadow=q.receiveShadow,jt.setValue(z,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&O.environment!==null&&(li.envMapIntensity.value=O.environmentIntensity),li.dfgLUT!==void 0&&(li.dfgLUT.value=vx()),Ki){if(jt.setValue(z,"toneMappingExposure",D.toneMappingExposure),kt.needsLights&&_s(li,Wi),ht&&X.fog===!0&&gt.refreshFogUniforms(li,ht),gt.refreshMaterialUniforms(li,X,bt,Ft,E.state.transmissionRenderTarget[b.id]),kt.needsLights&&kt.numLightProbeGrids>0){const ce=M;let ci=0;for(const ke of E.state.lightProbeGridArray)ke.texture!==null&&(ce.textures[ci]=ke.texture,ce.min[ci]=ke.boundingBox.min,ce.max[ci]=ke.boundingBox.max,ce.resolution[ci]=ke.resolution,ci++);for(const ke in ce)ce[ke].length=ci;li.probesSH.value=ce.textures,li.probesMin.value=ce.min,li.probesMax.value=ce.max,li.probesResolution.value=ce.resolution}kr.upload(z,ys(kt),li,Jt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(kr.upload(z,ys(kt),li,Jt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&jt.setValue(z,"center",q.center),jt.setValue(z,"modelViewMatrix",q.modelViewMatrix),jt.setValue(z,"normalMatrix",q.normalMatrix),jt.setValue(z,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){const ce=X.uniformsGroups;for(let ci=0,ke=ce.length;ci<ke;ci++){const Dn=ce[ci];Xt.update(Dn,gi),Xt.bind(Dn,gi)}}return gi}function _s(b,O){b.ambientLightColor.needsUpdate=O,b.lightProbe.needsUpdate=O,b.sunLights.needsUpdate=O,b.sunLightShadows.needsUpdate=O,b.directionalLights.needsUpdate=O,b.directionalLightShadows.needsUpdate=O,b.pointLights.needsUpdate=O,b.pointLightShadows.needsUpdate=O,b.spotLights.needsUpdate=O,b.spotLightShadows.needsUpdate=O,b.rectAreaLights.needsUpdate=O,b.hemisphereLights.needsUpdate=O}function Fs(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(b,O,Q){const X=Nt.get(b);X.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Nt.get(b.texture).__webglTexture=O,Nt.get(b.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:Q,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,O){const Q=Nt.get(b);Q.__webglFramebuffer=O,Q.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(b,O=0,Q=0){K=b,$=O,B=Q;let X=null,q=!1,ht=!1;if(b){const Mt=Nt.get(b);if(Mt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(z.FRAMEBUFFER,Mt.__webglFramebuffer),J.copy(b.viewport),pt.copy(b.scissor),Ht=b.scissorTest,ut.viewport(J),ut.scissor(pt),ut.setScissorTest(Ht),W=-1;return}else if(Mt.__webglFramebuffer===void 0)Jt.setupRenderTarget(b);else if(Mt.__hasExternalTextures)Jt.rebindTextures(b,Nt.get(b.texture).__webglTexture,Nt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const re=b.depthTexture;if(Mt.__boundDepthTexture!==re){if(re!==null&&Nt.has(re)&&(b.width!==re.image.width||b.height!==re.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Jt.setupDepthRenderbuffer(b)}}const Tt=b.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(ht=!0);const Ot=Nt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ot[O])?X=Ot[O][Q]:X=Ot[O],q=!0):b.samples>0&&Jt.useMultisampledRTT(b)===!1?X=Nt.get(b).__webglMultisampledFramebuffer:Array.isArray(Ot)?X=Ot[Q]:X=Ot,J.copy(b.viewport),pt.copy(b.scissor),Ht=b.scissorTest}else J.copy(Bt).multiplyScalar(bt).floor(),pt.copy(fe).multiplyScalar(bt).floor(),Ht=xe;if(Q!==0&&(X=N),ut.bindFramebuffer(z.FRAMEBUFFER,X)&&ut.drawBuffers(b,X),ut.viewport(J),ut.scissor(pt),ut.setScissorTest(Ht),q){const Mt=Nt.get(b.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,Mt.__webglTexture,Q)}else if(ht){const Mt=O;for(let Tt=0;Tt<b.textures.length;Tt++){const Ot=Nt.get(b.textures[Tt]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Tt,Ot.__webglTexture,Q,Mt)}}else if(b!==null&&Q!==0){const Mt=Nt.get(b.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Mt.__webglTexture,Q)}W=-1};function $i(b){const O=Nt.get(b);return(O.__readFormat!==b.format||O.__readType!==b.type)&&(O.__readFormat=b.format,O.__readType=b.type,O.__formatReadable=te.textureFormatReadable(b.format),O.__typeReadable=te.textureTypeReadable(b.type)),O}this.readRenderTargetPixels=function(b,O,Q,X,q,ht,Lt,Mt=0){if(!(b&&b.isWebGLRenderTarget)){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=Nt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt],Array.isArray(Tt)&&(Tt=Tt[0])),Tt){ut.bindFramebuffer(z.FRAMEBUFFER,Tt);try{const Ot=b.textures[Mt],re=Ot.format,ve=Ot.type;b.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Mt);const Ut=$i(Ot);if(Ut.__formatReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ut.__typeReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=b.width-X&&Q>=0&&Q<=b.height-q&&z.readPixels(O,Q,X,q,mt.convert(re),mt.convert(ve),ht)}finally{const Ot=K!==null?Nt.get(K).__webglFramebuffer:null;ut.bindFramebuffer(z.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(b,O,Q,X,q,ht,Lt,Mt=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=Nt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt],Array.isArray(Tt)&&(Tt=Tt[0])),Tt)if(O>=0&&O<=b.width-X&&Q>=0&&Q<=b.height-q){ut.bindFramebuffer(z.FRAMEBUFFER,Tt);const Ot=b.textures[Mt],re=Ot.format,ve=Ot.type;b.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Mt);const Ut=$i(Ot);if(Ut.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ut.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Me=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Me),z.bufferData(z.PIXEL_PACK_BUFFER,ht.byteLength,z.STREAM_READ),z.readPixels(O,Q,X,q,mt.convert(re),mt.convert(ve),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);const Qe=K!==null?Nt.get(K).__webglFramebuffer:null;ut.bindFramebuffer(z.FRAMEBUFFER,Qe);const Ae=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Kd(z,Ae,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Me),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ht),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Me),z.deleteSync(Ae),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,O=null,Q=0){const X=Math.pow(2,-Q),q=Math.floor(b.image.width*X),ht=Math.floor(b.image.height*X),Lt=O!==null?O.x:0,Mt=O!==null?O.y:0;Jt.setTexture2D(b,0),z.copyTexSubImage2D(z.TEXTURE_2D,Q,0,0,Lt,Mt,q,ht),ut.unbindTexture()},this.copyTextureToTexture=function(b,O,Q=null,X=null,q=0,ht=0){let Lt,Mt,Tt,Ot,re,ve,Ut,Me,Qe;const Ae=b.isCompressedTexture?b.mipmaps[ht]:b.image;if(Q!==null)Lt=Q.max.x-Q.min.x,Mt=Q.max.y-Q.min.y,Tt=Q.isBox3?Q.max.z-Q.min.z:1,Ot=Q.min.x,re=Q.min.y,ve=Q.isBox3?Q.min.z:0;else{const jt=Math.pow(2,-q);Lt=Math.floor(Ae.width*jt),Mt=Math.floor(Ae.height*jt),b.isDataArrayTexture?Tt=Ae.depth:b.isData3DTexture?Tt=Math.floor(Ae.depth*jt):Tt=1,Ot=0,re=0,ve=0}X!==null?(Ut=X.x,Me=X.y,Qe=X.z):(Ut=0,Me=0,Qe=0);const Ue=mt.convert(O.format),fi=mt.convert(O.type);let kt;O.isData3DTexture?(Jt.setTexture3D(O,0),kt=z.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Jt.setTexture2DArray(O,0),kt=z.TEXTURE_2D_ARRAY):(Jt.setTexture2D(O,0),kt=z.TEXTURE_2D),ut.activeTexture(z.TEXTURE0),ut.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,O.flipY),ut.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ut.pixelStorei(z.UNPACK_ALIGNMENT,O.unpackAlignment);const mi=ut.getParameter(z.UNPACK_ROW_LENGTH),Ee=ut.getParameter(z.UNPACK_IMAGE_HEIGHT),an=ut.getParameter(z.UNPACK_SKIP_PIXELS),gi=ut.getParameter(z.UNPACK_SKIP_ROWS),Xn=ut.getParameter(z.UNPACK_SKIP_IMAGES);ut.pixelStorei(z.UNPACK_ROW_LENGTH,Ae.width),ut.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Ae.height),ut.pixelStorei(z.UNPACK_SKIP_PIXELS,Ot),ut.pixelStorei(z.UNPACK_SKIP_ROWS,re),ut.pixelStorei(z.UNPACK_SKIP_IMAGES,ve);const Ki=b.isDataArrayTexture||b.isData3DTexture,Wi=O.isDataArrayTexture||O.isData3DTexture;if(b.isDepthTexture){const jt=Nt.get(b),li=Nt.get(O),bi=Nt.get(jt.__renderTarget),ce=Nt.get(li.__renderTarget);ut.bindFramebuffer(z.READ_FRAMEBUFFER,bi.__webglFramebuffer),ut.bindFramebuffer(z.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let ci=0;ci<Tt;ci++)Ki&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(b).__webglTexture,q,ve+ci),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(O).__webglTexture,ht,Qe+ci)),z.blitFramebuffer(Ot,re,Ot+Lt,re+Mt,Ut,Me,Ut+Lt,Me+Mt,z.DEPTH_BUFFER_BIT,z.NEAREST);ut.bindFramebuffer(z.READ_FRAMEBUFFER,null),ut.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||b.isRenderTargetTexture||Nt.has(b)){const jt=Nt.get(b),li=Nt.get(O);ut.bindFramebuffer(z.READ_FRAMEBUFFER,C),ut.bindFramebuffer(z.DRAW_FRAMEBUFFER,V);for(let bi=0;bi<Tt;bi++)Ki?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,jt.__webglTexture,q,ve+bi):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,jt.__webglTexture,q),Wi?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,li.__webglTexture,ht,Qe+bi):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,li.__webglTexture,ht),q!==0?z.blitFramebuffer(Ot,re,Ot+Lt,re+Mt,Ut,Me,Ut+Lt,Me+Mt,z.COLOR_BUFFER_BIT,z.NEAREST):Wi?z.copyTexSubImage3D(kt,ht,Ut,Me,Qe+bi,Ot,re,Lt,Mt):z.copyTexSubImage2D(kt,ht,Ut,Me,Ot,re,Lt,Mt);ut.bindFramebuffer(z.READ_FRAMEBUFFER,null),ut.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Wi?b.isDataTexture||b.isData3DTexture?z.texSubImage3D(kt,ht,Ut,Me,Qe,Lt,Mt,Tt,Ue,fi,Ae.data):O.isCompressedArrayTexture?z.compressedTexSubImage3D(kt,ht,Ut,Me,Qe,Lt,Mt,Tt,Ue,Ae.data):z.texSubImage3D(kt,ht,Ut,Me,Qe,Lt,Mt,Tt,Ue,fi,Ae):b.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ht,Ut,Me,Lt,Mt,Ue,fi,Ae.data):b.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ht,Ut,Me,Ae.width,Ae.height,Ue,Ae.data):z.texSubImage2D(z.TEXTURE_2D,ht,Ut,Me,Lt,Mt,Ue,fi,Ae);ut.pixelStorei(z.UNPACK_ROW_LENGTH,mi),ut.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Ee),ut.pixelStorei(z.UNPACK_SKIP_PIXELS,an),ut.pixelStorei(z.UNPACK_SKIP_ROWS,gi),ut.pixelStorei(z.UNPACK_SKIP_IMAGES,Xn),ht===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&z.generateMipmap(kt),ut.unbindTexture()},this.initRenderTarget=function(b){Nt.get(b).__webglFramebuffer===void 0&&Jt.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?Jt.setTextureCube(b,0):b.isData3DTexture?Jt.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?Jt.setTexture2DArray(b,0):Jt.setTexture2D(b,0),ut.unbindTexture()},this.resetState=function(){$=0,B=0,K=null,ut.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ce._getUnpackColorSpace()}}const Vu={cat:{happy:{oneShot:["cat-happy-mew"]},angry:{oneShot:["cat-angry-yowl"]},scared:{oneShot:["cat-scared-mew"]},fight:{oneShot:["cat-fight-yowl"]},sleep:{loop:"cat-sleep-purr"},yawn:{oneShot:["cat-scared-mew"]}},dog:{happy:{oneShot:["dog-happy-bark1","dog-happy-bark2","dog-happy-bark3"]},angry:{oneShot:["dog-angry-growl","dog-angry-grumble"]},scared:{oneShot:["dog-scared-whine"]},fight:{oneShot:["dog-fight-snarl"]},sleep:{loop:"dog-sleep-snore"},yawn:{oneShot:["dog-angry-grumble"]}}},Mx={cat:{"boop-sneeze":"cat-boop-sneeze",hiss:"cat-hiss","soft-land":"cat-soft-land",dizzy:"cat-dizzy","tail-flick":"cat-tail-flick","can-pop":"cat-can-pop"},dog:{"soft-land":"dog-soft-land",dizzy:"dog-dizzy","tail-flick":"dog-tail-flick","can-pop":"dog-can-pop"}};function ia(s,t){return Mx[s][t]??null}function zi(s,t){const e=Vu[s][t].oneShot;return!e||e.length===0?null:e[Math.floor(Math.random()*e.length)]}function Mh(s,t){return Vu[s][t].loop??null}const ic=s=>`/pet/asset?name=${encodeURIComponent(s)}`,yx=ic("cat-happy-purr"),_x=ic("cat-angry-yowl"),yh="pet-audio-v1",Sx=360*60*1e3;class An{ctx=null;enabled=!0;idlePurrEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;gestureUnlockAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;voiceBuffers=new Map;voiceLoads=new Map;voiceRetryAt=new Map;audioFetchInFlight=new Map;loopVoiceName=null;loopVoiceSource=null;loopVoiceGain=null;loopVoiceTarget=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}species="cat";setSpecies(t){this.species=t}playRecordedFirst(t,e,i,n=1){if(!t){i();return}this.playVoice(t,{gain:e,rate:n,onFallback:i})}isPurrToneAllowed(t){return this.enabled?t==="knead"||t==="idle"?this.idlePurrEnabled:!0:!1}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const n=e.currentTime;Number.isFinite(n)?t.gain.setTargetAtTime(i,n,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1;this.isEffectivelyMuted(),this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setMuted(t){const e=!!t;this.isEffectivelyMuted(),this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setEnabled(t){this.enabled=t,t?this.attachGestureUnlock():(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="idle"&&this.currentIntensity>.01&&this.setPurrIntensity(0)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled||(this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const n=t.currentTime;if(!Number.isFinite(n))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=n,!1;const a=e-this.lastHealthRealMs,r=n-this.lastHealthCtxTime;if(a>=700){if(r<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=n}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}attachGestureUnlock(){if(this.gestureUnlockAttached||typeof window>"u")return;this.gestureUnlockAttached=!0;const t=()=>{if(!this.enabled||this.isEffectivelyMuted())return;const e=this.ensureAudioContext();if(e){this.safeResume(e);try{const i=e.createBuffer(1,1,e.sampleRate||44100),n=e.createBufferSource();n.buffer=i,n.connect(e.destination),n.start(0)}catch{}}this.ctx&&this.ctx.state==="running"&&(window.removeEventListener("pointerdown",t,!0),window.removeEventListener("keydown",t,!0),window.removeEventListener("touchstart",t,!0))};window.addEventListener("pointerdown",t,{capture:!0,passive:!0}),window.addEventListener("keydown",t,{capture:!0,passive:!0}),window.addEventListener("touchstart",t,{capture:!0,passive:!0})}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopLoopVoice(),this.voiceBuffers.clear(),this.voiceLoads.clear(),this.voiceRetryAt.clear(),this.graphReady=!1,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=this.isPurrToneAllowed(t)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const n=i.state;(n==="closed"||n==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,n=e.getChannelData(0),a=Math.min(Math.floor(i*.12),Math.floor(n.length*.08)),r=Math.max(1024,n.length-a*2),o=Math.min(Math.floor(i*.55),Math.floor(r*.22)),l=Math.max(512,r-o),c=t.createBuffer(1,l,i),u=c.getChannelData(0);for(let h=0;h<l;h++)u[h]=n[a+h];for(let h=0;h<o;h++){const d=h/o*Math.PI*.5,f=u[h],p=n[a+l+h];u[h]=f*Math.sin(d)+p*Math.cos(d)}return c}static buildSeamlessLoopBuffer(t,e,i=.25){const n=e.sampleRate,a=e.getChannelData(0),r=Math.min(Math.floor(n*.08),Math.floor(a.length*.05)),o=Math.max(1024,a.length-r*2),l=Math.min(Math.floor(n*i),Math.floor(o*.2)),c=Math.max(512,o-l),u=t.createBuffer(1,c,n),h=u.getChannelData(0);for(let d=0;d<c;d++)h[d]=a[r+d];for(let d=0;d<l;d++){const f=d/l*Math.PI*.5;h[d]=h[d]*Math.sin(f)+a[r+c+d]*Math.cos(f)}return u}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,n=i*2,a=Math.max(2048,Math.floor(e*n)),r=new Float32Array(a);let o=0,l=0,c=0,u=0,h=0,d=0,f=0;for(let A=0;A<a;A++){const v=A/e%i/i;let w=.05,I=!1;v<.46?w=Math.pow(Math.sin(v/.46*Math.PI),.65)*.86:v>=.52&&v<.95&&(I=!0,w=Math.pow(Math.sin((v-.52)/.43*Math.PI),.58)),f=f*.9992+(Math.random()*2-1)*.045,o+=((I?27.6:25.2)+f*1.4)/e,o>=1&&(o-=1);let D=0;o<.38?D=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(D=Math.cos(.5*Math.PI*((o-.38)/.16)));const U=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,F=(Math.random()*2-1)*(.07+.14*D)*(I?1.15:.85),N=((D-.28)*1.15+U+F)*w;l+=(N-l)*.065,c+=(l-c)*.11,u+=(N-u)*.24;const C=c*1.55+(u-c)*.48;h=.996*(h+C-d),d=C,r[A]=h}const p=Math.min(Math.floor(e*.35),Math.floor(a*.2)),x=a-p,m=t.createBuffer(1,x,e),g=m.getChannelData(0);let y=0;for(let A=0;A<x;A++){let E=r[A];if(A<p){const v=A/p*Math.PI*.5;E=E*Math.sin(v)+r[x+A]*Math.cos(v)}g[A]=E,y+=E*E}const M=.14/Math.sqrt(y/x+1e-12);for(let A=0;A<x;A++)g[A]=Math.max(-.92,Math.min(.92,g[A]*M));return m}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await An.fetchAudioArrayBuffer(yx),a=await An.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.purrBuffer=An.buildSeamlessPurrBuffer(e,a),this.isPurrToneAllowed(this.currentPurrTone)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=An.buildGlottalFallbackBuffer(t)),n=t.createBufferSource();n.buffer=i,n.loop=!0;const a=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;n.playbackRate.value=a,n.connect(this.purrFilter);const r=e&&i.duration>.25?Math.random()*(i.duration-.15):0;n.start(0,r),this.purrSource=n}applyPurrParams(t,e,i,n){if(!this.purrGain)return;const a=t.currentTime;if(!Number.isFinite(a))return;const r=i==="chin"?.54:i==="knead"?.28:i==="idle"?.18:.44,o=e>.01?e*r:1e-4;if(this.purrGain.gain.setTargetAtTime(o,a,n),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:i==="idle"?2400:3400;this.purrFilter.frequency.setTargetAtTime(l,a,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"||i==="idle"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,a,.12)}}ensurePurrGraph(){if(!this.enabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}fetchAudioWithCache(t){const e=this.audioFetchInFlight.get(t);if(e)return e;const i=(async()=>{if(typeof caches<"u")try{const o=await(await caches.open(yh)).match(t);if(o){const l=Number(o.headers.get("x-cached-at")??0);if(l>0&&Date.now()-l<Sx)return await o.arrayBuffer();const c=await o.arrayBuffer();return this.refreshAudioCache(t),c}}catch{}const n=await fetch(t);if(!n.ok)throw new Error(`Audio fetch failed (${n.status})`);const a=await n.clone().arrayBuffer();return this.putAudioCache(t,a,n.headers.get("content-type")),a})().finally(()=>{this.audioFetchInFlight.get(t)===i&&this.audioFetchInFlight.delete(t)});return this.audioFetchInFlight.set(t,i),i}async refreshAudioCache(t){if(!(typeof caches>"u"))try{const e=await fetch(t);if(!e.ok)return;const i=await e.clone().arrayBuffer();await this.putAudioCache(t,i,e.headers.get("content-type"))}catch{}}async putAudioCache(t,e,i){if(!(typeof caches>"u"))try{await(await caches.open(yh)).put(t,new Response(e,{headers:{"content-type":i??"audio/mpeg","x-cached-at":String(Date.now())}}))}catch{}}static trimLeadingSilence(t,e,i=.06){const n=e.sampleRate,a=e.getChannelData(0),r=Math.min(a.length-64,Math.floor(n*i));let o=0;for(;o<r&&Math.abs(a[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||a.length-o<64)return e;const l=a.length-o,c=t.createBuffer(1,l,n);return c.getChannelData(0).set(a.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,n)=>{try{const a=t.decodeAudioData(e,r=>i(r),r=>n(r??new Error("decodeAudioData failed")));a&&typeof a.then=="function"&&a.then(i,n)}catch(a){n(a)}})}setPurrIntensity(t,e="normal"){const n=this.isPurrToneAllowed(e)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(n<=.01&&!this.graphReady||Math.abs(n-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const a=this.currentIntensity<=.01;if(this.currentIntensity=n,this.currentPurrTone=e,!(n>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){n>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{n>.01?(this.startPurrLoopIfNeeded(this.ctx,a),this.applyPurrParams(this.ctx,n,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(t=1){const e=Math.max(0,Math.min(1,t));this.playRecordedFirst(ia("cat","boop-sneeze"),.55*e,()=>this.playBoopSneezeSynth(e))}playBoopSneezeSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.008,a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(520,n),a.frequency.exponentialRampToValueAtTime(780,n+.045),a.frequency.exponentialRampToValueAtTime(420,n+.11),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.075*i,n+.014),r.gain.exponentialRampToValueAtTime(1e-4,n+.12);const o=this.getMasterOutput(e);a.connect(r),r.connect(o),a.start(n),a.stop(n+.14),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}};const l=n+.3,c=Math.max(1,Math.floor(e.sampleRate*.14)),u=e.createBuffer(1,c,e.sampleRate),h=u.getChannelData(0);for(let x=0;x<c;x++)h[x]=(Math.random()*2-1)*Math.exp(-x/(c*.45));const d=e.createBufferSource();d.buffer=u;const f=e.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(2400,l),f.frequency.exponentialRampToValueAtTime(1100,l+.11),f.Q.value=1.4;const p=e.createGain();p.gain.setValueAtTime(1e-4,l),p.gain.linearRampToValueAtTime(.085*i,l+.015),p.gain.exponentialRampToValueAtTime(1e-4,l+.12),d.connect(f),f.connect(p),p.connect(o),d.start(l),d.stop(l+.14),d.onended=()=>{try{d.disconnect(),f.disconnect(),p.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,n=(async()=>{try{const a=await An.fetchAudioArrayBuffer(_x),r=await An.decodeAudioBuffer(i,a);if(this.ctx!==i)return;this.tailYowlBuffer=An.trimLeadingSilence(i,r,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===n&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=n}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const n=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const a=t.currentTime+.008,r=t.createBufferSource();r.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,a),o.gain.linearRampToValueAtTime(.48,a+.015),o.gain.setValueAtTime(.48,a+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,a+e.duration),r.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=r,this.tailYowlGain=o,r.onended=()=>{this.tailYowlSource===r&&(this.tailYowlSource=null,this.tailYowlGain=null);try{r.disconnect(),o.disconnect()}catch{}},r.start(a),i?.()};if(t.state==="suspended")try{const a=t.resume();if(a&&typeof a.then=="function"){a.then(n).catch(()=>{});return}}catch{}n()}playTailFlick(t=!1,e,i=1,n){const a=this.getReadyContext();if(!a)return;const r=Math.max(0,Math.min(1,i));if(!t){this.prewarmTailPokeYowlBuffer(a),this.playRecordedFirst(ia(n??this.species,"tail-flick"),.5*r,()=>this.playTailFlickChirp(!1,r));return}try{if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(a,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==a||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(a);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===a&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(a,this.tailYowlBuffer,e)});return}}this.playTailFlickChirp(!0,r)}catch{}}playTailFlickChirp(t,e){const i=this.getReadyContext();if(i)try{const n=i.currentTime+.006,a=i.createOscillator(),r=i.createGain();a.type=t?"triangle":"sine",a.frequency.setValueAtTime(t?340:460,n),a.frequency.exponentialRampToValueAtTime(t?210:690,n+.085),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime((t?.09:.06)*e,n+.012),r.gain.exponentialRampToValueAtTime(1e-4,n+.105),a.connect(r),r.connect(this.getMasterOutput(i)),a.start(n),a.stop(n+.12),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}}}catch{}}playBark(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01;for(let n=0;n<2;n++){const a=i+n*.17,r=n===0?330:280,o=t.createOscillator(),l=t.createGain();o.type="square",o.frequency.setValueAtTime(r,a),o.frequency.exponentialRampToValueAtTime(r*.55,a+.11),l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(.05,a+.012),l.gain.exponentialRampToValueAtTime(1e-4,a+.13),o.connect(l),l.connect(e),o.start(a),o.stop(a+.15),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}};const c=Math.max(1,Math.floor(t.sampleRate*.11)),u=t.createBuffer(1,c,t.sampleRate),h=u.getChannelData(0);for(let x=0;x<c;x++)h[x]=(Math.random()*2-1)*Math.exp(-x/(c*.32));const d=t.createBufferSource();d.buffer=u;const f=t.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(900,a),f.Q.setValueAtTime(.9,a);const p=t.createGain();p.gain.setValueAtTime(.055,a),p.gain.exponentialRampToValueAtTime(1e-4,a+.1),d.connect(f),f.connect(p),p.connect(e),d.start(a),d.stop(a+.12),d.onended=()=>{try{d.disconnect(),f.disconnect(),p.disconnect()}catch{}}}}catch{}}playSoftLand(t=1,e){const i=Math.max(0,Math.min(1,t));this.playRecordedFirst(ia(e??this.species,"soft-land"),.55*i,()=>this.playSoftLandSynth(i))}playSoftLandSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.005,a=e.createOscillator(),r=e.createGain();a.type="sine",a.frequency.setValueAtTime(165,n),a.frequency.exponentialRampToValueAtTime(88,n+.095),r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.08*i,n+.012),r.gain.exponentialRampToValueAtTime(1e-4,n+.11),a.connect(r),r.connect(this.getMasterOutput(e)),a.start(n),a.stop(n+.125),a.onended=()=>{try{a.disconnect(),r.disconnect()}catch{}}}catch{}}playDizzy(t){this.playRecordedFirst(ia(t??this.species,"dizzy"),.5,()=>this.playDizzySynth())}playDizzySynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,n=t.createOscillator(),a=t.createOscillator(),r=t.createGain(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(610,e),n.frequency.exponentialRampToValueAtTime(410,e+.16),n.frequency.exponentialRampToValueAtTime(490,e+.28),n.frequency.exponentialRampToValueAtTime(320,e+i),a.type="sine",a.frequency.setValueAtTime(12.5,e),r.gain.setValueAtTime(34,e),r.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),a.connect(r),r.connect(n.frequency),n.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),a.start(e),n.stop(e+i+.02),a.stop(e+i+.02),n.onended=()=>{try{a.disconnect(),r.disconnect(),n.disconnect(),o.disconnect()}catch{}}}catch{}}playVoice(t,e={}){const i=this.getReadyContext();if(!i){e.onFallback?.();return}const n=Math.max(0,Math.min(1,e.gain??.55)),a=e.rate&&e.rate>0?e.rate:1;this.loadVoiceBuffer(t,i,!1).then(r=>{if(!r){e.onFallback?.();return}if(!(this.ctx!==i||!this.enabled||this.isEffectivelyMuted()))try{const o=i.currentTime+.01,l=r.duration/a,c=i.createBufferSource();c.buffer=r,c.playbackRate.value=a;const u=i.createGain();u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(n,o+.012),u.gain.setValueAtTime(n,Math.max(o+.02,o+l-.06)),u.gain.linearRampToValueAtTime(1e-4,o+l),c.connect(u),u.connect(this.getMasterOutput(i)),c.onended=()=>{try{c.disconnect(),u.disconnect()}catch{}},c.start(o)}catch{e.onFallback?.()}})}setLoopVoice(t,e,i=.5){const n=t&&this.enabled&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,e)):0;if(!t||n<=.01){if(!this.loopVoiceName&&!this.loopVoiceSource)return;this.fadeOutLoopVoice();return}const a=this.getReadyContext();if(!a){this.stopLoopVoice();return}if(this.loopVoiceName===t){this.loopVoiceTarget=n*i,this.loopVoiceGain&&this.applyLoopGain(a,this.loopVoiceTarget);return}this.stopLoopVoice(),this.loopVoiceTarget=n*i,this.loopVoiceName=t,this.loadVoiceBuffer(t,a,!0).then(r=>{if(this.loopVoiceName===t){if(!r){this.loopVoiceGain||(this.loopVoiceName=null);return}this.startLoopBuffer(a,r)}})}startLoopBuffer(t,e){if(this.ctx===t&&!(!this.enabled||this.isEffectivelyMuted()))try{const i=t.createBufferSource();i.buffer=e,i.loop=!0;const n=t.createGain();n.gain.value=1e-4,i.connect(n),n.connect(this.getMasterOutput(t)),i.start(),this.loopVoiceSource=i,this.loopVoiceGain=n,this.applyLoopGain(t,this.loopVoiceTarget)}catch{}}applyLoopGain(t,e){const i=this.loopVoiceGain;if(i)try{i.gain.setTargetAtTime(Math.max(0,e),t.currentTime,.18)}catch{try{i.gain.value=e}catch{}}}fadeOutLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain,i=this.ctx;if(this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null,!t&&!e)return;try{i&&e&&e.gain.setTargetAtTime(1e-4,i.currentTime,.12)}catch{}const n=()=>{try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}};typeof window<"u"?window.setTimeout(n,420):n()}stopLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain;this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null;try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}}loadVoiceBuffer(t,e,i){const n=`${i?"loop":"one"}:${t}`,a=this.voiceBuffers.get(n);if(a)return Promise.resolve(a);const r=this.voiceLoads.get(n);if(r)return r;const o=typeof performance<"u"?performance.now():Date.now(),l=this.voiceRetryAt.get(n)??0;if(o<l)return Promise.resolve(null);const c=(async()=>{try{const u=await An.decodeAudioBuffer(e,await this.fetchAudioWithCache(ic(t)));if(this.ctx!==e)return null;const h=i?An.buildSeamlessLoopBuffer(e,u):u;return this.voiceBuffers.set(n,h),this.voiceRetryAt.delete(n),h}catch{return this.voiceRetryAt.set(n,o+5e3),null}})().finally(()=>{this.voiceLoads.get(n)===c&&this.voiceLoads.delete(n)});return this.voiceLoads.set(n,c),c}playHiss(){this.playRecordedFirst(ia("cat","hiss"),.5,()=>this.playHissSynth())}playHissSynth(){const t=this.getReadyContext();if(t)try{const i=Math.max(1,Math.floor(t.sampleRate*.55)),n=t.createBuffer(1,i,t.sampleRate),a=n.getChannelData(0);for(let c=0;c<i;c++){const u=c/t.sampleRate,h=Math.min(1,u/.04)*Math.exp(-u*3.4);a[c]=(Math.random()*2-1)*h}const r=t.createBufferSource();r.buffer=n;const o=t.createBiquadFilter();o.type="highpass",o.frequency.value=2400;const l=t.createGain();l.gain.value=.32,r.connect(o),o.connect(l),l.connect(this.getMasterOutput(t)),r.onended=()=>{try{r.disconnect(),o.disconnect(),l.disconnect()}catch{}},r.start()}catch{}}playYawn(t="cat"){const e=t==="cat"?.82:.85;this.playRecordedFirst(zi(t,"yawn"),.35,()=>this.playYawnSynth(t),e)}playYawnSynth(t="cat"){const e=this.getReadyContext();if(e)try{const i=e.currentTime+.01,n=t==="dog"?1.45:1.1,a=t==="dog"?185:520,r=this.getMasterOutput(e),o=e.createOscillator();o.type="sawtooth",o.frequency.setValueAtTime(a,i),o.frequency.linearRampToValueAtTime(a*1.32,i+n*.32),o.frequency.linearRampToValueAtTime(a*.74,i+n);const l=e.createBiquadFilter();l.type="lowpass",l.Q.value=3,l.frequency.setValueAtTime(900,i),l.frequency.linearRampToValueAtTime(1700,i+n*.3),l.frequency.linearRampToValueAtTime(480,i+n);const c=e.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.085,i+.18),c.gain.setValueAtTime(.075,i+n*.62),c.gain.exponentialRampToValueAtTime(1e-4,i+n),o.connect(l),l.connect(c),c.connect(r),o.start(i),o.stop(i+n+.02);const u=Math.max(1,Math.floor(e.sampleRate*n)),h=e.createBuffer(1,u,e.sampleRate),d=h.getChannelData(0);for(let m=0;m<u;m++){const g=m/e.sampleRate,y=Math.sin(g/n*Math.PI)**1.5;d[m]=(Math.random()*2-1)*y*.5}const f=e.createBufferSource();f.buffer=h;const p=e.createBiquadFilter();p.type="bandpass",p.frequency.value=1100,p.Q.value=.7;const x=e.createGain();x.gain.value=.12,f.connect(p),p.connect(x),x.connect(r),f.start(i),o.onended=()=>{try{o.disconnect(),l.disconnect(),c.disconnect(),f.disconnect(),p.disconnect(),x.disconnect()}catch{}}}catch{}}playFightYowl(){this.playRecordedFirst(zi("cat","fight"),.5,()=>this.playFightYowlSynth())}playFightYowlSynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.01,i=.95,n=t.createOscillator(),a=t.createOscillator(),r=t.createGain(),o=t.createGain(),l=t.createBiquadFilter();n.type="sawtooth",n.frequency.setValueAtTime(520,e),n.frequency.exponentialRampToValueAtTime(980,e+i*.35),n.frequency.exponentialRampToValueAtTime(400,e+i),a.type="sine",a.frequency.value=7.5,r.gain.value=42,a.connect(r),r.connect(n.frequency),l.type="lowpass",l.frequency.value=2200,l.Q.value=1.4,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.1,e+.06),o.gain.setValueAtTime(.09,e+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,e+i),n.connect(l),l.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),a.start(e),n.stop(e+i+.02),a.stop(e+i+.02),n.onended=()=>{try{n.disconnect(),a.disconnect(),r.disconnect(),l.disconnect(),o.disconnect()}catch{}}}catch{}}}const wx=.96,wa=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],ko=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function bx(s){if(s<0||s>=wx)return{open:0,width:1};const t=s/.04,e=Math.min(wa.length-1,Math.floor(t)),i=Math.min(wa.length-1,e+1),n=t-e;return{open:wa[e]+(wa[i]-wa[e])*n,width:ko[e]+(ko[i]-ko[e])*n}}const It=new An,hs=16,Ax=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function ei(s,t){if(!s)return{hex:t};const e=s.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const n=Math.min(255,parseInt(i[1],10)),a=Math.min(255,parseInt(i[2],10)),r=Math.min(255,parseInt(i[3],10)),o=`#${n.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function Tx(s,t){const e=t==="3d",i=s.accentColor||"#d4f044",n=s.accentSideColor||"#92ba12",r=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(s.builtin!==!1&&!s.dog)switch(s.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#1a1a1a",eyeBottom:"#2b2b2b",pupil:"#000000",lid:"#2a2a2e",squintLine:"#8f8f96",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:r,accentSide:n};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:r,accentSide:n};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:r,accentSide:n};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:r,accentSide:n};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:r,accentSide:n};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:r,accentSide:n}}{const o=s.pattern||"solid",l=ei(s.furColor,"#f2a452").hex,c=new Yt(l),u=.299*c.r+.587*c.g+.114*c.b<.16,h=ei(s.whiskerColor,u?"#d8dce4":"#7f7268"),d=s.blushColor?ei(s.blushColor,"#f4889e").hex:null;return{id:s.id||"custom",fur:l,light:ei(s.bellyBibColor,"#faf8f2").hex,dark:ei(s.stripeColor||s.furSecondaryColor||l,"#664422").hex,patchA:ei(s.maskColor,"#ea9445").hex,patchB:ei(s.calicoPatchColor,"#2e2927").hex,point:ei(s.maskColor||s.earOuterColor,"#5a4436").hex,earOuter:s.earOuterColor&&s.earOuterColor.toLowerCase()!==l.toLowerCase()?ei(s.earOuterColor,l).hex:null,earTip:s.earTipColor&&s.earTipColor.toLowerCase()!==(s.earOuterColor||l).toLowerCase()?ei(s.earTipColor,l).hex:null,tailBase:s.tailColor&&s.tailColor.toLowerCase()!==l.toLowerCase()?ei(s.tailColor,l).hex:null,tailTip:s.tailTipColor&&s.tailTipColor.toLowerCase()!==l.toLowerCase()?ei(s.tailTipColor,l).hex:null,tailStripes:s.tailStripes||o==="tabby"?1:0,armColor:s.armColor&&s.armColor.toLowerCase()!==l.toLowerCase()?ei(s.armColor,l).hex:null,blush:d,inner:ei(s.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:s.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:s.earInnerColor?.9:0,shade:e?.86:0,paw:ei(s.pawColor||l,"#faf8f2").hex,pawTuckLine:u?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:h.hex,whiskerOpacity:h.opacity??.6,nose:s.noseColor?ei(s.noseColor,"#ee8e9e").hex:u?null:"#ee8e9e",mouth:s.mouthColor?ei(s.mouthColor,"#5e5550").hex:u?null:"#5e5550",eyebrow:ei(s.eyebrowColor,u?"#e8e2d4":s.outlineColor||"#4a3d35").hex,eyeTop:ei(s.eyeColorTop,"#4a88d8").hex,eyeBottom:ei(s.eyeColorBottom||s.eyeColorTop,"#a3d2f2").hex,rightEyeTop:s.rightEyeColorTop?ei(s.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:s.rightEyeColorBottom||s.rightEyeColorTop?ei(s.rightEyeColorBottom||s.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:ei(s.pupilColor,"#10141c").hex,lid:ei(s.squintColor,"#282c36").hex,squintLine:ei(s.squintColor,"#282c36").hex,eyeCatchlight:s.eyeCatchlight!==!1,isDarkFur:u,lightContour:u?null:ei(s.outlineColor,"#6b5e54").hex,accent:i,accentRight:r,accentSide:n}}}class Ex{uniforms;constructor(){this.uniforms={uFur:{value:new Yt("#141315")},uLight:{value:new Yt("#f7f5ee")},uDark:{value:new Yt("#141315")},uPatchA:{value:new Yt("#141315")},uPatchB:{value:new Yt("#141315")},uPoint:{value:new Yt("#141315")},uInner:{value:new Yt("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uRimColor:{value:new Yt("#7fd4e8")},uPawColor:{value:new Yt("#151417")},uEarOuter:{value:new Yt("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new Yt("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new Yt("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new Yt("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new Yt("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uDogMask:{value:0},uDogBrow:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:hs},()=>new ri)},uSpotCol:{value:Array.from({length:hs},()=>new ri)},uSpotMeta:{value:Array.from({length:hs},()=>new ri)},uBend:{value:new ri(0,0,0,0)},uHeadRot:{value:new T(-.04,0,0)},uCatStance:{value:0},uStanceDrop:{value:0},uCatHeadFwd:{value:0},uHeadPivotZ:{value:0},uDogMode:{value:0}}}setBodyDeform(t,e,i,n,a,r,o,l=0,c=0,u=0,h=0,d=0){this.uniforms.uBend.value.set(t,e,i,n),this.uniforms.uHeadRot.value.set(a,r,o),this.uniforms.uCatStance.value=l,this.uniforms.uStanceDrop.value=c,this.uniforms.uCatHeadFwd.value=u,this.uniforms.uHeadPivotZ.value=h,this.uniforms.uDogMode.value=d}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const n=`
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
          float dogHeadW = smoothstep(1.32, 1.44, y0);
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
          ${Ax}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,a=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip, uRimColor;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform float uDogMask, uDogBrow;
      uniform float uDogMode;
      uniform float uCatStance;
      uniform float uHeadPivotZ;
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
        #ifdef CAT_BODY
          // 狗模式复用猫科一体头壳：y<1.36 的猫躯干/颈残段由独立犬身接管，
          // 不丢弃会在行走侧影里形成粗脖子，在坐姿头侧形成橙色鼓包。
          if (uDogMode > 0.5 && p.y < 1.36) discard;
          // 猫四足站姿时，猫科一体头壳的下段躯干/颈残段也交给 catQuadGroup + 动态猫颈，
          // 否则侧面会看到一条条纹粗颈/胸块，和固定颈球一起产生“鬼畜”错位。
          if (uCatStance > 0.001 && p.y < 1.32 + 0.08 * uCatStance) discard;
        #endif
        float light = 0.0, dark = 0.0, inner = 0.0, point = 0.0;
        float pa = 0.0, pb = 0.0;

        #if defined(CAT_BODY) || defined(QUADRUPED)
          // Unified one-piece KuroCat body+head rest coordinates (y: 0.0 desk -> 1.98 crown, head center at y=1.56)
          vec3 hp = vec3(p.x / 0.62, (p.y - 1.56) / 0.44, p.z / 0.50);
          float headZone = smoothstep(1.22, 1.42, p.y);
          float torsoZone = 1.0 - smoothstep(1.18, 1.42, p.y);
          // 狗头壳几何按高度整体前移，p.z 已包含 DOG_HEAD_FWD；判断前后脸时要先扣掉前移量，
          // 否则纯侧面的顶点也会被当成前侧口鼻，在脑后/颈侧刷出白斑。
          float dogFrontZ = (p.z - uHeadPivotZ * smoothstep(1.02, 1.42, p.y)) / 0.50;
          float faceZ = mix(hp.z, dogFrontZ, uDogMode);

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
              float muzzleZMask = mix(1.0, smoothstep(0.02, 0.24, faceZ), uDogMode);
              light = max(light, m * uMuzzle * headZone * muzzleZMask);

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
            // 面罩只落在前侧口鼻/脸颊；纯侧面时 hp.z≈0，不能把脸颊投影成脑后白斑。
            light = max(light, dm * uDogMask * headZone * smoothstep(0.02, 0.24, faceZ));
            float brow = max(
              blob(hp.xy, vec2(-0.40, 0.42), vec2(0.15, 0.10)),
              blob(hp.xy, vec2(0.40, 0.42), vec2(0.15, 0.10))
            );
            light = max(light, brow * uDogBrow * headZone * smoothstep(0.0, 0.30, faceZ));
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
              float bibW = mix(0.34, 0.58, smoothstep(0.45, 1.35, p.y));
              bib = (1.0 - smoothstep(bibW * 0.88, bibW, ang)) * (1.0 - smoothstep(1.30, 1.48, p.y));
              bib *= quadTorso;
              #ifdef QUADRUPED
                // 犬的胸毛只保留在前胸下段：限制高度与 +Z 前半面，避免坐姿躯干旋转后
                // 白斑跑到肩背/颈侧，像一块硬贴片。
                bib *= smoothstep(0.86, 1.02, p.y) * (1.0 - smoothstep(1.08, 1.20, p.y));
                bib *= smoothstep(0.16, 0.32, p.z);
              #endif
              #ifdef CAT_BODY
                // 头壳只负责狗脸与下颌；胸前围兜由 QUADRUPED 犬身材质绘制。
                // 否则 CAT_BODY 低位头壳会被刷成一大块白围脖，坐姿像双下巴。
                if (uDogMode > 0.5) bib = 0.0;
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
        #ifdef QUADRUPED
          // 猫动态颈是细长过渡体，强轮廓会在颈侧形成黑缝；用 quadPart.w=1 标记并压低轮廓。
          float catNeckMask = step(0.9, vQuadPart.w) * (1.0 - clamp(vQuadPart.x + vQuadPart.y + vQuadPart.z, 0.0, 1.0));
          rimBand *= 1.0 - 0.9 * catNeckMask;
        #endif
        col = mix(col, uRimColor, rimBand * 0.72);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `;return new Vn({uniforms:this.uniforms,vertexShader:n,fragmentShader:a,defines:i})}applyPalette(t,e=[]){const i=(c,u)=>{this.uniforms[c].value.set(u)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,i("uRimColor",t.isDarkFur?"#7fd4e8":"#4a3d35"),t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const n=Array.isArray(e)?e.slice(0,hs):[],a=this.uniforms.uSpotPos.value,r=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new Yt;this.uniforms.uSpotCount.value=n.length;for(let c=0;c<n.length;c++){const u=n[c],h=u.part==="head"?0:u.part==="body"?1:u.part==="leftArm"?2:3;h===0?a[c].set(u.x,-u.y,Math.max(.06,u.rx/55),Math.max(.06,u.ry/45)):h===1?a[c].set(u.x,-u.y,Math.max(.06,u.rx/65),Math.max(.06,u.ry/65)):a[c].set(Math.max(.08,Math.min(.92,u.x)),u.y||0,Math.max(.06,u.rx/95),Math.max(.06,u.ry/30));try{l.set(u.color||"#3c3634")}catch{l.set("#3c3634")}r[c].set(l.r,l.g,l.b,u.opacity??.85),o[c].set(h,-(u.rotation||0),0,0)}}}class Ai{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),a=e/n;for(let r=0;r<n;r++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*a,this.x+=this.v*a;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class Px{x;v=new T;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),a=e/n;for(let r=0;r<n;r++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*a,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*a,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*a,this.x.x+=this.v.x*a,this.x.y+=this.v.y*a,this.x.z+=this.v.z*a;return this.x}}const Zt=(s,t)=>1-Math.exp(-s*t),Ct=(s,t,e)=>Math.max(t,Math.min(e,s)),wt=(s,t,e)=>s+(t-s)*e,Gt=(s,t,e)=>{const i=Ct((e-s)/(t-s),0,1);return i*i*(3-2*i)};function us(s){let t=0,e=0,i=!1;const n=s.map(({geo:f,matrix:p,color:x})=>{const m=f.clone();p&&m.applyMatrix4(p),m.attributes.normal||m.computeVertexNormals(),x!==void 0&&(i=!0);const g=m.attributes.position,y=m.getIndex();return t+=g.count,e+=y?y.count:g.count,{g:m,color:x}}),a=new Float32Array(t*3),r=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new Yt;let u=0,h=0;for(const{g:f,color:p}of n){const x=f.attributes.position,m=f.attributes.normal,g=x.count;for(let _=0;_<g;_++){const M=(u+_)*3;a[M]=x.getX(_),a[M+1]=x.getY(_),a[M+2]=x.getZ(_),r[M]=m.getX(_),r[M+1]=m.getY(_),r[M+2]=m.getZ(_)}if(o){c.set(p??"#ffffff");for(let _=0;_<g;_++){const M=(u+_)*3;o[M]=c.r,o[M+1]=c.g,o[M+2]=c.b}}const y=f.getIndex();if(y)for(let _=0;_<y.count;_++)l[h++]=y.getX(_)+u;else for(let _=0;_<g;_++)l[h++]=u+_;u+=g,f.dispose()}const d=new yi;return d.setAttribute("position",new hi(a,3)),d.setAttribute("normal",new hi(r,3)),o&&d.setAttribute("color",new hi(o,3)),d.setIndex(new hi(l,1)),d}class Qn{mesh;n;m;pts;cosTable;sinTable;T=new T;N=new T;B=new T;tmp=new T;constructor(t,e,i,n=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const a=new yi,r=(t+1)*e;a.setAttribute("position",new hi(new Float32Array(r*3),3)),a.setAttribute("normal",new hi(new Float32Array(r*3),3)),a.setAttribute("along",new hi(Float32Array.from({length:r},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const u=l*e+c,h=l*e+(c+1)%e,d=u+e,f=h+e;o.push(u,h,d,h,f,d)}a.setIndex(o),this.mesh=new At(a,i),this.mesh.renderOrder=n,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new T)}update(t,e,i=0){const{n,m:a,pts:r,cosTable:o,sinTable:l,T:c,N:u,B:h,tmp:d}=this;for(let m=0;m<=n;m++)t(m/n,r[m]);const f=this.mesh.geometry.attributes.position.array,p=this.mesh.geometry.attributes.normal.array,x=typeof i=="function";for(let m=0;m<=n;m++){c.subVectors(r[Math.min(n,m+1)],r[Math.max(0,m-1)]).normalize(),m===0?(d.set(0,1,0),Math.abs(c.dot(d))>.9&&d.set(1,0,0),u.crossVectors(c,d).normalize()):(h.crossVectors(u,c),u.crossVectors(c,h).normalize()),h.crossVectors(c,u).normalize();const g=m/n,y=x?i(g):i,_=Math.max(8e-4,e(g)+y),M=r[m].x,A=r[m].y,E=r[m].z,v=u.x,w=u.y,I=u.z,D=h.x,U=h.y,F=h.z;for(let N=0;N<a;N++){const C=o[N],V=l[N],$=C*_,B=V*_,K=(m*a+N)*3;f[K]=M+v*$+D*B,f[K+1]=A+w*$+U*B,f[K+2]=E+I*$+F*B,p[K]=v*C+D*V,p[K+1]=w*C+U*V,p[K+2]=I*C+F*V}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}function Rx(s,t){const e=new Re,i=new At(new Mi(.165,.135,.02,24),s);i.position.y=.01;const n=new At(new Tn(.165,.012,8,24),t);return n.rotation.x=Math.PI/2,n.position.y=.02,e.add(i,n),e.traverse(a=>{a.isMesh&&(a.castShadow=!1,a.receiveShadow=!1)}),e}function Cx(s){const t=new Re,e=new At(new Mi(.1,.1,.14,20),s);e.position.y=.07;const i=new At(new Mi(.101,.101,.05,20,1,!0),new qt({color:"#d9694a"}));i.position.y=.075;const n=new At(new Mi(.1,.1,.008,20),new qt({color:"#cfcfcf",transparent:!0}));return n.position.y=.144,t.add(e,i,n),t.traverse(a=>{a.isMesh&&(a.castShadow=!1,a.receiveShadow=!1)}),{group:t,lid:n}}function Dx(s,t=.22){const e=new Re,i=new At(new Mi(.9,.9,t,40,1,!0,-Math.PI/2,Math.PI),s.front);i.position.y=t/2;const n=new At(new Mi(.9,.9,t*.45,40,1,!0,Math.PI/2,Math.PI),s.back);n.position.y=t*.45/2;const a=new At(new vs(.9,40),s.bottom);a.rotation.x=-Math.PI/2,a.position.y=.004;const r=new At(new Tn(.9,.018,8,40),s.rim);r.rotation.x=Math.PI/2,r.position.y=t;const o=new At(new vs(.84,40),new qt({color:"#8fd0e8",transparent:!0,opacity:.72}));return o.rotation.x=-Math.PI/2,o.position.y=.1,e.add(i,n,a,r,o),e.traverse(l=>{l.isMesh&&(l.castShadow=!1,l.receiveShadow=!1)}),{group:e,water:o}}function Lx(s,t){const e=new At(new gn(.12,.06,.08),s);if(t){const i=new At(new gn(.12,.012,.08),t);i.position.y=.036,i.castShadow=!1,i.receiveShadow=!1,e.add(i)}return e.castShadow=!1,e.receiveShadow=!1,e}function Ix(s,t){const e=new At(new gn(.9,.02,.5),s);if(t)for(const i of[-.25,.25]){const n=new At(new gn(.1,.021,.5),t);n.position.x=i,n.castShadow=!1,n.receiveShadow=!1,e.add(n)}return e.castShadow=!1,e.receiveShadow=!1,e}function Fx(s){const t=new Re,e=new At(new Mi(.028,.028,1,12),s.pipe);e.position.set(0,2.9,-.3),t.add(e);const i=new At(new Ne(.042,12,10),s.pipe);i.position.set(0,2.44,-.3),t.add(i);const n=new At(new Mi(.022,.022,.4,10),s.pipe);n.rotation.x=Math.PI/2,n.position.set(0,2.44,-.1),t.add(n);const a=new Re,r=new At(new Mi(.245,.205,.05,30),s.metal),o=new At(new Tn(.21,.014,8,30),s.pipe);o.rotation.x=Math.PI/2,o.position.y=-.028,a.add(r,o),a.position.set(0,2.38,.08),a.rotation.x=.16,t.add(a);const l=[],c=new Mi(.005,.008,1,8,1,!0);c.translate(0,-.5,0);for(let u=0;u<12;u++){const h=u%4,d=Math.floor(u/4),f=new At(c,s.water);f.position.set((h-1.5)*.1,2.355,.08+(d-1)*.08),f.scale.y=.36,l.push(f),t.add(f)}return t.traverse(u=>{u.isMesh&&(u.castShadow=!1,u.receiveShadow=!1)}),{group:t,jets:l}}function _h(s){const t=new Re,e=s.ringRadius??.86,i=s.ballRadius??.15,n=s.lowFx?Math.max(2,Math.round((s.count??4)/2)):s.count??4,a=new Yt(s.color??"#e8f4f8"),r=new Yt(s.highlight??"#ffffff"),o=new T(.32,.58,.75).normalize(),l=new T,c=new Yt,u=new Ne(i,12,10),h=u.attributes.position,d=new Float32Array(h.count*3);for(let p=0;p<h.count;p++){l.set(h.getX(p),h.getY(p),h.getZ(p)).normalize();const x=Math.pow(Math.max(0,l.dot(o)),6);c.copy(a).lerp(r,x*.85),d[p*3]=c.r,d[p*3+1]=c.g,d[p*3+2]=c.b}u.setAttribute("color",new hi(d,3));const f=new qt({vertexColors:!0,transparent:!0,opacity:s.opacity??.9});for(let p=0;p<n;p++){const x=p/n*Math.PI*2-Math.PI/2,m=new At(u,f);m.position.set(Math.cos(x)*e,.22+p%2*.1,Math.sin(x)*e),m.castShadow=!1,m.receiveShadow=!1,t.add(m)}return t}const Nx={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},Or=.175,Br=.16,Qs=.82,Ar=1.98,Nn=1.56,Sh=.9,Ux=34.9,kx=8,wh=.42,bh=.5,Ah=1.15,Th=1.1,ji=2.4,js=.66,Ox=.82,Oo=(.032+.115*.62)*ji,Eh=1;function Ph(s){const t=new Ne(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new hi(new Float32Array(e).fill(s),1)),t}function Bo(s,t){const e=t.order??0,i=new Qn(t.segments,t.radial,t.fill,e);s.add(i.mesh);const n=[],a=[];t.capStart!==!1&&a.push(0),t.capEnd!==!1&&a.push(1);for(let o=0;o<a.length;o++){const l=new At(a[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,s.add(l),n.push(l)}const r=new T;return{fill:i,caps:n,update(o,l){i.update(o,l),a.forEach((c,u)=>{o(c,r);const h=Math.max(.002,l(c));n[u].position.copy(r),n[u].scale.setScalar(h)})}}}function Tr(s,t){return s.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},s}const vn=new Map;function Bx(){for(const s of vn.values())s.tex.dispose();vn.clear()}function Rh(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=vn.get(e);i&&(i.tex.dispose(),vn.delete(e))}function zo(s){const t=`fx:${s}`,e=vn.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const n=i.getContext("2d");if(s==="z")n.font='800 84px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("Z",64,68),n.fillStyle="#f8f8f2",n.fillText("Z",64,68);else if(s==="note")n.font='800 92px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("♪",64,66),n.fillStyle="#ffd76a",n.fillText("♪",64,66);else if(s==="anger"){n.lineCap="round";const r=()=>{for(const[o,l,c,u]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])n.beginPath(),n.arc(o,l,31,c,u),n.stroke()};n.strokeStyle="#14151a",n.lineWidth=28,r(),n.stroke(),n.strokeStyle="#e5483d",n.lineWidth=14,r(),n.stroke()}else if(s==="bang"){n.beginPath();for(let r=0;r<20;r++){const o=r/20*Math.PI*2,l=r%2?26:58;r===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fbfaf3",n.fill(),n.strokeStyle="#1d1d1b",n.lineWidth=7,n.stroke()}else if(s==="heart")n.beginPath(),n.moveTo(64,108),n.bezierCurveTo(6,62,16,12,64,42),n.bezierCurveTo(112,12,122,62,64,108),n.closePath(),n.fillStyle="#ffcb52",n.fill(),n.strokeStyle="#241f1c",n.lineWidth=9,n.lineJoin="round",n.stroke();else if(s==="sparkle"){n.beginPath();for(let r=0;r<8;r++){const o=r/8*Math.PI*2,l=r%2===0?54:15;r===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fff5b8",n.fill(),n.strokeStyle="#332e22",n.lineWidth=6,n.lineJoin="round",n.stroke()}else if(s==="sneeze")n.beginPath(),n.arc(64,64,38,0,Math.PI*2),n.fillStyle="#e7f5ff",n.fill(),n.strokeStyle="#fbfaf3",n.lineWidth=10,n.stroke();else if(s==="sweat")n.beginPath(),n.moveTo(64,14),n.bezierCurveTo(92,54,102,76,94,96),n.bezierCurveTo(86,114,42,114,34,96),n.bezierCurveTo(26,76,36,54,64,14),n.closePath(),n.fillStyle="#58c8ff",n.fill(),n.strokeStyle="#182433",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.ellipse(52,74,8,16,-.22,0,Math.PI*2),n.fillStyle="rgba(255,255,255,0.85)",n.fill();else if(s==="dizzyStar"){n.beginPath();for(let r=0;r<10;r++){const o=r/10*Math.PI*2-Math.PI/2,l=r%2===0?52:23,c=64+Math.cos(o)*l,u=64+Math.sin(o)*l;r===0?n.moveTo(c,u):n.lineTo(c,u)}n.closePath(),n.fillStyle="#ffe14d",n.fill(),n.strokeStyle="#251d14",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.arc(54,52,9,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.78)",n.fill()}else if(s==="clash")n.beginPath(),n.moveTo(74,10),n.lineTo(36,62),n.lineTo(62,62),n.lineTo(48,118),n.lineTo(94,56),n.lineTo(68,56),n.closePath(),n.fillStyle="#ffd63b",n.fill(),n.strokeStyle="#201812",n.lineWidth=10,n.lineJoin="round",n.stroke();else if(s==="bubble")n.beginPath(),n.arc(64,64,42,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.18)",n.fill(),n.strokeStyle="rgba(255, 255, 255, 0.92)",n.lineWidth=7,n.stroke(),n.beginPath(),n.arc(46,44,10,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.95)",n.fill();else if(s==="rainbowBubble"){n.lineWidth=7;for(let o=0;o<7;o++){const l=-Math.PI/2+o/7*Math.PI*2;n.beginPath(),n.arc(64,64,40,l,l+Math.PI*2/7+.03),n.strokeStyle=`hsla(${o*360/7}, 95%, 70%, 0.90)`,n.stroke()}n.beginPath(),n.arc(64,64,40,0,Math.PI*2),n.strokeStyle="rgba(255, 255, 255, 0.38)",n.lineWidth=2,n.stroke(),n.beginPath(),n.arc(64,64,33,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.10)",n.fill(),n.beginPath(),n.ellipse(46,43,8,14,-.62,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.95)",n.fill(),n.beginPath(),n.ellipse(83,86,5,8,.5,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.62)",n.fill()}else s==="waterDrop"?(n.beginPath(),n.moveTo(64,18),n.bezierCurveTo(84,52,88,72,80,88),n.bezierCurveTo(72,106,56,106,48,88),n.bezierCurveTo(40,72,44,52,64,18),n.closePath(),n.fillStyle="rgba(150, 220, 255, 0.85)",n.fill(),n.beginPath(),n.ellipse(56,72,6,12,-.2,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.85)",n.fill()):(n.beginPath(),n.arc(64,64,44,0,Math.PI*2),n.fillStyle="#f4f1e6",n.fill(),n.strokeStyle="#b9b4a4",n.lineWidth=8,n.stroke());const a=new qa(i);return a.colorSpace=Ci,vn.set(t,{tex:a,aspect:1}),a}let ba=null;function Ch(){if(ba)return ba;const s=document.createElement("canvas");s.width=128,s.height=128;const t=s.getContext("2d");if(t){t.clearRect(0,0,128,128),t.shadowColor="rgba(255, 247, 237, 0.55)",t.shadowBlur=8,t.fillStyle="rgba(88, 71, 61, 0.82)",t.beginPath(),t.ellipse(64,82,27,21,0,0,Math.PI*2),t.fill();const e=[[34,52,10,13,-.38],[53,38,10,14,-.15],[75,38,10,14,.15],[94,52,10,13,.38]];for(const[i,n,a,r,o]of e)t.beginPath(),t.ellipse(i,n,a,r,o,0,Math.PI*2),t.fill()}return ba=new qa(s),ba.colorSpace=Ci,ba}function zx(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=vn.get(e);if(i)return i;const n='700 44px "Segoe UI", system-ui, sans-serif',a=document.createElement("canvas").getContext("2d");a.font=n;const r=Math.ceil(a.measureText(s).width),l=pf.ceilPowerOfTwo(r+22*2),c=128,u=document.createElement("canvas");u.width=l,u.height=c;const h=u.getContext("2d"),d=l/2,f=c/2,p=28,x=82,m=(c-x)/2,g=m+x,y=l/2;h.fillStyle="rgba(96, 104, 122, 0.40)",h.beginPath(),h.moveTo(d-y+p,m),h.arcTo(d+y,m,d+y,g,p),h.arcTo(d+y,g,d-y,g,p),h.arcTo(d-y,g,d-y,m,p),h.arcTo(d-y,m,d+y,m,p),h.closePath(),h.fill(),h.font=n,h.textAlign="center",h.textBaseline="middle",h.lineJoin="round",h.lineWidth=8,h.strokeStyle="rgba(0, 0, 0, 0.9)",h.strokeText(s,d,f+2),h.fillStyle="#ffffff",h.fillText(s,d,f+2);const _=new qa(u);_.colorSpace=Ci;const M={tex:_,aspect:l/c};return vn.set(e,M),M}function Gx(){const s="shadow:cat",t=vn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),n=i.createRadialGradient(128,128,28,128,128,122);n.addColorStop(0,"rgba(0, 0, 0, 0.50)"),n.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),n.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=n,i.fillRect(0,0,256,256);const a=new qa(e);return a.colorSpace=Ci,vn.set(s,{tex:a,aspect:1}),a}function Hx(){const s="blush:soft",t=vn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),n=i.createRadialGradient(32,32,4,32,32,30);n.addColorStop(0,"rgba(255, 255, 255, 1)"),n.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),n.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=n,i.fillRect(0,0,64,64);const a=new qa(e);return a.colorSpace=Ci,vn.set(s,{tex:a,aspect:1}),a}function Vx(s){return new Vn({uniforms:{uSide:{value:s},uScale:{value:new Pt(.156/Or,.136/Br)},uTilt:{value:s*-.09},uEyeTop:{value:new Yt("#d7f346")},uEyeBottom:{value:new Yt("#bde62c")},uPupilCol:{value:new Yt("#0c0d0f")},uLashCol:{value:new Yt("#0b0c10")},uPupilCenter:{value:new Pt(0,0)},uPupilRad:{value:new Pt(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:xs,vertexShader:`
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
    `})}function Er(s,t=.22,e=.24,i="#8ea2c4"){return new Vn({uniforms:{uBase:{value:new Yt(s)},uRim:{value:new Yt(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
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
    `})}class Wx{privacyMode=!1;canvas;renderer;scene=new Pf;camera;furSystem=new Ex;catRoot=new Re;homePos=new T(.02,0,-.02);capGeoStart=Ph(0);capGeoEnd=Ph(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=lc(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=Or;eyePatchRy=Br;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;dogSideMouthL;dogSideMouthR;blepMesh;eyebrowMat=new qt({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new qt({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new Re;yowlGroup=new Re;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new Re;headsetGroup=new Re;headsetShaderMats=[];headsetLedMat=new qt({color:"#d4f53d"});headsetMicLedMat=new qt({color:"#52f7d4"});sHeadset=new Ai(0,5.4,.7);headsetOn=!1;collarGroup=new Re;collarMat;bellGroup=new Re;collarY=1.32;collarR;ears=[];eyes=[];faceGroup=new Re;pawMat;toeMat=new qt({color:"#343640",depthTest:!0});lidArcMat=new qt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new qt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new qt({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new qt({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new qt({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new qt({color:"#f4889e",map:Hx(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new qt({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new T(.56,.24,-.14),new T(.84,.16,-.18),new T(1.1,.24,-.2),new T(1.26,.42,-.18),new T(1.36,.56,-.16),new T(1.48,.62,-.14)];tailSleepPts=[new T(.56,.12,-.14),new T(.96,.1,.02),new T(1.14,.1,.3),new T(1.04,.1,.58),new T(.82,.1,.72),new T(.56,.1,.76)];tailThumpPts=[new T(.56,.24,-.14),new T(.84,.12,-.12),new T(1.08,.06,-.02),new T(1.26,.05,.1),new T(1.42,.05,.18),new T(1.56,.06,.22)];tailStretchPts=[new T(.54,.28,-.16),new T(.76,.56,-.24),new T(.92,.92,-.28),new T(.98,1.24,-.26),new T(.9,1.46,-.2),new T(.76,1.54,-.14)];tailScruffPts=[new T(.5,.14,-.16),new T(.68,-.06,-.18),new T(.78,-.26,-.16),new T(.82,-.44,-.12),new T(.76,-.56,-.06),new T(.66,-.62,0)];tailHappyPts=[new T(.52,.26,-.16),new T(.66,.54,-.22),new T(.74,.88,-.26),new T(.74,1.2,-.28),new T(.66,1.46,-.26),new T(.54,1.62,-.22)];tailRecoilPts=[new T(.52,.16,-.12),new T(.68,.12,.04),new T(.72,.1,.22),new T(.62,.1,.36),new T(.46,.1,.42),new T(.32,.1,.42)];angerSprite;dizzyStars=[];fxList=[];petMeshes=[];raycaster=new bp;torsoBox=new ha;sShift=new Ai(0,1.85,.72);sHunch=new Ai(0,1.75,.78);sSquash=new Ai(0,2.3,.54);sYaw=new Ai(0,2.8,.72);sPitch=new Ai(-.04,2.6,.7);sRoll=new Ai(0,2.4,.62);sGazeX=new Ai(0,9.2,.94);sGazeY=new Ai(0,9.2,.94);sEars=new Ai(0,5.2,.36);sCross=new Ai(0,1.8,.88);sCurious=new Ai(0,3.6,.74);sScruff=new Ai(0,5,.72);sScruffSwing=new Ai(0,2.9,.24);sTailRecoil=new Ai(0,7.6,.42);sPeek=new Ai(0,4.4,.72);sPeekHover=new Ai(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new Ai(0,4.2,.86);sOrbitEl=new Ai(24.5,4.2,.86);camAnchor=new T(.06,.82,.36);currentSkin=null;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;quiet=!1;sfx(t){this.quiet||t()}renderScale=1;bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;idlePacingEnabled=!0;roamFacing=0;roamFacingTarget=0;exitTurn=0;exitTurnTarget=0;catQuadGroup=null;catQuadLegs=[];catQuadHits=[];catQuadTailPivot=null;catNeckMesh=null;stanceAmt=0;footprintGroup=null;footprintPool=[];footprintCursor=0;tmpFootprint=new T;tmpFootprintRight=new T;tmpFootprintForward=new T;onFootprint;footprintTextureUrl=null;stanceHeadDrop=0;species="cat";dogBodyGroup=null;dogNeckMesh=null;dogHitMeshes=[];eyesFollowCursor=!0;shadowEnabled=!0;muzzleMesh=null;muzzleAmt=0;faceSnoutZ=0;dogTraits={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,tailLength:Ah,muzzle:.9*Th,headScale:Sh,tongue:!0,browMask:0};dogSitTarget=0;dogSitAmt=0;dogHeadDrop=0;dogHeadPitch=0;dogWagPhase=0;dogLegs=[];dogTailPivot=null;dogTailLift=0;dogBarkUntil=-100;dogBarkAmt=0;dogBarkPhase=0;dogWagUntil=-100;dogWagAmt=0;dogWagBoost=0;happyCallUntil=-100;nextHappyCallAt=0;happyCallsLeft=0;dogSniffUntil=-100;dogSniffAmt=0;dogBellyUpTarget=0;dogBellyUpAmt=0;dogBellyUpUntil=-100;dogRollStart=-100;dogRollDur=1.6;dogShakeStart=-100;dogShakeDur=.9;dogHeadYaw=0;dogHeadRoll=0;dogHeadOffX=0;dogHeadOffY=0;dogHeadOffZ=0;paws;rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;cursorNdc=new Pt(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;sleepPose="curl";sleepRoll=0;sleepVoiceUntil=-100;sleepVoiceArmed=!1;tailRaiseAmt=0;tailRaiseUntil=-100;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;edgeFlickAt=-100;edgeFlickGapMin=40;edgeFlickGapMax=90;powerSave=!1;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;singAmt=0;danceAmt=0;dancePhase=0;singNoteIndex=0;danceBeat=-1;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;scratchAmt=0;scratchAmtL=0;scratchAmtR=0;scratchPhase=0;feedAmt=0;feedLickAmt=0;feedLickPhase=0;feedPhase=0;feedUntil=-100;feedItem="none";feedItemAmt=0;feedGroup=null;feedFishMesh=null;feedBowlMesh=null;feedBoneMesh=null;feedPlateMesh=null;feedCanMesh=null;feedCanLid=null;feedCanLidBaseY=.144;feedSparkleAt=0;feedSparkleCount=0;feedLidSound=!1;bathGroup=null;bathTub=null;bathWater=null;bathRimFoam=null;bathFoam=null;bathSponge=null;bathTowel=null;bathShowerGroup=null;bathShowerJets=[];bathShowerDropAt=0;bathKind="basin";lastBathStyle="bubble";bathAmt=0;bathPhase=0;bathUntil=-100;bathDropAt=0;bathDropCount=0;bathWaterSound=!1;bathTowelSound=!1;bathEndSound=!1;bathShakeFired=!1;bathSparkleFired=!1;bathPurrActive=!1;bathSquint=0;bathPounce=0;bathPounceFired=!1;bathBubbleAt=0;bathBubbleCount=0;lastFeedStyle="can";feedChewAmt=0;feedFinishedFx=!1;feedPurrActive=!1;feedStageActive=!1;lowFx=!1;camPush=0;camLift=0;camShake=0;huntAmt=0;huntPhase=0;huntPounce=0;huntUntil=-100;huntStartAt=-100;huntGroup=null;huntMouseMesh=null;huntBallMesh=null;huntPropKind="mouse";travelAmt=0;travelTarget=0;travelGroup=null;ownNameplate=null;ownName="";nameplateAnchorY=.42;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new T;tmpV2=new T;tmpV3=new T;tmpV4=new T;tmpNeckQuat=new fn;tmpVec2=new Pt;tmpTailAttached=new T;tmpTailLoose=new T;tmpTailScratch=new T;tmpTailPath=[new T,new T,new T,new T];tmpPawLocal=new T;tmpPawQuatBase=new fn;tmpPawQuatPriv=new fn;tmpPawEuler=new ns;tmpArmOff=new T;tmpFxPos=new T;tmpMat4=new Ve;tmpPeekC1=new T;tmpPeekC2=new T;fpsCap=0;dprCap=1.5;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;viewportSize=new Pt;cssViewportH=300;cssViewportW=300;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,this.quiet=!!e?.quiet,this.onFootprint=e?.onFootprint,this.renderer=new xx({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(this.dprCap,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=Ci,this.camera=new En(22,1.35,.1,100),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.catRoot.rotation.order="YXZ",this.scene.add(this.catRoot),this.catShadow=new At(new jn(2.15,1.75),new qt({map:Gx(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new bn([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,Ar]].map(([f,p])=>new T(f,p,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const n=i.getSpacedPoints(48).map(f=>new Pt(Math.max(0,f.x),f.y));n[0].x=0,n[n.length-1].x=0,this.bodyGeo=new Ua(n,56);const a=this.bodyGeo.attributes.position;for(let f=0;f<a.count;f++)a.setZ(f,a.getZ(f)*Qs);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new At(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const r=this.makePlushPawGeo();for(const f of[-1,1]){const p=new At(r,this.pawMat);p.scale.set(.185,.11,.165);const x=f*.56,m=.065,g=.34;p.position.set(x,m,g),p.rotation.y=f*.24,this.catRoot.add(p),this.hindPaws.push({mesh:p,baseX:x,baseY:m,baseZ:g})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=Tr(new qt({color:"#d9483b"}),o);const l=Tr(new qt({color:"#edb938"}),o);Bo(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((f,p)=>{const x=wt(-1.35,1.35,f);p.set(Math.sin(x)*(this.collarR+.012),.012*(1-Math.cos(x)),Math.cos(x)*(this.collarR+.012)*Qs)},f=>.032*(.28+.72*Gt(0,.22,Math.min(f,1-f))));{const p=new At(new Ne(.068,20,14),l),x=M=>Tr(new qt({color:M,depthTest:!1}),o+.01),m=new At(new jn(.068,.012),x("#1d1d1b"));m.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),m.rotation.x=-.33;const g=new At(new vs(.014,12),x("#fff6d8"));g.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),g.rotation.set(-.35,-.35,0);const y=new At(new Tn(.019,.006,8,16),Tr(new qt({color:"#1d1d1b"}),o));y.position.y=.068+.009;const _=new Re;_.position.y=-.084,_.add(p,m,g,y),this.bellGroup.add(_),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*Qs)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.headMount.position.set(0,Nn,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const f of[-1,1]){const p=new Re;p.position.set(f*.295,.255,-.015),p.rotation.set(-.06,0,-f*.06),p.scale.set(1,1.04,1);const x=new At(this.earGeo,this.furSystem.createMaterial("EAR",f));x.scale.set(1,1,.56),p.add(x),this.headMount.add(p),this.ears.push({group:p,mesh:x,s:f,tilt:.06}),this.petMeshes.push(x)}this.refreshNameplateAnchor();for(const f of[-1,1]){const p=f*.232,x=.105,m=this.makeCurvedFacePatchGeo(p,x,Or,Br,.024,20),g=Vx(f),y=new At(m,g);y.renderOrder=10;const _=new Qn(18,6,this.lidArcMat,14);_.update((w,I)=>{const D=p+wt(-.132,.132,w),U=x-.042*Math.sin(w*Math.PI);I.set(D,U,this.surfaceZ(D,U)+.028)},w=>.012+.005*Math.sin(w*Math.PI)),_.mesh.visible=!1;const M=new Qn(18,6,this.squintMat,14);M.update((w,I)=>{const D=p+wt(-.132,.132,w),U=x-.012*Math.sin(w*Math.PI)-f*(w-.5)*.016;I.set(D,U,this.surfaceZ(D,U)+.028)},w=>.011+.004*Math.sin(w*Math.PI)),M.mesh.visible=!1;const A=new Qn(18,6,this.lidArcMat,14);A.update((w,I)=>{const D=p+wt(-.128,.128,w),U=x-.014+.05*Math.sin(w*Math.PI);I.set(D,U,this.surfaceZ(D,U)+.028)},w=>.012+.005*Math.sin(w*Math.PI)),A.mesh.visible=!1;const E=this.makeCurvedFacePatchGeo(p+f*.06,x-.155,.1,.056,.016,8),v=new At(E,this.blushMat);v.renderOrder=9,v.visible=!1,this.headMount.add(v,y,_.mesh,M.mesh,A.mesh),this.eyes.push({s:f,mesh:y,mat:g,closedArc:_.mesh,closedArcTube:_,squintSlit:M.mesh,squintSlitTube:M,happyArc:A.mesh,happyArcTube:A,blush:v})}this.whiskerMesh=new At(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new At(new yi,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new At(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new Qn(24,4,this.mouthMat,12),this.dogSideMouthL=new Qn(16,4,this.mouthMat,12),this.dogSideMouthR=new Qn(16,4,this.mouthMat,12),this.dogSideMouthL.mesh.visible=!1,this.dogSideMouthR.mesh.visible=!1,this.updateMouthTube("w",1,-.042,0);const p=new Rs;p.moveTo(-.024,0),p.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),p.closePath(),this.blepMesh=new At(new fs(p,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.dogSideMouthL.mesh,this.dogSideMouthR.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const x=-.092,m=Math.max(this.surfaceZ(0,x),this.surfaceZ(0,x-.06))+.03,g=new Rs;g.moveTo(0,-.008),g.quadraticCurveTo(.036,.005,.068,-.014),g.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),g.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),g.quadraticCurveTo(-.036,.005,0,-.008);const y=new At(new fs(g,18),new qt({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));y.renderOrder=15;const _=new Rs;_.moveTo(-.046,-.064),_.quadraticCurveTo(0,-.045,.046,-.064),_.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const M=new At(new fs(_,14),new qt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));M.position.set(0,0,.004),M.renderOrder=16,this.yawnGroup.add(y,M),this.yawnGroup.position.set(0,x,m),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const A=new Rs;A.moveTo(0,-.009),A.quadraticCurveTo(.032,.004,.062,-.014),A.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),A.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),A.quadraticCurveTo(-.032,.004,0,-.009);const E=new At(new fs(A,18),new qt({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));E.renderOrder=16;const v=new Rs;v.moveTo(-.039,-.056),v.quadraticCurveTo(0,-.04,.039,-.056),v.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const w=new At(new fs(v,14),new qt({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));w.position.set(0,0,.004),w.renderOrder=17,this.yowlGroup.add(E,w),this.yowlGroup.position.set(0,x,m+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new At(new vs(.04,16),new qt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new bn(this.tailRestPts.map(f=>f.clone()),!1,"catmullrom",.5),this.tailLimb=Bo(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const u=new jn(.024,.28);u.rotateX(-Math.PI/2);const h=us([{geo:u,matrix:new Ve().makeTranslation(-.28,.68,.7)},{geo:u,matrix:new Ve().makeTranslation(.28,.68,.7)}]);u.dispose();for(const f of[-1,1]){const p=Bo(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",f),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),x=new At(r,this.pawMat);x.renderOrder=20;const m=new At(h,this.toeMat);m.renderOrder=21,x.add(m);const g=new At;g.visible=!1,this.scene.add(x),this.arms.push({s:f,limb:p,paw:x,tuckArc:g,shoulderLocal:new T(f*.54,.78,.22),shoulder:new T,c1:new T,c2:new T,hand:new T})}const d=f=>{const p=new T(f*.28,.34,.62);return{side:f,pos:p,from:p.clone(),last:p.clone(),spring:new Px(p,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:d(-1),R:d(1)},this.angerSprite=new or(new Ea({map:zo("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let f=0;f<3;f++){const p=new or(new Ea({map:zo("dizzyStar"),depthTest:!1,transparent:!0}));p.renderOrder=46,p.visible=!1,this.scene.add(p),this.dizzyStars.push(p)}this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=Er("#242934",.28,.28,"#8da4c9"),e=Er("#384050",.12,.16,"#7f8da6"),i=Er("#a2afc4",.58,.34,"#e6f0ff"),n=Er("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,n);const a=[],r=[],o=[],l=[],c=[],u=(F,N,C)=>{const V=new Ve,$=new fn().setFromEuler(new ns(N[0],N[1],N[2]));return V.compose(new T(...F),$,new T(...C)),V},h=new bn([new T(-.675,.09,-.015),new T(-.635,.33,-.068),new T(-.36,.495,-.106),new T(0,.535,-.114),new T(.36,.495,-.106),new T(.635,.33,-.068),new T(.675,.09,-.015)],!1,"centripetal"),d=new Cs(h,28,.046,10,!1),f=d.attributes.position;for(let F=0;F<f.count;F++){const N=f.getZ(F),C=f.getY(F),V=Gt(.18,.52,C);f.setZ(F,N-V*.012)}d.computeVertexNormals(),a.push({geo:d}),c.push(d);const p=[];for(let F=0;F<=12;F++){const N=wt(.24,.76,F/12),C=h.getPoint(N);p.push(new T(C.x*.96,C.y-.036,C.z+.012))}const x=new Cs(new bn(p,!1,"centripetal"),16,.032,8,!1);r.push({geo:x}),c.push(x);for(const F of[-1,1]){const N=[h.getPoint(F<0?.02:.98),h.getPoint(F<0?.09:.91),h.getPoint(F<0?.16:.84)],C=new Cs(new bn(N),8,.052,8,!1);o.push({geo:C}),c.push(C)}const m=new Tn(.145,.058,12,20);m.rotateY(Math.PI/2);const g=new Ne(.185,16,12),y=new Tn(.155,.022,10,20);y.rotateY(Math.PI/2);const _=new Tn(.112,.015,8,22);_.rotateY(Math.PI/2);const M=new Mi(.068,.078,.032,14);M.rotateZ(Math.PI/2);const A=new Ne(.024,10,8),E=new Mi(.036,.042,.09,10);c.push(m,g,y,_,M,A,E);for(const F of[-1,1]){const N=u([F*.652,.045,.012],[0,F*.08,-F*.1],[1,1,1]),C=(V,$,B,K,W)=>{V.push({geo:$,matrix:N.clone().multiply(u(B,K,W))})};C(r,m,[0,0,0],[0,0,0],[.95,1.18,.94]),C(a,g,[F*.048,0,0],[0,0,0],[.56,1.12,.9]),C(o,y,[F*.068,0,0],[0,0,0],[.85,1.12,.91]),C(o,M,[F*.132,0,0],[0,0,0],[1,1.08,.92]),C(l,_,[F*.138,0,0],[0,0,0],[1,1.1,.92]),C(l,A,[F*.15,0,0],[0,0,0],[.45,1,1]),C(o,E,[F*.032,.195,-.025],[0,0,F*.16],[1,1,1])}const v=new bn([new T(-.64,-.065,.075),new T(-.585,-.148,.31),new T(-.415,-.168,.495),new T(-.235,-.132,.562)]),w=new At(new Cs(v,16,.017,8,!1),n);this.headsetGroup.add(w);const I=new Ne(.032,10,8);o.push({geo:I,matrix:u([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(I);const D=new Ne(.044,12,10);r.push({geo:D,matrix:u([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(D),this.headsetGroup.add(new At(us(a),t),new At(us(r),e),new At(us(o),i),new At(us(l),this.headsetLedMat));for(const F of c)F.dispose();const U=new At(new Ne(.014,8,6),this.headsetMicLedMat);U.position.set(-.172,-.118,.588),this.headsetGroup.add(U),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new Ne(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const n=e.getX(i),a=e.getY(i),r=e.getZ(i);e.setXYZ(i,n*(1+.1*r),a<0?a*.48:a,r)}return t.computeVertexNormals(),t}radiusAtY(t){const e=Ct(t,0,Ar),i=this.outlineSamplePts;for(let n=0;n<i.length-1;n++){const a=i[n],r=i[n+1];if(e>=a.y&&e<=r.y||e<=a.y&&e>=r.y){const o=r.y-a.y,l=Math.abs(o)>1e-6?Ct((e-a.y)/o,0,1):0;return wt(a.x,r.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),n=new Rs;return t==="round"?n.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(n.moveTo(-.06*i,.014*i),n.quadraticCurveTo(0,.028*i,.06*i,.014*i),n.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),n.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?n.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(n.moveTo(-.04*i,.011*i),n.quadraticCurveTo(0,.023*i,.04*i,.011*i),n.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),n.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),n.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new fs(n,10)}get showRestTongue(){return this.mouthEnabled&&(this.currentContour.mouthShape==="blep"||this.species==="dog"&&this.dogTraits.tongue)}updateMouthTube(t,e,i,n){const a=Math.max(.5,Math.min(1.8,e)),r=i-.032-n*.048,o=.064*a,l=.005*Math.max(.8,Math.sqrt(a));if(t==="smile")this.mouthTube.update((c,u)=>{const h=wt(-o*1.05,o*1.05,c),d=r+.006-.034*a*Math.sin(c*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);else if(t==="flat")this.mouthTube.update((c,u)=>{const h=wt(-o*.95,o*.95,c),d=r-.008+.004*Math.sin(c*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);else if(t==="open"){const c=.03*a,u=.034*a,h=r-.018*a;this.mouthTube.update((d,f)=>{const p=d*Math.PI*2,x=Math.cos(p)*c,m=h+Math.sin(p)*u;f.set(x,m,this.surfaceZ(x,m)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l*1.05)}else this.mouthTube.update((c,u)=>{const h=wt(-o,o,c),d=r-.02*a*Math.sin(Math.abs(h)/Math.max(.01,o)*Math.PI);u.set(h,d,this.surfaceZ(h,d)+.024+this.faceSnoutZ+(this.species==="dog"?.018:0))},()=>l);this.updateDogSideMouth()}updateDogSideMouth(){const t=this.species==="dog"&&this.mouthEnabled;for(const e of[-1,1]){const i=e<0?this.dogSideMouthL:this.dogSideMouthR;if(i.mesh.visible=t,!t)continue;const n=.106,a=.09,r=.092,o=-.062,l=this.surfaceZ(0,o)+.024+this.faceSnoutZ-r;i.update((c,u)=>{const h=wt(.082,-.026,c),d=o-.004-.034*c+.003*Math.sin(c*Math.PI),f=(d-o)/a,p=h/r,x=Math.sqrt(Math.max(.12,1-f*f-p*p));u.set(e*(n*x+.009),d,l+h)},()=>.011)}}updateDogSideMouthVisibility(){const t=Math.max(this.yawnAmt,this.tailYowlAmt,this.singAmt);if(this.species!=="dog"||!this.mouthEnabled||t>.09){this.dogSideMouthL.mesh.visible=!1,this.dogSideMouthR.mesh.visible=!1;return}const e=this.catRoot.rotation.y+this.headMount.rotation.y,i=Math.abs(Math.sin(e))>.7;this.dogSideMouthL.mesh.visible=i,this.dogSideMouthR.mesh.visible=i,i&&(this.mouthTube.mesh.visible=!1,this.blepMesh.visible=!1)}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new yi;const e=[],i=t.eyeScale,n=t.eyeAspect,r=.105-t.eyeOffsetY*.085+.136*i*n+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const u=c*.232*t.eyeSpacing,h=new Qn(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?h.update((d,f)=>{const p=u+c*wt(-.04,.026,d)*i,x=r+.01*Math.sin(d*Math.PI)+c*(d-.5)*.012;f.set(p,x,this.surfaceZ(p,x)+.028)},d=>(.014+.015*Math.sin(d*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?h.update((d,f)=>{const p=u+c*wt(-o,o,d),x=r+wt(-.028,.032,d);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.011+.005*Math.sin(d*Math.PI)):t.eyebrowStyle==="worried"?h.update((d,f)=>{const p=u+c*wt(-o,o,d),x=r+wt(.028,-.028,d)+.008*Math.sin(d*Math.PI);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.009+.004*Math.sin(d*Math.PI)):h.update((d,f)=>{const p=u+c*wt(-o,o,d),x=r-.008+.028*Math.sin(d*Math.PI);f.set(p,x,this.surfaceZ(p,x)+.028)},d=>.008+.003*Math.sin(d*Math.PI)),e.push({geo:h.mesh.geometry})}const l=us(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"erect":e=[[.33,-.07],[.342,.035],[.33,.14],[.3,.245],[.252,.335],[.19,.405],[.12,.452],[.055,.478],[0,.488]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new Pt(0,e[0][1]),...e.map(([a,r])=>new Pt(a,r))],n=new Ua(new tc(i).getSpacedPoints(20),26);if(t==="folded"){const a=n.attributes.position;for(let r=0;r<a.count;r++){const o=a.getX(r),l=a.getY(r),c=a.getZ(r),u=Gt(.06,.29,l),h=l-u*u*.14,d=c+u*.22;a.setXYZ(r,o,h,d)}n.computeVertexNormals()}else if(t==="floppy"){const a=n.attributes.position;for(let r=0;r<a.count;r++){const o=a.getX(r),l=a.getY(r),c=a.getZ(r),u=Gt(.06,-.54,l);a.setXYZ(r,o,l,c*.82+u*.13)}n.computeVertexNormals()}return n.setAttribute("rest",n.attributes.position.clone()),n}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new yi;const i=.38*wt(1,t,.55),n=[];for(const r of[-1,1])for(let o=0;o<3;o++){const l=new Qn(8,4,this.whiskerMat,12),c=-.085-o*.048,u=r*i,h=this.surfaceZ(u,c)+.012,d=new T(u,c,h),f=new T(r*(i+.1*e),c-(.008+o*.006)*e,h-.03*e),p=new T(r*(i+.2*e),c-(.022+o*.016)*e,h-.09*e);l.update((x,m)=>{const g=1-x;m.set(g*g*d.x+2*g*x*f.x+x*x*p.x,g*g*d.y+2*g*x*f.y+x*x*p.y,g*g*d.z+2*g*x*f.z+x*x*p.z)},x=>.0042*(1-.35*x)),n.push({geo:l.mesh.geometry})}const a=us(n);for(const r of n)r.geo.dispose();return a}applyContourGeometry(t){const e=t.contour??lc(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy,this.headMount.scale.setScalar(this.species==="dog"?this.dogHeadScale:1);const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3),this.species].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i,this.faceSnoutZ=this.species==="dog"?.24*this.dogTraits.muzzle:0;const n=this.faceSnoutZ;this.setMuzzle(this.species==="dog"?1:0);const a=e.headWidth,r=e.jawSquareness,o=e.bodyChubbiness,l=e.faceShape==="fox",c=e.faceShape==="wide",u=e.faceShape==="oval",h=[[0,0],[.46*wt(1,o,.65),.006],[.6*o,.06],[.74*o,.19],[.8*o,.43],[.76*o,.67],[.68*o,.91],[.6*wt(o,a,.25),1.12],[.57*wt(o,a,.55)*(1+r*.06-(l?.08:0)),1.32],[.65*a*(l?.9:c?1.04:1)*(1+r*.05),1.5],[.61*a*(1+r*.08)*(u?.96:1),1.69],[.52*a*(1+r*.18)*(u?.95:1),1.87],[.34*a*(1+r*.38),1.948-r*.018+(u?.025:0)],[0,Ar-r*.022+(u?.04:0)]],d=new bn((this.species==="dog"?h.map(([B,K])=>{if(K>=1.32)return[B*this.dogHeadScale,Nn+(K-Nn)*this.dogHeadScale];const W=Gt(.86,1.32,K);return[B*W,K]}):h).map(([B,K])=>new T(B,K,0)),!1,"centripetal");this.outlineSamplePts=d.getSpacedPoints(360);const f=d.getSpacedPoints(48).map(B=>new Pt(Math.max(0,B.x),B.y));f[0].x=0,f[f.length-1].x=0;const p=new Ua(f,56),x=p.attributes.position;for(let B=0;B<x.count;B++){let K=x.getX(B);const W=x.getY(B);let G=x.getZ(B);if(r>.02){const J=Gt(1.24,1.46,W)*(1-Gt(1.9,1.97,W)),pt=r*J;if(pt>.005){const Ht=Math.hypot(K,G);if(Ht>1e-5){const Z=Math.abs(K/Ht),vt=Math.abs(G/Ht),St=wt(2,4.4,pt),Ft=1/Math.pow(Math.pow(Z,St)+Math.pow(vt,St),1/St);K*=wt(1,Ft,.85),G*=wt(1,Ft,.72)}}}x.setXYZ(B,K,W,G*Qs+this.dogHeadFwd(W))}p.computeVertexNormals(),p.setAttribute("rest",p.attributes.position.clone());const m=this.bodyGeo;this.bodyGeo=p,this.bodyMesh.geometry=p,m.dispose();const g=this.buildEarGeometry(e.earShape),y=this.earGeo;this.earGeo=g,this.earMountX=(e.earShape==="floppy"?.5*a+r*.05:.295*wt(1,a,.78)+r*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.1+r*.04:.255+r*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(u?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:e.earShape==="erect"?.12:.06)+e.earTilt,this.earBaseScale=e.earScale;const _=this.species==="dog"?e.earShape==="floppy"?.55:.66:1;this.species==="dog"&&e.earShape==="floppy"&&(this.earMountY-=.05,this.earBaseScale*=1.15);for(const B of this.ears)B.mesh.geometry=g,B.tilt=this.earBaseTilt,B.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale*_);y.dispose(),this.refreshNameplateAnchor();const M=e.eyeScale,A=e.eyeAspect;this.eyePatchRx=Or*Math.max(1,M*1.05),this.eyePatchRy=Br*Math.max(1,M*A*1.05);const E=.105-e.eyeOffsetY*.085,v=e.blushScale;for(const B of this.eyes){const K=B.s*.232*e.eyeSpacing,W=E;B.mat.uniforms.uTilt.value=B.s*(this.species==="dog"?-.02:-.09);const G=B.mesh.geometry;B.mesh.geometry=this.makeCurvedFacePatchGeo(K,W,this.eyePatchRx,this.eyePatchRy,.024,20),G.dispose();const J=B.blush.geometry;B.blush.geometry=this.makeCurvedFacePatchGeo(K+B.s*(.06*a),W-.155,.1*v,.056*v,.016,8),J.dispose();const pt=.132*M;B.closedArcTube.update((Z,vt)=>{const St=K+wt(-pt,pt,Z),Ft=W-.042*M*Math.sin(Z*Math.PI);vt.set(St,Ft,this.surfaceZ(St,Ft)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI)),B.squintSlitTube.update((Z,vt)=>{const St=K+wt(-pt,pt,Z),Ft=W-.012*M*Math.sin(Z*Math.PI)-B.s*(Z-.5)*.016*M;vt.set(St,Ft,this.surfaceZ(St,Ft)+.028)},Z=>.011+.004*Math.sin(Z*Math.PI));const Ht=.128*M;B.happyArcTube.update((Z,vt)=>{const St=K+wt(-Ht,Ht,Z),Ft=W-.014+.05*M*Math.sin(Z*Math.PI);vt.set(St,Ft,this.surfaceZ(St,Ft)+.028)},Z=>.012+.005*Math.sin(Z*Math.PI))}const w=-.042-e.noseOffsetY*.055;this.noseBaseY=w;const I=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),I.dispose(),this.noseMesh.position.set(0,w,this.surfaceZ(0,w)+.024+n);const D=this.species==="dog"?1.45:1;this.noseMesh.scale.set(D,D*.94,1);const U=-.092-e.mouthOffsetY*.048,F=Math.max(this.surfaceZ(0,U),this.surfaceZ(0,U-.06))+.03+n;this.yawnGroup.position.set(0,U,F),this.yowlGroup.position.set(0,U,F+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032+n),this.updateMouthTube(e.mouthShape,e.mouthScale,w,e.mouthOffsetY);const N=w-.034-e.mouthOffsetY*.048,C=this.species==="dog"&&this.dogTraits.tongue?Math.max(.6,this.dogTraits.muzzle):0;if(C>0){const B=this.surfaceZ(0,-.062)+.024+n;this.blepMesh.position.set(0,-.062-.082*.62,B-.012),this.blepMesh.scale.set(e.mouthScale*(1+C*1),e.mouthScale*(1+C*.9),1),this.blepMesh.rotation.x=-.28}else this.blepMesh.position.set(0,N,this.surfaceZ(0,N-.02)+.022+n),this.blepMesh.scale.setScalar(e.mouthScale),this.blepMesh.rotation.x=0;const V=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),V.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01&&this.species!=="dog";const $=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),$.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}get dogHeadScale(){return this.species==="dog"?this.dogTraits.headScale??Sh:1}dogHeadFwd(t){return this.species!=="dog"?0:wh*Gt(1.02,1.42,t)}surfaceZ(t,e){const i=Nn+e;let n=Math.max(.05,this.radiusAtY(i));this.species==="dog"&&i>=1.32&&(n/=this.dogHeadScale);const a=Ct(t/n,-.985,.985),r=this.currentContour.jawSquareness;if(r>.02){const o=Gt(1.24,1.46,i)*(1-Gt(1.9,1.97,i)),l=r*o;if(l>.005){const c=wt(2,4.4,l),u=Math.pow(Math.max(0,1-Math.pow(Math.abs(a),c)),1/c);return n*Qs*u}}return n*Qs*Math.sqrt(Math.max(0,1-a*a))}makeCurvedFacePatchGeo(t,e,i,n,a,r=16){const o=new jn(2,2,r,r),l=o.attributes.position;for(let c=0;c<l.count;c++){const u=l.getX(c),h=l.getY(c),d=t+u*i,f=e+h*n;l.setXYZ(c,d,f,this.surfaceZ(d,f)+a)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return Gt(.14,1.75,t)**1.45}sinkWeight(t){return Gt(.18,Ar,t)}attachLocal(t,e){const i=this.spineWeight(t.y),n=1+this.bend.bellySwell*Gt(1.3,.65,t.y)*Gt(0,.25,t.y);return e.set(t.x*n+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*n+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){const t=this.stanceAmt*bh;this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll,this.species==="cat"?this.stanceAmt:0,this.stanceHeadDrop,this.species==="cat"?t:0,this.species==="cat"?t:wh,this.species==="dog"?1:0)}placeHeadAndCollar(){const t=this.spineWeight(Nn),e=this.sinkWeight(Nn),i=this.species==="dog",n=this.stanceHeadDrop,a=this.species==="cat"?this.stanceAmt*bh:0;if(this.headMount.position.set(this.bend.x*t+this.dogHeadOffX,Nn*(1-this.bend.squash*e)+(i?this.dogHeadDrop+this.dogHeadOffY:0)-n,this.bend.z*t+this.dogHeadFwd(Nn)+this.dogHeadOffZ+a),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw+this.dogHeadYaw,this.headRot.roll+this.dogHeadRoll,"YXZ"),!this.collarGroup.visible)return;const r=this.collarY-.18*Ct(this.headRot.pitch+.06,0,.45)-n*.55,o=this.radiusAtY(r)/Math.max(.05,this.collarR);this.collarGroup.scale.set(o,1,o);const l=this.spineWeight(r),c=(this.spineWeight(r+.01)-this.spineWeight(r-.01))/.02;this.collarGroup.position.set(this.bend.x*l,r*(1-this.bend.squash*this.sinkWeight(r)),this.bend.z*l+this.dogHeadFwd(r)+a*Gt(1.14,1.44,r));const u=Ct(Math.atan(this.bend.z*c)*.45,-.16,.16),h=Ct(-Math.atan(this.bend.x*c)*.45,-.16,.16);this.collarGroup.rotation.set(u,0,h),this.bellGroup.rotation.set(-u,0,-h)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),n=Math.min(this.dprCap,window.devicePixelRatio||1),a=Math.abs(this.renderer.getPixelRatio()-n)>.001;a&&this.renderer.setPixelRatio(n),this.renderer.getSize(this.viewportSize),(a||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1),this.cssViewportH=i,this.cssViewportW=e,this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.lastCamKey=""}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setDprCap(t){const e=Math.min(1.5,Math.max(.5,t));Math.abs(e-this.dprCap)<1e-4||(this.dprCap=e,this.resize())}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)this.quiet||n.map?.dispose(),n.dispose();else i&&(this.quiet||i.map?.dispose(),i.dispose())}),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),this.quiet?this.ownName&&Rh(this.ownName,!0):Bx(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const h=t-this.directRafMs;h>=2.5&&h<=25&&(this.refreshMs=Math.min(1e3/60,h))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const h=Math.min(2.2,this.refreshMs*.35);if(t+h<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const n=performance.now(),a=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(a),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const r=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.elapsed<this.curiousUntil||this.fxList.some(h=>h.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||r||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const f=performance.now()-n,p=Math.max(8,Math.round(42-f-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},p);return}const h=1e3/(i?30:60),d=this.nextActiveFrameMs;this.nextActiveFrameMs=d>0&&t-d<h?d+h:t+h,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-n,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,u=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},u)};setCatSkin(t){this.currentSkin=t,this.applyContourGeometry(t);const e=Tx(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue,e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const n=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,a=e.isDarkFur?"#0b0c10":e.lid;for(const r of this.eyes){const o=r.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=r.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;r.mat.uniforms.uEyeTop.value.set(o),r.mat.uniforms.uEyeBottom.value.set(l),r.mat.uniforms.uPupilCol.value.set(e.pupil),r.mat.uniforms.uLashCol.value.set(a),r.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,r.mat.uniforms.uPupilShape.value=n,r.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,r.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.currentSkin&&this.setCatSkin(this.currentSkin)}setCollar(t){this.collarId=t,t==="none"?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(Nx[t]),this.placeHeadAndCollar())}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new Yt(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=this.shadowEnabled&&Ct(this.peekAmt,0,1)<.35))}setRenderScale(t){const e=Ct(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?20:28}}setPrivacyMode(t){this.privacyMode=t,t&&(this.paws.L.down=!1,this.paws.R.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector()),this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=Ct(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=Ct(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(t=!0){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),t&&this.species!=="dog"&&this.sfx(()=>It.playHiss()),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45;const t=["curl","side","sprawl"];this.sleepPose=t[Math.floor(Math.random()*t.length)]??"curl",this.wakeRendering()}setSleepPose(t){this.sleepPose=t==="side"||t==="sprawl"?t:"curl",this.wakeRendering()}playMoodVoice(t,e=.4){if(this.privacyMode)return;const i=zi(this.species,t);i&&this.sfx(()=>It.playVoice(i,{gain:e,rate:.97+Math.random()*.06,onFallback:this.species==="dog"?()=>It.playBark():void 0}))}armHappyCalls(t,e){this.happyCallUntil=Math.max(this.happyCallUntil,this.elapsed+t),this.happyCallsLeft=Math.max(this.happyCallsLeft,e),this.nextHappyCallAt<this.elapsed&&(this.nextHappyCallAt=this.elapsed+.7+Math.random()*.4)}tickHappyCalls(t){this.happyCallsLeft<=0||t>=this.happyCallUntil||this.sleepAmt>.45||this.privacyMode||t<this.nextHappyCallAt||(this.happyCallsLeft-=1,this.nextHappyCallAt=t+1.3+Math.random()*.8,this.playMoodVoice("happy",.34))}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.species!=="dog"?(this.sfx(()=>It.playVoice(zi("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})),this.armHappyCalls(t,1)):(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.25,rate:1.04+Math.random()*.05})),this.armHappyCalls(t,2)),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.singAmt=0,this.danceAmt=0,this.singNoteIndex=0,this.danceBeat=-1,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.sleepPose="curl",this.endPropDemos(),this.wakeRendering()}endPropDemos(){this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.feedUntil=-100,this.feedItem="none",this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedGroup&&(this.feedGroup.visible=!1)}cancelIdleAct(){this.idleAct=null,this.singNoteIndex=0,this.danceBeat=-1}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,t==="yawn"&&this.sfx(()=>It.playYawn(this.species)),this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}triggerSingDemo(t=5.2){this.privacyMode||(this.singNoteIndex=0,this.startIdleVignette("sing",t))}triggerDanceDemo(t=5.6){this.privacyMode||(this.dancePhase=0,this.danceBeat=-1,this.playMoodVoice("happy",.3),this.startIdleVignette("dance",t))}setDogSit(t){this.dogSitTarget=Ct(t,0,1),this.wakeRendering()}triggerBarkDemo(t=1.4){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","angry")??"dog-angry-growl",{gain:.6,rate:.95+Math.random()*.1,onFallback:()=>It.playBark()})),this.wakeRendering())}triggerWagDemo(t=2.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>It.playBark()})),this.armHappyCalls(t,2),this.wakeRendering())}triggerTailRaise(t=2.8){this.species!=="dog"&&(this.tailRaiseUntil=Math.max(this.tailRaiseUntil,this.elapsed+t),this.wakeRendering())}triggerGreetDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.species==="dog"?(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.9),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.45,onFallback:()=>It.playBark()})),this.armHappyCalls(t,2)):(this.sfx(()=>It.playVoice(zi("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1})),this.armHappyCalls(t,1)),this.wakeRendering()}exitGreet(){this.species==="dog"?this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.42,onFallback:()=>It.playBark()})):this.sfx(()=>It.playVoice(zi("cat","happy")??"cat-happy-mew",{gain:.38,rate:.98+Math.random()*.06}))}triggerSniffDemo(t=2.8){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogSniffUntil=Math.max(this.dogSniffUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>It.playBark()})),this.wakeRendering())}setDogBellyUp(t){this.dogBellyUpTarget=this.species==="dog"?Ct(t,0,1):0,this.wakeRendering()}triggerBellyUp(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=Math.max(this.dogBellyUpUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>It.playBark()})),this.wakeRendering())}triggerRoll(t=1.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogRollDur=Math.max(.5,t),this.dogRollStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogRollDur+.8),this.wakeRendering())}triggerShake(t=.9){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogShakeDur=Math.max(.3,t),this.dogShakeStart=this.elapsed,this.wakeRendering())}triggerBathDemo(t,e){if(this.privacyMode)return;const i=t??this.nextBathStyle(),n=e??(i==="bubble"?6.5:6);this.playMoodVoice(this.species==="dog"?"scared":"angry",.25),this.resetStageProps(),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.dogSitTarget=0,this.bathKind=i,this.ensureBathProps(i),this.species==="dog"?this.setDogSit(.35):this.setProne(0),this.species!=="dog"&&(this.sfx(()=>It.setPurrIntensity(.6,"normal")),this.bathPurrActive=!0),this.bathPhase=this.elapsed,this.bathUntil=this.elapsed+n,this.bathAmt=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShowerDropAt=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathGroup&&(this.bathGroup.visible=!0,this.bathGroup.position.y=-.15,this.bathGroup.scale.setScalar(.2)),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1,this.bathShowerGroup.position.y=.2),this.nextIdleAct=this.elapsed+n+4,this.wakeRendering()}nextBathStyle(){return this.lastBathStyle=this.lastBathStyle==="basin"?"bubble":"basin",this.lastBathStyle}ensureBathProps(t){if(this.bathGroup||(this.bathGroup=new Re,this.bathGroup.visible=!1,this.catRoot.add(this.bathGroup)),!this.bathTub){const{group:e,water:i}=Dx({front:new qt({color:"#dceae8",side:tn}),back:new qt({color:"#c4d9d6",side:tn}),bottom:new qt({color:"#f5faf8",side:tn}),rim:new qt({color:"#a8c5c2",side:tn})});e.position.set(0,0,.08),this.bathTub=e,this.bathWater=i,this.bathGroup.add(e)}this.bathSponge||(this.bathSponge=Lx(new qt({color:"#f2d38a"}),new qt({color:"#8fbf7a"})),this.bathSponge.visible=!1,this.bathGroup.add(this.bathSponge)),this.bathTowel||(this.bathTowel=Ix(new qt({color:"#dbe7f2"}),new qt({color:"#ffffff"})),this.bathTowel.visible=!1,this.bathGroup.add(this.bathTowel)),this.bathRimFoam||(this.bathRimFoam=_h({lowFx:this.lowFx,ringRadius:.86,ballRadius:.15,count:4}),this.bathGroup.add(this.bathRimFoam)),this.bathFoam||(this.bathFoam=_h({lowFx:this.lowFx,ringRadius:.9,ballRadius:.18,count:8}),this.bathGroup.add(this.bathFoam)),this.bathRimFoam.visible=t==="basin",this.bathFoam.visible=t==="bubble",this.bathWater&&(this.bathWater.visible=t==="basin"),this.ensureBathShower()}ensureBathShower(){if(this.bathShowerGroup)return;const{group:t,jets:e}=Fx({metal:new qt({color:"#c9d5db"}),pipe:new qt({color:"#9fb1bb"}),water:new qt({color:"#9fdcff",transparent:!0,opacity:.48,depthWrite:!1})});t.visible=!1,this.bathShowerGroup=t,this.bathShowerJets=e,this.catRoot.add(t)}resetBathStage(){this.bathGroup&&(this.bathGroup.visible=!1),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathPhase=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShowerDropAt=0,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathPurrActive&&(this.sfx(()=>It.setPurrIntensity(0)),this.bathPurrActive=!1),this.setProne(0),this.setDogSit(0)}updateBathStage(t,e){if(this.bathUntil<0)return;const i=this.bathUntil-this.bathPhase,n=e-this.bathPhase,a=i>.001?Ct(n/i,0,1):1;if(a>=1){this.bathEndSound||(this.bathEndSound=!0,this.sfx(()=>It.playYawn(this.species==="dog"?"dog":"cat"))),this.bathPurrActive&&(this.sfx(()=>It.setPurrIntensity(0)),this.bathPurrActive=!1),this.bathGroup&&(this.bathGroup.visible=!1),this.bathShowerGroup&&(this.bathShowerGroup.visible=!1),this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathSquint=0,this.bathPounce=0,this.camPush=0,this.camLift=0,this.camShake=0,this.setProne(0),this.setDogSit(0);return}const r=a>=.1?1:Gt(0,.1,a);if(this.bathAmt+=(r-this.bathAmt)*Zt(8,t),this.bathGroup&&(this.bathGroup.scale.setScalar(.2+.8*this.bathAmt),this.bathGroup.position.y=-.15*(1-this.bathAmt)),this.bathShowerGroup){const l=Gt(0,.1,a);this.bathShowerGroup.visible=l>.02,this.bathShowerGroup.position.y=(1-l)*.2;for(let u=0;u<this.bathShowerJets.length;u++){const h=this.bathShowerJets[u],d=u*1.37;h.scale.y=.34+.04*Math.sin(e*13+d),h.rotation.z=Math.sin(e*9+d)*.012}const c=this.bathShowerJets[0]?.material;if(c instanceof qt&&(c.opacity=.42+.08*Math.sin(e*7.3)),a>=.1&&e>=this.bathShowerDropAt){this.bathShowerDropAt=e+(this.lowFx?.7:.26),this.catRoot.updateMatrixWorld(!1);const u=new T((Math.random()<.5?-1:1)*(.1+Math.random()*.08),2.33,.14+Math.random()*.08).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("waterDrop",u,new T((Math.random()-.5)*.08,-.85,.02),.04,.5)}}if(this.bathKind==="bubble"){const l=a>=.2&&a<.9?.6:0;this.bathSquint+=(l-this.bathSquint)*Zt(6,t),this.species==="dog"&&a>=.18&&!this.bathPounceFired&&(this.bathPounceFired=!0,this.bathPounce=1,this.lowFx||(this.camShake=.006)),this.bathPounce=Math.max(0,this.bathPounce-t*3.5);const c=a>=.1&&a<.9?6:0;this.camLift+=(c-this.camLift)*Zt(6,t)}else this.bathSquint=0,this.bathPounce=0;if(a>=.15&&a<.92&&e>=this.bathBubbleAt&&this.bathBubbleCount<(this.lowFx?10:30)){this.bathBubbleAt=e+(this.lowFx?.42:.18),this.bathBubbleCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()*Math.PI*2,c=.9+Math.random()*.2,u=new T(Math.cos(l)*c,.26+Math.random()*.3,Math.sin(l)*c).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("rainbowBubble",u,new T(0,.32+Math.random()*.2,0),.16+Math.random()*.14,1.6+Math.random()*.8)}if(this.bathKind==="basin"&&a>=.22&&a<.55){if(this.bathWaterSound||(this.bathWaterSound=!0,this.sfx(()=>It.playSoftLand(.5,this.species))),!this.lowFx&&this.bathSponge){const c=(a-.22)/.33*2%1;this.bathSponge.visible=!0,this.bathSponge.position.set(0,1.02,.3-.6*c),this.bathSponge.rotation.z=Math.sin(c*Math.PI)*.35}if(this.bathDropCount<(this.lowFx?2:999)&&e>=this.bathDropAt){this.bathDropAt=e+.16,this.bathDropCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()<.5?-1:1,c=new T(l*(.12+Math.random()*.24),1.25+Math.random()*.2,-.05+Math.random()*.3).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sweat",c,new T(l*.05,-.45,.03),.12,.55)}}else this.bathSponge&&(this.bathSponge.visible=!1);if(a>=.55&&a<.7&&!this.bathShakeFired&&(this.bathShakeFired=!0,this.species==="dog"?this.triggerShake(.7):(this.sSquash.kick(.9),this.sYaw.kick(1.1)),this.lowFx||(this.camShake=.01)),this.camShake>0&&(this.camShake=Math.max(0,this.camShake-t*.06)),this.bathKind==="basin"&&a>=.7&&a<.88&&!this.lowFx){if(this.bathTowelSound||(this.bathTowelSound=!0,this.sfx(()=>It.playTailFlick(!1,void 0,.4,this.species))),this.bathTowel){const c=(a-.7)/.18*2%1;this.bathTowel.visible=!0,this.bathTowel.position.set(0,1.05,.32-.64*c)}}else this.bathTowel&&(this.bathTowel.visible=!1);if(a>=.88&&!this.bathSparkleFired&&!this.lowFx){this.bathSparkleFired=!0,this.catRoot.updateMatrixWorld(!1);for(let l=0;l<3;l++){const c=new T(-.3+l*.3,.9,.2).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",c,new T(0,.2,0),.16,.7)}}const o=a<.1?.06:a>=.22&&a<.55?-.06:0;this.camPush+=(o-this.camPush)*Zt(6,t)}triggerScratchDemo(){this.startIdleVignette("scratch",3.8)}triggerEatFishDemo(t=5.2){this.startFeed("fish",t)}triggerDrinkDemo(t=4.4){this.startFeed("water",t)}triggerChewDemo(t=4.6){this.startFeed("bone",t)}triggerHuntDemo(t=6){this.startHunt("mouse",t)}triggerBallDemo(t=5.4){this.privacyMode||(this.playMoodVoice("happy",.3),this.startHunt("ball",t))}startHunt(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.huntPropKind=t,this.ensureHuntProp(),this.huntUntil=this.elapsed+e,this.huntStartAt=this.elapsed,this.huntPounce=0,this.nextIdleAct=this.elapsed+e+3.4+Math.random()*3,this.wakeRendering())}setTravel(t){this.travelTarget=Ct(t,0,1),this.travelTarget>.001&&this.ensureTravelProp()}setOwnName(t){const e=(t??"").trim();if(e!==this.ownName){if(this.quiet&&this.ownName&&Rh(this.ownName,!0),this.ownName=e,!e){this.ownNameplate&&(this.ownNameplate.visible=!1);return}this.ownNameplate||(this.ownNameplate=new or(new Ea({transparent:!0,depthTest:!1})),this.ownNameplate.renderOrder=45,this.scene.add(this.ownNameplate)),this.applyNameplate(this.ownNameplate,e)}}applyNameplate(t,e){const{tex:i,aspect:n}=zx(e,this.quiet),a=t.material;a.map=i,a.needsUpdate=!0,t.userData.nameAspect=n,t.scale.set(.2*n,.2,1),t.visible=!0}refreshNameplateAnchor(){this.earGeo.computeBoundingBox();const t=(this.earGeo.boundingBox?.max.y??0)*this.earBaseScale*1.04+this.earMountY;this.nameplateAnchorY=Math.max(.42,t)}nameplateWorldPerPx(t){const e=this.camera.getWorldDirection(this.tmpV2),i=Math.max(.25,this.tmpV1.copy(t).sub(this.camera.position).dot(e)),n=Math.tan(this.camera.fov*Math.PI/360);return 2*i*n/Math.max(1,this.cssViewportH)}placeNameplate(t,e){const i=this.nameplateWorldPerPx(e),n=typeof t.userData.nameAspect=="number"?t.userData.nameAspect:1,a=Ux,r=a*n,o=a*i;t.scale.set(o*n,o,1),this.camera.updateMatrixWorld();const l=this.tmpV3.setFromMatrixColumn(this.camera.matrixWorld,1).normalize();t.position.copy(e).addScaledVector(l,(kx+a/2)*i);const c=this.tmpV4.copy(t.position).project(this.camera),u=(c.x+1)*.5*this.cssViewportW,h=(1-c.y)*.5*this.cssViewportH,d=2;let f=0,p=0;if(u-r/2<d?f=d-(u-r/2):u+r/2>this.cssViewportW-d&&(f=this.cssViewportW-d-(u+r/2)),h-a/2<d?p=d-(h-a/2):h+a/2>this.cssViewportH-d&&(p=this.cssViewportH-d-(h+a/2)),f!==0||p!==0){const x=this.tmpV1.setFromMatrixColumn(this.camera.matrixWorld,0).normalize();t.position.addScaledVector(x,f*i).addScaledVector(l,-p*i)}}ensureTravelProp(){if(this.travelGroup)return;const t=new Re,e=new qt({color:"#c4683f"}),i=new qt({color:"#5a3722"}),n=new gn(.15,.185,.075),a=new At(n,e),r=new Tn(.03,.0085,8,14,Math.PI),o=new At(r,i);o.position.set(0,.096,0);const l=new At(new gn(.151,.022,.077),i);l.position.set(0,.032,0);const c=new At(new gn(.151,.022,.077),i);c.position.set(0,-.032,0);const u=new Ne(.017,10,8),h=new At(u,i);h.position.set(-.058,-.1,.02);const d=new At(u,i);d.position.set(.058,-.1,.02),t.add(a,o,l,c,h,d),t.position.set(0,-.235,this.surfaceZ(0,-.2)+.055),t.rotation.x=.18,t.visible=!1,this.headMount.add(t),this.travelGroup=t}ensureHuntProp(){if(this.huntGroup)return;const t=new Re;t.visible=!1,this.catRoot.add(t),this.huntGroup=t;const e=new Re,i=new qt({color:"#9aa3ab"}),n=new qt({color:"#e8b4b8"}),a=new Ne(1,16,12);a.scale(1.55,.86,.92);const r=new At(a,i);r.scale.setScalar(.055);const o=new Ne(1,10,8);o.scale(.86,1,.42);const l=new At(o,n);l.position.set(-.018,.052,.008),l.scale.setScalar(.03);const c=new At(o,n);c.position.set(.018,.052,.008),c.scale.setScalar(.03);const u=new Mi(.0045,.0022,.115,8);u.rotateZ(Math.PI/2);const h=new At(u,n);h.position.set(-.1,.012,0),h.rotation.y=.34;const d=new Ne(.006,8,6),f=new qt({color:"#2a2a2a"}),p=new At(d,f);p.position.set(.042,.012,.045),e.add(r,l,c,h,p),e.scale.setScalar(ji),t.add(e),this.huntMouseMesh=e;const x=this.buildBallProp();x.scale.setScalar(ji),t.add(x),this.huntBallMesh=x}buildBallProp(){const t=new Re,e=new Ne(.082,24,18),i=e.attributes.position,n=new Float32Array(i.count*3),a=new Yt("#e5533d"),r=new Yt("#f3e7cf"),o=new T(.32,.58,.75).normalize(),l=new T,c=new Yt;for(let p=0;p<i.count;p++){l.set(i.getX(p),i.getY(p),i.getZ(p)).normalize();const x=Math.sin(Math.atan2(l.x,l.z)*2+Math.PI/2)>0?a:r,m=.55+.45*Math.max(0,l.dot(o));c.copy(x).multiplyScalar(m),n[p*3]=c.r,n[p*3+1]=c.g,n[p*3+2]=c.b}e.setAttribute("color",new hi(n,3));const u=new At(e,new qt({vertexColors:!0})),h=new qt({color:"#f7f1e3"}),d=new Tn(.0825,.011,8,28),f=new At(d,h);return f.rotation.set(Math.PI/2,0,.42),t.add(u,f),t}triggerFeedDemo(t){if(this.privacyMode)return;const e=t??this.nextFeedStyle();this.resetStageProps(),this.feedStageActive=!0,this.startFeed(e,e==="can"?5:4.5)}nextFeedStyle(){return this.lastFeedStyle=this.lastFeedStyle==="fish"?"can":"fish",this.lastFeedStyle}setLowFx(t){this.lowFx=t,this.wakeRendering()}resetStageProps(){this.feedItem="none",this.feedUntil=-100,this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedStageActive=!1,this.feedGroup&&(this.feedGroup.visible=!1),this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.camPush=0,this.camLift=0,this.camShake=0,this.feedPurrActive&&(this.sfx(()=>It.setPurrIntensity(0)),this.feedPurrActive=!1),this.resetBathStage()}startFeed(t,e){this.privacyMode||(this.species==="dog"&&t==="fish"&&(t="bone"),this.playMoodVoice("happy",.25),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.feedItem=t,this.ensureFeedProp(t),this.feedFishMesh&&(this.feedFishMesh.visible=t==="fish"),this.feedBowlMesh&&(this.feedBowlMesh.visible=t==="water"),this.feedBoneMesh&&(this.feedBoneMesh.visible=t==="bone"),this.feedPlateMesh&&(this.feedPlateMesh.visible=t==="fish"),this.feedFishMesh&&(this.feedFishMesh.position.y=Oo),this.feedCanMesh&&(this.feedCanMesh.visible=t==="can"),this.feedCanLid&&(this.feedCanLid.visible=!0,this.feedCanLid.position.y=this.feedCanLidBaseY,this.feedCanLid.rotation.y=0,this.feedCanLid.material.opacity=1),this.feedSparkleAt=0,this.feedSparkleCount=0,this.feedLidSound=!1,this.feedChewAmt=0,this.feedFinishedFx=!1,this.feedStageActive&&this.species!=="dog"&&(this.sfx(()=>It.setPurrIntensity(.5,"normal")),this.feedPurrActive=!0),this.feedUntil=this.elapsed+e,this.feedPhase=this.elapsed,this.nextIdleAct=this.elapsed+e+3.6+Math.random()*3,this.wakeRendering())}onFeedFinished(){if(this.feedPurrActive&&(this.sfx(()=>It.setPurrIntensity(0)),this.feedPurrActive=!1),!!this.feedStageActive&&(this.species==="dog"?(this.sfx(()=>It.playSoftLand(.45,this.species)),this.triggerWagDemo(1.2)):this.triggerGroomDemo(),!this.lowFx)){if(this.feedItem==="can"&&this.species==="dog"){this.catRoot.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new T(.16-t*.12,.18*ji,js-.1).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("dust",e,new T(t===0?.06:-.06,.12,0),.18,.8)}}this.headMount.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new T(.06+t*.02,.02,.24).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("sparkle",e,new T(.04,.18,.02),.16,.7)}}}updateCanLid(t){const e=this.feedCanLid;if(!e)return;const i=Gt(.12,.2,t);if(i>.01&&!this.feedLidSound){this.feedLidSound=!0;const n=ia(this.species,"can-pop");n?this.sfx(()=>It.playVoice(n,{gain:.5,onFallback:()=>It.playBoopSneezeSynth(.5)})):this.sfx(()=>It.playBoopSneezeSynth(.5))}e.visible=i<1,e.position.y=this.feedCanLidBaseY+.25*i,e.rotation.y=Math.PI*i,e.material.opacity=1-i}spawnCanSparkle(t,e){if(this.lowFx||this.feedSparkleCount>=3||e<=.22||e>=.82||(this.feedSparkleAt===0&&(this.feedSparkleAt=t),t<this.feedSparkleAt))return;this.feedSparkleAt=t+.7,this.feedSparkleCount++,this.catRoot.updateMatrixWorld(!1);const i=new T(.02,.16*ji,js).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",i,new T(0,.25,0),.14,1.2)}ensureFeedProp(t){if(this.feedGroup||(this.feedGroup=new Re,this.feedGroup.visible=!1,this.catRoot.add(this.feedGroup)),t==="fish"&&!this.feedFishMesh){const e=new Ne(1,18,12),i=e.attributes.position;for(let c=0;c<i.count;c++){const u=i.getX(c),h=i.getY(c),d=i.getZ(c);i.setXYZ(c,u*2.05,h*.62,d*(u>0?.72:.52))}e.computeVertexNormals();const n=new At(e,new qt({color:"#c9cdd2"}));n.scale.setScalar(.115);const a=new Jl(1,1,3);a.scale(.045,.1,.016);const r=new At(a,new qt({color:"#bfc5cb"}));r.position.set(-.28,0,0),r.rotation.z=-Math.PI/2;const o=new At(new Ne(.045,8,6),new qt({color:"#4a4f55"}));o.position.set(.9,.22,.58),n.add(o);const l=new At;l.add(n),l.add(r),l.position.set(.02,Oo,js),l.scale.setScalar(ji),l.rotation.y=.22,this.feedFishMesh=l,this.feedGroup.add(l)}if(t==="fish"&&!this.feedPlateMesh){const e=Rx(new qt({color:"#f4efe4"}),new qt({color:"#c9d6d3"}));e.position.set(.02,0,js),e.scale.setScalar(ji),this.feedPlateMesh=e,this.feedGroup.add(e)}if(t==="can"&&!this.feedCanMesh){const{group:e,lid:i}=Cx(new qt({color:"#b9bcc2"}));e.position.set(.02,0,js),e.scale.setScalar(ji),this.feedCanMesh=e,this.feedCanLid=i,this.feedGroup.add(e)}if(t==="water"&&!this.feedBowlMesh){const e=new Re,i=new Mi(.15,.116,.085,22,1,!0),n=new qt({color:"#dce6e0",side:tn}),a=new At(i,n);a.position.y=.0425;const r=new vs(.116,22);r.rotateX(-Math.PI/2);const o=new At(r,n),l=new vs(.132,22);l.rotateX(-Math.PI/2);const c=new qt({color:"#8fd0e8",transparent:!0,opacity:.86}),u=new At(l,c);u.position.y=.068,e.add(a,o,u),e.position.set(.02,.006,js),e.scale.setScalar(ji),this.feedBowlMesh=e,this.feedGroup.add(e)}if(t==="bone"&&!this.feedBoneMesh){const e=new Re,i=new qt({color:"#efe6d0"}),n=new qt({color:"#ddd2b8"}),a=new Mi(.026,.026,.205,12);a.rotateZ(Math.PI/2);const r=new At(a,i);e.add(r);const o=new Ne(.04,12,10);for(const l of[-1,1])for(const c of[-1,1]){const u=new At(o,n);u.position.set(l*.102,c*.026,0),e.add(u)}e.position.set(.02,.075*ji,Ox),e.scale.setScalar(ji),e.rotation.y=.22,e.rotation.z=.1,this.feedBoneMesh=e,this.feedGroup.add(e)}}setGait(t,e=1.6){this.gait.amt=Ct(t,0,1),this.gait.speed=Ct(e,0,6),this.gait.amt>.02&&this.asleep&&this.wake("gentle"),this.gait.amt<=.001&&(this.roamFacingTarget=0)}setIdlePacingEnabled(t){this.idlePacingEnabled=!!t,!t&&(this.idleAct=null,this.asleep=!1,this.dozeDoneThisIdle=!1,this.yawnDoneThisIdle=!1)}setRoamFacing(t){this.roamFacingTarget=Ct(t,-1,1)}setExitTurn(t){this.exitTurnTarget=Ct(t,0,1)}setProne(t){this.proneAmt=Ct(t,0,1)}setMuzzle(t){this.muzzleAmt=Ct(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=this.faceSnoutZ,e=.142,i=.118,n=.16,a=-.082,r=new Ne(1,20,14),o=r.attributes.position;for(let u=0;u<o.count;u++){const h=o.getZ(u);h<0&&o.setZ(u,h*.55)}r.computeVertexNormals();const l=this.furSystem.createMaterial("PAW"),c=new At(r,l);c.renderOrder=10,c.position.set(0,a,this.surfaceZ(0,a)+.024+t-n),c.scale.set(e,i,n),this.muzzleMesh=c,this.headMount.add(c)}setSpecies(t){if(this.quiet||It.setSpecies(t),this.species===t)return;this.species=t,this.furSystem.uniforms.uDogMask.value=t==="dog"?1:0,this.furSystem.uniforms.uDogBrow.value=t==="dog"?this.dogTraits.browMask:0,this.dogSitTarget=0,this.dogSitAmt=0,this.dogBarkUntil=-100,this.dogWagUntil=-100,this.dogSniffUntil=-100,this.dogBellyUpTarget=0,this.dogBellyUpAmt=0,this.dogBellyUpUntil=-100,this.dogRollStart=-100,this.dogShakeStart=-100,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogBodyGroup||this.buildDogBody(),this.dogBodyGroup&&(this.dogBodyGroup.visible=t==="dog");const e=this.dogHitMeshes;for(const i of e){const n=this.petMeshes.indexOf(i);t==="dog"?n<0&&this.petMeshes.push(i):n>=0&&this.petMeshes.splice(n,1)}this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.wakeRendering()}setEyesFollowCursor(t){this.eyesFollowCursor=!!t,this.eyesFollowCursor||(this.cursorNdc.set(0,0),this.cursorActiveAt=-100),this.wakeRendering()}setPowerSave(t){this.powerSave=!!t,this.wakeRendering()}setEdgeFlickGap(t,e){const i=Math.max(.5,Number(t)||40),n=Math.max(i,Number(e)||90);this.edgeFlickGapMin=i,this.edgeFlickGapMax=n,this.edgeFlickAt=this.elapsed+i+Math.random()*(n-i),this.wakeRendering()}setShadowEnabled(t){this.shadowEnabled=!!t,this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&this.peekAmt<.35,this.wakeRendering()}makeTaperedTailGeometry(t,e,i=30,n=12){const a=new Cs(t,i,1,n,!1),r=a.attributes.position,o=a.attributes.uv,l=new T;for(let _=0;_<r.count;_++){const M=Ct(o.getX(_),0,1),A=M*(e.length-1),E=Math.min(e.length-2,Math.floor(A)),v=wt(e[E],e[E+1],A-E);t.getPointAt(M,l),r.setXYZ(_,l.x+(r.getX(_)-l.x)*v,l.y+(r.getY(_)-l.y)*v,l.z+(r.getZ(_)-l.z)*v)}r.needsUpdate=!0,a.computeVertexNormals();const c=t.getPointAt(0),u=t.getPointAt(1),h=new Ne(1,14,10),d=new Ne(1,14,10),f=new Ve().compose(c,new fn,new T(e[0],e[0],e[0])),p=new Ve().compose(u,new fn,new T(e[e.length-1],e[e.length-1],e[e.length-1])),x=us([{geo:a},{geo:h,matrix:f},{geo:d,matrix:p}]),m=a.attributes.position.count,g=h.attributes.position.count,y=new Float32Array(x.attributes.position.count*2);y.set(o.array,0);for(let _=0;_<g;_++)y[(m+_)*2]=0;for(let _=0;_<d.attributes.position.count;_++)y[(m+g+_)*2]=1;return x.setAttribute("uv",new hi(y,2)),x}buildCatQuadBody(){const t=1.2266666666666666,e=.96,i=new Re;i.name="catQuadBody";const n=this.furSystem.createMaterial("QUADRUPED"),a=(M,A,E,v=[0,0,0,0],w)=>{const I=A.attributes.position.count;A.setAttribute("rest",A.attributes.position.clone());const D=new Float32Array(I),U=new Float32Array(I*4);for(let N=0;N<I;N++)D[N]=0,U[N*4]=v[0]??0,U[N*4+1]=v[1]??0,U[N*4+2]=v[2]??0,U[N*4+3]=v[3]??0;A.setAttribute("along",new hi(D,1)),A.setAttribute("quadPart",new hi(U,4));const F=new At(A,n);return F.position.set(E[0],E[1],E[2]),w&&F.scale.set(w[0],w[1],w[2]),F.frustumCulled=!1,M.add(F),this.catQuadHits.push(F),F},r=new Ne(1,40,26);{const M=r.attributes.position,A=.52*t,E=1*t;for(let v=0;v<M.count;v++){const w=M.getX(v),I=M.getY(v),D=M.getZ(v),U=(D+1)*.5,F=Math.exp(-(((U-.78)/.3)**2)),N=Math.exp(-(((U-.16)/.28)**2)),V=Math.max(.88,.78+.22*Math.max(F,N*.98)),$=D<0?D*E:D*A;M.setX(v,w*V*.52*e),M.setY(v,I*V*.41*e+.98*e),M.setZ(v,$)}M.needsUpdate=!0,r.computeVertexNormals()}a(i,r,[0,0,0]);const o=new Ne(1,20,14);this.catNeckMesh=a(i,o,[0,1.34,.4],[0,0,0,1],[.18,.28,.3]);const l=.15,c=(M,A)=>{const E=.9*e,v=new Re,w=A?.3:-.82*t;v.position.set(M*(A?.235:.255),E,w),i.add(v);const I=E-.07,D=new Mi(l*1.1,l*.7,I,12);D.translate(0,-I/2,0),a(v,D,[0,0,0],[1,0,0,0]);const U=new Ne(1,14,10);a(v,U,[0,-.05,.01],[1,0,0,0],[l*1.05,.16,l*1.1]);const F=new Ne(1,14,10),N=a(v,F,[0,-I+.031,.03],[0,1,0,0],[l*1.08,.1,l*1.18]);this.catQuadLegs.push({pivot:v,paw:N,side:M,front:A,baseY:E,thighLen:I})};for(const M of[-1,1])c(M,!0),c(M,!1);const u=new Re,h=-.98*t;u.position.set(0,.9*e,h),i.add(u);const d=[[0,.01,-.02,.093],[0,.05,-.19,.088],[0,.1,-.36,.081],[0,.17,-.51,.073],[0,.28,-.61,.063],[0,.42,-.63,.052]],f=new bn(d.map(([M,A,E])=>new T(M,A,E))),p=d.map(M=>M[3]),x=this.makeTaperedTailGeometry(f,p,30,12),m=a(u,x,[0,0,0],[0,0,1,0]),g=x.attributes.uv,y=x.attributes.quadPart,_=x.attributes.along;for(let M=0;M<x.attributes.position.count;M++){const A=Ct(g.getX(M),0,1);y.setW(M,A),_.setX(M,A)}y.needsUpdate=!0,_.needsUpdate=!0,m.renderOrder=1,this.catQuadTailPivot=u,i.visible=!1,this.catRoot.add(i),this.catQuadGroup=i}buildDogBody(){const t=this.dogTraits,e=t.bodyLength,i=t.bodyHeight,n=new Re;n.name="dogBody";const a=this.furSystem.createMaterial("QUADRUPED"),r=(I,D,U,F=[0,0,0,0],N)=>{const C=D.attributes.position.count;D.setAttribute("rest",D.attributes.position.clone());const V=new Float32Array(C),$=new Float32Array(C*4);for(let K=0;K<C;K++)V[K]=0,$[K*4]=F[0]??0,$[K*4+1]=F[1]??0,$[K*4+2]=F[2]??0,$[K*4+3]=F[3]??0;D.setAttribute("along",new hi(V,1)),D.setAttribute("quadPart",new hi($,4));const B=new At(D,a);return B.position.set(U[0],U[1],U[2]),N&&B.scale.set(N[0],N[1],N[2]),B.frustumCulled=!1,I.add(B),this.dogHitMeshes.push(B),B},o=new Ne(1,44,28);{const I=o.attributes.position,D=.5*e,U=1.02*e;for(let F=0;F<I.count;F++){const N=I.getX(F),C=I.getY(F),V=I.getZ(F),$=(V+1)*.5,B=Math.exp(-((($-.8)/.3)**2)),K=Math.exp(-((($-.14)/.26)**2)),G=Math.max(.84,.78+.22*Math.max(B,K*.92)),J=V<0?V*U:V*D;I.setX(F,N*G*.45*i),I.setY(F,C*G*.37*i+.97*i),I.setZ(F,J)}I.needsUpdate=!0,o.computeVertexNormals()}r(n,o,[0,0,0]);const l=new Ne(1,22,16);this.dogNeckMesh=r(n,l,[0,1.4,.36],[1,0,0,0],[.16,.24,.36]);const c=new Ne(1,24,18);r(n,c,[0,.98,.33],[1,0,0,0],[.25,.27,.22]);const u=.155/Math.sqrt(t.legLength),h=(I,D)=>{const U=.95*i,F=new Re;F.position.set(I*(D?.225:.245),U,D?.27:-.72*e),n.add(F);const N=U*.97*t.legLength,C=new Mi(u*1.18,u*.7,N,12);C.translate(0,-N/2,0);const V=r(F,C,[0,0,0],[1,0,0,0]),$=new Ne(1,16,12);r(F,$,[0,-.06,.01],[1,0,0,0],[u*1.16,.18,u*1.22]);const B=new Ne(1,16,12),K=r(F,B,[0,-N+.055,.052],[0,1,0,0],[u*1.46,.172,u*1.7]);this.dogLegs.push({pivot:F,shin:V,paw:K,side:I,front:D,baseY:U})};for(const I of[-1,1])h(I,!0),h(I,!1);const d=new Re,f=-1*e;d.position.set(0,1*i,f),n.add(d);const p=[[0,.02,-.02,.092],[0,.13,-.12,.108],[0,.28,-.18,.12],[0,.43,-.16,.112],[0,.53,-.06,.094],[0,.55,.06,.072],[0,.5,.14,.055]],x=[[0,0,-.02,.1],[0,-.01,-.16,.112],[0,-.03,-.32,.108],[0,0,-.48,.096],[0,.06,-.62,.08],[0,.14,-.7,.06],[0,.2,-.68,.043]],m=t.tailLength>0?t.tailLength:Ah,g=(t.tailStyle==="curl"?p:x).map(([I,D,U,F])=>[I,D*m,U*m,F]),y=new bn(g.map(([I,D,U])=>new T(I,D,U))),_=g.map(I=>I[3]*(.9+.32*t.tailFluff)),M=this.makeTaperedTailGeometry(y,_,t.tailStyle==="curl"?34:30,14),A=r(d,M,[0,0,0],[0,0,1,0]),E=M.attributes.uv,v=M.attributes.quadPart,w=M.attributes.along;for(let I=0;I<M.attributes.position.count;I++){const D=Ct(E.getX(I),0,1);v.setW(I,D),w.setX(I,D)}v.needsUpdate=!0,w.needsUpdate=!0,A.renderOrder=1,this.dogTailPivot=d,n.visible=!1,this.catRoot.add(n),this.dogBodyGroup=n}rebuildDogBody(){if(this.dogBodyGroup){for(const e of this.dogHitMeshes){const i=this.petMeshes.indexOf(e);i>=0&&this.petMeshes.splice(i,1)}this.dogHitMeshes.length=0,this.dogBodyGroup.traverse(e=>{const i=e;i.isMesh&&i.geometry&&i.geometry.dispose()}),this.catRoot.remove(this.dogBodyGroup),this.dogBodyGroup=null,this.dogNeckMesh=null,this.dogLegs=[],this.dogTailPivot=null}this.buildDogBody();const t=this.dogBodyGroup;if(t&&(t.visible=this.species==="dog"),this.species==="dog")for(const e of this.dogHitMeshes)this.petMeshes.indexOf(e)<0&&this.petMeshes.push(e)}setDogTraits(t){this.dogTraits={...t,muzzle:t.muzzle*Th},this.furSystem.uniforms.uDogBrow.value=this.species==="dog"?t.browMask:0,(this.species==="dog"||this.dogBodyGroup)&&this.rebuildDogBody(),this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.muzzleMesh&&(this.muzzleMesh.geometry.dispose(),this.muzzleMesh.removeFromParent(),this.muzzleMesh=null),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.wakeRendering()}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.edgeFlickAt=this.elapsed+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin),this.sPeek.kick(1.4)):(this.sSquash.kick(.95),this.sfx(()=>It.playSoftLand(1,this.species))),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.species==="dog"?this.sfx(()=>It.playVoice("dog-scared-whine",{gain:.45})):this.sfx(()=>It.playVoice("cat-scared-mew",{gain:.45,rate:.95+Math.random()*.1})),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=Ct(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=Ct(t,-2.8,2.8),n=Ct(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,n,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const n=(o,l,c,u)=>{const h=Math.abs(o);if(h<.08)return{dir:l,opp:c,times:u,triggered:!1};const d=o>0?1:-1;if(l===0){const p=c+h;return p>=.8?{dir:d,opp:0,times:u,triggered:!1}:{dir:0,opp:p,times:u,triggered:!1}}if(d===l)return{dir:l,opp:Math.max(0,c-h*.5),times:u,triggered:!1};const f=c+h;if(f>=1.15){const p=u.length>0?u[u.length-1]:-100,x=u.filter(g=>i-g<=2.4);i-p>=.09&&x.push(i);const m=x.length>=3;return{dir:d,opp:0,times:m?x.slice(-2):x,triggered:m}}return{dir:l,opp:f,times:u,triggered:!1}},a=n(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=a.dir,this.scruffShakeXOpp=a.opp,this.scruffShakeXTimes=a.times;const r=n(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=r.dir,this.scruffShakeYOpp=r.opp,this.scruffShakeYTimes=r.times,(a.triggered||r.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,this.sfx(()=>It.playDizzy(this.species))),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),this.sfx(()=>It.playSoftLand(1,this.species));for(const t of[-1,1])this.spawnFx("dust",new T(this.homePos.x+t*.52,.1,this.homePos.z+.22),new T(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),this.species==="dog"?this.sfx(()=>It.playVoice(zi("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>It.playBark()})):this.sfx(()=>It.playBoopSneeze()),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new bn(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new T(t.x,t.y+.14,t.z+.05),new T(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),this.species==="dog"?this.triggerBarkDemo(1.6):(this.sfx(()=>It.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()})),this.triggerCrossDemo(!1))):this.species==="dog"?this.sfx(()=>It.playVoice("dog-scared-whine",{gain:.35,rate:1.15})):this.sfx(()=>It.playTailFlick(!1,void 0,1,this.species)),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,n,a,r=a){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,u=1/0;for(let h=0;h<=o;h++){const d=h/o;t.getPoint(d,this.tmpV1),this.tmpV1.project(this.camera);const f=n.left+(this.tmpV1.x*.5+.5)*n.width,p=n.top+(-this.tmpV1.y*.5+.5)*n.height,x=Math.hypot(e-f,i-p);if(h===o&&x<=r)return!0;if(x<u&&(u=x),h>0){const m=f-l,g=p-c,y=m*m+g*g,_=y>1e-4?Ct(((e-l)*m+(i-c)*g)/y,0,1):0,M=Math.hypot(e-(l+m*_),i-(c+g*_));M<u&&(u=M)}l=f,c=p}return u<=a}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,a=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new Pt(n,a),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const r=this.raycaster.intersectObjects(this.petMeshes,!1);if(r.length===0)return null;if(this.species==="dog"&&this.dogTailPivot){let l=r[0].object;for(;l;){if(l===this.dogTailPivot)return"tail";l=l.parent}}this.headMount.updateMatrixWorld(!0);const o=r[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}hitTestRegionAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);if(i!=="body")return{zone:i,region:"upper"};const n=this.canvas.getBoundingClientRect();if(n.width<4||n.height<4)return{zone:i,region:"upper"};const a=(t-n.left)/n.width*2-1,r=-((e-n.top)/n.height*2-1);this.raycaster.setFromCamera(new Pt(a,r),this.camera);const o=this.raycaster.intersectObjects(this.petMeshes,!1),l=this.species==="dog"&&this.dogBodyGroup?this.dogBodyGroup:this.bodyMesh;this.torsoBox.setFromObject(l);const c=(this.torsoBox.min.y+this.torsoBox.max.y)/2,u=o.length>0?o[0].point.y:c;return{zone:i,region:u<c?"lower":"upper"}}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=Ct(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new T(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),n=new T(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),a=new T(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),r=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(a)},{zone:"nose",...e(i)},{zone:"chin",...e(n)},{zone:"tail",...e(r)}]}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),n=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<n)return;this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,this.wake("abrupt");const a=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&a>0&&a<=.14){const r=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);r>.0015&&r<.45&&this.pointerSamples.push({t:this.elapsed,dist:r})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,n){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const a=t-this.petStrokePrevX,r=e-this.petStrokePrevY,o=Math.hypot(a,r);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>n)return this.petStrokeCount>=1;const l=a/o,c=r/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){if(this.peekEdge!=="none"){const r=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);if(this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=!1,this.peekHoveredNow=!1,!this.powerSave&&r>.0015){const o=this.canvas.getBoundingClientRect(),l=(o.left+t*o.width)/Math.max(1,window.innerWidth),c=(o.top+e*o.height)/Math.max(1,window.innerHeight);this.cursorNdc.set(Ct(l*2-1,-1.6,1.6),Ct(1-c*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()}return}const n=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const a=this.peekEdge!=="none"&&i;a!==this.peekHoveredNow&&(this.peekHoveredNow=a,this.wakeRendering()),n>.0015&&(this.cursorNdc.set(Ct(t*2-1,-1.6,1.6),Ct(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&this.elapsed>=this.boopUntil&&n>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Ct(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onPointerMove(t,e,i,n){const a=this.canvas.getBoundingClientRect();if(a.width<4||a.height<4)return!1;const r=(t-a.left)/a.width,o=(e-a.top)/a.height;this.cursorNdc.set(r*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,u=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&u>0&&u<=.14){const f=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);f>.0015&&f<.45&&this.pointerSamples.push({t:this.elapsed,dist:f})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.paws.L.lastActive=this.elapsed);let h=!1,d=!1;if(this.peekHoveredNow=!1,i&&n&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,a,28,32)&&(h=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const f=this.raycaster.intersectObjects(this.petMeshes,!1);if(f.length>0&&(this.peekAmt>.35||f[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const p=f[0].point.clone();this.headMount.worldToLocal(p),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(p.x)<.36&&p.y<=-.16&&p.y>-.52&&p.z>.04?(h=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||f[0].point.y>=1.15)&&(h=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Ct(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return d||this.resetPetRub(),h}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.idleAct?.kind==="scratch"?"后腿抓痒 🐾":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle,sleepPose:this.sleepPose}}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,n=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1),this.sleepPose="curl"),t==="abrupt"&&n&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}spawnFx(t,e,i,n,a){const r=new Ea({map:zo(t),transparent:!0,depthTest:t!=="rainbowBubble"&&t!=="waterDrop"}),o=new or(r);o.position.copy(e),o.scale.set(n,n,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:a,size:n,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new T(t.x,t.y+.08,t.z+.04),new T(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new T(t.x+e*.07,t.y+.05,t.z+.06),new T(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const n=this.tmpMat4.elements,a=n[0]-t*n[3];return Math.abs(a)<1e-6?this.camAnchor.x:((t*n[7]-n[4])*e+(t*n[11]-n[8])*i+(t*n[15]-n[12]))/a}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,n=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,a=i*(1-Ct(this.peekAmt,0,1)),r=n+this.camLift*Math.PI/180,o=this.species==="dog"?.34*Ct(this.dogTailLift/1.35,0,1):.2*this.stanceAmt,l=`${a.toFixed(4)}|${r.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}|${o.toFixed(3)}|${this.camPush.toFixed(3)}|${this.camShake.toFixed(4)}`;if(l!==this.lastCamKey){this.lastCamKey=l;const L=8.1,rt=1.56+o,yt=Math.tan(this.camera.fov*Math.PI/360),ne=rt/(yt*Math.max(.55,this.camera.aspect)),he=Math.max(L,ne)/Math.max(.25,this.renderScale)*(1+this.camPush);this.camera.position.set(this.camAnchor.x+Math.sin(a)*Math.cos(r)*he,this.camAnchor.y+Math.sin(r)*he,this.camAnchor.z+Math.cos(a)*Math.cos(r)*he),this.camShake>0&&(this.camera.position.x+=Math.sin(this.elapsed*61)*this.camShake,this.camera.position.y+=Math.cos(this.elapsed*47)*this.camShake),this.camera.lookAt(this.camAnchor),this.camera.view?.enabled&&this.camera.clearViewOffset()}this.strokes=this.strokes.filter(L=>e-L<1);const c=this.strokes.length;this.excite+=(Math.min(1,c/7.5)-this.excite)*Zt(7.5,t);const u=!this.privacyMode&&this.peekPreviewEdge!=="none",h=!this.privacyMode&&!u&&(this.isDragging||e<this.scruffDemoUntil),d=!this.privacyMode&&(u||this.peekEdge!=="none"&&!h),f=u?.9:d?1:0;this.peekAmt=Ct(this.sPeek.step(f,t),0,1.06);const p=Ct(this.peekAmt,0,1),x=d&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||u?1:0;this.peekHover=Ct(this.sPeekHover.step(x,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=Ct(this.sScruff.step(h?1:0,t),0,1.12);const m=Ct(this.scruffAmt,0,1),g=h?Ct(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=Ct(this.sScruffSwing.step(g,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const y=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((y?1:0)-this.dizzyAmt)*Zt(y?14:5.5,t),this.dizzyAmt<.004&&!y&&(this.dizzyAmt=0);const _=Ct(this.dizzyAmt,0,1);_>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+_*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const M=!this.privacyMode&&!h&&e<this.boopUntil,A=M?e-this.boopStartAt:-1;if(this.boopAmt+=((M?1:0)-this.boopAmt)*Zt(M?18:8,t),this.boopAmt<.004&&!M&&(this.boopAmt=0),this.boopCrossEye=M&&A>=0&&A<1.62?Math.sin(Math.min(1,A/.08)*(Math.PI*.5))*(1-Math.max(0,(A-1.18)/.44)):0,M&&A>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const L of[-1,0,1]){const rt=this.tmpFxPos.set(L*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",rt,new T(L*.45,-.1+Math.random()*.12,.42),.16-Math.abs(L)*.03,.38)}}this.boopShake=M&&A>=.42&&A<.84?Math.sin((A-.42)*44)*.2*(1-(A-.42)/.42):0;const E=!this.privacyMode&&!this.isCross&&!h&&!M&&e<this.chinUntil;if(this.chinAmt+=((E?1:0)-this.chinAmt)*Zt(10,t),this.chinAmt<.004&&!E&&(this.chinAmt=0),E&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const L=Math.random()<.5?-1:1,rt=this.tmpFxPos.set(L*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",rt,new T(L*.08,.44,.02),.22,1.45)}this.tailRecoil=Ct(this.sTailRecoil.step(0,t),0,1.2);const v=!this.privacyMode&&!this.isCross&&!h&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((v?1:0)-this.tailGlanceAmt)*Zt(12,t),this.tailGlanceAmt<.004&&!v&&(this.tailGlanceAmt=0);const w=!this.privacyMode&&!h&&!M&&!y?bx(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(w.open-this.tailYowlAmt)*Zt(38,t),this.tailYowlAmt<.004&&w.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(w.width-this.tailYowlWidth)*Zt(28,t);const I=this.embedded?20:28,D=e-this.lastInput,U=h||y||d||M||E||this.petting||this.gait.amt>.001||this.idleAct!==null&&["doze","yawn","stretch","groom","knead","sing","dance"].includes(this.idleAct.kind);this.idlePacingEnabled&&!this.asleep&&!this.privacyMode&&!U&&D>I&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const F=this.asleep&&!this.privacyMode&&!h&&!y?1:0;this.sleepAmt+=(F-this.sleepAmt)*Zt(F?1.5:6.5,t),this.sleepAmt<.002&&!F&&(this.sleepAmt=0);const N=e<this.tailRaiseUntil&&!this.privacyMode&&!h&&!this.isCross&&this.sleepAmt<.5?1:0;this.tailRaiseAmt+=(N-this.tailRaiseAmt)*Zt(N?9:4,t),this.tailRaiseAmt<.004&&N===0&&(this.tailRaiseAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Zt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const C=this.petting&&!this.privacyMode&&!this.isCross&&!h&&!M&&!y;this.pointerSamples=this.pointerSamples.filter(L=>e-L.t<=.22);const V=this.pointerSamples.reduce((L,rt)=>L+rt.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!h&&!M&&!y&&!E&&this.pointerSamples.length>=4&&V>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const B=!this.asleep&&!this.privacyMode&&!this.isCross&&!h&&!M&&!y&&e<this.curiousUntil,K=Ct(this.sCurious.step(B?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!h?(c>8.5&&this.pokeAnnoy((c-8.5)*.055*t),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const W=Ct(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),this.peekEdge!=="none"&&!this.powerSave&&!this.idleAct&&e>=this.edgeFlickAt&&(this.idleAct={kind:"ear",t0:e,dur:.46,side:this.peekVisualEdge==="left"?-1:1},this.edgeFlickAt=e+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin)),!this.idleAct&&!this.asleep&&!this.privacyMode&&!h&&!d&&!M&&!y&&!E&&!C&&!this.isCross&&!B){if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(this.idlePacingEnabled){const L=new Date().getHours(),rt=L>=23||L<5,yt=this.embedded?13.5:rt?16:20.5,ne=this.embedded?10:rt?11.5:14.5;if(!this.dozeDoneThisIdle&&D>yt&&D<I-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&D>ne&&D<yt)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&D>2.6){const he=D>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],me=he[Math.floor(Math.random()*he.length)],Ge={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8,scratch:3.8,sing:5.2,dance:5.6};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:me,t0:e,dur:Ge[me],side:Math.random()<.5?-1:1},this.nextIdleAct=e+Ge[me]+3.2+Math.random()*4.2,me==="yawn"&&this.sfx(()=>It.playYawn(this.species))}}}const G=this.idleAct,J=G?Ct((e-G.t0)/G.dur,0,1):0,pt=G?Gt(0,.25,J)*(1-Gt(.7,1,J)):0;let Ht=0,Z=0,vt=0,St=0,Ft=0,bt=0,Wt=0,Qt=0,Bt=0,fe=0,xe=0,se=0,Xe=0,Se=0,Ze=0,Pe=0,pi=0;if(G&&G.kind==="doze")if(J<.54){const L=J/.54,rt=L<.42?Math.sin(L/.42*Math.PI)*.45:Gt(.38,1,L);Ht=Math.min(.86,.25+rt*.65),Z=rt,pi=G.side*.14*rt}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const L=(J-.54)/.46;Ht=L>.72?Math.sin((L-.72)/.28*Math.PI)*.75:0,Z=-.18*(1-Gt(0,.35,L)),pi=-G.side*.12*Math.sin(Math.min(1,L/.55)*Math.PI)}else if(G&&G.kind==="yawn")vt=Gt(.06,.34,J)*(1-Gt(.68,.94,J)),J>.82&&J<.96&&(pi=Math.sin((J-.82)*58)*.09*(1-(J-.82)/.14));else if(G&&G.kind==="stretch")St=Gt(.06,.28,J)*(1-Gt(.74,.96,J));else if(G&&G.kind==="groom"){if(Ft=Gt(0,.14,J)*(1-Gt(.86,1,J)),J>=.12&&J<.44){const L=(J-.12)/.32*2,rt=Math.sin(L%1*Math.PI);bt=rt,Ze=.16*rt,Pe=G.side*.14}else if(J>=.44&&J<.84){const rt=(J-.44)/.4*2%1,yt=Math.sin(Gt(.18,.78,rt)*Math.PI);G.side<0?Wt=yt:Qt=yt,Pe=G.side*(-.12+Math.sin(rt*Math.PI)*.18)}else if(J>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const L of[0,1]){const rt=this.tmpFxPos.set(G.side*(.44+L*.14),.16-L*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",rt,new T(G.side*.12,.26,.04),.22-L*.04,.65)}}}else if(G&&G.kind==="knead")Bt=Gt(0,.14,J)*(1-Gt(.84,1,J)),this.kneadPhase+=t*4.4;else if(G&&G.kind==="scratch"){if(fe=Gt(0,.12,J)*(1-Gt(.86,1,J)),fe>.001&&(this.scratchPhase+=t*11.5),J>=.08&&J<.55){const L=Math.sin(Math.min(1,(J-.08)/.47)*Math.PI);G.side<0?xe=L:se=L}else if(J>=.55&&J<.92){const L=Math.sin(Math.min(1,(J-.55)/.37)*Math.PI);G.side<0?se=L:xe=L}}else if(G&&G.kind==="sing"){const L=.5+.5*Math.sin((e-G.t0)*8);Xe=pt*(.28+.62*L);const rt=[.08,.28,.48,.68,.86];if(this.singNoteIndex<rt.length&&J>=rt[this.singNoteIndex]){this.singNoteIndex+=1,this.headMount.updateMatrixWorld(!1);const yt=this.singNoteIndex%2===0?-1:1,ne=this.tmpFxPos.set(yt*.3,1.12+Math.random()*.12,.16).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("note",ne,new T(yt*.05,.3,0),.18,1.5);const he=.86+this.singNoteIndex*.055,me=zi(this.species,"happy")??(this.species==="dog"?"dog-happy-bark1":"cat-happy-mew");this.sfx(()=>It.playVoice(me,{gain:.26,rate:he,onFallback:this.species==="dog"?()=>It.playBark():void 0}))}}else if(G&&G.kind==="dance"){Se=pt,this.dancePhase+=t*5.2;const L=Math.floor(this.dancePhase/Math.PI);if(L!==this.danceBeat){this.danceBeat=L;const rt=L%2===0?-1:1;this.spawnFx("sparkle",new T(this.homePos.x+rt*.55,this.homePos.y+.95,this.homePos.z+.3),new T(rt*.12,.3,.02),.16+Math.random()*.06,.8)}}Ht=Math.max(Ht,this.bathSquint*.6),this.dozeLidClose+=(Ht-this.dozeLidClose)*Zt(12,t),this.dozeNod+=(Z-this.dozeNod)*Zt(9,t),this.yawnAmt+=(vt-this.yawnAmt)*Zt(12,t),this.stretchAmt+=(St-this.stretchAmt)*Zt(8,t),this.groomAmt+=(Ft-this.groomAmt)*Zt(12,t),this.groomLickAmt+=(bt-this.groomLickAmt)*Zt(18,t),this.groomEarPressL+=(Wt-this.groomEarPressL)*Zt(16,t),this.groomEarPressR+=(Qt-this.groomEarPressR)*Zt(16,t),this.kneadAmt+=(Bt-this.kneadAmt)*Zt(9,t),this.scratchAmt+=(fe-this.scratchAmt)*Zt(10,t),this.singAmt+=(Xe-this.singAmt)*Zt(16,t),this.danceAmt+=(Se-this.danceAmt)*Zt(10,t),this.scratchAmtL+=(xe-this.scratchAmtL)*Zt(14,t),this.scratchAmtR+=(se-this.scratchAmtR)*Zt(14,t);let $e=0,_i=0,Si=0,Li=0,z=0;if(this.feedItem!=="none"){const L=this.feedUntil-this.feedPhase,rt=e-this.feedPhase;if(rt<=L+1.6){const yt=L>.001?Ct(rt/L,0,1):1;if($e=Gt(0,.12,yt)*(1-Gt(.86,1,yt)),yt>.14&&yt<.84&&(_i=1),yt>=.35&&yt<=.75&&(Si=1),this.feedItem==="fish"&&(Li=-.08*Gt(0,.12,yt)*(1-Gt(.86,1,yt)),this.feedFishMesh)){const ne=Gt(.12,.18,yt)*(1-Gt(.26,.36,yt));this.feedFishMesh.position.y=Oo+ne*.15*ji}this.feedItem==="can"&&(z=5*Gt(.12,.2,yt)*(1-Gt(.86,1,yt)),this.updateCanLid(yt),this.spawnCanSparkle(e,yt)),this.camPush+=(Li-this.camPush)*Zt(8,t),this.camLift+=(z-this.camLift)*Zt(8,t),rt>L&&($e=Math.max(0,1-(rt-L)/1.6),_i=0,Si=0,this.feedFinishedFx||(this.feedFinishedFx=!0,this.onFeedFinished()))}else this.feedItem="none",this.camPush=0,this.camLift=0,this.feedGroup&&(this.feedGroup.visible=!1)}this.feedAmt+=($e-this.feedAmt)*Zt(7,t),this.feedLickAmt+=(_i-this.feedLickAmt)*Zt(9,t),this.feedChewAmt+=(Si-this.feedChewAmt)*Zt(9,t),this.feedItemAmt+=((this.feedItem!=="none"?1:0)-this.feedItemAmt)*Zt(8,t),this.feedGroup&&(this.feedGroup.visible=this.feedItemAmt>.004,this.feedGroup.scale.setScalar(Math.max(.001,this.feedItemAmt))),this.feedAmt>.001&&(this.feedLickPhase=(this.feedLickPhase+t*(this.feedItem==="bone"?5.2:9)*this.feedAmt)%(Math.PI*2)),this.updateBathStage(t,e);let wi=0;if(this.huntUntil>-100){const L=e-this.huntStartAt,rt=this.huntUntil-this.huntStartAt;L<=rt?wi=Gt(0,.1,L/Math.max(.001,rt))*(1-Gt(.88,1,L/Math.max(.001,rt))):(wi=Math.max(0,1-(L-rt)/1),L>rt+1&&(this.huntUntil=-100,this.huntGroup&&(this.huntGroup.visible=!1))),wi>.001&&(this.huntPhase+=t*2.4);const yt=this.huntPhase%Math.PI;this.huntPounce=Math.max(0,Math.sin(yt)**6)}else this.huntPounce=0;if(this.huntAmt+=(wi-this.huntAmt)*Zt(8,t),this.travelAmt+=(this.travelTarget-this.travelAmt)*Zt(8,t),this.travelGroup&&(this.travelGroup.visible=this.travelAmt>.004,this.travelGroup.scale.setScalar(Math.max(.001,this.travelAmt))),this.huntGroup&&this.huntMouseMesh){const L=this.huntPropKind==="ball",rt=L?1:.92,yt=Math.sin(this.huntPhase)*(L?.34:.4),ne=L?.082*ji+Math.abs(Math.cos(this.huntPhase))*.155:.055*.86*ji+Math.abs(Math.cos(this.huntPhase))*.045;if(this.huntGroup.visible=this.huntAmt>.004,this.huntGroup.position.set(yt,ne,rt),this.huntGroup.scale.setScalar(Math.max(.001,this.huntAmt)),this.huntMouseMesh.visible=this.huntPropKind==="mouse",this.huntMouseMesh.visible&&(this.huntMouseMesh.rotation.y=Math.cos(this.huntPhase)>0?.5:-.5),this.huntBallMesh&&(this.huntBallMesh.visible=this.huntPropKind==="ball",this.huntBallMesh.visible)){const he=this.huntPhase*1.7;this.huntBallMesh.rotation.x=he,this.huntBallMesh.rotation.z=he*.35}}const Ye=(C||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!h&&!M;this.squintAmt+=((Ye?1:0)-this.squintAmt)*Zt(M?32:12,t),this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&p<.35;const te=1-p,ut=this.gait.amt*te;ut>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const Le=this.gait.phase,Nt=this.proneAmt*te;this.applyDogPose(t,Le,ut,Nt),this.applyCatStance(t,Le,ut,Nt);let Jt=0;m>.08?Jt=-this.scruffSwing*.19*m:d?Jt=0:this.kneadAmt>.05&&(Jt=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const R=m>.1?-.04*m:d?0:K*.07+this.stretchAmt*.16+this.kneadAmt*.06+(C?-.05:0),S=this.species==="dog"?0:this.sleepPose==="side"?.26:this.sleepPose==="sprawl"?.3:.2,Y=this.species==="dog"?0:this.sleepPose==="side"?.15:this.sleepPose==="sprawl"?.2:.095,lt=(this.sleepAmt*S+(C?.06:0)+this.dozeNod*.07-K*.04-this.yawnAmt*.06-this.stretchAmt*.12-m*.07)*te+(C?.025*p:0)+Math.sin(e*2)*.014*(this.powerSave&&this.peekEdge!=="none"?0:1);this.bend.x=this.sShift.step(Jt*te,t)*te,this.bend.z=this.sHunch.step(R*te,t)*te,this.bend.squash=this.sSquash.step(lt,t),this.bend.bellySwell=(this.sleepAmt*Y-m*.16-this.stretchAmt*.05)*te,ut>.001&&(this.bend.x+=Math.sin(Le)*.05*ut,this.bend.squash+=Math.sin(Le*2)*.03*ut),this.danceAmt>.001&&(this.bend.x+=Math.sin(this.dancePhase)*.11*this.danceAmt,this.bend.squash+=(.02+.05*Math.abs(Math.sin(this.dancePhase*2)))*this.danceAmt),Nt>.001&&(this.bend.squash+=Nt*.22,this.bend.bellySwell+=Nt*.1);const st=this.species==="dog"?0:(this.sleepPose==="side"?.28:this.sleepPose==="sprawl"?-.1:0)*this.sleepAmt*te;this.sleepRoll+=(st-this.sleepRoll)*Zt(6,t),Math.abs(this.sleepRoll)<.001&&(this.sleepRoll=0);const gt=Ct(m*this.scruffSwing*.21,-.38,.38)+this.sleepRoll,_t=this.homePos.x+Math.sin(gt)*1.32,et=this.homePos.y+m*.08+(1-Math.cos(gt))*.55+Math.abs(this.sleepRoll)*.22,it=this.homePos.z,ft=this.peekVisualEdge==="left"?-1:1,k=-ft,nt=this.camAnchor.y+.08,j=this.homePos.z+.35;if(p>.004){this.camera.updateMatrixWorld(!1);const L=Nn*this.catRoot.scale.y,rt=this.peekHover*.12,yt=this.frustumEdgeX(ft,nt,j),ne=ft*1.28,me=yt+k*(.34+rt)+Math.sin(ne)*L,Ge=nt-Math.cos(ne)*L;this.catRoot.position.set(wt(_t,me,p),wt(et,Ge,p),wt(it,j,p)),this.catRoot.rotation.z=wt(gt,ne,p),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(_t,et,it),this.catRoot.rotation.z=gt;const dt=this.species==="dog";this.roamFacing+=(this.roamFacingTarget-this.roamFacing)*Zt(9,t),this.roamFacingTarget===0&&Math.abs(this.roamFacing)<.001&&(this.roamFacing=0);const mt=Math.PI/2,xt=this.roamFacing*mt*te;this.exitTurn+=(this.exitTurnTarget-this.exitTurn)*Zt(12,t),this.exitTurnTarget===0&&this.exitTurn<.001&&(this.exitTurn=0);const Xt=this.exitTurn*Math.PI,$t=this.species==="cat"?this.stanceAmt:0,ct=ut*.75*(1-$t);this.catRoot.rotation.x=dt?Nt*-.06:Nt*-1.42+ct+Math.sin(Le*2)*.02*ut,this.catRoot.rotation.y=(dt?0:Nt*Math.PI)+xt+Xt+(dt?this.dogSitAmt*Eh:0),(ut>.001||Nt>.001)&&(this.catRoot.rotation.z+=Math.sin(Le)*.03*ut*(dt?.4:1),dt||(this.catRoot.position.y+=ut*.28*(1-$t)+Nt*.52,this.catRoot.position.z+=ut*.05*(1-$t)-Nt*.42),this.catRoot.updateMatrixWorld(!0));const Vt=Ct(this.scruffSwing,-1.6,1.6);for(let L=0;L<this.hindPaws.length;L++){const rt=this.hindPaws[L],yt=Le+(L===0?Math.PI:0),ne=Math.max(0,Math.sin(yt))*ut,he=Math.cos(yt)*ut;rt.mesh.visible=p<.3&&!dt&&$t<.35,rt.mesh.position.set(rt.baseX*(1-m*.28+Nt*.3)+m*Vt*.04+he*.085,rt.baseY-m*.1+Math.abs(Vt)*m*.015+ne*.075,rt.baseZ+m*.05-Nt*.28+he*.055);const me=L===0?this.scratchAmtL:this.scratchAmtR;if(me>.001){const Ge=Math.sin(this.scratchPhase)*.045*me,vi=-Math.sign(rt.baseX)*.26*me;rt.mesh.position.x+=vi+Ge,rt.mesh.position.y+=.3*me,rt.mesh.position.z+=.1*me,rt.mesh.position.y+=Ge*.5}rt.mesh.rotation.x=m*.45+ne*.55-me*1.15,rt.mesh.rotation.z=m*Vt*.14+me*.35*-Math.sign(rt.baseX)}const ee=Math.tanh(this.cursorNdc.x*1.45),Rt=Math.tanh(this.cursorNdc.y*1.35);let ie=ee,be=Rt;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const L=Ct((this.lastMouseNX-.5)*2,-1,1),rt=Ct((.5-this.lastMouseNY)*2,-1,1),yt=Math.tanh(L*1.15),ne=Math.tanh(rt*(rt>0?.82:1.05)),he=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),me=this.cursorOverCat?1:1-Gt(.38,.82,he);ie=wt(yt,ee,me),be=wt(ne,Rt,me)}const Zi=e-this.cursorActiveAt<2.5;let ai=0,we=-.03,ti=0,Ke=0,Je=0;if(this.privacyMode)we=.09,ti=.05;else if(this.asleep)this.species==="dog"?(we=0,ti=0,ai=0):this.sleepPose==="side"?(we=.14,ti=.2):this.sleepPose==="sprawl"?(we=.24,ti=-.06):(we=.16,ti=.08,ai=-.1);else if(m>.15)we=-.08,ti=-this.scruffSwing*.1*m,Ke=Ct(this.scruffSwing*.45,-.75,.75),Je=.15;else if(this.chinAmt>.2)this.rub+=t*3.6,we=-.22*this.chinAmt,ti=Math.sin(this.rub)*.11*this.chinAmt;else if(C)this.rub+=t*4.5,ai=this.petX*.16,we=-.1,ti=Math.sin(this.rub)*.14;else if(this.peekEdge!=="none"&&this.eyesFollowCursor&&!this.powerSave){const L=this.peekVisualEdge==="left"?-1.28:1.28,rt=Math.cos(L),yt=Math.sin(L),ne=this.peekVisualEdge==="left"?ie<0?ie*.3:ie:ie>0?ie*.3:ie;let he=ne*rt+be*yt,me=-ne*yt+be*rt;const Ge=Math.hypot(he,me);Ge>.5&&(he=he/Ge*.5,me=me/Ge*.5),Ke=he,Je=me}else this.eyesFollowCursor&&Zi&&B&&(ai=ie*(.2+K*.14),we=-.04-be*.14,ti=ie*(.05+K*.13),Ke=ie,Je=be);if(G){if(G.kind==="tilt"&&(ti+=G.side*.19*pt),G.kind==="look"&&(ai+=G.side*.22*pt,Ke=wt(Ke,G.side*.85,pt)),G.kind==="doze"&&(we+=this.dozeNod*.3,ti+=pi,J>=.54)){const L=(J-.54)/.46;Ke=Math.sin(Math.min(1,L/.65)*Math.PI*2)*.78,Je=.12}G.kind==="yawn"&&(we-=this.yawnAmt*.22,ti+=pi),G.kind==="stretch"&&(we-=this.stretchAmt*.16),G.kind==="groom"&&(we+=Ze,ti+=Pe),G.kind==="knead"&&(we+=.06*this.kneadAmt,ti+=Math.sin(this.kneadPhase)*.08*this.kneadAmt),G.kind==="scratch"&&(ai+=(this.scratchAmtL-this.scratchAmtR)*.26,we+=.04*this.scratchAmt,ti+=Math.sin(this.scratchPhase*.5)*.05*this.scratchAmt),G.kind==="sing"&&(we-=this.singAmt*.08,ti+=Math.sin((e-G.t0)*8)*.1*this.singAmt),G.kind==="dance"&&(we+=Math.sin(this.dancePhase*2)*.04*this.danceAmt,ti+=Math.sin(this.dancePhase)*.16*this.danceAmt,ai+=Math.sin(this.dancePhase*.5)*.1*this.danceAmt)}if(this.travelAmt>.001&&(we+=.12*this.travelAmt,Je-=.2*this.travelAmt),this.huntAmt>.001){const L=Math.sin(this.huntPhase);ai+=L*.3*this.huntAmt,we+=(.1+this.huntPounce*.16)*this.huntAmt,ti+=L*.07*this.huntAmt,Ke=wt(Ke,Ct(L*1.25,-1,1),this.huntAmt),Je=wt(Je,-.32,this.huntAmt)}if(this.bathPounce>.001&&(we+=this.bathPounce*.28,Je-=this.bathPounce*.4),this.feedAmt>.001){const L=Math.sin(this.feedLickPhase)*.055*this.feedLickAmt*(this.feedItem==="bone"?.45:1);we+=this.feedAmt*.3+L,this.feedItem==="can"&&this.species==="dog"&&(we+=this.feedAmt*.1);const rt=Math.sin(this.feedLickPhase*.5);we+=rt*.03*this.feedChewAmt,Wt+=rt*.04*this.feedChewAmt,Qt+=rt*.04*this.feedChewAmt,Je-=this.feedAmt*.55,Ke*=1-this.feedAmt*.7}this.tailGlanceAmt>.05&&(ai=wt(ai,.3,this.tailGlanceAmt*.82),Ke=wt(Ke,.9,this.tailGlanceAmt*.85),Je=wt(Je,-.32,this.tailGlanceAmt*.6)),W>.05&&(ai=wt(ai,this.crossHuffDir*.2,W*.65),Ke=wt(Ke,this.crossHuffDir*.72,W*.65)),this.tailYowlAmt>.02&&(we-=this.tailYowlAmt*.1);const oi=e-this.wakeAt,Hi=oi>=0&&oi<.55?Math.sin(oi*36)*.2*(1-oi/.55):0,ni=_*(1-m*.55);ni>.01&&(ti+=Math.sin(this.dizzyWobblePhase)*.2*ni,ai+=Math.cos(this.dizzyWobblePhase*.5)*.14*ni,we+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*ni);const ki=this.dizzyUntil-e,Vi=!h&&_>.12&&ki>0&&ki<.42?Math.sin((1-ki/.42)*Math.PI*6)*.24*(ki/.42):0;Nt>.001&&(we+=Nt*(this.species==="dog"?0:.95)),this.species==="dog"&&(we+=this.dogHeadPitch),this.species==="dog"&&this.dogSitAmt>.01&&(ai-=this.dogSitAmt*Eh),this.headRot.pitch=this.sPitch.step(we,t),this.headRot.yaw=this.sYaw.step(ai,t),this.headRot.roll=this.sRoll.step(ti,t)+Hi+this.boopShake+Vi,this.deformCatBody(),this.placeHeadAndCollar(),this.updateDogNeck(),this.updateCatNeck();const Rn=Math.max(this.yawnAmt,this.tailYowlAmt,this.singAmt);if(Rn>.04){const L=Math.min(1,Rn);if(this.tailYowlAmt>Math.max(this.yawnAmt,this.singAmt)){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const ne=(.48+.54*L)*this.tailYowlWidth,he=.16+.86*L;this.yowlGroup.scale.set(ne,he,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*L,.14+.86*L,1);const yt=this.mouthEnabled&&Rn<.09;this.mouthTube.mesh.visible=yt,this.blepMesh.visible=yt&&this.showRestTongue}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue;if(this.updateDogSideMouthVisibility(),this.groomLickAmt>.08){this.lickTongueMesh.visible=!0;const L=this.surfaceZ(0,-.112)+.032,rt=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,L),this.lickTongueMesh.scale.set(.88*rt,1.08*rt,1)}else this.lickTongueMesh.visible=!1;this.noseMesh&&(this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014);const xn=Ct(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(xn>.015){this.headsetGroup.visible=!0;const L=Math.min(1,xn),rt=(1-L)*.42,yt=wt(.84,1,L)+Math.max(0,xn-1)*.14;this.headsetGroup.position.set(0,rt,0),this.headsetGroup.scale.setScalar(yt);const ne=.5+.5*Math.sin(e*2.3+this.excite*2),he=.88+.12*Math.sin(e*5.2)+this.excite*.16,me=Ct(wt(.83,.24,ne*.58)*he,0,1),Ge=Ct(wt(.96,.95,ne*.58)*he,0,1),vi=Ct(wt(.24,.92,ne*.58)*he,0,1);this.headsetLedMat.color.setRGB(me,Ge,vi);const Fi=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*Fi,.97*Fi,.82*Fi)}else this.headsetGroup.visible=!1;const Mn=this.powerSave&&this.peekEdge!=="none",Ii=Mn?this.sGazeX.x:this.sGazeX.step(Ke,t),ys=Mn?this.sGazeY.x:this.sGazeY.step(Je,t),di=.12*this.excite*(1-W)+.16*K+.14*p*(.4+.6*this.peekHover)-(C?.15:0)-.56*W-.22*m-.28*_-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,Cn=this.sEars.step(di,t),_s=G&&G.kind==="ear"?Math.sin(J*Math.PI*2)*.22:0,Fs=this.currentContour.earShape==="floppy";for(const L of this.ears){const rt=G&&G.kind==="ear"&&G.side===L.s?_s:0,yt=L.s<0?this.groomEarPressL:this.groomEarPressR,ne=W*.56+m*.16+yt*.52;Fs?(L.group.rotation.z=-L.s*(L.tilt-ne*.25-Cn*.24+rt*.75),L.group.rotation.x=-.02+W*.08+K*.06,L.group.rotation.y=this.species==="dog"?-L.s*.5:0,L.group.position.set(L.s*(this.earMountX+W*.03),this.earMountY-W*.02-yt*.02,.15)):(L.group.rotation.z=-L.s*(L.tilt+ne-Cn*.28+rt),L.group.rotation.x=-.06-W*.14-this.yawnAmt*.16+K*.1,L.group.position.set(L.s*(this.earMountX+W*.06+m*.02),this.earMountY-W*.045-yt*.035,-.015))}(B||h||M||y)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let $i=0;if(this.powerSave&&this.peekEdge!=="none")this.nextBlink=e+3;else if(e>=this.nextBlink){const L=e-this.nextBlink;L<.14?$i=Math.sin(L/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}G&&G.kind==="slowBlink"&&($i=Math.max($i,Math.sin(J*Math.PI)));const b=this.dozeLidClose,O=Math.min(1,this.yawnAmt*1.45),Q=Math.min(1,this.stretchAmt*1.25),X=Math.min(.85,this.groomAmt*.95),q=M||_>.05,ht=this.sleepAmt>.45||this.privacyClose>.45,Lt=!ht&&!q&&(O>.48||Q>.52||this.chinAmt>.36&&$i<.3),Mt=!ht&&!q&&!Lt&&(this.squintAmt>.38||X>.48)&&$i<.3,Tt=!ht&&!q&&!Lt&&!Mt&&$i>.58,Ot=!ht&&!Lt&&!Mt&&!Tt,re=this.currentContour.blushAlways?.38:0,ve=Math.max(re,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:C?.46:_>.15?.42*_:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(ve-this.blushMat.opacity)*Zt(8,t),this.blushMat.opacity<.004&&ve===0&&(this.blushMat.opacity=0);const Ut=this.blushMat.opacity>.004,Me=this.species==="dog",Qe=this.sleepAmt>.45&&this.gait.amt<.02;Qe?this.sleepVoiceArmed||(this.sleepVoiceArmed=!0,this.sleepVoiceUntil=e+4):(this.sleepVoiceArmed=!1,this.sleepVoiceUntil=-100);const Ae=Qe&&e<this.sleepVoiceUntil,Ue=this.idleAct===null&&this.feedAmt<.02&&this.huntAmt<.02&&this.gait.amt<.02;this.tickHappyCalls(e),this.quiet||(this.privacyMode||h||y||this.peekEdge!=="none"?(It.setPurrIntensity(0),It.setLoopVoice(null,0)):Me?(It.setPurrIntensity(0),Qe&&Ae?It.setLoopVoice(Mh("dog","sleep"),this.sleepAmt*.55):It.setLoopVoice(null,0)):(It.setLoopVoice(null,0),Qe?(It.setPurrIntensity(0),Ae?It.setLoopVoice(Mh("cat","sleep"),this.sleepAmt*.5):It.setLoopVoice(null,0)):this.chinAmt>.25?It.setPurrIntensity(this.chinAmt,"chin"):C?It.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?It.setPurrIntensity(this.kneadAmt*.72,"knead"):D>30&&Ue?It.setPurrIntensity(.4*Math.max(0,1-(D-30)/12),"idle"):It.setPurrIntensity(0)));const fi=this.currentPalette,kt=Math.max(K,m*.75,this.boopCrossEye*.65),mi=fi?.eyeCatchlight?1+kt*.2:Math.min(1.16,kt*1.25);for(const L of this.eyes)if(L.blush.visible=Ut,L.mesh.visible=Ot,L.closedArc.visible=ht||Tt,L.happyArc.visible=Lt,L.squintSlit.visible=Mt,Ot){const rt=_>.05?0:Math.max($i*.8,b*.86),yt=this.species==="dog",ne=this.currentContour.eyeScale,he=yt?1:this.currentContour.eyeAspect,me=(yt?.15:.156)*ne*(1+K*.06+m*.09+_*.05),Ge=Math.max(.018,(yt?.146:.136)*ne*he*(1+K*.09+m*.13+_*.08)*(1-rt)),vi=1-this.boopCrossEye*.26,Fi=this.currentContour.pupilScale*ne,Ji=this.currentContour.pupilShape;let Ni,Qi;if(Ji==="round"){const yn=(.076+K*.036+m*.03+this.excite*.006)*Fi*(1-W*.24)*vi;Ni=Ct(yn,.028,me-.016),Qi=Ct(yn,.028,Ge-.008)}else if(Ji==="slit")Ni=Ct((.03+K*.048+m*.04+this.excite*.004)*Fi*(1-W*.35)*vi,.016,me-.018),Qi=Ct((.104+K*.016+m*.018)*Fi*he*vi,.036,Ge-.006);else if(Ji==="dot"){const yn=(.04+K*.018+m*.016)*Fi*vi;Ni=Ct(yn,.018,me-.018),Qi=Ct(yn,.018,Ge-.008)}else Ni=Ct((.064+K*.048+m*.036+this.excite*.008)*Fi*(1-W*.32)*vi,.026,me-.018),Qi=Ct((.094+K*.02+m*.022)*Fi*he*(1-W*.08)*vi,.034,Ge-.008);const rn=Math.max(.02,me-Ni-.012),Oe=Math.max(.014,Ge-Qi-.008),ue=wt(Ii,-L.s*1,this.boopCrossEye),Be=wt(ys,-.5,this.boopCrossEye),Ie=Ct(ue*rn,-rn,rn),je=Ct(Be*Oe,-Oe,Oe);L.mat.uniforms.uScale.value.set(me/this.eyePatchRx,Ge/this.eyePatchRy),L.mat.uniforms.uTilt.value=yt?L.s*-.01:L.s*-(.06*(1-m*.8)+this.currentContour.eyeTilt),L.mat.uniforms.uPupilCenter.value.set(Ie/me,je/Ge),L.mat.uniforms.uPupilRad.value.set(Ni/me,Qi/Ge),L.mat.uniforms.uCross.value=_>.2?0:Math.max(W,this.tailGlanceAmt*.42),L.mat.uniforms.uCurious.value=Math.max(K,m*.55),L.mat.uniforms.uDizzy.value=_,L.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,L.mat.uniforms.uShineAmt.value=mi}let Ee=0,an=0;if(W>.08){const L=this.thumpPhase;this.thumpPhase+=t*2.55;const rt=Math.floor(this.thumpPhase),yt=this.thumpPhase-rt,ne=rt%4===3;ne||(Ee=yt<.58?Gt(0,.58,yt):yt<.72?1-((yt-.58)/.14)**2:0),an=Math.sin(this.thumpPhase*Math.PI*.5);const he=rt+.72;!ne&&this.isCross&&L<he&&this.thumpPhase>=he&&this.spawnSlamFx()}this.thumpLift+=(Ee-this.thumpLift)*Zt(38,t),this.thumpLash+=(an-this.thumpLash)*Zt(18,t);const gi=wt(1,2.5,this.excite)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*gi)%(Math.PI*200);const Xn=(1-.7*this.sleepAmt)*(1+.42*K)+(G&&G.kind==="tail"?1.35*pt:0),Ki=this.tmpTailAttached,Wi=this.tmpTailLoose,jt=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let L=0;L<this.tailRestPts.length;L++){const rt=L/(this.tailRestPts.length-1),yt=this.tailCurve.points[L].lerpVectors(this.tailRestPts[L],this.tailSleepPts[L],this.sleepAmt);this.tailRaiseAmt>.01&&(jt.copy(this.tailHappyPts[L]),jt.x+=Math.sin(this.tailPhase*1.9+L*.7)*.025*rt*this.tailRaiseAmt,yt.lerp(jt,this.tailRaiseAmt)),this.stretchAmt>.01&&(jt.copy(this.tailStretchPts[L]),jt.x+=Math.sin(e*18)*.05*rt*this.stretchAmt,yt.lerp(jt,this.stretchAmt)),m>.01&&(jt.copy(this.tailScruffPts[L]),jt.x+=this.scruffSwing*.48*rt*m,yt.lerp(jt,m)),this.tailRecoil>.01&&yt.lerp(this.tailRecoilPts[L],Math.min(1,this.tailRecoil)),W>.01&&(jt.copy(this.tailThumpPts[L]),jt.y+=this.thumpLift*1.02*rt**1.4,jt.x-=this.thumpLift*.18*rt**2,jt.z+=this.thumpLash*.34*rt**1.5,yt.lerp(jt,W)),yt.x+=Math.sin(this.tailPhase*1.5+L*.68)*.045*rt*Xn,yt.y+=Math.sin(this.tailPhase*1.25+L*.85)*.05*rt*rt*Xn,this.attachLocal(yt,Ki),Wi.copy(yt).add(this.catRoot.position),yt.lerpVectors(Ki,Wi,Gt(.1,.7,rt))}const li=this.tailFluffy?1.38:1,bi=p<.5&&this.species==="cat"&&this.stanceAmt<.35;this.tailLimb.fill.mesh.visible=bi;for(const L of this.tailLimb.caps)L.visible=bi;bi&&this.tailLimb.update((L,rt)=>this.tailCurve.getPoint(L,rt),L=>wt(.068,.044,L)*li*(1-.12*Math.sin(L*Math.PI))),this.headMount.updateMatrixWorld(!1);const ce=Gt(.05,.92,this.privacyClose)*te,ci=(L,rt)=>{const yt=this.privacyClose>.05&&p<.25,ne=!yt&&m>.14&&!this.privacyMode,he=!yt&&!ne&&p>.22,me=!yt&&!ne&&!he&&G!==null&&G.kind==="groom"&&(G.side<0&&rt||G.side>0&&!rt)&&this.groomAmt>.08,Ge=!yt&&!ne&&!he&&this.stretchAmt>.1,vi=!yt&&!ne&&!he&&this.kneadAmt>.1,Fi=!yt&&!ne&&!he&&this.huntAmt>.1,Ji=!yt&&!ne&&!he&&this.species!=="dog"&&this.bathUntil>e&&this.bathAmt>.7,Ni=!yt&&!ne&&!he&&!me&&!Ge&&!vi&&!Fi&&!Ji?1:0;L.tuckWeight+=(Ni-L.tuckWeight)*Zt(Ni?6.5:20,t);const Qi=this.sleepPose==="sprawl"?this.sleepAmt:0,rn=this.sleepPose==="side"?this.sleepAmt:0;this.tmpPawLocal.set(L.side*(.24+Qi*.12-rn*.05),.16-this.sleepAmt*.06+rn*.05,.54+Qi*.06-rn*.05);const Oe=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(yt){const ue=this.currentContour.eyeSpacing,Be=this.currentContour.eyeOffsetY,Ie=L.side*.236*ue,je=.098-Be*.085,yn=this.surfaceZ(Ie,je)+.096,Ss=0;this.tmpV1.set(Ie-L.side*Ss*.35,je+Ss,yn+Ss*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.lerp(this.tmpV1,Zt(20,t)),L.spring.x.copy(L.pos),L.spring.v.set(0,0,0),L.last.copy(L.pos);return}if(ne){const ue=Vt*.045+Math.sin(e*5.2+L.side*.7)*.02,Be=Math.abs(Vt)*.016+Math.cos(e*4.6+L.side)*.012;this.tmpPawLocal.set(L.side*.31+ue,.46-m*.06+Be,.6);const Ie=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(Ie,t)),L.last.copy(L.pos);return}if(he){const ue=this.peekVisualEdge==="left"?L.side<0:L.side>0,Be=Math.sin(e*2.4+(ue?0:Math.PI))*.008,Ie=nt+(ue?.64:-.55)+Be,je=j+.34,yn=this.frustumEdgeX(ft,Ie,je);this.tmpV1.set(yn+k*.055,Ie,je),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(Ji){const ue=Math.sin(e*2.2+L.side*.7)*.004;this.tmpPawLocal.set(L.side*.34,.3+ue,.86);const Be=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(Be,t)),L.last.copy(L.pos);return}if(me&&G){const ue=L.side;if(J<.44){const Be=J>.12?Math.sin((J-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(ue*.16,-.11+Be*.06,.56)}else{const Ie=Math.min(1.999,(J-.44)/.4*2)%1;if(Ie<.35){const je=Ie/.35;this.tmpV1.set(ue*wt(.16,.44,je),wt(-.1,.36,je),wt(.56,.38,je))}else{const je=(Ie-.35)/.65;this.tmpV1.set(ue*wt(.44,.24,je),wt(.36,-.06,je),wt(.38,.56,je))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(Ge){const ue=this.stretchAmt;this.tmpV1.set(this.homePos.x+L.side*(.28+ue*.26),.18+(1-ue)*.06,this.homePos.z+.54+ue*.62),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(vi){const ue=this.kneadPhase+(rt?0:Math.PI),Be=Math.max(0,Math.sin(ue)),Ie=Math.max(0,-Math.sin(ue));this.tmpV1.set(this.homePos.x+L.side*.3,.19+Be*.14-Ie*.03,this.homePos.z+.86),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(Fi){const ue=Math.sin(this.huntPhase)*(this.huntPropKind==="ball"?.34:.4),Be=.94*this.catRoot.scale.x,Ie=this.huntPounce*(rt?ue<0?1:.35:ue>0?1:.35);this.tmpV1.set(ue*this.huntAmt+L.side*.14,.16+Ie*.2,this.homePos.z+Be-.2+Ie*.22),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(ut>.12){const ue=Le+(rt?Math.PI:0),Be=Math.max(0,Math.sin(ue))*ut,Ie=Math.cos(ue)*ut;this.tmpPawLocal.set(L.side*.28,.1+Be*.12,.52+Ie*.16);const je=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(je,t)),L.last.copy(L.pos);return}L.pos.copy(L.spring.step(Oe,t)),L.last.copy(L.pos)};ci(this.paws.L,!0),ci(this.paws.R,!1);const ke=m*te,Dn=this.species!=="dog"?this.stanceAmt<.35:p>.02;for(const L of this.arms){L.limb.fill.mesh.visible=Dn;for(const Oe of L.limb.caps)Oe.visible=Dn;L.paw.visible=Dn;const rt=L.s<0?this.paws.L:this.paws.R;this.attachLocal(L.shoulderLocal,L.shoulder),L.hand.copy(rt.pos);const yt=rt.tuckWeight,ne=L.shoulder.distanceTo(L.hand),he=(1-yt*.85)*(1-ke*.86),me=wt(.24,.06,Ct((ne-.85)/.85,0,1))*(1-yt*.65)*(1-ke*.85)*te;if(this.tmpArmOff.set(L.s*wt(.14*he,.2,ce)*te,((-.06-.05*ke)*(1-ce)-.04*ce)*te+me*.32*(1-ce),wt(wt(.18,.02,yt)*(1-ke*.65)+.05*ke,.14,ce)*te),L.c1.copy(L.shoulder).lerp(L.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(L.s*wt(.05*(1-yt)*(1-ke*.85),.1,ce)*te,(me*.85-.02*ke)*(1-ce)*te-.07*ce*te,wt(wt(.12,.02,yt)*(1-ke*.65)+.03*ke,.06,ce)*te),L.c2.copy(L.shoulder).lerp(L.hand,.72).add(this.tmpArmOff),p>.004){const Oe=this.frustumEdgeX(ft,L.hand.y,L.hand.z);this.tmpPeekC1.set(Oe+ft*.34,L.hand.y,L.hand.z-.02),this.tmpPeekC2.set(Oe+ft*.12,L.hand.y,L.hand.z),L.c1.lerp(this.tmpPeekC1,p),L.c2.lerp(this.tmpPeekC2,p)}const Ge=L.hand.x+L.s*.015*ce,vi=L.hand.y-.055*ce,Fi=L.hand.z-.025*ce;L.limb.update((Oe,ue)=>{const Be=1-Oe,Ie=Be*Be,je=Oe*Oe;ue.set(Ie*Be*L.shoulder.x+3*Ie*Oe*L.c1.x+3*Be*je*L.c2.x+je*Oe*Ge,Ie*Be*L.shoulder.y+3*Ie*Oe*L.c1.y+3*Be*je*L.c2.y+je*Oe*vi,Ie*Be*L.shoulder.z+3*Ie*Oe*L.c1.z+3*Be*je*L.c2.z+je*Oe*Fi)},Oe=>wt(.118,wt(.082,.094,p),Gt(0,.88,Oe))*wt(1,.76,yt*(1-Oe*.4))*wt(1,.88,ke*(1-Oe*.35))*wt(1,.96,p));const Ji=wt(1,.94,yt);L.paw.position.set(L.hand.x,L.hand.y-.01*te*(1-ce)+.028*ce,L.hand.z+.014*te*(1-ce)+.024*ce),L.paw.scale.set(wt(wt(wt(.126,.114,ke),.102,p),.168,ce)*Ji,wt(wt(wt(.08,.094,ke),.142,p),.084,ce)*Ji,wt(wt(.118,.112,ke),.158,ce)*Ji);const Ni=ke*.64,Qi=Math.atan2(L.hand.x-L.c2.x,Math.max(.1,L.hand.z-L.c2.z))*.42*te*(1-ke*.65),rn=p>.01?ft*Math.PI*.5*p:gt*.72*ke;ce>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(Ni,Qi,rn)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-L.s*.14,Math.PI+L.s*.22)),L.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,ce)):L.paw.rotation.set(Ni,Qi,rn)}this.updateScreenEffects(t,e,W,_)}ensureFootprints(){if(this.footprintGroup)return;const t=new Re;t.name="footprints",this.scene.add(t),this.footprintGroup=t;const e=Ch(),i=new jn(.22,.26),n=this.lowFx?64:128;for(let a=0;a<n;a++){const r=new qt({map:e,transparent:!0,opacity:0,depthWrite:!1}),o=new At(i,r);o.visible=!1,o.renderOrder=2,t.add(o),this.footprintPool.push({mesh:o,age:0,life:3,active:!1})}}spawnFootprint(t){if(this.privacyMode)return;if(t.updateWorldMatrix(!0,!1),this.tmpFootprint.setFromMatrixPosition(t.matrixWorld),this.onFootprint){this.emitFootprintStamp();return}if(this.ensureFootprints(),!this.footprintPool.length)return;const e=this.footprintPool[this.footprintCursor];this.footprintCursor=(this.footprintCursor+1)%this.footprintPool.length;const i=this.catRoot.rotation.y+(Math.random()-.5)*.14,n=.9+Math.random()*.18;e.mesh.position.set(this.tmpFootprint.x,this.catRoot.position.y+.012,this.tmpFootprint.z),e.mesh.rotation.order="YXZ",e.mesh.rotation.set(-Math.PI/2,i,Math.PI),e.mesh.scale.set(n,n,1),e.mesh.visible=!0,e.mesh.material.opacity=.58,e.age=0,e.life=3,e.active=!0}emitFootprintStamp(){const t=this.onFootprint;if(!t)return;const e=this.canvas.getBoundingClientRect();if(e.width<2||e.height<2)return;this.camera.updateMatrixWorld(!1);const i=this.tmpFootprint.clone().project(this.camera);if(!Number.isFinite(i.x)||!Number.isFinite(i.y)||i.z<-1||i.z>1)return;const n=e.left+(i.x*.5+.5)*e.width,a=e.top+(-i.y*.5+.5)*e.height,r=this.tmpFootprintRight.set(1,0,0).applyQuaternion(this.catRoot.quaternion),o=this.tmpFootprintForward.set(0,0,1).applyQuaternion(this.catRoot.quaternion),l=this.tmpFootprint.clone().addScaledVector(r,.22).project(this.camera),c=this.tmpFootprint.clone().addScaledVector(o,.26).project(this.camera),u=e.width*.5,h=e.height*.5,d=Math.hypot((l.x-i.x)*u,-(l.y-i.y)*h),f=(c.x-i.x)*u,p=-(c.y-i.y)*h,x=Math.hypot(f,p);if(!Number.isFinite(d)||!Number.isFinite(x))return;const m=Ct(d,8,64),g=Ct(x,8,64),y=Math.atan2(p,f)+Math.PI/2+(Math.random()-.5)*.14,_=this.footprintTextureUrl??Ch().image.toDataURL("image/png");this.footprintTextureUrl=_,t({x:n,y:a,angle:y,width:m,height:g,textureUrl:_})}updateFootprints(t){for(const e of this.footprintPool){if(!e.active)continue;e.age+=t;const i=e.age/e.life;if(i>=1){e.active=!1,e.mesh.visible=!1;continue}e.mesh.material.opacity=.58*(1-Gt(.18,1,i))}}applyCatStance(t,e,i,n){const a=this.species==="cat"&&i>.02&&n<.05?1:0;a===0?this.stanceAmt=0:this.stanceAmt+=(1-this.stanceAmt)*Zt(7,t),this.stanceAmt<.001&&(this.stanceAmt=0);const r=this.stanceAmt;if(this.stanceHeadDrop=this.species==="cat"?r*-.28:-.12,!this.catQuadGroup){if(a===0)return;this.buildCatQuadBody()}const o=this.catQuadGroup;if(!o)return;const l=r>.002;if(o.visible=l,l){o.position.y=wt(-.16,0,r)+Math.abs(Math.sin(e*2))*.022*r,o.scale.setScalar(wt(.94,1,r)),o.rotation.z=Math.sin(e)*.035*r,o.rotation.x=Math.sin(e*2)*.018*r;const u=this.catQuadTailPivot;u&&(u.rotation.y=Math.sin(e*.5)*.2*r,u.rotation.x=Math.sin(e*.5)*.2*r+Math.sin(e)*.035*r,u.rotation.z=Math.sin(e*.5+.6)*.08*r);for(const h of this.catQuadLegs){const d=h.front?h.side<0?3*Math.PI/2:Math.PI/2:h.side<0?0:Math.PI,f=h.front&&h.side<0||!h.front&&h.side>0?0:Math.PI,p=Gt(1.9,3.2,this.gait.speed),x=Math.atan2(Math.sin(f-d),Math.cos(f-d)),m=e+d+x*p,g=Math.sin(m),y=Math.cos(m)*wt(.72,.95,p)*r,_=Math.max(0,-g)*wt(.72,1,p)*r;h.pivot.rotation.x=-y,h.paw.rotation.x=y,h.pivot.position.y=h.baseY-h.thighLen*(1-Math.cos(y))+_*wt(.2,.3,p),r>.55&&i>.12?(h.lastLift!==void 0&&h.lastLift>.15&&_<=.02&&this.spawnFootprint(h.paw),h.lastLift=_):h.lastLift=void 0}}const c=l;for(const u of this.catQuadHits){const h=this.petMeshes.indexOf(u);c?h<0&&this.petMeshes.push(u):h>=0&&this.petMeshes.splice(h,1)}}applyDogPose(t,e,i,n){if(this.species!=="dog"||!this.dogBodyGroup){this.dogSitAmt=0,this.dogBarkAmt=0,this.dogWagAmt=0,this.dogSniffAmt=0,this.dogHeadDrop=0,this.dogHeadPitch=0,this.dogBellyUpAmt=0,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogTailLift=0,this.bodyMesh.position.set(0,0,0),this.bodyMesh.rotation.set(0,0,0);return}const a=this.elapsed,r=a<this.dogBarkUntil?1:0;this.dogBarkAmt+=(r-this.dogBarkAmt)*Zt(r>this.dogBarkAmt?22:7,t);const o=a<this.dogWagUntil?1:0;this.dogWagAmt+=(o-this.dogWagAmt)*Zt(o>this.dogWagAmt?10:4,t);const l=a<this.dogSniffUntil?1:0;this.dogSniffAmt+=(l-this.dogSniffAmt)*Zt(l>this.dogSniffAmt?8:5,t),this.dogSitAmt+=(this.dogSitTarget-this.dogSitAmt)*Zt(6,t);const c=this.dogBarkAmt,u=this.dogWagAmt,h=this.dogSniffAmt,d=this.dogSitAmt,f=this.sleepAmt,p=Math.max(n,f*.9),x=i,m=Ct((a-this.dogRollStart)/this.dogRollDur,0,1),g=Ct((a-this.dogShakeStart)/this.dogShakeDur,0,1),y=m<1?Math.sin(m*Math.PI):0,_=g<1?Math.sin(g*Math.PI):0,M=a<this.dogBellyUpUntil?1:this.dogBellyUpTarget;this.dogBellyUpAmt+=(M-this.dogBellyUpAmt)*Zt(6,t);const A=this.dogBellyUpAmt,E=m<1?Math.PI*2*Gt(0,1,m):0,v=1.3*A-E,w=Math.sin(a*42)*.12*_,I=Ct(A+y,0,1);if(this.dogWagPhase+=t*(2+u*7.5+c*4+x*3+d*2.5),this.dogTailPivot){const Qt=.16+u*.55+c*.3+x*.3+d*.35,Bt=this.dogTraits.tailStyle==="curl",fe=Bt?1:-1,xe=d*(Bt?2.05:.34)*fe,se=d*(Bt?.38:.08)*fe,Xe=Math.sin(this.dogWagPhase);this.dogTailPivot.rotation.y=Xe*Qt+xe,this.dogTailPivot.rotation.z=Math.sin(this.dogWagPhase*.5)*.1*Qt+se;const Se=Bt?0:.42*x+.22*x*x;this.dogTailLift+=(Se-this.dogTailLift)*Zt(Se>this.dogTailLift?8:5,t);const Ze=d*(Bt?.1:-.22);if(this.dogTailPivot.rotation.x=this.dogTailLift+Ze+Xe*.14*Qt*(1-d),f>.001){const Pe=this.dogTraits.tailStyle==="curl"?1:-1,pi=f*(this.sleepPose==="side"?1.25:this.sleepPose==="sprawl"?.45:.95)*Pe,$e=f*(Bt?.12:-.18);this.dogTailPivot.rotation.y=wt(this.dogTailPivot.rotation.y,pi,f),this.dogTailPivot.rotation.x=wt(this.dogTailPivot.rotation.x,$e,f)}}const D=.95*this.dogTraits.bodyHeight*.97*(1-this.dogTraits.legLength),U=p*.34+D,F=c*Math.abs(Math.sin(a*16))*.03+x*Math.abs(Math.sin(e*2))*.02,N=-.74*d,C=.95*this.dogTraits.bodyHeight,V=.27,$=Math.cos(N),B=Math.sin(N),K=C-(C*$-V*B),W=V-(C*B+V*$),G=.55*this.dogTraits.bodyHeight,J=Math.cos(v),pt=Math.sin(v),Ht=Math.cos(w),Z=Math.sin(w);this.dogBodyGroup.position.set(G*pt*Ht,-U+F+K+G*(1-J),W-G*pt*Z),this.dogBodyGroup.rotation.x=N-p*.1-c*.04*Math.sin(a*16),this.dogBodyGroup.rotation.y=w,this.dogBodyGroup.rotation.z=v,this.bodyMesh.position.set(G*pt*Ht,G-U+F-G*J,-G*pt*Z),this.bodyMesh.rotation.set(0,w,v,"YXZ");const vt=p*.5;for(const Qt of this.dogLegs){const Bt=e+(Qt.front&&Qt.side<0||!Qt.front&&Qt.side>0?0:Math.PI),fe=Math.cos(Bt),xe=Math.sin(Bt),se=fe*.55*x,Xe=Math.max(0,xe)*.65*x;let Se=Qt.front?-se:se;Se+=Qt.front?-N-.4*p:.72*d-1.2*p,Se+=.45*I,Qt.pivot.rotation.x=Se;let Ze=1-.58*p;Ze*=1-.52*d*(Qt.front?0:1),Ze*=1-.35*I,Qt.pivot.scale.y=Ze,Qt.pivot.position.y=Qt.baseY-vt+Xe*.1*(1-p)+(Qt.front?0:.1*d),Qt.pivot.position.x=Qt.side*(Qt.front?.225:.245)*(1+p*.08),x>.12&&d<.08&&p<.08&&I<.08?(Qt.lastCos!==void 0&&Qt.lastCos<0&&fe>=0&&xe<-.2&&this.spawnFootprint(Qt.paw),Qt.lastCos=fe):Qt.lastCos=void 0}const St=-U+F-h*.06+c*.02;this.dogHeadDrop+=(St-this.dogHeadDrop)*Zt(14,t);const Ft=f*.24,bt=-d*.1-p*.26-c*.22+h*.38+Ft;this.dogHeadPitch+=(bt-this.dogHeadPitch)*Zt(12,t);const Wt=G-Nn;this.dogHeadOffX=Wt*pt*Ht,this.dogHeadOffY=Wt*(1-J),this.dogHeadOffZ=-Wt*pt*Z,this.dogHeadYaw=w,this.dogHeadRoll=v}updateCatNeck(){const t=this.catNeckMesh,e=this.catQuadGroup;if(!t||!e||this.species!=="cat"||!e.visible||this.stanceAmt<.02)return;e.updateMatrix();const i=this.tmpV1.set(0,1.18,.34).applyMatrix4(e.matrix),n=this.tmpV2.set(0,-.2,.02).applyQuaternion(this.headMount.quaternion).add(this.headMount.position),a=this.tmpV3.subVectors(n,i),r=a.length();if(r<1e-4)return;const o=this.tmpV4.addVectors(i,n).multiplyScalar(.5);t.position.copy(o).applyMatrix4(this.tmpMat4.copy(e.matrix).invert()),a.normalize(),this.tmpNeckQuat.setFromUnitVectors(this.tmpV4.set(0,0,1),a),t.quaternion.copy(e.quaternion).invert().multiply(this.tmpNeckQuat);const l=.165+.015*this.stanceAmt;t.scale.set(l,l*1.12,Math.max(.24,r*.72))}updateDogNeck(){const t=this.dogNeckMesh,e=this.dogBodyGroup;if(!t||!e||this.species!=="dog")return;e.updateMatrix();const i=this.tmpV1.set(0,.95*this.dogTraits.bodyHeight,.27).applyMatrix4(e.matrix),n=this.tmpV2.set(0,-.2,-.08).applyQuaternion(this.headMount.quaternion).add(this.headMount.position),a=this.tmpV3.subVectors(n,i),r=a.length();if(r<1e-4)return;const o=this.tmpV4.addVectors(i,n).multiplyScalar(.5);t.position.copy(o).applyMatrix4(this.tmpMat4.copy(e.matrix).invert()),a.normalize(),this.tmpNeckQuat.setFromUnitVectors(this.tmpV4.set(0,0,1),a),t.quaternion.copy(e.quaternion).invert().multiply(this.tmpNeckQuat);const l=.132+.024*this.dogTraits.bodyHeight;t.scale.set(l,l*1.04,Math.max(.2,r*.62))}updateScreenEffects(t,e,i,n){if(i>.25){this.angerSprite.visible=!0;const a=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*a*Gt(.25,.65,i))}else this.angerSprite.visible=!1;if(n>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const a=Gt(.08,.35,n);for(let r=0;r<this.dizzyStars.length;r++){const o=this.dizzyStars[r],l=this.dizzyStarPhase+r*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const u=(.175+c*.065)*(.65+.35*a);o.scale.setScalar(u),o.material.opacity=a*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+r}}else for(const a of this.dizzyStars)a.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const a=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",a,new T(.08,.36,0),.22,2.3)}this.updateNameplates(),this.updateFootprints(t),this.updateTransientFx(t,e)}updateNameplates(){const t=this.peekEdge!=="none"||this.privacyMode;if(this.ownNameplate&&(this.ownNameplate.visible=!t&&this.ownName.length>0,this.ownNameplate.visible)){this.headMount.updateWorldMatrix(!0,!1);const e=this.tmpFxPos.set(0,this.nameplateAnchorY,.02).applyMatrix4(this.headMount.matrixWorld);this.placeNameplate(this.ownNameplate,e),this.ownNameplate.material.opacity=1}}updateTransientFx(t,e){for(let i=this.fxList.length-1;i>=0;i--){const n=this.fxList[i],a=(e-n.t0)/n.dur;if(a>=1){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(n.sprite.position.addScaledVector(n.vel,t),n.kind==="z"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*2.2)*.08+a*.14;const r=n.size*(.65+.65*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=Gt(0,.18,a)*(1-Gt(.62,1,a))}else if(n.kind==="heart"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*2.8)*.09;const r=Gt(0,.18,a),o=n.size*(.65+.45*r)*(1-a*.15);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r*(1-Gt(.66,1,a))}else if(n.kind==="note"){n.sprite.position.x=n.baseX+Math.sin(a*Math.PI*3.2)*.1;const r=Gt(0,.15,a),o=n.size*(.7+.4*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r*(1-Gt(.6,1,a))}else if(n.kind==="sparkle"){const r=Math.sin(a*Math.PI),o=n.size*(.45+.75*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r}else if(n.kind==="sneeze"){n.vel.multiplyScalar(1-Zt(3.5,t));const r=n.size*(.6+.8*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=(1-a)*.9}else if(n.kind==="bang"){const r=n.size*(.55+.65*Gt(0,.4,a));n.sprite.scale.set(r,r,1),n.sprite.material.opacity=1-Gt(.35,1,a)}else if(n.kind==="clash"){const r=Math.sin(a*Math.PI),o=n.size*(.65+.55*r);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=Ct(r*1.4,0,1)}else if(n.kind==="sweat"){n.vel.y-=1.6*t;const r=n.size*(.7+.35*(1-a));n.sprite.scale.set(r,r,1),n.sprite.material.opacity=1-Gt(.55,1,a)}else if(n.kind==="bubble"){n.sprite.position.x=n.baseX+Math.sin(a*3.2)*.05;const r=a>.8?1+(a-.8)*3:1,o=n.size*r;n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a>.85?1-Gt(.85,1,a):.85}else if(n.kind==="rainbowBubble"){const r=n.baseX*3.1+n.t0*1.7;n.sprite.position.x=n.baseX+Math.sin(a*5.2+r)*.06;const o=Gt(0,.14,a),l=a>.82?1+(a-.82)*2.8:1,c=n.size*(.75+.35*o)*l;n.sprite.scale.set(c,c,1),n.sprite.material.opacity=o*(a>.82?1-Gt(.82,1,a):.92)}else if(n.kind==="waterDrop"){n.vel.y-=2.6*t;const r=n.size*(.9+.25*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=.85*(1-Gt(.65,1,a))}else{n.vel.multiplyScalar(1-Zt(3.2,t));const r=n.size*(.8+.9*a);n.sprite.scale.set(r,r,1),n.sprite.material.opacity=(1-a)*.85}}}}const Xx={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class Dh{engine;canvas;species="cat";fleeTimer=null;constructor(t,e,i=!1,n){this.canvas=t,this.engine=new Wx(t,{embedded:!0,quiet:i,onFootprint:n}),this.engine.setIdlePacingEnabled(!1),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1),this.engine.setDprCap(t?1:1.5),this.engine.setLowFx(t),this.engine.setPowerSave(t)}setTravel(t){this.engine.setTravel(t)}setFacing(t){this.engine.setRoamFacing(t)}setExitTurn(t){this.engine.setExitTurn(t)}setGait(t,e=1.6){this.engine.setGait(t,e)}wakeIfAsleep(){this.engine.getSleepStatus().asleep&&this.engine.triggerWakeDemo()}getSleepStatus(){return this.engine.getSleepStatus()}setOwnName(t){this.engine.setOwnName(t)}applySpecies(t,e=Vo,i=ed){this.species=t,this.engine.setSpecies(t);const n=Wo(i),a=cc[n]??cc.cream,o={...t==="dog"?a:id[e],...hd[t]},l=nd(o);this.engine.setCatSkin(l),t==="dog"&&this.engine.setDogTraits(a.dog),this.engine.setMuzzle(t==="dog"?1:0)}setFpsCap(t){this.engine.setFpsCap(t)}setShadow(t){this.engine.setShadowEnabled(t)}setEyeTrack(t){this.engine.setEyesFollowCursor(t)}setTemperament(t){t==="gentle"?this.engine.setEdgeFlickGap(60,120):t==="lively"?this.engine.setEdgeFlickGap(20,50):this.engine.setEdgeFlickGap(40,90)}play(t){this.engine.cancelIdleAct(),t!=="walk"&&t!=="run"&&t!=="lie"&&t!=="travel"&&(this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0)),t!=="hunt"&&t!=="ball"&&t!=="chew"&&t!=="eat"&&t!=="drink"&&this.engine.endPropDemos(),t!=="sit"&&this.engine.setDogSit(0);const e=this.species==="dog";switch(t){case"groom":e?this.engine.triggerWagDemo():this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerScratchDemo();return;case"eat":this.engine.triggerEatFishDemo();return;case"drink":this.engine.triggerDrinkDemo();return;case"hunt":e?this.engine.triggerBarkDemo():this.engine.triggerHuntDemo();return;case"ball":this.engine.triggerBallDemo();return;case"chew":this.engine.triggerChewDemo();return;case"sing":this.engine.triggerSingDemo();return;case"dance":this.engine.triggerDanceDemo();return;case"stretch":this.engine.triggerStretchDemo();return;case"knead":e?this.engine.triggerSniffDemo():this.engine.triggerKneadDemo();return;case"bark":e?this.engine.triggerBarkDemo():this.engine.triggerGreetDemo(1.6);return;case"wag":this.engine.triggerWagDemo();return;case"sniff":this.engine.triggerSniffDemo();return;case"bellyUp":e?this.engine.triggerBellyUp():this.engine.triggerWakeDemo();return;case"roll":e?this.engine.triggerRoll():this.engine.triggerWakeDemo();return;case"shake":e?this.engine.triggerShake():this.engine.triggerWakeDemo();return;case"travel":this.engine.setTravel(1),this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"sit":this.engine.triggerWakeDemo(),e&&this.engine.setDogSit(1);return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){this.engine.setGait(0),this.engine.setProne(0);const e=this.species==="dog";switch(t){case"happy":e?this.engine.triggerWagDemo():this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":e?(this.engine.setDogSit(0),this.engine.triggerBarkDemo()):this.engine.triggerCrossDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:Xx[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}hitTestRegion(t,e){return this.engine.hitTestRegionAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(t=1){this.species==="dog"?this.engine.triggerWagDemo(2*t):this.engine.applyRemotePet("head")}headTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerHappyDemo(1.8*t)}headDoubleTap(t=1){this.species==="dog"?this.engine.triggerBarkDemo(1.5*t):this.engine.triggerScruffDemo(2.2*t)}petChin(t=1){this.species==="dog"?this.engine.triggerSniffDemo(2.2*t):this.engine.applyRemotePet("chin")}bodyTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerGroomDemo()}bellyTap(t=1){this.species==="dog"?this.engine.triggerBellyUp(2.2*t):this.engine.triggerCrossDemo()}tailTap(t=1){this.species==="dog"?this.petHead(t):this.engine.applyRemoteTap("tail")}bodyDoubleTap(t=1){this.species==="dog"?this.engine.triggerRoll(1.6*t):this.flee()}shake(){this.species==="dog"?this.engine.triggerShake():this.engine.triggerWakeDemo()}entranceGreet(){this.engine.triggerGreetDemo()}get petSpecies(){return this.species}voice(t,e=.4){this.engine.playMoodVoice(t,e)}exitGreet(){this.engine.exitGreet()}feed(){this.engine.triggerFeedDemo()}bath(){this.engine.triggerBathDemo()}petStroke(){this.species==="dog"?this.engine.triggerWagDemo(1.6):this.engine.applyRemotePet("head")}flee(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.setProne(0),this.engine.setGait(1,3.4),this.fleeTimer=window.setTimeout(()=>{this.fleeTimer=null,this.engine.setGait(0),this.engine.triggerDizzyDemo(.8)},1200)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}resetIdlePose(){this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0),this.engine.setDogSit(0),this.engine.triggerWakeDemo()}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}const Yx=8e3;class qx{timer=null;disposed=!1;lastSnapshot={friends:[],onlineCount:0};listeners=new Set;collect;constructor(t){this.collect=t}subscribe(t){return this.listeners.add(t),t(this.lastSnapshot),()=>this.listeners.delete(t)}start(){this.timer!==null||this.disposed||(this.poll(),this.timer=window.setInterval(()=>{document.hidden||this.poll()},Yx))}stop(){this.disposed=!0,this.timer!==null&&(window.clearInterval(this.timer),this.timer=null),this.listeners.clear(),Oa("/pet/presence/leave",{},{blockOnAuth:!1}).catch(()=>{})}async poll(){if(this.disposed)return;const t=this.collect();if(t)try{await Oa("/pet/presence/report",t,{blockOnAuth:!1});const e=await zr("/pet/presence/friends",void 0,{blockOnAuth:!1});if(this.disposed)return;this.lastSnapshot=e;for(const i of this.listeners)i(e)}catch{}}get snapshot(){return this.lastSnapshot}}var Zx=Di("<span class=desk-pet-bubble-text>"),$x=Di("<div class=desk-pet-bubble><span class=desk-pet-bubble-emoji>");const Kx=3e3,[Jx,Ul]=ii([]);let Qx=0,ka=null;function Wu(){ka&&(clearInterval(ka),ka=null)}function jx(){Ul([]),Wu()}function ta(s,t,e,i,n){if(!e)return;const a=performance.now(),r=Math.max(500,n?.ttlMs??Kx);Ul(o=>{const l={id:++Qx,x:s,y:t,emoji:e,text:i,createdAt:a,ttlMs:r},c=[...o,l];return c.length>5&&c.splice(0,c.length-5),c}),ka||(ka=setInterval(()=>{const o=performance.now();Ul(l=>{const c=l.filter(u=>o-u.createdAt<u.ttlMs);return c.length===0&&Wu(),c})},300))}function tM(){return Yi(Hh,{get each(){return Jx()},children:s=>(()=>{var t=$x(),e=t.firstChild;return Te(e,()=>s.emoji),Te(t,Yi(dn,{get when(){return s.text},get children(){var i=Zx();return Te(i,()=>s.text),i}}),null),Un(i=>{var n=`${s.x}px`,a=`${s.y}px`,r=`${s.ttlMs}ms`;return n!==i.e&&cn(t,"left",i.e=n),a!==i.t&&cn(t,"top",i.t=a),r!==i.a&&cn(t,"animation-duration",i.a=r),i},{e:void 0,t:void 0,a:void 0}),t})()})}const eM={feed:"settings.deskPet.reminder.feed",nameFeed:"settings.deskPet.reminder.nameFeed",pet:"settings.deskPet.reminder.pet",tap:"settings.deskPet.reminder.tap",bath:"settings.deskPet.reminder.bath",invite:"settings.deskPet.reminder.invite",dock:"settings.deskPet.reminder.dock",settings:"settings.deskPet.reminder.settings",sing:"settings.deskPet.reminder.sing",dance:"settings.deskPet.reminder.dance",command:"settings.deskPet.reminder.command"},iM=[{id:"feed",emoji:"🍖",weight:3,available:s=>s.pointerInteract},{id:"nameFeed",emoji:"🐾",weight:2,available:s=>s.hasName},{id:"pet",emoji:"🤍",weight:2,available:s=>s.pointerInteract&&s.touchPet},{id:"tap",emoji:"👆",weight:2,available:s=>s.pointerInteract},{id:"bath",emoji:"🛁",weight:2,available:s=>s.pointerInteract},{id:"invite",emoji:"🐕",weight:1.5,available:s=>s.pointerInteract&&s.showFriends},{id:"dock",emoji:"📌",weight:1.5,available:s=>s.edgeDock&&!s.lockPosition},{id:"settings",emoji:"⚙️",weight:1,available:()=>!0},{id:"sing",emoji:"🎤",weight:2,available:s=>s.hasName},{id:"dance",emoji:"💃",weight:2,available:s=>s.hasName},{id:"command",emoji:"🐾",weight:1.5,available:s=>s.hasName}];function nM(s,t=Math.random,e=null){const i=iM.filter(o=>o.weight>0&&o.available(s));if(i.length===0)return null;const n=i.filter(o=>o.id!==e),a=n.length>0?n:i;let r=t()*a.reduce((o,l)=>o+l.weight,0);for(const o of a)if(r-=o.weight,r<=0)return o;return a[a.length-1]}async function sM(s){await Oa("/pet/social/invite",{toHandle:s},{blockOnAuth:!1})}async function Lh(s,t){await Oa("/pet/social/respond",{fromHandle:s,accept:t},{blockOnAuth:!1})}async function aM(){await Oa("/pet/social/stop",{},{blockOnAuth:!1})}async function rM(){return zr("/pet/social/poll",void 0,{blockOnAuth:!1})}var oM=Di("<div class=desk-pet-footprints aria-hidden=true>"),lM=Di("<div class=desk-pet-fallback role=img>🐾"),cM=Di("<div class=desk-pet><canvas class=desk-pet-canvas>"),hM=Di("<div class=desk-pet-guest><canvas class=desk-pet-canvas>"),uM=Di("<div class=desk-pet-social-backdrop>"),dM=Di("<div class=desk-pet-social-note>"),fM=Di("<div class=desk-pet-social-list>"),pM=Di('<div class="desk-pet-social-note warn">'),mM=Di("<div class=desk-pet-social role=dialog><div class=desk-pet-social-head><span class=desk-pet-social-title></span><button type=button class=desk-pet-social-close>"),gM=Di('<div class=desk-pet-menu role=menu><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><div class=desk-pet-menu-sep role=separator></div><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class="desk-pet-menu-item danger"role=menuitem>'),vM=Di("<div class=desk-pet-social-empty>"),xM=Di("<div class=desk-pet-social-row><span class=desk-pet-social-dot aria-hidden=true></span><span class=desk-pet-social-name></span><span class=desk-pet-social-handle>#</span><span class=desk-pet-social-species></span><button type=button class=desk-pet-social-invite>"),MM=Di("<span class=desk-pet-social-hint>"),yM=Di("<div class=desk-pet-invite role=dialog><div class=desk-pet-invite-head><div class=desk-pet-invite-text><span class=desk-pet-social-handle>#</span><span class=desk-pet-invite-countdown></span></div><button type=button class=desk-pet-social-close></button></div><div class=desk-pet-invite-actions><button type=button class=desk-pet-social-invite></button><button type=button class=desk-pet-social-close>"),_M=Di("<button type=button class=desk-pet-social-invite>"),SM=Di("<div class=desk-pet-playbar role=status><span class=desk-pet-playbar-text></span><button type=button class=desk-pet-social-close>");const Ih=300,Go=6,Pr=40,wM=450,bM=300,AM=200,TM=8e3,EM=1e3,Fh=260,Nh=300,PM=42,RM=130,CM=55,Ho=1.6,DM=3.4,LM=320,IM=260,Aa=1600,Rr=1200,Uh=6e3,FM=2e3,NM=3,UM={cat:["hunt","ball","stretch","scratch","groom"],dog:["ball","chew","stretch","scratch"]},kh=["stretch","scratch"],kM=190,OM=260,BM=45e3;function Cr(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0}function Oh(s){return{daze:s.idleDazeMinutes,bored:s.idleBoredMinutes,wander:s.idleWanderMinutes,sleep:s.idleSleepMinutes}}function Bh(s){const t=Object.entries(s);let e=Math.random()*t.reduce((i,[,n])=>i+n,0);for(const[i,n]of t)if(e-=n,e<=0)return i;return t[t.length-1][0]}function zh(s,t){if(s.length===0)return t;const e=new Map(s.map(i=>[i.handle,i]));return t.map(i=>{const n=e.get(i.handle);return n&&n.name===i.name&&n.species===i.species?n:i})}function zM(s,t){const e={squint:1,happy:2,yawn:1};return s==="happy"?e.happy+=2:s==="bored"||s==="cry"?e.yawn+=2:s==="curious"&&(e.squint+=2),t==="gentle"?(e.squint+=2,e.yawn=Math.max(.2,e.yawn-.5)):t==="lively"&&(e.happy+=2,e.yawn=Math.max(.2,e.yawn-.5)),e}function GM(s){return s==="gentle"?{cry:2,angry:.4,flee:.4}:s==="lively"?{cry:.4,angry:2,flee:2}:{cry:1,angry:1,flee:1}}function Gh(s){return s==="gentle"?1.2:s==="lively"?.8:1}function VM(s){let t,e,i,n,a=null,r=null,o=0,l=null,c=null,u="",h=null,d=null,f=null;const[p,x]=ii(null);let m=null,g=null,y=0,_="cat",M=!1,A=null,E=null,v=null,w=!0,I="",D=s.settings.scale,U=s.settings.visible;function F(P){if(P.placed)return{x:P.x,y:P.y};const H=Math.round(Fh*P.scale),tt=Math.round(Nh*P.scale);return{x:Math.max(0,window.innerWidth-H-P.x),y:Math.max(0,window.innerHeight-tt-P.y)}}const[N,C]=ii(F(s.settings)),[V,$]=ii(!1),[B,K]=ii(!1),[W,G]=ii(!1),[J,pt]=ii(!1),[Ht,Z]=ii(null),[vt,St]=ii(null),[Ft,bt]=ii(null),[Wt,Qt]=ii(!1),[Bt,fe]=ii(!1),[xe,se]=ii(!1),[Xe,Se]=ii(null),[Ze,Pe]=ii(!1),[pi,$e]=ii([]),[_i,Si]=ii(null),[Li,z]=ii([]),[wi,Ye]=ii([]),[te,ut]=ii(Date.now()),[Le,Nt]=ii(""),[Jt,R]=ii([]),[S,Y]=ii([]),[lt,st]=ii(!1),[gt,_t]=ii(""),[et,it]=ii("");let ft=0,k=0,nt=0,j=0,dt=!1,mt=0,xt=0,Xt=0,$t=null,ct=null,Vt=null,ee=!1,Rt=0,ie=null,be=null,Zi=0,ai=!1,we=1,ti=!0,Ke=null,Je=null,oi=!1,Hi=null,ni=!1,ki=null,Vi=null,Rn=0,xn=0,Mn=null;function Ii(){return{w:Math.round(Fh*s.settings.scale),h:Math.round(Nh*s.settings.scale)}}function ys(P,H){const{w:tt,h:ot}=Ii(),at=Math.max(0,window.innerWidth-tt),Et=Math.max(0,window.innerHeight-ot);return{x:Math.min(at,Math.max(0,P)),y:Math.min(Et,Math.max(0,H))}}function di(P){s.onChange({...s.settings,...P})}function Cn(){return Math.max(0,window.innerWidth-Ii().w)}function _s(){return Math.max(0,window.innerHeight-Ii().h)}function Fs(){const P=ys(N().x,N().y);return A==="left"?{x:0,y:P.y}:A==="right"?{x:Cn(),y:P.y}:P}function $i(P,H){return P>=H-.5?0:H}function b(P){Lt(),ie=P,h?.setGait(1,P.gaitSpeed),be===null&&(ai=!1,Zi=performance.now(),be=requestAnimationFrame(O))}function O(P){be=null;const H=ie;if(!H)return;const tt=Math.min(.05,Math.max(0,(P-Zi)/1e3));if(Zi=P,P<H.pauseUntil){be=requestAnimationFrame(O);return}H.paused&&(H.paused=!1,h?.setGait(1,H.gaitSpeed));const ot=Cn(),at=_s(),Et=N(),zt=H.targetX-Et.x,de=H.targetY-Et.y,oe=Math.hypot(zt,de),pe=H.speed*tt;if(oe<=Math.max(.5,pe)){C({x:Math.min(ot,Math.max(0,H.targetX)),y:Math.min(at,Math.max(0,H.targetY))}),ai=!0,Q(H,P);return}const ze=Math.min(ot,Math.max(0,Et.x+zt/oe*pe)),He=Math.min(at,Math.max(0,Et.y+de/oe*pe));C({x:ze,y:He}),ai=!0,Math.abs(zt)>.5&&h?.setFacing(zt>0?1:-1),be=requestAnimationFrame(O)}function Q(P,H){const tt=Cn(),ot=_s();h?.setGait(0),h?.setFacing(0),P.pauseUntil=H+LM,P.paused=!0,P.kind==="roam"?(we=$i(P.targetX,tt)===0?-1:1,P.targetX=we>0?tt:0,P.targetY=Math.min(ot,Math.max(0,N().y))):ti?(ti=!1,P.targetX=$i(P.targetX,tt),P.targetY=ot):(P.targetX=$i(P.targetX,tt),P.targetY=ot),be=requestAnimationFrame(O)}function X(P,H){if(P<=0){ht();return}if(A!==null)return;const tt=Cn(),ot=N();if(ie?.kind==="roam"){ie.speed=P,ie.gaitSpeed=H,ie.paused||h?.setGait(1,H);return}ot.x>=tt-.5?we=-1:ot.x<=.5&&(we=1),b({kind:"roam",speed:P,gaitSpeed:H,targetX:we>0?tt:0,targetY:ot.y,pauseUntil:0,paused:!1})}function q(){if(A!==null)return;const P=Cn(),H=N();ti=!0,b({kind:"travel",speed:CM,gaitSpeed:Ho,targetX:H.x<=P/2?P:0,targetY:_s(),pauseUntil:0,paused:!1})}function ht(){be!==null&&(cancelAnimationFrame(be),be=null);const P=ie;if(ie=null,P&&(h?.setGait(0),h?.setFacing(0),P.kind==="travel"&&h?.setTravel(0)),!ai)return;ai=!1;const H=N();di({x:H.x,y:H.y})}function Lt(){Ke!==null&&(cancelAnimationFrame(Ke),Ke=null)}function Mt(P,H){ht(),Lt();const tt=N(),ot=performance.now(),at=Et=>{const zt=Math.min(1,(Et-ot)/IM),de=zt*zt*(3-2*zt);if(C({x:tt.x+(P-tt.x)*de,y:tt.y+(H-tt.y)*de}),zt>=1){Ke=null;return}Ke=requestAnimationFrame(at)};Ke=requestAnimationFrame(at)}function Tt(){oi=!1,Je!==null&&(cancelAnimationFrame(Je),Je=null),fe(!1)}function Ot(P){if(!h)return;if(Tt(),A!==null){d?.start(),P?.();return}if(Cr()){h.play("sit"),d?.start(),h.entranceGreet(),P?.();return}const H=-Math.min(160,Math.max(70,N().y+40)),tt=.62,ot=performance.now();oi=!0,fe(!0),Z({scale:tt,dy:H}),h.setGait(1,Ho);const at=Et=>{if(Je=null,!oi)return;const zt=Math.min(1,(Et-ot)/Aa),de=zt*zt*(3-2*zt);if(Z({scale:tt+(1-tt)*de,dy:H*(1-de)}),zt<1){Je=requestAnimationFrame(at);return}re(P)};Je=requestAnimationFrame(at)}function re(P){oi&&(oi=!1,Je!==null&&(cancelAnimationFrame(Je),Je=null),Z(null),fe(!1),h?.setGait(0),h?.setFacing(0),d?.start(),h?.entranceGreet(),P?.())}function ve(P,H){Se(null),ht(),h?.wakeIfAsleep(),h?.exitGreet();const tt=()=>{se(!1),H&&(ni=!1),P()};if(Cr()){tt();return}h?.setFacing(0),h?.play("walk"),h?.setExitTurn(1);const ot=-Math.min(180,Math.max(80,N().y+40)),at=.45,Et=performance.now();se(!0),Z({scale:1,dy:0,opacity:1});const zt=de=>{Hi=null;const oe=Math.min(1,(de-Et)/Rr),pe=oe*oe*(3-2*oe);if(Z({scale:1+(at-1)*pe,dy:ot*pe,opacity:1-pe}),oe<1){Hi=requestAnimationFrame(zt);return}tt()};Hi=requestAnimationFrame(zt)}function Ut(P,H=!0){ni||(ni=!0,Tt(),ve(P,H))}function Me(P){if(!s.settings.pointerInteract||ue()||(P.preventDefault(),P.stopPropagation(),A!==null)||Bt()||xe())return;const H=Math.max(0,Math.min(P.clientX,window.innerWidth-kM)),tt=Math.max(0,Math.min(P.clientY,window.innerHeight-OM));Se({x:H,y:tt})}function Qe(){Ut(()=>{di({visible:!1}),s.onExited?.()},!1)}function Ae(P){if(Se(null),d?.recordActivity(P==="feed"?"happy":void 0),P==="exit"){Qe();return}if(P==="settings"){ao("desk-pet");return}if(P==="mute"){di({sound:!s.settings.sound});return}ht(),A!==null&&(A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1)),P==="feed"?h?.feed():P==="bath"?h?.bath():d?.interactTransient(P,P==="sing"?5200:5600,"happy")}function Ue(P){$e(H=>zh(H,P.friends))}async function fi(){try{const H=(await zr("/pet/mine",void 0,{blockOnAuth:!1}))?.name??"";Nt(H),h?.setOwnName(H),cd(H)}catch{}}function kt(){fi()}function mi(){ki||(ki=new qx(()=>({species:s.settings.species,scale:s.settings.scale,x:Math.round(N().x),y:Math.round(N().y),mood:d?.mood??"idle",action:d?.action??"sit",breed:s.settings.species==="dog"?s.settings.dogBreed:s.settings.catBreed})),ki.subscribe(P=>Ue(P)),ki.start())}function Ee(){ki?.stop(),ki=null,$e([])}function an(){return pi().filter(P=>(P.name??"").trim().length>0)}async function gi(P){if(_i()===null){_t(""),Si(P);try{await sM(P),R(H=>[...H.filter(tt=>tt.toHandle!==P),{toHandle:P,state:"waiting"}])}catch(H){H instanceof hc&&(H.code===400||H.code===409)&&_t(Fe("settings.deskPet.inviteFailed"))}finally{Si(null)}}}async function Xn(){try{const P=await zr("/pet/presence/friends",void 0,{blockOnAuth:!1});$e(H=>zh(H,P.friends))}catch{}}function Ki(){s.settings.showFriends||Xn(),Pe(!0)}function Wi(){m!==null&&(window.clearTimeout(m),m=null),g!==null&&(window.clearTimeout(g),g=null),y=0}function jt(){return Ns().left>=N().x?1:-1}function li(P){Wi();const H=a;!H||p()!=="inviter"||(oi&&(Tt(),Z(null)),ht(),Se(null),d?.setSuspended(!0),h?.wakeIfAsleep(),h?.setExitTurn(0),h?.play("sit"),h?.setFacing(jt()),H.play("sit"),H.setFacing(jt()===1?-1:1),bi(Uh*.5))}function bi(P=Uh+Math.random()*FM){m!==null&&window.clearTimeout(m),m=window.setTimeout(()=>{m=null,ce()&&bi()},P)}function ce(){if(p()!=="inviter"||!a||A!==null)return!1;if(document.hidden)return!0;y+=1;const P=a,H=zt=>{zt.mood("curious"),g!==null&&window.clearTimeout(g),g=window.setTimeout(()=>{g=null,p()==="inviter"&&zt.play("sit")},1500)};if(y%NM===0){const zt=kh[y%kh.length];h?.play(zt),P.play(zt);const{w:de,h:oe}=Ii(),pe=Ns(),ze=(N().x+de/2+pe.left+pe.width/2)/2,He=Math.min(N().y,pe.top)+Math.min(oe,pe.height)*.12;return ta(ze,Math.max(56,He),y%2===0?"💞":"♪"),!0}const tt=y%2===1,ot=tt?h:P,at=tt?P:h;if(!ot||!at)return!0;const Et=UM[tt?s.settings.species:_];return ot.play(Et[Math.floor(Math.random()*Et.length)]),H(at),!0}function ci(){if(p()!=="inviter"||!a)return;const P=jt();h?.setFacing(P),a.setFacing(P===1?-1:1),h?.play("ball"),a.mood("curious");const{w:H,h:tt}=Ii(),ot=Ns();ta((N().x+H/2+ot.left+ot.width/2)/2,Math.max(56,Math.min(N().y,ot.top)+Math.min(tt,ot.height)*.12),"💞"),bi()}function ke(){r&&(r.dispose(),r=null)}function Dn(){A!==null&&(E=A,A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1))}function L(){const P=A;if(P===null)return;v!==null&&(window.clearTimeout(v),v=null),E=null,A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1);const{w:H}=Ii(),tt=Pr+24,ot=P==="left"?Math.max(0,Math.min(window.innerWidth-H,tt)):Math.max(0,window.innerWidth-H-tt);C({x:ot,y:N().y})}function rt(){const P=E;if(P===null||v!==null||Oe()||(E=null,A!==null||s.settings.edge!==P)||ni||!s.settings.visible||!s.settings.edgeDock)return;const{w:H}=Ii(),tt={x:P==="left"?0:Math.max(0,window.innerWidth-H),y:N().y};C(tt),A=P,pt(!0),h?.setPeekEdge(P),h?.resetIdlePose(),d?.setSuspended(!0)}function yt(){if(A!==null)return;ht(),h?.voice("scared",.25),v!==null&&(window.clearTimeout(v),v=null),E=null;const{w:P}=Ii(),H=N(),tt=H.x+P/2<=window.innerWidth/2?"left":"right",ot={x:tt==="left"?0:Math.max(0,window.innerWidth-P),y:H.y};C(ot),A=tt,pt(!0),h?.setPeekEdge(tt),h?.resetIdlePose(),d?.setSuspended(!0),di({x:ot.x,y:ot.y,edge:tt,edgeDock:!0})}function ne(){if(h?.voice("happy",.3),v!==null&&(window.clearTimeout(v),v=null),E=null,A===null){di({edge:"none"}),h?.play("sit"),d?.interact("sit","curious");return}const P=A;A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1);const{w:H}=Ii(),tt=N(),ot=Pr+24,Et={x:P==="left"?Math.max(0,Math.min(window.innerWidth-H,ot)):Math.max(0,window.innerWidth-H-ot),y:tt.y};C(Et),di({x:Et.x,y:Et.y,edge:"none"})}function he(){A===null&&(ht(),h?.voice("happy",.25),h?.play("sit"),d?.interact("sit","idle"))}function me(){s.settings.sound&&(It.setEnabled(!1),di({sound:!1}))}function Ge(P){if(ni)return;oi&&(Tt(),Z(null)),ht(),d?.setSuspended(!0),h?.wakeIfAsleep(),h?.play("sit"),h?.setFacing(0),bt(Ns()),l!==null&&cancelAnimationFrame(l),c!==null&&window.clearTimeout(c),l=null,c=null,ke();const H=++o;u=P.pairId;const tt=P.species==="dog"?"dog":"cat";if(_=tt,a){const ot=tt==="dog"?Wo(P.breed):P.breed||Vo;a.applySpecies(tt,ot,ot),a.setOwnName(P.name),li();return}St(H),l=requestAnimationFrame(()=>{if(l=null,H!==o||p()!=="inviter")return;const ot=n;if(!ot||!ot.isConnected||a)return;a=new Dh(ot,tt,!0,ac);const at=tt==="dog"?Wo(P.breed):P.breed||Vo;a.applySpecies(tt,at,at),a.setOwnName(P.name),a.start();const Et=ot.parentElement,zt=Cr();if(Et&&!zt){const de=-Math.min(160,Math.max(70,N().y+40)),oe=.62;Et.style.transition="none",Et.style.opacity="0",Et.style.transform=`translateY(${de}px) scale(${oe})`,a.play("walk"),requestAnimationFrame(()=>{H!==o||!a||(Et.style.transition=`opacity ${Aa}ms ease-in-out, transform ${Aa}ms ease-in-out`,Et.style.opacity="1",Et.style.transform="translateY(0) scale(1)")}),window.setTimeout(()=>{H!==o||!a||a.play("sit")},Aa)}else a.play("sit");window.setTimeout(()=>{if(H!==o||p()!=="inviter")return;Oe()&&li()},zt?0:Aa)})}function vi(){if(l!==null&&(cancelAnimationFrame(l),l=null),o+=1,Wi(),u="",A===null&&(h?.setExitTurn(0),h?.setFacing(0)),!a){ke(),St(null),bt(null),A===null&&d?.setSuspended(!1),rt();return}r=a,a=null,r.play("walk"),r.setExitTurn(1);const P=n?.parentElement,H=()=>{c=null,r?.stop(),ke(),!a&&p()!=="inviter"&&St(null),bt(null),P&&(P.style.transition="",P.style.transform=""),A===null&&d?.setSuspended(!1),rt()};if(P&&!Cr()){const tt=-Math.min(180,Math.max(80,N().y+40)),ot=.45;P.style.transition=`opacity ${Rr}ms ease-in-out, transform ${Rr}ms ease-in-out`,P.style.opacity="0",P.style.transform=`translateY(${tt}px) scale(${ot})`,c=window.setTimeout(H,Rr)}else H()}function Fi(){Wt()||xe()||ni||(ni=!0,Tt(),Qt(!0),d?.setSuspended(!0),ve(()=>{Z({scale:.45,dy:-120,opacity:0}),h?.stop()},!0))}function Ji(P){Wt()&&(Qt(!1),Hi!==null&&(cancelAnimationFrame(Hi),Hi=null),ni=!1,se(!1),Z(null),h?.setExitTurn(0),h?.setFacing(0),h?.setGait(0),!P?.instant&&(h?.start(),d?.setSuspended(!1),Ot(()=>rt())))}const Ni=()=>Li().find(P=>!wi().includes(P.fromHandle)&&Date.parse(P.expiresAt)>te());function Qi(P){const H=Date.parse(P.expiresAt)-te();return H>0?Math.ceil(H/1e3):0}function rn(P){Ye(H=>H.includes(P)?H:[...H,P]),Lh(P,!1).catch(()=>{})}const Oe=()=>S().find(P=>P.pairId!==et()),ue=()=>p()!==null||Oe()!==void 0;function Be(P){return Jt().find(H=>H.toHandle===P)?.state??null}const Ie=new Set,je=P=>`${P.fromHandle}|${P.expiresAt}`;function yn(P){ut(Date.now());const H=P.invites.filter(Et=>!!Et.name),tt=P.plays.filter(Et=>!!Et.name);for(const Et of H){const zt=je(Et);if(Ie.has(zt)||(Ie.add(zt),A!==null))continue;const de=Et.species==="dog",oe=zi(de?"dog":"cat","happy");oe&&It.playVoice(oe,{gain:.8,onFallback:de?()=>It.playBark():void 0})}const ot=new Set(H.map(je));for(const Et of Array.from(Ie))ot.has(Et)||Ie.delete(Et);z(H),R(P.outgoing),Y(tt);const at=H.length>0||tt.length>0;Vi!==null&&at!==eo&&nc(at),Ye(Et=>{const zt=Et.filter(de=>H.some(oe=>oe.fromHandle===de));return zt.length===Et.length?Et:zt})}function Ss(){Rn===0||Date.now()-Rn<=BM||(S().length>0&&Y([]),Jt().some(P=>P.state==="waiting")&&R(P=>P.filter(H=>H.state!=="waiting")))}async function to(){if(!document.hidden)try{yn(await rM()),Rn=Date.now()}catch{Ss()}}let eo=!1;function nc(P){Vi!==null&&window.clearInterval(Vi),eo=P;const H=P?EM:TM;Vi=window.setInterval(()=>{ut(Date.now()),document.hidden||Ss(),to()},H)}function Xu(){Vi===null&&(to(),nc(!1))}function Yu(){Vi!==null&&(window.clearInterval(Vi),Vi=null,eo=!1)}function qu(){return!(document.hidden||!w||A!==null||Wt()||ue()||oi||ni||V()||ie!==null||Ke!==null||Xe()||Ze()||Ni()||d?.asleep||d?.tier==="sleep")}function Zu(){const P=Date.now();if(P<xn)return;if(!qu()){xn=P+5e3;return}const H=nM({pointerInteract:s.settings.pointerInteract,touchPet:s.settings.touchPet,showFriends:s.settings.showFriends,edgeDock:s.settings.edgeDock,lockPosition:s.settings.lockPosition,hasName:Le().trim().length>0},Math.random,Mn);if(H){Mn=H.id;const{w:tt,h:ot}=Ii(),at=Math.min(150,Math.max(16,window.innerWidth/2-8)),Et=Math.max(at,Math.min(window.innerWidth-at,N().x+tt/2)),zt=Math.max(56,N().y+Math.round(ot*.16));ta(Et,zt,H.emoji,Fe(eM[H.id],{name:Le()}),{ttlMs:4500})}xn=P+3e4+Math.random()*3e4}async function sc(P){const H=Ni();if(!(!H||lt())){st(!0);try{await Lh(H.fromHandle,P),z(tt=>tt.filter(ot=>ot.fromHandle!==H.fromHandle)),to()}catch(tt){tt instanceof hc&&tt.code===409&&z(ot=>ot.filter(at=>at.fromHandle!==H.fromHandle))}finally{st(!1)}}}function ac(P){const H=i;if(!H)return;const tt=document.createElement("div");tt.className="desk-pet-footprint",tt.style.left=`${P.x}px`,tt.style.top=`${P.y}px`,tt.style.width=`${P.width}px`,tt.style.height=`${P.height}px`,tt.style.backgroundImage=`url("${P.textureUrl}")`,tt.style.transform=`translate(-50%, -50%) rotate(${P.angle}rad)`,H.appendChild(tt),typeof tt.animate=="function"?tt.animate([{opacity:.64,offset:0},{opacity:.64,offset:.16},{opacity:0,offset:1}],{duration:3e3,easing:"linear",fill:"forwards"}):(tt.style.transition="opacity 5s linear",requestAnimationFrame(()=>{tt.style.opacity="0"})),window.setTimeout(()=>tt.remove(),3200)}sd(()=>{const P=()=>Ki();if(window.addEventListener("deskpet:open-online",P),no(()=>window.removeEventListener("deskpet:open-online",P)),!t)return;h=new Dh(t,s.settings.species,!1,ac),d=new md({play:ae=>{if(!ni){if(!M&&s.settings.powerSave&&(ae==="walk"||ae==="run"||ae==="travel")){ht(),h?.play("sit");return}h?.play(ae),ae==="walk"?X(PM*s.settings.scale,Ho):ae==="run"?X(RM*s.settings.scale,DM):ae==="travel"?q():ht()}},mood:ae=>{ni||(h?.mood(ae),ht())}},Math.random,{autoBehavior:s.settings.autoBehavior,behaviorRate:s.settings.behaviorRate,idleMinutes:Oh(s.settings),species:s.settings.species});const H=ae=>{const Kt=dc[ae];Kt.bubbleEmoji&&ta(N().x+10,N().y-20,Kt.bubbleEmoji,Kt.bubbleText)},tt=ae=>{const Kt=ae.detail,hn=h,Yn=d;if(!(!Kt?.intent||!hn||!Yn)&&!(ni||ue())){if(Kt.accept(),oi&&(Tt(),Z(null)),Kt.intent==="exit"){Qe();return}if(Kt.intent==="hide"){yt();return}if(Kt.intent==="show"){ne(),H(Kt.intent);return}if(Kt.intent==="stop"){he(),A===null&&H(Kt.intent);return}if(Kt.intent==="mute"){me(),A===null&&H(Kt.intent);return}Dn(),(Kt.intent==="run"||Kt.intent==="walk")&&(M=!0);try{uc(hn,Yn,Kt.intent,{suspended:Yn.isSuspended,openSettings:ao})}finally{M=!1}if(H(Kt.intent),v!==null&&window.clearTimeout(v),v=null,Kt.intent==="run"||Kt.intent==="walk")E=null;else{const ws=Kt.intent==="feed"||Kt.intent==="bath"?6800:Kt.intent==="sing"||Kt.intent==="dance"||Kt.intent==="play"?5800:4e3;v=window.setTimeout(()=>{v=null,rt()},ws)}}};window.addEventListener("deskpet:command",tt);const ot=ae=>{const Kt=ae.detail,hn=h,Yn=d;if(!Kt?.accept||!hn||!Yn||ni||ue())return;Kt.accept(),Dn();const ws=(Kt.name||Le()).trim();ta(N().x+10,N().y-20,"🤔",ws?`不好意思，${ws}没有明白主人的意思`:"不好意思，我没有明白主人的意思"),v!==null&&window.clearTimeout(v),v=window.setTimeout(()=>{v=null,rt()},4e3)};window.addEventListener("deskpet:unknown",ot),no(()=>{window.removeEventListener("deskpet:command",tt),window.removeEventListener("deskpet:unknown",ot),v!==null&&(window.clearTimeout(v),v=null)}),It.setEnabled(s.settings.sound),It.setMasterVolume(s.settings.volume),It.setIdlePurrEnabled(!0),h.setPowerSave(s.settings.powerSave),h.setFpsCap(s.settings.fpsCap),h.setShadow(s.settings.showShadow),h.setEyeTrack(s.settings.eyeTrack),h.setTemperament(s.settings.temperament),h.applySpecies(s.settings.species,s.settings.catBreed,s.settings.dogBreed),I=`${s.settings.species}|${s.settings.catBreed}|${s.settings.dogBreed}`,s.settings.edge!=="none"&&s.settings.edgeDock&&(A=s.settings.edge,pt(!0),h.setPeekEdge(A),h.resetIdlePose(),d?.setSuspended(!0)),s.settings.showFriends&&mi(),Xu(),so(()=>{const ae=Oe();bs(()=>{const Kt=ae?.role??null,hn=ae?.pairId??"";if(!(ni&&!Wt())){if(A!==null){if(!ae){p()==="inviter"?vi():p()==="invitee"&&Ji({instant:!0}),x(null),u="";return}Dn()}if(!(Kt===p()&&hn===u)){if(Kt==="inviter"&&p()==="inviter"&&hn!==u){ae&&Ge(ae);return}p()==="inviter"?vi():p()==="invitee"&&Ji(),x(Kt),u=hn,Kt==="inviter"&&ae?Ge(ae):Kt==="invitee"&&Fi()}}})}),fi(),window.addEventListener("deskpet:profile-changed",kt),requestAnimationFrame(()=>{h?.start(),K(!0),Ot()}),s.settings.placed||di({placed:!0,x:N().x,y:N().y}),xn=Date.now()+3e4,f=window.setInterval(()=>{ni||V()||s.settings.powerSave&&(document.hidden||!w)||(d?.tick(),Zu())},1e3);const at=()=>{document.hidden?h?.stop():!Wt()&&(!s.settings.powerSave||w)&&h?.start()};document.addEventListener("visibilitychange",at);const Et=()=>{w=!1,s.settings.powerSave&&h?.stop(),Se(null)},zt=()=>{w=!0,!document.hidden&&!Wt()&&h?.start()};window.addEventListener("blur",Et),window.addEventListener("focus",zt);const de=()=>{h?.resize(),a?.resize();const ae=Ft();if(ae&&bt({left:Math.max(8,Math.min(window.innerWidth-ae.width-8,ae.left)),top:Math.max(8,Math.min(window.innerHeight-ae.height-8,ae.top)),width:ae.width,height:ae.height}),V()||ni)return;const Kt=Fs();if(!(Kt.x===N().x&&Kt.y===N().y)){if(Bt()||xe()){C(Kt);return}Mt(Kt.x,Kt.y),di({x:Kt.x,y:Kt.y})}};window.addEventListener("resize",de);const oe=()=>Se(null),pe=ae=>{ae.key==="Escape"&&((Xe()||Ze())&&d?.recordActivity(),Se(null),Pe(!1))};window.addEventListener("pointerdown",oe),window.addEventListener("keydown",pe);const ze=ae=>{if(ae.key!=="Escape")return;const Kt=Ni();if(Kt){ae.preventDefault(),ae.stopPropagation(),rn(Kt.fromHandle);return}Ze()&&(ae.preventDefault(),ae.stopPropagation(),Pe(!1))};window.addEventListener("keydown",ze,!0);const He=ae=>{ae.preventDefault(),G(!0),h?.stop()},si=()=>{G(!1),h?.resize(),!document.hidden&&!Wt()&&(w||!s.settings.powerSave)&&h?.start()};t.addEventListener("webglcontextlost",He,!1),t.addEventListener("webglcontextrestored",si,!1);const Pi=ae=>{if(!h||!t)return;const Kt=t.getBoundingClientRect(),hn=(ae.clientX-Kt.left)/Math.max(1,Kt.width),Yn=(ae.clientY-Kt.top)/Math.max(1,Kt.height),ws=hn>=0&&hn<=1&&Yn>=0&&Yn<=1;h.onWindowCursor(hn,Yn,ws),ws&&s.settings.pointerInteract&&d?.asleep!==!0&&!ue()&&d?.recordActivity()};window.addEventListener("pointermove",Pi);const Ln=ae=>{if(!h||ue()||!s.settings.pointerInteract||!s.settings.touchPet)return;ae.preventDefault();const Kt=performance.now();Kt-Rt<AM||(Rt=Kt,h.wakeIfAsleep(),h.petStroke(),d?.recordActivity("happy"))};e?.addEventListener("wheel",Ln,{passive:!1}),no(()=>{document.removeEventListener("visibilitychange",at),window.removeEventListener("blur",Et),window.removeEventListener("focus",zt),window.removeEventListener("resize",de),window.removeEventListener("pointerdown",oe),window.removeEventListener("deskpet:profile-changed",kt),window.removeEventListener("keydown",pe),window.removeEventListener("keydown",ze,!0),t?.removeEventListener("webglcontextlost",He,!1),t?.removeEventListener("webglcontextrestored",si,!1),window.removeEventListener("pointermove",Pi),e?.removeEventListener("wheel",Ln),f!==null&&window.clearInterval(f),jx(),Wi(),l!==null&&cancelAnimationFrame(l),c!==null&&window.clearTimeout(c),o+=1,ke(),a?.dispose(),a=null,$t!==null&&window.clearTimeout($t),da(),be!==null&&cancelAnimationFrame(be),be=null,Ke!==null&&cancelAnimationFrame(Ke),Ke=null,oi=!1,Je!==null&&cancelAnimationFrame(Je),Je=null,Hi!==null&&cancelAnimationFrame(Hi),Hi=null,ki?.stop(),ki=null,Yu(),h?.dispose(),h=null,d=null})});const io=new Map;so(()=>{const P=s.sessionId;if(!P||!h||!d)return;io.has(P)||io.set(P,new Set);const H=io.get(P),tt=rd(P);for(const ot of tt.items())if(ot.kind==="assistant")for(const at of ot.blocks){if(at.kind!=="tool")continue;const Et=at.tool;if(Et.name!=="PetReact"||Et.status!=="running"||H.has(Et.callId)||(H.add(Et.callId),ue()))continue;const zt=od(Et.argumentsText);if(!zt)continue;const de=h,oe=d;!de||!oe||bs(()=>{L(),uc(de,oe,zt,{suspended:oe.isSuspended,openSettings:ao});const pe=dc[zt];pe.bubbleEmoji&&ta(N().x+10,N().y-20,pe.bubbleEmoji,pe.bubbleText)})}}),so(()=>{const P=s.settings;if(!B())return;if(It.setEnabled(P.sound),It.setMasterVolume(P.volume),h?.setPowerSave(P.powerSave),P.powerSave?(document.hidden||!w)&&h?.stop():!document.hidden&&!Wt()&&h?.start(),h?.setFpsCap(P.fpsCap),h?.setShadow(P.showShadow),h?.setEyeTrack(P.eyeTrack),h?.setTemperament(P.temperament),P.visible!==U){U=P.visible;const tt=!P.visible&&Wt();tt&&Ji({instant:!0}),!P.visible&&p()==="inviter"&&vi(),tt?bs(()=>{di({visible:!1}),s.onExited?.()}):P.visible||bs(()=>Ut(()=>{di({visible:!1}),s.onExited?.()},!1))}const H=`${P.species}|${P.catBreed}|${P.dogBreed}`;if(H!==I){I=H;const tt=()=>h?.applySpecies(P.species,P.catBreed,P.dogBreed);Wt()?tt():P.visible&&!ni?(bs(()=>L()),bs(()=>Ut(()=>{tt(),h?.setExitTurn(0),Ot(()=>{if(p()!=="inviter")return;const ot=Oe();ot?li(ot):vi()})},!0)),p()==="inviter"&&Wi()):tt()}if(d?.updateOptions({autoBehavior:P.autoBehavior,behaviorRate:P.behaviorRate,idleMinutes:Oh(P),species:P.species}),P.showFriends?mi():Ee(),!P.edgeDock&&A!==null&&(A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({edge:"none"})),P.scale!==D){D=P.scale;const tt=bs(Fs);(tt.x!==N().x||tt.y!==N().y)&&(Mt(tt.x,tt.y),di({x:tt.x,y:tt.y})),requestAnimationFrame(()=>{h?.resize(),a?.resize(),vt()&&bt(Ns())})}});function $u(P,H){ue()||!s.settings.pointerInteract||!s.settings.touchPet||h?.hitTest(P,H)&&(da(),ee=!0,h.petStroke(),d?.recordActivity("happy"),Vt=window.setInterval(()=>{ee&&(h?.petStroke(),d?.recordActivity("happy"))},bM*Gh(s.settings.temperament)))}function da(){const P=ee;ee=!1,Vt!==null&&(window.clearInterval(Vt),Vt=null),ct!==null&&(window.clearTimeout(ct),ct=null),P&&d?.recordActivity("happy")}function Ku(P){if(!e||ue()||P.button!==0)return;P.preventDefault(),e.setPointerCapture(P.pointerId),Lt(),h?.wakeIfAsleep(),d?.recordActivity(),ft=P.clientX,k=P.clientY;const H=N();if(nt=H.x,j=H.y,dt=!1,da(),s.settings.pointerInteract&&s.settings.touchPet){const tt=P.clientX,ot=P.clientY;ct=window.setTimeout(()=>{ct=null,!dt&&$u(tt,ot)},wM)}}function Ju(P){if(!e||!e.hasPointerCapture(P.pointerId)||ue())return;const H=P.clientX-ft,tt=P.clientY-k;if(!dt&&Math.hypot(H,tt)>Go&&da(),!dt&&!s.settings.lockPosition&&Math.hypot(H,tt)>Go&&(dt=!0,A!==null&&(A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({edge:"none"})),$(!0),h?.setDragging(!0),ht(),Lt()),!dt)return;const ot=ys(nt+H,j+tt);C(ot),h?.updateDragVelocity(s.settings.dragPhysics?H:H*.2)}function rc(P){if(!e||P.button!==0&&P.type!=="pointercancel")return;e.releasePointerCapture?.(P.pointerId);const H=ee;if(da(),dt){if($(!1),h?.setDragging(!1),ue())return;s.settings.dragPhysics&&(h?.shake(),It.playSoftLand(1,s.settings.species)),Qu();return}H||ju(P.clientX,P.clientY)}function Qu(){if(ue())return;d?.recordActivity();const P=N(),{w:H}=Ii(),tt=s.settings.edgeDock&&P.x<=Pr,ot=s.settings.edgeDock&&P.x+H>=window.innerWidth-Pr;let at="none",Et=P.x;if(tt?(at="left",Et=0):ot&&(at="right",Et=Math.max(0,window.innerWidth-H)),at!=="none"){const zt={x:Et,y:P.y};C(zt),A=at,pt(!0),h?.setPeekEdge(at),h?.resetIdlePose(),d?.setSuspended(!0),di({x:zt.x,y:zt.y,edge:at})}else A=null,pt(!1),h?.setPeekEdge("none"),d?.setSuspended(!1),di({x:P.x,y:P.y,edge:"none"})}function ju(P,H){if(!s.settings.pointerInteract||ue())return;const tt=s.settings,ot=tt.species==="dog",at=Gh(tt.temperament),Et=performance.now(),zt=Et-mt<=Ih&&Math.hypot(P-xt,H-Xt)<=Go,de=()=>h?.hitTestRegion(P,H)??null;if(zt){$t!==null&&(window.clearTimeout($t),$t=null),mt=0;const pe=de()?.zone??null;if(!pe||pe==="tail"&&!tt.tailPrank)return;if(pe==="head"){if(ot){h?.headDoubleTap(at),d?.recordActivity("angry");return}const ze=Bh(GM(tt.temperament));ze==="cry"?(h?.headDoubleTap(at),d?.recordActivity("cry")):ze==="angry"?(h?.mood("angry"),d?.recordActivity("angry")):(h?.flee(),d?.recordActivity());return}if(pe==="body"){ot||It.playHiss(),h?.bodyDoubleTap(at),d?.recordActivity(ot?"happy":"angry");return}d?.recordActivity("angry");return}mt=Et,xt=P,Xt=H,$t!==null&&window.clearTimeout($t),$t=window.setTimeout(()=>{$t=null;const oe=de();if(oe?.zone&&!(oe.zone==="tail"&&!tt.tailPrank))switch(oe.zone){case"head":{const pe=Bh(zM(d?.mood??"idle",tt.temperament));pe==="squint"?(h?.petHead(at),d?.recordActivity("happy")):pe==="happy"?(h?.headTap(at),d?.recordActivity("happy")):(h?.play("yawn"),d?.recordActivity());return}case"nose":h?.tapZone("nose"),d?.recordActivity("curious");return;case"chin":h?.petChin(at),d?.recordActivity("happy");return;case"tail":h?.tailTap(at),d?.recordActivity(ot?"happy":"angry");return;case"body":default:oe.region==="lower"?(h?.bellyTap(at),d?.recordActivity(ot?"happy":"angry")):(h?.bodyTap(at),d?.recordActivity("happy"));return}},Ih)}const oc=()=>Ii();function Ns(){const{w:P,h:H}=Ii(),tt=Math.round(P*.86),ot=Math.round(H*.86),at=12,Et=N().x+P+at,zt=N().x-tt-at,de=Et+tt<=window.innerWidth-8,oe=zt>=8,pe=de?Et:oe?zt:Math.max(8,window.innerWidth-tt-8);return{left:Math.max(8,Math.min(window.innerWidth-tt-8,pe)),top:Math.max(8,Math.min(window.innerHeight-ot-8,N().y+H-ot)),width:tt,height:ot}}const $a=()=>Ft()??Ns();return[Yi(tM,{}),(()=>{var P=oM(),H=i;return typeof H=="function"?Ka(H,P):i=P,P})(),(()=>{var P=cM(),H=P.firstChild;P.$$contextmenu=Me,P.addEventListener("pointercancel",rc),P.$$pointerup=rc,P.$$pointermove=Ju,P.$$pointerdown=Ku;var tt=e;typeof tt=="function"?Ka(tt,P):e=P;var ot=t;return typeof ot=="function"?Ka(ot,H):t=H,Te(P,Yi(dn,{get when(){return W()},get children(){var at=lM();return Un(()=>fa(at,"aria-label",Fe("settings.tab.deskPet"))),at}}),null),Un(at=>{var Et=!!V(),zt=!!B(),de=!!Bt(),oe=!!xe(),pe=!!Wt(),ze=!!ue(),He=`${oc().w}px`,si=`${oc().h}px`,Pi=`translate3d(${N().x}px, ${N().y+(Ht()?.dy??0)}px, 0) scale(${Ht()?.scale??1})`,Ln=Ht()?.opacity;return Et!==at.e&&P.classList.toggle("dragging",at.e=Et),zt!==at.t&&P.classList.toggle("loaded",at.t=zt),de!==at.a&&P.classList.toggle("entering",at.a=de),oe!==at.o&&P.classList.toggle("exiting",at.o=oe),pe!==at.i&&P.classList.toggle("away",at.i=pe),ze!==at.n&&P.classList.toggle("paired",at.n=ze),He!==at.s&&cn(P,"width",at.s=He),si!==at.h&&cn(P,"height",at.h=si),Pi!==at.r&&cn(P,"transform",at.r=Pi),Ln!==at.d&&cn(P,"opacity",at.d=Ln),at},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0,h:void 0,r:void 0,d:void 0}),P})(),Yi(dn,{get when(){return vt()},keyed:!0,get children(){var P=hM(),H=P.firstChild,tt=n;return typeof tt=="function"?Ka(tt,H):n=H,Un(ot=>{var at=`${$a().left}px`,Et=`${$a().top}px`,zt=`${$a().width}px`,de=`${$a().height}px`;return at!==ot.e&&cn(P,"left",ot.e=at),Et!==ot.t&&cn(P,"top",ot.t=Et),zt!==ot.a&&cn(P,"width",ot.a=zt),de!==ot.o&&cn(P,"height",ot.o=de),ot},{e:void 0,t:void 0,a:void 0,o:void 0}),P}}),Yi(dn,{get when(){return Xe()},children:P=>(()=>{var H=gM(),tt=H.firstChild,ot=tt.nextSibling,at=ot.nextSibling,Et=at.nextSibling,zt=Et.nextSibling,de=zt.nextSibling,oe=de.nextSibling,pe=oe.nextSibling,ze=pe.nextSibling;return H.$$contextmenu=He=>{He.preventDefault(),He.stopPropagation()},H.$$pointerdown=He=>He.stopPropagation(),tt.$$click=()=>Ae("feed"),Te(tt,()=>Fe("settings.deskPet.menu.feed")),ot.$$click=()=>Ae("bath"),Te(ot,()=>Fe("settings.deskPet.menu.bath")),at.$$click=()=>Ae("sing"),Te(at,()=>Fe("settings.deskPet.menu.sing")),Et.$$click=()=>Ae("dance"),Te(Et,()=>Fe("settings.deskPet.menu.dance")),de.$$click=()=>Ae("settings"),Te(de,()=>Fe("settings.deskPet.menu.settings")),oe.$$click=()=>{Se(null),Ki()},Te(oe,()=>Fe("settings.deskPet.onlineList")),pe.$$click=()=>Ae("mute"),Te(pe,(()=>{var He=pa(()=>!!s.settings.sound);return()=>He()?Fe("settings.deskPet.menu.mute"):Fe("settings.deskPet.menu.unmute")})()),ze.$$click=()=>Ae("exit"),Te(ze,()=>Fe("settings.deskPet.menu.exit")),Un(He=>{var si=`${P().x}px`,Pi=`${P().y}px`;return si!==He.e&&cn(H,"left",He.e=si),Pi!==He.t&&cn(H,"top",He.t=Pi),He},{e:void 0,t:void 0}),H})()}),Yi(dn,{get when(){return Ze()},get children(){return[(()=>{var P=uM();return P.$$pointerdown=()=>Pe(!1),P})(),(()=>{var P=mM(),H=P.firstChild,tt=H.firstChild,ot=tt.nextSibling;return P.$$contextmenu=at=>{at.preventDefault(),at.stopPropagation()},P.$$pointerdown=at=>at.stopPropagation(),Te(tt,()=>Fe("settings.deskPet.onlineList")),ot.$$click=()=>Pe(!1),Te(ot,()=>Fe("common.close")),Te(P,Yi(dn,{get when(){return!s.settings.showFriends},get children(){var at=dM();return Te(at,()=>Fe("settings.deskPet.onlineNeedsFriends")),at}}),null),Te(P,Yi(dn,{get when(){return an().length>0},get fallback(){return(()=>{var at=vM();return Te(at,()=>Fe("settings.deskPet.onlineEmpty")),at})()},get children(){var at=fM();return Te(at,Yi(Hh,{get each(){return an()},children:Et=>(()=>{var zt=xM(),de=zt.firstChild,oe=de.nextSibling,pe=oe.nextSibling;pe.firstChild;var ze=pe.nextSibling,He=ze.nextSibling;return Te(oe,()=>Et.name),Te(pe,()=>Et.handle.slice(0,4),null),Te(ze,(()=>{var si=pa(()=>Et.species==="dog");return()=>si()?Fe("settings.deskPet.dog"):Fe("settings.deskPet.cat")})()),Te(zt,Yi(dn,{get when(){return Be(Et.handle)},children:si=>(()=>{var Pi=MM();return Te(Pi,(()=>{var Ln=pa(()=>si()==="waiting");return()=>Ln()?Fe("settings.deskPet.inviteWaiting"):pa(()=>si()==="expired")()?Fe("settings.deskPet.inviteExpired"):Fe("settings.deskPet.inviteRejected")})()),Un(()=>Pi.classList.toggle("warn",si()!=="waiting")),Pi})()}),He),He.$$click=()=>void gi(Et.handle),Te(He,()=>Fe("settings.deskPet.invite")),Un(si=>{var Pi=Be(Et.handle)!==null,Ln=Et.name,ae=_i()!==null||!s.settings.showFriends||Be(Et.handle)==="waiting";return Pi!==si.e&&zt.classList.toggle("pending",si.e=Pi),Ln!==si.t&&fa(oe,"title",si.t=Ln),ae!==si.a&&(He.disabled=si.a=ae),si},{e:void 0,t:void 0,a:void 0}),zt})()})),at}}),null),Te(P,Yi(dn,{get when(){return gt()},get children(){var at=pM();return Te(at,gt),at}}),null),Un(()=>fa(P,"aria-label",Fe("settings.deskPet.onlineList"))),P})()]}}),Yi(dn,{get when(){return Ni()},children:P=>(()=>{var H=yM(),tt=H.firstChild,ot=tt.firstChild,at=ot.firstChild;at.firstChild;var Et=at.nextSibling,zt=ot.nextSibling,de=tt.nextSibling,oe=de.firstChild,pe=oe.nextSibling;return H.$$contextmenu=ze=>{ze.preventDefault(),ze.stopPropagation()},H.$$pointerdown=ze=>ze.stopPropagation(),Te(ot,()=>Fe("settings.deskPet.inviteIncoming",{name:P().name}),at),Te(at,()=>P().fromHandle.slice(0,4),null),Te(Et,()=>Fe("settings.deskPet.inviteCountdown",{seconds:Qi(P())})),zt.$$click=()=>rn(P().fromHandle),Te(zt,()=>Fe("common.close")),oe.$$click=()=>void sc(!0),Te(oe,()=>Fe("settings.deskPet.inviteAccept")),pe.$$click=()=>void sc(!1),Te(pe,()=>Fe("settings.deskPet.inviteDecline")),Un(ze=>{var He=Fe("settings.deskPet.inviteIncoming",{name:P().name}),si=lt(),Pi=lt();return He!==ze.e&&fa(H,"aria-label",ze.e=He),si!==ze.t&&(oe.disabled=ze.t=si),Pi!==ze.a&&(pe.disabled=ze.a=Pi),ze},{e:void 0,t:void 0,a:void 0}),H})()}),Yi(dn,{get when(){return pa(()=>!!J())()?void 0:Oe()},children:P=>(()=>{var H=SM(),tt=H.firstChild,ot=tt.nextSibling;return Te(tt,()=>Fe("settings.deskPet.playingWith",{name:P().name})),Te(H,Yi(dn,{get when(){return P().role==="inviter"},get children(){var at=_M();return at.$$click=()=>ci(),Te(at,()=>Fe("settings.deskPet.playTogether")),at}}),ot),ot.$$click=()=>{it(P().pairId),aM().catch(()=>{})},Te(ot,()=>Fe("settings.deskPet.endPlay")),Un(()=>fa(tt,"title",P().name)),H})()})]}function WM(){return ad()}ld(["pointerdown","pointermove","pointerup","contextmenu","click"]);export{VM as DeskPet,qM as SCALE_MAX,ZM as SCALE_MIN,WM as readDeskPetSettings,$M as saveSettings};
