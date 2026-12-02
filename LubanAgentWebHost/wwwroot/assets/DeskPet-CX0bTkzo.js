import{c as gu,g as vu,a as da,D as xu,p as Sr,b as Sa,d as je,o as yu,e as Oa,u as Dr,i as Le,f as sn,h as Ln,s as js,t as ze,S as gn,j as vn,k as Ba,m as tr,F as _u,l as Mu,n as Vi,q as Su,A as Ol,r as bu}from"./index-DEXTs-6h.js";import{v as iy,w as ny,x as sy}from"./index-DEXTs-6h.js";const wu={cat:{},dog:{}},ph={streaming:!1,awaitingConfirm:!1,awaitingQuestion:!1,toolFailed:!1,roundDone:!1},bo=new Set;let fs={...ph};function Au(s){for(const t of s)if(t.kind==="assistant"){for(const e of t.blocks)if(e.kind==="tool"&&(e.tool.status==="failed"||e.tool.status==="denied"))return!0}return!1}function Tu(s){return bo.add(s),s(fs),()=>bo.delete(s)}function Bl(s){fs=s;for(const t of bo)t(s)}function Eu(s){let t=null,e=!1;return gu(i=>{const n=vu(s);da(()=>{const r=n.streaming(),a=n.confirmation(),o=n.pendingQuestion(),l=n.items(),c=Au(l),h=e&&!r&&!c;e=r;const u={streaming:r,awaitingConfirm:!!a,awaitingQuestion:!!o,toolFailed:c,roundDone:h};(u.streaming!==fs.streaming||u.awaitingConfirm!==fs.awaitingConfirm||u.awaitingQuestion!==fs.awaitingQuestion||u.toolFailed!==fs.toolFailed||u.roundDone!==fs.roundDone)&&Bl(u)}),t=i}),()=>{t?.(),t=null,Bl({...ph})}}function Cu(s){return s.awaitingConfirm||s.awaitingQuestion?"curious":s.toolFailed?"angry":s.streaming?"focus":s.roundDone?"happy":null}const Ru={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","eat","drink","scratch","chew","yawn"],daze:["sit","lie","yawn"]},Pu={wander:["walk","walk","run","travel","hunt","ball"],bored:["groom","chew","drink","scratch","sniff","yawn"],daze:["sit","lie","yawn"]},Lu={low:{min:2e4,span:2e4},normal:{min:8e3,span:12e3},high:{min:3e3,span:5e3}},Du={groom:3400,scratch:3800,yawn:2500,stretch:2700,knead:4e3,eat:5200,drink:4400,hunt:6e3,ball:5400,chew:4600,bark:1400,wag:2600,sniff:2800};class Iu{hooks;options;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;suspended=!1;constructor(t,e=Math.random,i={}){this.hooks=t,this.reroll=e,this.options={autoBehavior:i.autoBehavior??!0,behaviorRate:i.behaviorRate??"normal",syncAgentMood:i.syncAgentMood??!0,idleMinutes:i.idleMinutes??{...xu},species:i.species??"cat"}}start(){if(this.lastActivityAt=Date.now(),this.applyMood("idle"),this.suspended){this.curAction="sit",this.actionUntil=0;return}this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}get asleep(){return this.sleeping}updateOptions(t){const e=this.options;this.options={...e,...t};const i=e.autoBehavior&&t.autoBehavior===!1,n=!e.autoBehavior&&t.autoBehavior===!0,r=t.behaviorRate!==void 0&&t.behaviorRate!==e.behaviorRate;t.species!==void 0&&t.species!==e.species?(this.nextIdleActAt=0,this.suspended||this.playAction("sit",0)):i?(this.nextIdleActAt=0,!this.suspended&&this.curAction!=="sit"&&this.playAction("sit",0)):(n||r)&&(this.nextIdleActAt=0)}setSuspended(t){const e=!!t;e!==this.suspended&&(this.suspended=e,this.lastActivityAt=Date.now(),this.idleTier="active",this.nextIdleActAt=0,this.actionUntil=0,this.sleeping=!1,this.curAction="sit",this.applyMood("idle"),e||this.playAction("sit",0))}restartIdleTimeline(){const t=this.sleeping||this.curAction==="sleep";this.lastActivityAt=Date.now(),this.sleeping=!1,this.idleTier="active",this.nextIdleActAt=0,t&&(this.curAction="sit",this.actionUntil=0,this.applyMood("idle"))}interact(t,e){this.restartIdleTimeline(),e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.restartIdleTimeline(),i&&this.applyMood(i),this.playAction(t,e)}recordActivity(t){this.restartIdleTimeline(),t&&this.applyMood(t)}onAgent(t){if(this.suspended||!this.options.syncAgentMood)return;const e=Cu(t);e&&((t.streaming||t.awaitingConfirm||t.awaitingQuestion)&&(this.lastActivityAt=Date.now(),this.sleeping||(this.idleTier="active")),this.applyMood(e),!this.sleeping&&e!=="angry"&&e==="focus"&&this.playAction("sit",0))}tick(t=Date.now()){if(this.suspended)return;const e=this.sleeping?"sleep":this.stageFor(t),i=e!==this.idleTier;if(i&&(this.idleTier=e,e!=="active"&&(this.nextIdleActAt=0)),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),!this.options.autoBehavior||(i&&(e==="sleep"?this.playAction("sleep",0):e==="daze"?this.applyMood("idle"):e==="bored"||e==="wander"?this.applyMood("bored"):(this.applyMood("idle"),this.curAction==="sleep"&&(this.curAction="sit",this.actionUntil=0))),e==="sleep"||this.sleeping)||e==="active"||t<this.nextIdleActAt)return;const n=(this.options.species==="dog"?Pu:Ru)[e],r=n[Math.floor(this.reroll()*n.length)%n.length],a=Lu[this.options.behaviorRate];this.nextIdleActAt=t+a.min+this.reroll()*a.span,this.playAction(r,Du[r]??0)}stageFor(t){if(t<this.lastActivityAt)return"active";const e=t-this.lastActivityAt,i=this.options.idleMinutes,n=r=>r*6e4;return e>=n(i.sleep)?"sleep":e>=n(i.daze)?"daze":e>=n(i.bored)?"bored":e>=n(i.wander)?"wander":"active"}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const xl="187",Fu=0,zl=1,Nu=2,fa=1,Uu=2,dr=3,ns=0,Gi=1,Bi=2,Hs=0,mr=1,Gl=2,Hl=3,Vl=4,ku=5,Os=100,Ou=101,Bu=102,zu=103,Gu=104,Hu=200,Vu=201,Wu=202,Xu=203,mh=204,gh=205,Yu=206,qu=207,Zu=208,$u=209,Ku=210,Ju=211,Qu=212,ju=213,td=214,wo=0,Ao=1,To=2,br=3,Eo=4,Co=5,Ro=6,Po=7,vh=0,ed=1,id=2,On=0,xh=1,yh=2,_h=3,Mh=4,Sh=5,bh=6,wh=7,Ah=300,Ws=301,wr=302,za=303,Ga=304,Lo=1e3,kn=1001,Do=1002,Si=1003,nd=1004,Ir=1005,zi=1006,Ha=1007,jn=1008,Ji=1009,Th=1010,Eh=1011,Ar=1012,yl=1013,Tn=1014,bn=1015,En=1016,_l=1017,Ml=1018,Xs=1020,Ch=35902,Rh=35899,Ph=1021,Lh=1022,wn=1023,ss=1026,ts=1027,Dh=1028,Sl=1029,ps=1030,bl=1031,wl=1033,pa=33776,ma=33777,ga=33778,va=33779,Io=35840,Fo=35841,No=35842,Uo=35843,ko=36196,Oo=37492,Bo=37496,zo=37488,Go=37489,ba=37490,Ho=37491,Vo=37808,Wo=37809,Xo=37810,Yo=37811,qo=37812,Zo=37813,$o=37814,Ko=37815,Jo=37816,Qo=37817,jo=37818,tl=37819,el=37820,il=37821,nl=36492,sl=36494,rl=36495,al=36283,ol=36284,wa=36285,ll=36286,sd=3200,Wl=0,rd=1,Qn="",Mi="srgb",Aa="srgb-linear",Ta="linear",Ge="srgb",Va=7680,ad=519,od=512,ld=513,cd=514,Ih=515,hd=516,ud=517,Fh=518,Nh=519,Uh=35044,Xl="300 es",hn=2e3,Ea=2001;function dd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ca(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function fd(){const s=Ca("canvas");return s.style.display="block",s}const Yl={};function Ra(...s){const t="THREE."+s.shift();console.log(t,...s)}function kh(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function se(...s){s=kh(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Ce(...s){s=kh(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function xa(...s){const t=s.join(" ");t in Yl||(Yl[t]=!0,se(...s))}function pd(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const md={[wo]:wo,[To]:Ro,[Eo]:Eo,[br]:Co,[Ao]:Ao,[Ro]:To,[Po]:Po,[Co]:br};class gs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}}const Ai=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ql=1234567;const gr=Math.PI/180,Tr=180/Math.PI;function Hn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ai[s&255]+Ai[s>>8&255]+Ai[s>>16&255]+Ai[s>>24&255]+"-"+Ai[t&255]+Ai[t>>8&255]+"-"+Ai[t>>16&15|64]+Ai[t>>24&255]+"-"+Ai[e&63|128]+Ai[e>>8&255]+"-"+Ai[e>>16&255]+Ai[e>>24&255]+Ai[i&255]+Ai[i>>8&255]+Ai[i>>16&255]+Ai[i>>24&255]).toLowerCase()}function ye(s,t,e){return Math.max(t,Math.min(e,s))}function Al(s,t){return(s%t+t)%t}function gd(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function vd(s,t,e){return s!==t?(e-s)/(t-s):0}function vr(s,t,e){return(1-e)*s+e*t}function xd(s,t,e,i){return vr(s,t,1-Math.exp(-e*i))}function yd(s,t=1){return t-Math.abs(Al(s,t*2)-t)}function _d(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Md(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Sd(s,t){return s+Math.floor(Math.random()*(t-s+1))}function bd(s,t){return s+Math.random()*(t-s)}function wd(s){return s*(.5-Math.random())}function Ad(s){s!==void 0&&(ql=s);let t=ql+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Td(s){return s*gr}function Ed(s){return s*Tr}function Cd(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Rd(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Oh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Pd(s,t,e,i,n){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),f=a((t-i)/2),d=r((i-t)/2),p=a((i-t)/2);switch(n){case"XYX":s.set(o*h,l*u,l*f,o*c);break;case"YZY":s.set(l*f,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*f,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*d,o*c);break;case"YXY":s.set(l*d,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*d,o*h,o*c);break;default:se("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Fa(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Tl(s,t){if(t.constructor===Float32Array)return s;const e=Fa(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function El(s,t){if(t.constructor===Float32Array)return s;const e=Fa(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const Ld={DEG2RAD:gr,RAD2DEG:Tr,generateUUID:Hn,clamp:ye,euclideanModulo:Al,mapLinear:gd,inverseLerp:vd,lerp:vr,damp:xd,pingpong:yd,smoothstep:_d,smootherstep:Md,randInt:Sd,randFloat:bd,randFloatSpread:wd,seededRandom:Ad,degToRad:Td,radToDeg:Ed,isPowerOfTwo:Cd,ceilPowerOfTwo:Rd,floorPowerOfTwo:Oh,setQuaternionFromProperEuler:Pd,normalize:El,denormalize:Tl};class Tt{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ye(this.x,t.x,e.x),this.y=ye(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ye(this.x,t,e),this.y=ye(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ye(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ye(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Bn{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],f=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(u!==x||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const y=Math.acos(m),S=Math.sin(y);g=Math.sin(g*y)/S,o=Math.sin(o*y)/S,l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+x*o}else{l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+x*o;const y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){const o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-o*d,t[e+2]=c*p+h*d+o*f-l*u,t[e+3]=h*p-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),f=l(i/2),d=l(n/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:se("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-n)*d}else if(i>o&&i>u){const d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(n+a)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(n+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-i-o);this._w=(a-n)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ye(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class E{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Zl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Zl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ye(this.x,t.x,e.x),this.y=ye(this.y,t.y,e.y),this.z=ye(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ye(this.x,t,e),this.y=ye(this.y,t,e),this.z=ye(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ye(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Wa.copy(this).projectOnVector(t),this.sub(Wa)}reflect(t){return this.sub(Wa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ye(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Wa=new E,Zl=new Bn;class he{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],x=n[0],m=n[3],g=n[6],y=n[1],S=n[4],_=n[7],w=n[2],T=n[5],v=n[8];return r[0]=a*x+o*y+l*w,r[3]=a*m+o*S+l*T,r[6]=a*g+o*_+l*v,r[1]=c*x+h*y+u*w,r[4]=c*m+h*S+u*T,r[7]=c*g+h*_+u*v,r[2]=f*x+d*y+p*w,r[5]=f*m+d*S+p*T,r[8]=f*g+d*_+p*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=e*u+i*f+n*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(o*i-n*a)*x,t[3]=f*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return xa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Xa.makeScale(t,e)),this}rotate(t){return xa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Xa.makeRotation(-t)),this}translate(t,e){return xa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Xa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Xa=new he,$l=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Kl=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Dd(){const s={enabled:!0,workingColorSpace:Aa,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ge&&(n.r=zn(n.r),n.g=zn(n.g),n.b=zn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ge&&(n.r=Vs(n.r),n.g=Vs(n.g),n.b=Vs(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Qn?Ta:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Aa]:{primaries:t,whitePoint:i,transfer:Ta,toXYZ:$l,fromXYZ:Kl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Mi},outputColorSpaceConfig:{drawingBufferColorSpace:Mi}},[Mi]:{primaries:t,whitePoint:i,transfer:Ge,toXYZ:$l,fromXYZ:Kl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Mi}}}),s}const we=Dd();function zn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Vs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let _s;class Id{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{_s===void 0&&(_s=Ca("canvas")),_s.width=t.width,_s.height=t.height;const n=_s.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=_s}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ca("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=zn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(zn(e[i]/255)*255):e[i]=zn(e[i]);return{data:e,width:t.width,height:t.height}}else return se("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Fd=0;class Cl{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Hn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(Ya(n[a].image)):r.push(Ya(n[a]))}else r=Ya(n);i.url=r}return e||(t.images[this.uuid]=i),i}}function Ya(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Id.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(se("Texture: Unable to serialize Texture."),{})}let Nd=0;const qa=new E;class Ci extends gs{constructor(t=Ci.DEFAULT_IMAGE,e=Ci.DEFAULT_MAPPING,i=kn,n=kn,r=zi,a=jn,o=wn,l=Ji,c=Ci.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nd++}),this.uuid=Hn(),this.name="",this.source=new Cl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Tt(0,0),this.repeat=new Tt(1,1),this.center=new Tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(qa).x}get height(){return this.source.getSize(qa).y}get depth(){return this.source.getSize(qa).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){se(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){se(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ah)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Lo:t.x=t.x-Math.floor(t.x);break;case kn:t.x=t.x<0?0:1;break;case Do:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Lo:t.y=t.y-Math.floor(t.y);break;case kn:t.y=t.y<0?0:1;break;case Do:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ci.DEFAULT_IMAGE=null;Ci.DEFAULT_MAPPING=Ah;Ci.DEFAULT_ANISOTROPY=1;class Ze{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,_=(d+1)/2,w=(g+1)/2,T=(h+f)/4,v=(u+x)/4,M=(p+m)/4;return S>_&&S>w?S<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(S),n=T/i,r=v/i):_>w?_<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(_),i=T/n,r=M/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=v/r,n=M/r),this.set(i,n,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ye(this.x,t.x,e.x),this.y=ye(this.y,t.y,e.y),this.z=ye(this.z,t.z,e.z),this.w=ye(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ye(this.x,t,e),this.y=ye(this.y,t,e),this.z=ye(this.z,t,e),this.w=ye(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ye(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Ud extends gs{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:zi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ze(0,0,t,e),this.scissorTest=!1,this.viewport=new Ze(0,0,t,e),this.textures=[];const n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Ci({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:zi,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new Cl(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class An extends Ud{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Bh extends Ci{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Si,this.minFilter=Si,this.wrapR=kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class kd extends Ci{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Si,this.minFilter=Si,this.wrapR=kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class He{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,a,o,l,c,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,f,d,p,x,m)}set(t,e,i,n,r,a,o,l,c,h,u,f,d,p,x,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new He().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,n=1/Ms.setFromMatrixColumn(t,0).length(),r=1/Ms.setFromMatrixColumn(t,1).length(),a=1/Ms.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=a*h,d=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-x*c,e[9]=-o*l,e[2]=x-f*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=x+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f-x*o,e[4]=-a*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=x-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,d=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){const f=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=a*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Od,t,Bd)}lookAt(t,e,i){const n=this.elements;return Wi.subVectors(t,e),Wi.lengthSq()===0&&(Wi.z=1),Wi.normalize(),Wn.crossVectors(i,Wi),Wn.lengthSq()===0&&(Math.abs(i.z)===1?Wi.x+=1e-4:Wi.z+=1e-4,Wi.normalize(),Wn.crossVectors(i,Wi)),Wn.normalize(),Fr.crossVectors(Wi,Wn),n[0]=Wn.x,n[4]=Fr.x,n[8]=Wi.x,n[1]=Wn.y,n[5]=Fr.y,n[9]=Wi.y,n[2]=Wn.z,n[6]=Fr.z,n[10]=Wi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],x=i[6],m=i[10],g=i[14],y=i[3],S=i[7],_=i[11],w=i[15],T=n[0],v=n[4],M=n[8],I=n[12],D=n[1],N=n[5],U=n[9],z=n[13],P=n[2],q=n[6],K=n[10],O=n[14],Q=n[3],G=n[7],H=n[11],J=n[15];return r[0]=a*T+o*D+l*P+c*Q,r[4]=a*v+o*N+l*q+c*G,r[8]=a*M+o*U+l*K+c*H,r[12]=a*I+o*z+l*O+c*J,r[1]=h*T+u*D+f*P+d*Q,r[5]=h*v+u*N+f*q+d*G,r[9]=h*M+u*U+f*K+d*H,r[13]=h*I+u*z+f*O+d*J,r[2]=p*T+x*D+m*P+g*Q,r[6]=p*v+x*N+m*q+g*G,r[10]=p*M+x*U+m*K+g*H,r[14]=p*I+x*z+m*O+g*J,r[3]=y*T+S*D+_*P+w*Q,r[7]=y*v+S*N+_*q+w*G,r[11]=y*M+S*U+_*K+w*H,r[15]=y*I+S*z+_*O+w*J,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=l*d-c*f,S=o*d-c*u,_=o*f-l*u,w=a*d-c*h,T=a*f-l*h,v=a*u-o*h;return e*(x*y-m*S+g*_)-i*(p*y-m*w+g*T)+n*(p*S-x*w+g*v)-r*(p*_-x*T+m*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*o-i*a,S=e*l-n*a,_=e*c-r*a,w=i*l-n*o,T=i*c-r*o,v=n*c-r*l,M=h*x-u*p,I=h*m-f*p,D=h*g-d*p,N=u*m-f*x,U=u*g-d*x,z=f*g-d*m,P=y*z-S*U+_*N+w*D-T*I+v*M;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const q=1/P;return t[0]=(o*z-l*U+c*N)*q,t[1]=(n*U-i*z-r*N)*q,t[2]=(x*v-m*T+g*w)*q,t[3]=(f*T-u*v-d*w)*q,t[4]=(l*D-a*z-c*I)*q,t[5]=(e*z-n*D+r*I)*q,t[6]=(m*_-p*v-g*S)*q,t[7]=(h*v-f*_+d*S)*q,t[8]=(a*U-o*D+c*M)*q,t[9]=(i*D-e*U-r*M)*q,t[10]=(p*T-x*_+g*y)*q,t[11]=(u*_-h*T-d*y)*q,t[12]=(o*I-a*N-l*M)*q,t[13]=(e*N-i*I+n*M)*q,t[14]=(x*S-p*w-m*y)*q,t[15]=(h*w-u*S+f*y)*q,this}scale(t){const e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,x=a*h,m=a*u,g=o*u,y=l*c,S=l*h,_=l*u,w=i.x,T=i.y,v=i.z;return n[0]=(1-(x+g))*w,n[1]=(d+_)*w,n[2]=(p-S)*w,n[3]=0,n[4]=(d-_)*T,n[5]=(1-(f+g))*T,n[6]=(m+y)*T,n[7]=0,n[8]=(p+S)*v,n[9]=(m-y)*v,n[10]=(1-(f+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Ms.set(n[0],n[1],n[2]).length();const o=Ms.set(n[4],n[5],n[6]).length(),l=Ms.set(n[8],n[9],n[10]).length();r<0&&(a=-a),rn.copy(this);const c=1/a,h=1/o,u=1/l;return rn.elements[0]*=c,rn.elements[1]*=c,rn.elements[2]*=c,rn.elements[4]*=h,rn.elements[5]*=h,rn.elements[6]*=h,rn.elements[8]*=u,rn.elements[9]*=u,rn.elements[10]*=u,e.setFromRotationMatrix(rn),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=hn,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n);let p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===hn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Ea)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=hn,l=!1){const c=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n);let p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===hn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===Ea)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Ms=new E,rn=new He,Od=new E(0,0,0),Bd=new E(1,1,1),Wn=new E,Fr=new E,Wi=new E,Jl=new He,Ql=new Bn;class Gn{constructor(t=0,e=0,i=0,n=Gn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ye(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ye(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ye(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:se("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Jl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Jl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ql.setFromEuler(this),this.setFromQuaternion(Ql,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Gn.DEFAULT_ORDER="XYZ";class Rl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let zd=0;const jl=new E,Ss=new Bn,Dn=new He,Nr=new E,er=new E,Gd=new E,Hd=new Bn,tc=new E(1,0,0),ec=new E(0,1,0),ic=new E(0,0,1),nc={type:"added"},Vd={type:"removed"},bs={type:"childadded",child:null},Za={type:"childremoved",child:null};class Hi extends gs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zd++}),this.uuid=Hn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Hi.DEFAULT_UP.clone();const t=new E,e=new Gn,i=new Bn,n=new E(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new He},normalMatrix:{value:new he}}),this.matrix=new He,this.matrixWorld=new He,this.matrixAutoUpdate=Hi.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Hi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ss.setFromAxisAngle(t,e),this.quaternion.multiply(Ss),this}rotateOnWorldAxis(t,e){return Ss.setFromAxisAngle(t,e),this.quaternion.premultiply(Ss),this}rotateX(t){return this.rotateOnAxis(tc,t)}rotateY(t){return this.rotateOnAxis(ec,t)}rotateZ(t){return this.rotateOnAxis(ic,t)}translateOnAxis(t,e){return jl.copy(t).applyQuaternion(this.quaternion),this.position.add(jl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(tc,t)}translateY(t){return this.translateOnAxis(ec,t)}translateZ(t){return this.translateOnAxis(ic,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Nr.copy(t):Nr.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(er,Nr,this.up):Dn.lookAt(Nr,er,this.up),this.quaternion.setFromRotationMatrix(Dn),n&&(Dn.extractRotation(n.matrixWorld),Ss.setFromRotationMatrix(Dn),this.quaternion.premultiply(Ss.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ce("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(nc),bs.child=t,this.dispatchEvent(bs),bs.child=null):Ce("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Vd),Za.child=t,this.dispatchEvent(Za),Za.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Dn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(nc),bs.child=t,this.dispatchEvent(bs),bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,t,Gd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,Hd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=n,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Hi.DEFAULT_UP=new E(0,1,0);Hi.DEFAULT_MATRIX_AUTO_UPDATE=!0;Hi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Ee extends Hi{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Wd={type:"move"};class $a{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Wd)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ee;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const zh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xn={h:0,s:0,l:0},Ur={h:0,s:0,l:0};function Ka(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Vt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Mi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,we.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=we.workingColorSpace){return this.r=t,this.g=e,this.b=i,we.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=we.workingColorSpace){if(t=Al(t,1),e=ye(e,0,1),i=ye(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Ka(a,r,t+1/3),this.g=Ka(a,r,t),this.b=Ka(a,r,t-1/3)}return we.colorSpaceToWorking(this,n),this}setStyle(t,e=Mi){function i(r){r!==void 0&&parseFloat(r)<1&&se("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:se("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);se("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Mi){const i=zh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):se("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=zn(t.r),this.g=zn(t.g),this.b=zn(t.b),this}copyLinearToSRGB(t){return this.r=Vs(t.r),this.g=Vs(t.g),this.b=Vs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Mi){return we.workingToColorSpace(Ti.copy(this),t),Math.round(ye(Ti.r*255,0,255))*65536+Math.round(ye(Ti.g*255,0,255))*256+Math.round(ye(Ti.b*255,0,255))}getHexString(t=Mi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=we.workingColorSpace){we.workingToColorSpace(Ti.copy(this),e);const i=Ti.r,n=Ti.g,r=Ti.b,a=Math.max(i,n,r),o=Math.min(i,n,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=we.workingColorSpace){return we.workingToColorSpace(Ti.copy(this),e),t.r=Ti.r,t.g=Ti.g,t.b=Ti.b,t}getStyle(t=Mi){we.workingToColorSpace(Ti.copy(this),t);const e=Ti.r,i=Ti.g,n=Ti.b;return t!==Mi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Xn),this.setHSL(Xn.h+t,Xn.s+e,Xn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Xn),t.getHSL(Ur);const i=vr(Xn.h,Ur.h,e),n=vr(Xn.s,Ur.s,e),r=vr(Xn.l,Ur.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ti=new Vt;Vt.NAMES=zh;class Xd extends Hi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gn,this.environmentIntensity=1,this.environmentRotation=new Gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const an=new E,In=new E,Ja=new E,Fn=new E,ws=new E,As=new E,sc=new E,Qa=new E,ja=new E,to=new E,eo=new Ze,io=new Ze,no=new Ze;class Qi{constructor(t=new E,e=new E,i=new E){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),an.subVectors(t,e),n.cross(an);const r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){an.subVectors(n,e),In.subVectors(i,e),Ja.subVectors(t,e);const a=an.dot(an),o=an.dot(In),l=an.dot(Ja),c=In.dot(In),h=In.dot(Ja),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Fn.x),l.addScaledVector(a,Fn.y),l.addScaledVector(o,Fn.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return eo.setScalar(0),io.setScalar(0),no.setScalar(0),eo.fromBufferAttribute(t,e),io.fromBufferAttribute(t,i),no.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(eo,r.x),a.addScaledVector(io,r.y),a.addScaledVector(no,r.z),a}static isFrontFacing(t,e,i,n){return an.subVectors(i,e),In.subVectors(t,e),an.cross(In).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return an.subVectors(this.c,this.b),In.subVectors(this.a,this.b),an.cross(In).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Qi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Qi.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return Qi.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return Qi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Qi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,r=this.c;let a,o;ws.subVectors(n,i),As.subVectors(r,i),Qa.subVectors(t,i);const l=ws.dot(Qa),c=As.dot(Qa);if(l<=0&&c<=0)return e.copy(i);ja.subVectors(t,n);const h=ws.dot(ja),u=As.dot(ja);if(h>=0&&u<=h)return e.copy(n);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(ws,a);to.subVectors(t,r);const d=ws.dot(to),p=As.dot(to);if(p>=0&&d<=p)return e.copy(r);const x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(As,o);const m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return sc.subVectors(r,n),o=(u-h)/(u-h+(d-p)),e.copy(n).addScaledVector(sc,o);const g=1/(m+x+f);return a=x*g,o=f*g,e.copy(i).addScaledVector(ws,a).addScaledVector(As,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class $s{constructor(t=new E(1/0,1/0,1/0),e=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(on.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(on.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=on.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,on):on.fromBufferAttribute(r,a),on.applyMatrix4(t.matrixWorld),this.expandByPoint(on);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),kr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),kr.copy(i.boundingBox)),kr.applyMatrix4(t.matrixWorld),this.union(kr)}const n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,on),on.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ir),Or.subVectors(this.max,ir),Ts.subVectors(t.a,ir),Es.subVectors(t.b,ir),Cs.subVectors(t.c,ir),Yn.subVectors(Es,Ts),qn.subVectors(Cs,Es),as.subVectors(Ts,Cs);let e=[0,-Yn.z,Yn.y,0,-qn.z,qn.y,0,-as.z,as.y,Yn.z,0,-Yn.x,qn.z,0,-qn.x,as.z,0,-as.x,-Yn.y,Yn.x,0,-qn.y,qn.x,0,-as.y,as.x,0];return!so(e,Ts,Es,Cs,Or)||(e=[1,0,0,0,1,0,0,0,1],!so(e,Ts,Es,Cs,Or))?!1:(Br.crossVectors(Yn,qn),e=[Br.x,Br.y,Br.z],so(e,Ts,Es,Cs,Or))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,on).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(on).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Nn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Nn=[new E,new E,new E,new E,new E,new E,new E,new E],on=new E,kr=new $s,Ts=new E,Es=new E,Cs=new E,Yn=new E,qn=new E,as=new E,ir=new E,Or=new E,Br=new E,os=new E;function so(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){os.fromArray(s,r);const o=n.x*Math.abs(os.x)+n.y*Math.abs(os.y)+n.z*Math.abs(os.z),l=t.dot(os),c=e.dot(os),h=i.dot(os);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const hi=new E,zr=new Tt;let Yd=0;class ai extends gs{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Yd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Uh,this.updateRanges=[],this.gpuType=bn,this.version=0,this._normalizationScale=t!==void 0?Fa(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)zr.fromBufferAttribute(this,e),zr.applyMatrix3(t),this.setXY(e,zr.x,zr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyMatrix3(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyMatrix4(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyNormalMatrix(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.transformDirection(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Tl(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):El(t,this.array)}}class Gh extends ai{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Hh extends ai{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Ue extends ai{constructor(t,e,i){super(new Float32Array(t),e,i)}}const qd=new $s,nr=new E,ro=new E;class Pl{constructor(t=new E,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):qd.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;nr.subVectors(t,this.center);const e=nr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(nr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ro.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(nr.copy(t.center).add(ro)),this.expandByPoint(nr.copy(t.center).sub(ro))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Zd=0;const $i=new He,ao=new Hi,Rs=new E,Xi=new $s,sr=new $s,yi=new E;class ui extends gs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Zd++}),this.uuid=Hn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(dd(t)?Hh:Gh)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new he().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return $i.makeRotationFromQuaternion(t),this.applyMatrix4($i),this}rotateX(t){return $i.makeRotationX(t),this.applyMatrix4($i),this}rotateY(t){return $i.makeRotationY(t),this.applyMatrix4($i),this}rotateZ(t){return $i.makeRotationZ(t),this.applyMatrix4($i),this}translate(t,e,i){return $i.makeTranslation(t,e,i),this.applyMatrix4($i),this}scale(t,e,i){return $i.makeScale(t,e,i),this.applyMatrix4($i),this}lookAt(t){return ao.lookAt(t),ao.updateMatrix(),this.applyMatrix4(ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,r=t.length;n<r;n++){const a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ue(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&se("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $s);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ce("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const r=e[i];Xi.setFromBufferAttribute(r),this.morphTargetsRelative?(yi.addVectors(this.boundingBox.min,Xi.min),this.boundingBox.expandByPoint(yi),yi.addVectors(this.boundingBox.max,Xi.max),this.boundingBox.expandByPoint(yi)):(this.boundingBox.expandByPoint(Xi.min),this.boundingBox.expandByPoint(Xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ce('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pl);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ce("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(t){const i=this.boundingSphere.center;if(Xi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];sr.setFromBufferAttribute(o),this.morphTargetsRelative?(yi.addVectors(Xi.min,sr.min),Xi.expandByPoint(yi),yi.addVectors(Xi.max,sr.max),Xi.expandByPoint(yi)):(Xi.expandByPoint(sr.min),Xi.expandByPoint(sr.max))}Xi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)yi.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(yi));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)yi.fromBufferAttribute(o,c),l&&(Rs.fromBufferAttribute(t,c),yi.add(Rs)),n=Math.max(n,i.distanceToSquared(yi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Ce('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ce("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,r=e.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ai(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new E,l[I]=new E;const h=new E,u=new E,f=new E,d=new Tt,p=new Tt,x=new Tt,m=new E,g=new E;function y(I,D,N){c[I]=c[D]=c[N]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,D),f.fromBufferAttribute(i,N),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,D),x.fromBufferAttribute(r,N),u.sub(h),f.sub(h),p.sub(d),x.sub(d);const U=1/(p.x*x.y-x.x*p.y);isFinite(U)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(U),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(U),o[I].add(m),o[D].add(m),o[N].add(m),l[I].add(g),l[D].add(g),l[N].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let I=0,D=S.length;I<D;++I){const N=S[I],U=N.start,z=N.count;for(let P=U,q=U+z;P<q;P+=3)y(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const _=new E,w=new E,T=new E,v=new E;function M(I){T.fromBufferAttribute(n,I),v.copy(T);const D=o[I];_.copy(D),_.sub(T.multiplyScalar(T.dot(D))).normalize(),w.crossVectors(v,D);const U=w.dot(l[I])<0?-1:1;a.setXYZW(I,_.x,_.y,_.z,U)}for(let I=0,D=i.count;I<D;++I)c[I]&&M(I);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ai(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);const n=new E,r=new E,a=new E,o=new E,l=new E,c=new E,h=new E,u=new E;if(t)for(let f=0,d=t.count;f<d;f+=3){const p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);n.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)yi.fromBufferAttribute(t,e),yi.normalize(),t.setXYZ(e,yi.x,yi.y,yi.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let d=0,p=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new ai(f,h,u)}if(this.index===null)return se("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ui,i=this.index.array,n=this.attributes;for(const o in n){const l=n[o],c=t(l,i);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const n=t.attributes;for(const c in n){const h=n[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class $d{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Uh,this.updateRanges=[],this.version=0,this.uuid=Hn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,r=this.stride;n<r;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=rc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=rc(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function rc(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Hn()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const Ii=new E;class Pa{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?Fa(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ii.fromBufferAttribute(this,e),Ii.applyMatrix4(t),this.setXYZ(e,Ii.x,Ii.y,Ii.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ii.fromBufferAttribute(this,e),Ii.applyNormalMatrix(t),this.setXYZ(e,Ii.x,Ii.y,Ii.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ii.fromBufferAttribute(this,e),Ii.transformDirection(t),this.setXYZ(e,Ii.x,Ii.y,Ii.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Ra("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return new ai(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Pa(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Ra("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Tl(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):El(t,this.data.array)}}const oo=new E,Kd=new E,Jd=new he;class Kn{constructor(t=new E(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=oo.subVectors(i,e).cross(Kd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const n=t.delta(oo),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Jd.getNormalMatrix(t),n=this.coplanarPoint(oo).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let Qd=0;class Pr extends gs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Qd++}),this.uuid=Hn(),this.name="",this.type="Material",this.blending=mr,this.side=ns,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mh,this.blendDst=gh,this.blendEquation=Os,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Vt(0,0,0),this.blendAlpha=0,this.depthFunc=br,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ad,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Va,this.stencilZFail=Va,this.stencilZPass=Va,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){se(`Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){se(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Vt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Kn().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Tt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Tt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Bs extends Pr{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Vt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ps;const rr=new E,Ls=new E,Ds=new E,Is=new Tt,ar=new Tt,Vh=new He,Gr=new E,or=new E,Hr=new E,ac=new Tt,lo=new Tt,oc=new Tt;class lr extends Hi{constructor(t=new Bs){if(super(),this.isSprite=!0,this.type="Sprite",Ps===void 0){Ps=new ui;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new $d(e,5);Ps.setIndex([0,1,2,0,2,3]),Ps.setAttribute("position",new Pa(i,3,0,!1)),Ps.setAttribute("uv",new Pa(i,2,3,!1))}this.geometry=Ps,this.material=t,this.center=new Tt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Ce('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ls.setFromMatrixScale(this.matrixWorld),Vh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ds.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ls.multiplyScalar(-Ds.z);const i=this.material.rotation;let n,r;i!==0&&(r=Math.cos(i),n=Math.sin(i));const a=this.center;Vr(Gr.set(-.5,-.5,0),Ds,a,Ls,n,r),Vr(or.set(.5,-.5,0),Ds,a,Ls,n,r),Vr(Hr.set(.5,.5,0),Ds,a,Ls,n,r),ac.set(0,0),lo.set(1,0),oc.set(1,1);let o=t.ray.intersectTriangle(Gr,or,Hr,!1,rr);if(o===null&&(Vr(or.set(-.5,.5,0),Ds,a,Ls,n,r),lo.set(0,1),o=t.ray.intersectTriangle(Gr,Hr,or,!1,rr),o===null))return;const l=t.ray.origin.distanceTo(rr);l<t.near||l>t.far||e.push({distance:l,point:rr.clone(),uv:Qi.getInterpolation(rr,Gr,or,Hr,ac,lo,oc,new Tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function Vr(s,t,e,i,n,r){Is.subVectors(s,e).addScalar(.5).multiply(i),n!==void 0?(ar.x=r*Is.x-n*Is.y,ar.y=n*Is.x+r*Is.y):ar.copy(Is),s.copy(t),s.x+=ar.x,s.y+=ar.y,s.applyMatrix4(Vh)}const Un=new E,co=new E,Wr=new E,Xr=new E;class Wh{constructor(t=new E,e=new E(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Un)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Un.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Un.copy(this.origin).addScaledVector(this.direction,e),Un.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){co.copy(t).add(e).multiplyScalar(.5),Wr.copy(e).sub(t).normalize(),Xr.copy(this.origin).sub(co);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Wr),o=Xr.dot(this.direction),l=-Xr.dot(Wr),c=Xr.lengthSq(),h=Math.abs(1-a*a);let u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){const x=1/h;u*=x,f*=x,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(co).addScaledVector(Wr,f),d}intersectSphere(t,e){if(t.radius<0)return null;Un.subVectors(t.center,this.origin);const i=Un.dot(this.direction),n=Un.dot(Un)-i*i,r=t.radius*t.radius;if(n>r)return null;const a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Un)!==null}intersectTriangle(t,e,i,n,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,f=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,m=e.z-a.z,g=i.x-a.x,y=i.y-a.y,S=i.z-a.z,_=Math.abs(l),w=Math.abs(c),T=Math.abs(h);let v,M,I,D,N,U,z,P,q,K,O,Q;if(_>=w&&_>=T?(I=l,U=u,q=p,Q=g,l>=0?(v=c,M=h,D=f,N=d,z=x,P=m,K=y,O=S):(v=h,M=c,D=d,N=f,z=m,P=x,K=S,O=y)):w>=T?(I=c,U=f,q=x,Q=y,c>=0?(v=h,M=l,D=d,N=u,z=m,P=p,K=S,O=g):(v=l,M=h,D=u,N=d,z=p,P=m,K=g,O=S)):(I=h,U=d,q=m,Q=S,h>=0?(v=l,M=c,D=u,N=f,z=p,P=x,K=g,O=y):(v=c,M=l,D=f,N=u,z=x,P=p,K=y,O=g)),I===0)return null;const G=v/I,H=M/I,J=1/I,bt=D-G*U,Ot=N-H*U,$=z-G*q,pt=P-H*q,mt=K-G*Q,Dt=O-H*Q,wt=mt*pt-Dt*$,Jt=bt*Dt-Ot*mt,Re=$*Ot-pt*bt;if(n){if(wt<0||Jt<0||Re<0)return null}else if((wt<0||Jt<0||Re<0)&&(wt>0||Jt>0||Re>0))return null;const Rt=wt+Jt+Re;if(Rt===0)return null;const de=J*(wt*U+Jt*q+Re*Q);return(Rt>0?de<0:de>0)?null:this.at(de/Rt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Kt extends Pr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.combine=vh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const lc=new He,ls=new Wh,Yr=new Pl,cc=new E,qr=new E,Zr=new E,$r=new E,ho=new E,Kr=new E,hc=new E,Jr=new E;class At extends Hi{constructor(t=new ui,e=new Kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){const o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const o=this.morphTargetInfluences;if(r&&o){Kr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(ho.fromBufferAttribute(u,t),a?Kr.addScaledVector(ho,h):Kr.addScaledVector(ho.sub(e),h))}e.add(Kr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Yr.copy(i.boundingSphere),Yr.applyMatrix4(r),ls.copy(t.ray).recast(t.near),!(Yr.containsPoint(ls.origin)===!1&&(ls.intersectSphere(Yr,cc)===null||ls.origin.distanceToSquared(cc)>(t.far-t.near)**2))&&(lc.copy(r).invert(),ls.copy(t.ray).applyMatrix4(lc),!(i.boundingBox!==null&&ls.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ls)))}_computeIntersections(t,e,i){let n;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){const m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,w=S;_<w;_+=3){const T=o.getX(_),v=o.getX(_+1),M=o.getX(_+2);n=Qr(this,g,t,i,c,h,u,T,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){const y=o.getX(m),S=o.getX(m+1),_=o.getX(m+2);n=Qr(this,a,t,i,c,h,u,y,S,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){const m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,w=S;_<w;_+=3){const T=_,v=_+1,M=_+2;n=Qr(this,g,t,i,c,h,u,T,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){const y=m,S=m+1,_=m+2;n=Qr(this,a,t,i,c,h,u,y,S,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}}function jd(s,t,e,i,n,r,a,o){let l;if(t.side===Gi?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===ns,o),l===null)return null;Jr.copy(o),Jr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Jr);return c<e.near||c>e.far?null:{distance:c,point:Jr.clone(),object:s}}function Qr(s,t,e,i,n,r,a,o,l,c){s.getVertexPosition(o,qr),s.getVertexPosition(l,Zr),s.getVertexPosition(c,$r);const h=jd(s,t,e,i,qr,Zr,$r,hc);if(h){const u=new E;Qi.getBarycoord(hc,qr,Zr,$r,u),n&&(h.uv=Qi.getInterpolatedAttribute(n,o,l,c,u,new Tt)),r&&(h.uv1=Qi.getInterpolatedAttribute(r,o,l,c,u,new Tt)),a&&(h.normal=Qi.getInterpolatedAttribute(a,o,l,c,u,new E),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new E,materialIndex:0};Qi.getNormal(qr,Zr,$r,f.normal),h.face=f,h.barycoord=u}return h}class tf extends Ci{constructor(t=null,e=1,i=1,n,r,a,o,l,c=Si,h=Si,u,f){super(null,a,o,l,c,h,n,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const cs=new Pl,ef=new Tt(.5,.5),jr=new E;class La{constructor(t=new Kn,e=new Kn,i=new Kn,n=new Kn,r=new Kn,a=new Kn){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=hn,i=!1){const n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],y=r[12],S=r[13],_=r[14],w=r[15];if(n[0].setComponents(c-a,d-h,g-p,w-y).normalize(),n[1].setComponents(c+a,d+h,g+p,w+y).normalize(),n[2].setComponents(c+o,d+u,g+x,w+S).normalize(),n[3].setComponents(c-o,d-u,g-x,w-S).normalize(),i)n[4].setComponents(l,f,m,_).normalize(),n[5].setComponents(c-l,d-f,g-m,w-_).normalize();else if(n[4].setComponents(c-l,d-f,g-m,w-_).normalize(),e===hn)n[5].setComponents(c+l,d+f,g+m,w+_).normalize();else if(e===Ea)n[5].setComponents(l,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),cs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),cs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(cs)}intersectsSprite(t){cs.center.set(0,0,0);const e=ef.distanceTo(t.center);return cs.radius=.7071067811865476+e,cs.applyMatrix4(t.matrixWorld),this.intersectsSphere(cs)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(jr.x=n.normal.x>0?t.max.x:t.min.x,jr.y=n.normal.y>0?t.max.y:t.min.y,jr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(jr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const uc=new He;class Ll{constructor(){this.coordinateSystem=hn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){const r=e[n];uc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new La),i[n].setFromProjectionMatrix(uc,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new La),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new Ll().copy(this)}}class Xh extends Ci{constructor(t=[],e=Ws,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Na extends Ci{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ys extends Ci{constructor(t,e,i=Tn,n,r,a,o=Si,l=Si,c,h=ss,u=1){if(h!==ss&&h!==ts)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:u};super(f,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Cl(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class Yh extends Ys{constructor(t,e=Tn,i=Ws,n,r,a=Si,o=Si,l,c=ss){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class qh extends Ci{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class ji extends ui{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};const o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,d=0;p("z","y","x",-1,-1,i,e,t,a,r,0),p("z","y","x",1,-1,i,e,-t,a,r,1),p("x","z","y",1,1,t,i,e,n,a,2),p("x","z","y",1,-1,t,i,-e,n,a,3),p("x","y","z",1,-1,t,e,i,n,r,4),p("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Ue(c,3)),this.setAttribute("normal",new Ue(h,3)),this.setAttribute("uv",new Ue(u,2));function p(x,m,g,y,S,_,w,T,v,M,I){const D=_/v,N=w/M,U=_/2,z=w/2,P=T/2,q=v+1,K=M+1;let O=0,Q=0;const G=new E;for(let H=0;H<K;H++){const J=H*N-z;for(let bt=0;bt<q;bt++){const Ot=bt*D-U;G[x]=Ot*y,G[m]=J*S,G[g]=P,c.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[g]=T>0?1:-1,h.push(G.x,G.y,G.z),u.push(bt/v),u.push(1-H/M),O+=1}}for(let H=0;H<M;H++)for(let J=0;J<v;J++){const bt=f+J+q*H,Ot=f+J+q*(H+1),$=f+(J+1)+q*(H+1),pt=f+(J+1)+q*H;l.push(bt,Ot,pt),l.push(Ot,$,pt),Q+=6}o.addGroup(d,Q,I),d+=Q,f+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ji(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class es extends ui{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new E,h=new Tt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=i+u/e*n;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Ue(a,3)),this.setAttribute("normal",new Ue(o,3)),this.setAttribute("uv",new Ue(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new es(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ei extends ui{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;n=Math.floor(n),r=Math.floor(r);const h=[],u=[],f=[],d=[];let p=0;const x=[],m=i/2;let g=0;y(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Ue(u,3)),this.setAttribute("normal",new Ue(f,3)),this.setAttribute("uv",new Ue(d,2));function y(){const _=new E,w=new E;let T=0;const v=(e-t)/i;for(let M=0;M<=r;M++){const I=[],D=M/r,N=D*(e-t)+t;for(let U=0;U<=n;U++){const z=U/n,P=z*l+o,q=Math.sin(P),K=Math.cos(P);w.x=N*q,w.y=-D*i+m,w.z=N*K,u.push(w.x,w.y,w.z),_.set(q,v,K).normalize(),f.push(_.x,_.y,_.z),d.push(z,1-D),I.push(p++)}x.push(I)}for(let M=0;M<n;M++)for(let I=0;I<r;I++){const D=x[I][M],N=x[I+1][M],U=x[I+1][M+1],z=x[I][M+1];(t>0||I!==0)&&(h.push(D,N,z),T+=3),(e>0||I!==r-1)&&(h.push(N,U,z),T+=3)}c.addGroup(g,T,0),g+=T}function S(_){const w=p,T=new Tt,v=new E;let M=0;const I=_===!0?t:e,D=_===!0?1:-1;for(let U=1;U<=n;U++)u.push(0,m*D,0),f.push(0,D,0),d.push(.5,.5),p++;const N=p;for(let U=0;U<=n;U++){const P=U/n*l+o,q=Math.cos(P),K=Math.sin(P);v.x=I*K,v.y=m*D,v.z=I*q,u.push(v.x,v.y,v.z),f.push(0,D,0),T.x=q*.5+.5,T.y=K*.5*D+.5,d.push(T.x,T.y),p++}for(let U=0;U<n;U++){const z=w+U,P=N+U;_===!0?h.push(P,P+1,z):h.push(P+1,P,z),M+=3}c.addGroup(g,M,_===!0?1:2),g+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ei(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Da extends Ei{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Da(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Rn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){se("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let n=0;const r=i.length;let a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);const h=i[n],f=i[n+1]-h,d=(a-h)/f;return(n+d)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);const a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new Tt:new E);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new E,n=[],r=[],a=[],o=new E,l=new He;for(let d=0;d<=t;d++){const p=d/t;n[d]=this.getTangentAt(p,new E)}r[0]=new E,a[0]=new E;let c=Number.MAX_VALUE;const h=Math.abs(n[0].x),u=Math.abs(n[0].y),f=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(n[d-1],n[d]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(ye(n[d-1].dot(n[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(n[d],r[d])}if(e===!0){let d=Math.acos(ye(r[0].dot(r[t]),-1,1));d/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(n[p],d*p)),a[p].crossVectors(n[p],r[p])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Dl extends Rn{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Tt){const i=e,n=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class nf extends Dl{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Il(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,n(a,o,f,d)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+i*o}}}const dc=new E,fc=new E,uo=new Il,fo=new Il,po=new Il;class ln extends Rn{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new E){const i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(fc.subVectors(n[0],n[1]).add(n[0]),c=fc);const u=n[o%r],f=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(dc.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=dc),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),uo.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,m),fo.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,m),po.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(uo.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),fo.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),po.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(uo.calc(l),fo.calc(l),po.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new E().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function pc(s,t,e,i,n){const r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function sf(s,t){const e=1-s;return e*e*t}function rf(s,t){return 2*(1-s)*s*t}function af(s,t){return s*s*t}function xr(s,t,e,i){return sf(s,t)+rf(s,e)+af(s,i)}function of(s,t){const e=1-s;return e*e*e*t}function lf(s,t){const e=1-s;return 3*e*e*s*t}function cf(s,t){return 3*(1-s)*s*s*t}function hf(s,t){return s*s*s*t}function yr(s,t,e,i,n){return of(s,t)+lf(s,e)+cf(s,i)+hf(s,n)}class Zh extends Rn{constructor(t=new Tt,e=new Tt,i=new Tt,n=new Tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new Tt){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yr(t,n.x,r.x,a.x,o.x),yr(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class uf extends Rn{constructor(t=new E,e=new E,i=new E,n=new E){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new E){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yr(t,n.x,r.x,a.x,o.x),yr(t,n.y,r.y,a.y,o.y),yr(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class $h extends Rn{constructor(t=new Tt,e=new Tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Tt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class df extends Rn{constructor(t=new E,e=new E){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new E){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new E){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Kh extends Rn{constructor(t=new Tt,e=new Tt,i=new Tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Tt){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(xr(t,n.x,r.x,a.x),xr(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Jh extends Rn{constructor(t=new E,e=new E,i=new E){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new E){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(xr(t,n.x,r.x,a.x),xr(t,n.y,r.y,a.y),xr(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Fl extends Rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Tt){const i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(pc(o,l.x,c.x,h.x,u.x),pc(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new Tt().fromArray(n))}return this}}var cl=Object.freeze({__proto__:null,ArcCurve:nf,CatmullRomCurve3:ln,CubicBezierCurve:Zh,CubicBezierCurve3:uf,EllipseCurve:Dl,LineCurve:$h,LineCurve3:df,QuadraticBezierCurve:Kh,QuadraticBezierCurve3:Jh,SplineCurve:Fl});class ff extends Rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new cl[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),n=this.getCurveLengths();let r=0;for(;r<n.length;){if(n[r]>=i){const a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let n=0,r=this.curves;n<r.length;n++){const a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(new cl[n.type]().fromJSON(n))}return this.cacheLengths=null,this}}class mc extends ff{constructor(t){super(),this.type="Path",this.currentPoint=new Tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new $h(this.currentPoint.clone(),new Tt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){const r=new Kh(this.currentPoint.clone(),new Tt(t,e),new Tt(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){const o=new Zh(this.currentPoint.clone(),new Tt(t,e),new Tt(i,n),new Tt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Fl(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){const c=new Dl(t,e,i,n,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class us extends mc{constructor(t){super(t),this.uuid=Hn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(new mc().fromJSON(n))}return this}}function pf(s,t,e=2){const i=t&&t.length,n=i?t[0]*e:s.length;let r=Qh(s,0,n,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=yf(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let f=e;f<n;f+=e){const d=s[f],p=s[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Er(r,a,e,o,l,c,0),a}function Qh(s,t,e,i,n){let r;if(n===Pf(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=gc(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=gc(a/i|0,s[a],s[a+1],r);return r&&qs(r,r.next)&&(Rr(r),r=r.next),r}function ms(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(qs(e,e.next)||ti(e.prev,e,e.next)===0)){if(Rr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Er(s,t,e,i,n,r,a){if(!s)return;!a&&r&&wf(s,i,n,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?gf(s,i,n,r):mf(s)){t.push(l.i,s.i,c.i),Rr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=vf(ms(s),t),Er(s,t,e,i,n,r,2)):a===2&&xf(s,t,e,i,n,r):Er(ms(s),t,e,i,n,r,1);break}}}function mf(s){const t=s.prev,e=s,i=s.next;if(ti(t,e,i)>=0)return!1;const n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),f=Math.max(n,r,a),d=Math.max(o,l,c);let p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&fr(n,o,r,l,a,c,p.x,p.y)&&ti(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function gf(s,t,e,i){const n=s.prev,r=s,a=s.next;if(ti(n,r,a)>=0)return!1;const o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),x=Math.max(o,l,c),m=Math.max(h,u,f),g=hl(d,p,t,e,i),y=hl(x,m,t,e,i);let S=s.prevZ,_=s.nextZ;for(;S&&S.z>=g&&_&&_.z<=y;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==n&&S!==a&&fr(o,h,l,u,c,f,S.x,S.y)&&ti(S.prev,S,S.next)>=0||(S=S.prevZ,_.x>=d&&_.x<=x&&_.y>=p&&_.y<=m&&_!==n&&_!==a&&fr(o,h,l,u,c,f,_.x,_.y)&&ti(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;S&&S.z>=g;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==n&&S!==a&&fr(o,h,l,u,c,f,S.x,S.y)&&ti(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;_&&_.z<=y;){if(_.x>=d&&_.x<=x&&_.y>=p&&_.y<=m&&_!==n&&_!==a&&fr(o,h,l,u,c,f,_.x,_.y)&&ti(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function vf(s,t){let e=s;do{const i=e.prev,n=e.next.next;!qs(i,n)&&tu(i,e,e.next,n)&&Cr(i,n)&&Cr(n,i)&&(t.push(i.i,e.i,n.i),Rr(e),Rr(e.next),e=s=n),e=e.next}while(e!==s);return ms(e)}function xf(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Ef(a,o)){let l=eu(a,o);a=ms(a,a.next),l=ms(l,l.next),Er(a,t,e,i,n,r,0),Er(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function yf(s,t,e,i){const n=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=Qh(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(Tf(c))}n.sort(_f);for(let r=0;r<n.length;r++)e=Mf(n[r],e);return e}function _f(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function Mf(s,t){const e=Sf(s,t);if(!e)return t;const i=eu(e,s);return ms(i,i.next),ms(e,e.next)}function Sf(s,t){let e=t;const i=s.x,n=s.y;let r=-1/0,a;if(qs(s,e))return e;do{if(qs(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){const u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&jh(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){const u=Math.abs(n-e.y)/(i-e.x);Cr(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&bf(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function bf(s,t){return ti(s.prev,s,t.prev)<0&&ti(t.next,s,s.next)<0}function wf(s,t,e,i){let n=s;do n.z===0&&(n.z=hl(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,Af(n)}function Af(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function hl(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Tf(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function jh(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function fr(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&jh(s,t,e,i,n,r,a,o)}function Ef(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Cf(s,t)&&(Cr(s,t)&&Cr(t,s)&&Rf(s,t)&&(ti(s.prev,s,t.prev)||ti(s,t.prev,t))||qs(s,t)&&ti(s.prev,s,s.next)>0&&ti(t.prev,t,t.next)>0)}function ti(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function qs(s,t){return s.x===t.x&&s.y===t.y}function tu(s,t,e,i){const n=ea(ti(s,t,e)),r=ea(ti(s,t,i)),a=ea(ti(e,i,s)),o=ea(ti(e,i,t));return!!(n!==r&&a!==o||n===0&&ta(s,e,t)||r===0&&ta(s,i,t)||a===0&&ta(e,s,i)||o===0&&ta(e,t,i))}function ta(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ea(s){return s>0?1:s<0?-1:0}function Cf(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&tu(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Cr(s,t){return ti(s.prev,s,s.next)<0?ti(s,t,s.next)>=0&&ti(s,s.prev,t)>=0:ti(s,t,s.prev)<0||ti(s,s.next,t)<0}function Rf(s,t){let e=s,i=!1;const n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function eu(s,t){const e=ul(s.i,s.x,s.y),i=ul(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function gc(s,t,e,i){const n=ul(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Rr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function ul(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Pf(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}class Lf{static triangulate(t,e,i=2){return pf(t,e,i)}}class _r{static area(t){const e=t.length;let i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return _r.area(t)<0}static triangulateShape(t,e){const i=[],n=[],r=[];vc(t),xc(i,t);let a=t.length;e.forEach(vc);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,xc(i,e[l]);const o=Lf.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function vc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function xc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Mr extends ui{constructor(t=[new Tt(0,-.5),new Tt(.5,0),new Tt(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=ye(n,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new E,f=new Tt,d=new E,p=new E,x=new E;let m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=e;y++){const S=i+y*h*n,_=Math.sin(S),w=Math.cos(S);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*_,u.y=t[T].y,u.z=t[T].x*w,a.push(u.x,u.y,u.z),f.x=y/e,f.y=T/(t.length-1),o.push(f.x,f.y);const v=l[3*T+0]*_,M=l[3*T+1],I=l[3*T+0]*w;c.push(v,M,I)}}for(let y=0;y<e;y++)for(let S=0;S<t.length-1;S++){const _=S+y*t.length,w=_,T=_+t.length,v=_+t.length+1,M=_+1;r.push(w,T,M),r.push(v,M,T)}this.setIndex(r),this.setAttribute("position",new Ue(a,3)),this.setAttribute("uv",new Ue(o,2)),this.setAttribute("normal",new Ue(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mr(t.points,t.segments,t.phiStart,t.phiLength)}}class is extends ui{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,f=e/l,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){const y=g*f-a;for(let S=0;S<c;S++){const _=S*u-r;p.push(_,-y,0),x.push(0,0,1),m.push(S/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){const S=y+c*g,_=y+c*(g+1),w=y+1+c*(g+1),T=y+1+c*g;d.push(S,_,T),d.push(_,w,T)}this.setIndex(d),this.setAttribute("position",new Ue(p,3)),this.setAttribute("normal",new Ue(x,3)),this.setAttribute("uv",new Ue(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new is(t.width,t.height,t.widthSegments,t.heightSegments)}}class Jn extends ui{constructor(t=new us([new Tt(0,.5),new Tt(-.5,-.5),new Tt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],n=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Ue(n,3)),this.setAttribute("normal",new Ue(r,3)),this.setAttribute("uv",new Ue(a,2));function c(h){const u=n.length/3,f=h.extractPoints(e);let d=f.shape;const p=f.holes;_r.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){const y=p[m];_r.isClockWise(y)===!0&&(p[m]=y.reverse())}const x=_r.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){const y=p[m];d=d.concat(y)}for(let m=0,g=d.length;m<g;m++){const y=d[m];n.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let m=0,g=x.length;m<g;m++){const y=x[m],S=y[0]+u,_=y[1]+u,w=y[2]+u;i.push(S,_,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Df(e,t)}static fromJSON(t,e){const i=[];for(let n=0,r=t.shapes.length;n<r;n++){const a=e[t.shapes[n]];i.push(a)}return new Jn(i,t.curveSegments)}}function Df(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){const n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}class Te extends ui{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new E,f=new E,d=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){const y=[],S=g/i,_=a+S*o,w=t*Math.cos(_),T=Math.sqrt(t*t-w*w);let v=0;g===0&&a===0?v=.5/e:g===i&&l===Math.PI&&(v=-.5/e);for(let M=0;M<=e;M++){const I=M/e,D=n+I*r;u.x=-T*Math.cos(D),u.y=w,u.z=T*Math.sin(D),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(I+v,1-S),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<e;y++){const S=h[g][y+1],_=h[g][y],w=h[g+1][y],T=h[g+1][y+1];(g!==0||a>0)&&d.push(S,_,T),(g!==i-1||l<Math.PI)&&d.push(_,w,T)}this.setIndex(d),this.setAttribute("position",new Ue(p,3)),this.setAttribute("normal",new Ue(x,3)),this.setAttribute("uv",new Ue(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Te(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Mn extends ui{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);const l=[],c=[],h=[],u=[],f=new E,d=new E,p=new E;for(let x=0;x<=i;x++){const m=a+x/i*o;for(let g=0;g<=n;g++){const y=g/n*r;d.x=(t+e*Math.cos(m))*Math.cos(y),d.y=(t+e*Math.cos(m))*Math.sin(y),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/n),u.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=n;m++){const g=(n+1)*x+m-1,y=(n+1)*(x-1)+m-1,S=(n+1)*(x-1)+m,_=(n+1)*x+m;l.push(g,y,_),l.push(y,S,_)}this.setIndex(l),this.setAttribute("position",new Ue(c,3)),this.setAttribute("normal",new Ue(h,3)),this.setAttribute("uv",new Ue(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mn(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Gs extends ui{constructor(t=new Jh(new E(-1,-1,0),new E(-1,1,0),new E(1,1,0)),e=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new E,l=new E,c=new Tt;let h=new E;const u=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Ue(u,3)),this.setAttribute("normal",new Ue(f,3)),this.setAttribute("uv",new Ue(d,2));function x(){for(let S=0;S<e;S++)m(S);m(r===!1?e:0),y(),g()}function m(S){h=t.getPointAt(S/e,h);const _=a.normals[S],w=a.binormals[S];for(let T=0;T<=n;T++){const v=T/n*Math.PI*2,M=Math.sin(v),I=-Math.cos(v);l.x=I*_.x+M*w.x,l.y=I*_.y+M*w.y,l.z=I*_.z+M*w.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function g(){for(let S=1;S<=e;S++)for(let _=1;_<=n;_++){const w=(n+1)*(S-1)+(_-1),T=(n+1)*S+(_-1),v=(n+1)*S+_,M=(n+1)*(S-1)+_;p.push(w,T,M),p.push(T,v,M)}}function y(){for(let S=0;S<=e;S++)for(let _=0;_<=n;_++)c.x=S/e,c.y=_/n,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Gs(new cl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function Zs(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];if(yc(n))n.isRenderTargetTexture?(se("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(yc(n[0])){const r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function Fi(s){const t={};for(let e=0;e<s.length;e++){const i=Zs(s[e]);for(const n in i)t[n]=i[n]}return t}function yc(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function If(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function iu(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:we.workingColorSpace}const Ff={clone:Zs,merge:Fi};var Nf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Uf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Cn extends Pr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nf,this.fragmentShader=Uf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Zs(t.uniforms),this.uniformsGroups=If(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Vt().setHex(n.value);break;case"v2":this.uniforms[i].value=new Tt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new E().fromArray(n.value);break;case"v4":this.uniforms[i].value=new Ze().fromArray(n.value);break;case"m3":this.uniforms[i].value=new he().fromArray(n.value);break;case"m4":this.uniforms[i].value=new He().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class kf extends Cn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Of extends Pr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=sd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Bf extends Pr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const ia=new E,na=new Bn,xn=new E;class nu extends Hi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new He,this.projectionMatrix=new He,this.projectionMatrixInverse=new He,this.coordinateSystem=hn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ia,na,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ia,na,xn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(ia,na,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ia,na,xn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Zn=new E,_c=new Tt,Mc=new Tt;class cn extends nu{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Tr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(gr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Tr*2*Math.atan(Math.tan(gr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Zn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z),Zn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z)}getViewSize(t,e){return this.getViewBounds(t,_c,Mc),e.subVectors(Mc,_c)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(gr*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class zf extends nu{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Fs=-90,Ns=1;class dl extends Hi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new cn(Fs,Ns,t,e);n.layers=this.layers,this.add(n);const r=new cn(Fs,Ns,t,e);r.layers=this.layers,this.add(r);const a=new cn(Fs,Ns,t,e);a.layers=this.layers,this.add(a);const o=new cn(Fs,Ns,t,e);o.layers=this.layers,this.add(o);const l=new cn(Fs,Ns,t,e);l.layers=this.layers,this.add(l);const c=new cn(Fs,Ns,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===hn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ea)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class Gf extends cn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const Sc=new He;class Hf{constructor(t,e,i=0,n=1/0){this.ray=new Wh(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Rl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Ce("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Sc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Sc),this}intersectObject(t,e=!0,i=[]){return fl(t,this,i,e),i.sort(bc),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)fl(t[n],this,i,e);return i.sort(bc),i}}function bc(s,t){return s.distance-t.distance}function fl(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)fl(r[a],t,e,!0)}}function wc(s,t,e,i){const n=Vf(i);switch(e){case Ph:return s*t;case Dh:return s*t/n.components*n.byteLength;case Sl:return s*t/n.components*n.byteLength;case ps:return s*t*2/n.components*n.byteLength;case bl:return s*t*2/n.components*n.byteLength;case Lh:return s*t*3/n.components*n.byteLength;case wn:return s*t*4/n.components*n.byteLength;case wl:return s*t*4/n.components*n.byteLength;case pa:case ma:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ga:case va:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Fo:case Uo:return Math.max(s,16)*Math.max(t,8)/4;case Io:case No:return Math.max(s,8)*Math.max(t,8)/2;case ko:case Oo:case zo:case Go:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Bo:case ba:case Ho:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Wo:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Xo:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case qo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case $o:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ko:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Jo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Qo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case jo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case tl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case el:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case il:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case nl:case sl:case rl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case al:case ol:return Math.ceil(s/4)*Math.ceil(t/4)*8;case wa:case ll:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Vf(s){switch(s){case Ji:case Th:return{byteLength:1,components:1};case Ar:case Eh:case En:return{byteLength:2,components:1};case _l:case Ml:return{byteLength:2,components:4};case Tn:case yl:case bn:return{byteLength:4,components:1};case Ch:case Rh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:xl}}));typeof window<"u"&&(window.__THREE__?se("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=xl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function su(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Wf(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){const p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){const x=u[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}var Xf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yf=`#ifdef USE_ALPHAHASH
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
#endif`,qf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$f=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Jf=`#ifdef USE_AOMAP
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
#endif`,Qf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,jf=`#ifdef USE_BATCHING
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
#endif`,tp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ep=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ip=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,np=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,sp=`#ifdef USE_IRIDESCENCE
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
#endif`,rp=`#ifdef USE_BUMPMAP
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
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,op=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,lp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,cp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,hp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,up=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,dp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,fp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,pp=`#define PI 3.141592653589793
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
} // validated`,mp=`vec3 transformedNormal = objectNormal;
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
#endif`,gp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,xp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,yp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,_p="gl_FragColor = linearToOutputTexel( gl_FragColor );",Mp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Sp=`#ifdef USE_ENVMAP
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
#endif`,bp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,wp=`#ifdef USE_ENVMAP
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
#endif`,Ap=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Tp=`#ifdef USE_ENVMAP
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
#endif`,Ep=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Cp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Rp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Pp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Lp=`#ifdef USE_GRADIENTMAP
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
}`,Dp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ip=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Np=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Up=`#ifdef USE_ENVMAP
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
#endif`,kp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Op=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Bp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,zp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Gp=`PhysicalMaterial material;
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
#endif`,Hp=`uniform sampler2D dfgLUT;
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
}`,Vp=`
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
#endif`,Wp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Xp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Yp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,qp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$p=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Jp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Qp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,jp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,t0=`#if defined( USE_POINTS_UV )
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
#endif`,e0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,i0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,n0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,s0=`#if defined( USE_MORPHCOLORS )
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
#endif`,r0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,a0=`#ifdef USE_MORPHTARGETS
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
#endif`,o0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,l0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,c0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,h0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,u0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,d0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,f0=`#ifdef USE_NORMALMAP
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
#endif`,p0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,m0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,g0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,v0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,x0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,y0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,_0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,M0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,S0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,b0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,w0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,A0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,T0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,E0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,C0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,R0=`float getShadowMask() {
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
}`,P0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,L0=`#ifdef USE_SKINNING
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
#endif`,D0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,I0=`#ifdef USE_SKINNING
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
#endif`,F0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,N0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,U0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,k0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,O0=`#ifdef USE_TRANSMISSION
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
#endif`,B0=`#ifdef USE_TRANSMISSION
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
#endif`,z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,G0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,H0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,V0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const W0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,X0=`uniform sampler2D t2D;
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
}`,Y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,q0=`uniform float backgroundBlurriness;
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
}`,Z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,K0=`#include <common>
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
}`,J0=`#if DEPTH_PACKING == 3200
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
}`,Q0=`#define DISTANCE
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
}`,j0=`#define DISTANCE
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
}`,tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,em=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,im=`uniform float scale;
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
}`,nm=`uniform vec3 diffuse;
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
}`,sm=`#include <common>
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
}`,rm=`uniform vec3 diffuse;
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
}`,am=`#define LAMBERT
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
}`,om=`#define LAMBERT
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
}`,lm=`#define MATCAP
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
}`,cm=`#define MATCAP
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
}`,hm=`#define NORMAL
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
}`,um=`#define NORMAL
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
}`,dm=`#define PHONG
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
}`,fm=`#define PHONG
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
}`,pm=`#define STANDARD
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
}`,mm=`#define STANDARD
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
}`,gm=`#define TOON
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
}`,vm=`#define TOON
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
}`,xm=`uniform float size;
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
}`,ym=`uniform vec3 diffuse;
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
}`,_m=`#include <common>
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
}`,Mm=`uniform vec3 color;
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
}`,Sm=`uniform float rotation;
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
}`,bm=`uniform vec3 diffuse;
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
}`,ve={alphahash_fragment:Xf,alphahash_pars_fragment:Yf,alphamap_fragment:qf,alphamap_pars_fragment:Zf,alphatest_fragment:$f,alphatest_pars_fragment:Kf,aomap_fragment:Jf,aomap_pars_fragment:Qf,batching_pars_vertex:jf,batching_vertex:tp,begin_vertex:ep,beginnormal_vertex:ip,bsdfs:np,iridescence_fragment:sp,bumpmap_pars_fragment:rp,clipping_planes_fragment:ap,clipping_planes_pars_fragment:op,clipping_planes_pars_vertex:lp,clipping_planes_vertex:cp,color_fragment:hp,color_pars_fragment:up,color_pars_vertex:dp,color_vertex:fp,common:pp,defaultnormal_vertex:mp,displacementmap_pars_vertex:gp,displacementmap_vertex:vp,emissivemap_fragment:xp,emissivemap_pars_fragment:yp,colorspace_fragment:_p,colorspace_pars_fragment:Mp,envmap_fragment:Sp,envmap_common_pars_fragment:bp,envmap_pars_fragment:wp,envmap_pars_vertex:Ap,envmap_physical_pars_fragment:Up,envmap_vertex:Tp,fog_vertex:Ep,fog_pars_vertex:Cp,fog_fragment:Rp,fog_pars_fragment:Pp,gradientmap_pars_fragment:Lp,lightmap_pars_fragment:Dp,lights_lambert_fragment:Ip,lights_lambert_pars_fragment:Fp,lights_pars_begin:Np,lights_toon_fragment:kp,lights_toon_pars_fragment:Op,lights_phong_fragment:Bp,lights_phong_pars_fragment:zp,lights_physical_fragment:Gp,lights_physical_pars_fragment:Hp,lights_fragment_begin:Vp,lights_fragment_maps:Wp,lights_fragment_end:Xp,lightprobes_pars_fragment:Yp,logdepthbuf_fragment:qp,logdepthbuf_pars_fragment:Zp,logdepthbuf_pars_vertex:$p,logdepthbuf_vertex:Kp,map_fragment:Jp,map_pars_fragment:Qp,map_particle_fragment:jp,map_particle_pars_fragment:t0,metalnessmap_fragment:e0,metalnessmap_pars_fragment:i0,morphinstance_vertex:n0,morphcolor_vertex:s0,morphnormal_vertex:r0,morphtarget_pars_vertex:a0,morphtarget_vertex:o0,normal_fragment_begin:l0,normal_fragment_maps:c0,normal_pars_fragment:h0,normal_pars_vertex:u0,normal_vertex:d0,normalmap_pars_fragment:f0,clearcoat_normal_fragment_begin:p0,clearcoat_normal_fragment_maps:m0,clearcoat_pars_fragment:g0,iridescence_pars_fragment:v0,opaque_fragment:x0,packing:y0,premultiplied_alpha_fragment:_0,project_vertex:M0,dithering_fragment:S0,dithering_pars_fragment:b0,roughnessmap_fragment:w0,roughnessmap_pars_fragment:A0,shadowmap_pars_fragment:T0,shadowmap_pars_vertex:E0,shadowmap_vertex:C0,shadowmask_pars_fragment:R0,skinbase_vertex:P0,skinning_pars_vertex:L0,skinning_vertex:D0,skinnormal_vertex:I0,specularmap_fragment:F0,specularmap_pars_fragment:N0,tonemapping_fragment:U0,tonemapping_pars_fragment:k0,transmission_fragment:O0,transmission_pars_fragment:B0,uv_pars_fragment:z0,uv_pars_vertex:G0,uv_vertex:H0,worldpos_vertex:V0,background_vert:W0,background_frag:X0,backgroundCube_vert:Y0,backgroundCube_frag:q0,cube_vert:Z0,cube_frag:$0,depth_vert:K0,depth_frag:J0,distance_vert:Q0,distance_frag:j0,equirect_vert:tm,equirect_frag:em,linedashed_vert:im,linedashed_frag:nm,meshbasic_vert:sm,meshbasic_frag:rm,meshlambert_vert:am,meshlambert_frag:om,meshmatcap_vert:lm,meshmatcap_frag:cm,meshnormal_vert:hm,meshnormal_frag:um,meshphong_vert:dm,meshphong_frag:fm,meshphysical_vert:pm,meshphysical_frag:mm,meshtoon_vert:gm,meshtoon_frag:vm,points_vert:xm,points_frag:ym,shadow_vert:_m,shadow_frag:Mm,sprite_vert:Sm,sprite_frag:bm},Lt={common:{diffuse:{value:new Vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Vt(16777215)},opacity:{value:1},center:{value:new Tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},Sn={basic:{uniforms:Fi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.fog]),vertexShader:ve.meshbasic_vert,fragmentShader:ve.meshbasic_frag},lambert:{uniforms:Fi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Vt(0)},envMapIntensity:{value:1}}]),vertexShader:ve.meshlambert_vert,fragmentShader:ve.meshlambert_frag},phong:{uniforms:Fi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Vt(0)},specular:{value:new Vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ve.meshphong_vert,fragmentShader:ve.meshphong_frag},standard:{uniforms:Fi([Lt.common,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.roughnessmap,Lt.metalnessmap,Lt.fog,Lt.lights,{emissive:{value:new Vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag},toon:{uniforms:Fi([Lt.common,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.gradientmap,Lt.fog,Lt.lights,{emissive:{value:new Vt(0)}}]),vertexShader:ve.meshtoon_vert,fragmentShader:ve.meshtoon_frag},matcap:{uniforms:Fi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,{matcap:{value:null}}]),vertexShader:ve.meshmatcap_vert,fragmentShader:ve.meshmatcap_frag},points:{uniforms:Fi([Lt.points,Lt.fog]),vertexShader:ve.points_vert,fragmentShader:ve.points_frag},dashed:{uniforms:Fi([Lt.common,Lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ve.linedashed_vert,fragmentShader:ve.linedashed_frag},depth:{uniforms:Fi([Lt.common,Lt.displacementmap]),vertexShader:ve.depth_vert,fragmentShader:ve.depth_frag},normal:{uniforms:Fi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,{opacity:{value:1}}]),vertexShader:ve.meshnormal_vert,fragmentShader:ve.meshnormal_frag},sprite:{uniforms:Fi([Lt.sprite,Lt.fog]),vertexShader:ve.sprite_vert,fragmentShader:ve.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ve.background_vert,fragmentShader:ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:ve.backgroundCube_vert,fragmentShader:ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ve.cube_vert,fragmentShader:ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ve.equirect_vert,fragmentShader:ve.equirect_frag},distance:{uniforms:Fi([Lt.common,Lt.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ve.distance_vert,fragmentShader:ve.distance_frag},shadow:{uniforms:Fi([Lt.lights,Lt.fog,{color:{value:new Vt(0)},opacity:{value:1}}]),vertexShader:ve.shadow_vert,fragmentShader:ve.shadow_frag}};Sn.physical={uniforms:Fi([Sn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Vt(0)},specularColor:{value:new Vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag};const sa={r:0,b:0,g:0},wm=new He,ru=new he;ru.set(-1,0,0,0,1,0,0,0,1);function Am(s,t,e,i,n,r){const a=new Vt(0);let o=n===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){const _=y.backgroundBlurriness>0;S=t.get(S,_)}return S}function p(y){let S=!1;const _=d(y);_===null?m(a,o):_&&_.isColor&&(m(_,1),S=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,S){const _=d(S);_&&_.isCubeTexture?(c===void 0&&(c=new At(new ji(1,1,1),new Cn({name:"BackgroundCubeMaterial",uniforms:Zs(Sn.backgroundCube.uniforms),vertexShader:Sn.backgroundCube.vertexShader,fragmentShader:Sn.backgroundCube.fragmentShader,side:Gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,T,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(wm.makeRotationFromEuler(S.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ru),c.material.toneMapped=we.getTransfer(_.colorSpace)!==Ge,(h!==_||u!==_.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new At(new is(2,2),new Cn({name:"BackgroundMaterial",uniforms:Zs(Sn.background.uniforms),vertexShader:Sn.background.vertexShader,fragmentShader:Sn.background.fragmentShader,side:ns,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=we.getTransfer(_.colorSpace)!==Ge,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,S){y.getRGB(sa,iu(s)),e.buffers.color.setClear(sa.r,sa.g,sa.b,S,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,S=1){a.set(y),o=S,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,m(a,o)},render:p,addToRenderList:x,dispose:g}}function Tm(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=f(null);let r=n,a=!1;function o(N,U,z,P,q){let K=!1;const O=u(N,P,z,U);r!==O&&(r=O,c(r.object)),K=d(N,P,z,q),K&&p(N,P,z,q),q!==null&&t.update(q,s.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,_(N,U,z,P),q!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(q).buffer))}function l(){return s.createVertexArray()}function c(N){return s.bindVertexArray(N)}function h(N){return s.deleteVertexArray(N)}function u(N,U,z,P){const q=P.wireframe===!0;let K=i[U.id];K===void 0&&(K={},i[U.id]=K);const O=N.isInstancedMesh===!0?N.id:0;let Q=K[O];Q===void 0&&(Q={},K[O]=Q);let G=Q[z.id];G===void 0&&(G={},Q[z.id]=G);let H=G[q];return H===void 0&&(H=f(l()),G[q]=H),H}function f(N){const U=[],z=[],P=[];for(let q=0;q<e;q++)U[q]=0,z[q]=0,P[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:z,attributeDivisors:P,object:N,attributes:{},index:null}}function d(N,U,z,P){const q=r.attributes,K=U.attributes;let O=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){const J=q[G];let bt=K[G];if(bt===void 0&&(G==="instanceMatrix"&&N.instanceMatrix&&(bt=N.instanceMatrix),G==="instanceColor"&&N.instanceColor&&(bt=N.instanceColor)),J===void 0||J.attribute!==bt||bt&&J.data!==bt.data)return!0;O++}return r.attributesNum!==O||r.index!==P}function p(N,U,z,P){const q={},K=U.attributes;let O=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){let J=K[G];J===void 0&&(G==="instanceMatrix"&&N.instanceMatrix&&(J=N.instanceMatrix),G==="instanceColor"&&N.instanceColor&&(J=N.instanceColor));const bt={};bt.attribute=J,J&&J.data&&(bt.data=J.data),q[G]=bt,O++}r.attributes=q,r.attributesNum=O,r.index=P}function x(){const N=r.newAttributes;for(let U=0,z=N.length;U<z;U++)N[U]=0}function m(N){g(N,0)}function g(N,U){const z=r.newAttributes,P=r.enabledAttributes,q=r.attributeDivisors;z[N]=1,P[N]===0&&(s.enableVertexAttribArray(N),P[N]=1),q[N]!==U&&(s.vertexAttribDivisor(N,U),q[N]=U)}function y(){const N=r.newAttributes,U=r.enabledAttributes;for(let z=0,P=U.length;z<P;z++)U[z]!==N[z]&&(s.disableVertexAttribArray(z),U[z]=0)}function S(N,U,z,P,q,K,O){O===!0?s.vertexAttribIPointer(N,U,z,q,K):s.vertexAttribPointer(N,U,z,P,q,K)}function _(N,U,z,P){x();const q=P.attributes,K=z.getAttributes(),O=U.defaultAttributeValues;for(const Q in K){const G=K[Q];if(G.location>=0){let H=q[Q];if(H===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(H=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(H=N.instanceColor)),H!==void 0){const J=H.normalized,bt=H.itemSize,Ot=t.get(H);if(Ot===void 0)continue;const $=Ot.buffer,pt=Ot.type,mt=Ot.bytesPerElement,Dt=pt===s.INT||pt===s.UNSIGNED_INT||H.gpuType===yl;if(H.isInterleavedBufferAttribute){const wt=H.data,Jt=wt.isInterleavedBuffer===!0?wt.stride:wt.itemSize,Re=H.offset;if(wt.isInstancedInterleavedBuffer||wt.isInstancedBufferAttribute){for(let Rt=0;Rt<G.locationSize;Rt++)g(G.location+Rt,wt.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=wt.meshPerAttribute*wt.count)}else for(let Rt=0;Rt<G.locationSize;Rt++)m(G.location+Rt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let Rt=0;Rt<G.locationSize;Rt++)S(G.location+Rt,bt/G.locationSize,pt,J,Jt*mt,(Re+bt/G.locationSize*Rt)*mt,Dt)}else{if(H.isInstancedBufferAttribute){for(let wt=0;wt<G.locationSize;wt++)g(G.location+wt,H.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let wt=0;wt<G.locationSize;wt++)m(G.location+wt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let wt=0;wt<G.locationSize;wt++)S(G.location+wt,bt/G.locationSize,pt,J,bt*mt,bt/G.locationSize*wt*mt,Dt)}}else if(O!==void 0){const J=O[Q];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(G.location,J);break;case 3:s.vertexAttrib3fv(G.location,J);break;case 4:s.vertexAttrib4fv(G.location,J);break;default:s.vertexAttrib1fv(G.location,J)}}}}y()}function w(){I();for(const N in i){const U=i[N];for(const z in U){const P=U[z];for(const q in P){const K=P[q];for(const O in K)h(K[O].object),delete K[O];delete P[q]}}delete i[N]}}function T(N){if(i[N.id]===void 0)return;const U=i[N.id];for(const z in U){const P=U[z];for(const q in P){const K=P[q];for(const O in K)h(K[O].object),delete K[O];delete P[q]}}delete i[N.id]}function v(N){for(const U in i){const z=i[U];for(const P in z){const q=z[P];if(q[N.id]===void 0)continue;const K=q[N.id];for(const O in K)h(K[O].object),delete K[O];delete q[N.id]}}}function M(N){for(const U in i){const z=i[U],P=N.isInstancedMesh===!0?N.id:0,q=z[P];if(q!==void 0){for(const K in q){const O=q[K];for(const Q in O)h(O[Q].object),delete O[Q];delete q[K]}delete z[P],Object.keys(z).length===0&&delete i[U]}}}function I(){D(),a=!0,r!==n&&(r=n,c(r.object))}function D(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:I,resetDefaultState:D,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfObject:M,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function Em(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Cm(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(v){return!(v!==wn&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const M=v===En&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Ji&&v!==bn&&!M&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(se("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&se("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&se("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:_,maxSamples:w,samples:T}}function Rm(s){const t=this;let e=null,i=0,n=!1,r=!1;const a=new Kn,o=new he,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=s.get(u);if(!n||p===null||p.length===0||r&&!m)r?h(null):c();else{const y=r?0:i,S=y*4;let _=g.clippingState||null;l.value=_,_=h(p,f,S,d);for(let w=0;w!==S;++w)_[w]=e[w];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){const x=u!==null?u.length:0;let m=null;if(x!==0){if(m=l.value,p!==!0||m===null){const g=d+x*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,_=d;S!==x;++S,_+=4)a.copy(u[S]).applyMatrix4(y,o),a.normal.toArray(m,_),m[_+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}class Nl extends An{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Xh(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new ji(5,5,5),r=new Cn({name:"CubemapFromEquirect",uniforms:Zs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Gi,blending:Hs});r.uniforms.tEquirect.value=e;const a=new At(n,r),o=e.minFilter;return e.minFilter===jn&&(e.minFilter=zi),new dl(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}}const Ac=256,Pm=3,Lm=20,au=256,ou=16,Dm=3,Im=new E,Fm=new Vt;class Ia{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new dl(1,10,null),this._boxMesh=new At(new ji(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){const{size:a=256,position:o=Im}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(Fm));const m=new dl(i,n,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Cc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ec(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ac,Oh(t))}_fromTexture(t,e){t.mapping===Ws||t.mapping===wr?this._setSize(t.image.length===0?Ac:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=Tc(t,!1,!1),i=Math.log2(t)-Pm;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Tc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Ws||t.mapping===wr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Cc()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ec()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Nm(),this._integrationMaterial=Um());const e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/ou);for(let a=0;a<=i;a++){const o=Ia.lodToRoughness(a,i);if(a>i-Dm)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(au*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=km());const i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}}function Tc(s,t,e){return new Nl(s,{minFilter:jn,generateMipmaps:t,type:En,colorSpace:Aa,depthBuffer:e})}function Lr(s,t,e){return new Cn({name:s,uniforms:t,vertexShader:ve.cube_vert,fragmentShader:e,side:Gi,blending:Hs,depthTest:!1,depthWrite:!1})}function Nm(){return Lr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${au}u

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
	`)}function Um(){return Lr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ou}},`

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
	`)}function km(){return Lr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Lm}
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
	`)}function Ec(){return Lr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Cc(){return Lr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Om(s){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){const d=f.mapping;if(d===za||d===Ga)if(t.has(f)){const p=t.get(f).texture;return o(p,f.mapping)}else{const p=f.image;if(p&&p.height>0){const x=new Nl(p.height);return x.fromEquirectangularTexture(s,f),t.set(f,x),f.addEventListener("dispose",c),o(x.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,p=d===za||d===Ga,x=d===Ws||d===wr;if(p||x){let m=e.get(f);const g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new Ia(s)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{const y=f.image;return p&&y&&y.height>0||x&&y&&l(y)?(i===null&&(i=new Ia(s)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function o(f,d){return d===za?f.mapping=Ws:d===Ga&&(f.mapping=wr),f}function l(f){let d=0;const p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){const d=f.target;d.removeEventListener("dispose",c);const p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){const d=f.target;d.removeEventListener("dispose",h);const p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function Bm(s){const t={};function e(i){if(t[i]!==void 0)return t[i];const n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&xa("WebGLRenderer: "+i+" extension not supported."),n}}}function zm(s,t,e,i){const n={},r=new WeakMap,a=new FinalizationRegistry(p=>delete n[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete n[p.id],a.unregister(p);const x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(p){const x=p.attributes;for(const m in x)t.update(x[m],s.ARRAY_BUFFER)}function u(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const y=x!==null?x.array.length:m.array.length/3-1,S=m.count>=65535?Hh:Gh,_=new S(Math.ceil(y/3)*6,1),w=_.array;if(x!==null){const v=x.array;g=x.version;for(let M=0,I=0;M<y;M+=3){const D=v[M+0],N=v[M+1],U=v[M+2];w[I++]=D,w[I++]=N,w[I++]=N,w[I++]=U,w[I++]=U,w[I++]=D}}else{g=m.version;for(let v=0,M=0;v<y;v+=3){const I=v+0,D=v+1,N=v+2;w[M++]=I,w[M++]=D,w[M++]=D,w[M++]=N,w[M++]=N,w[M++]=I}}_.version=g;const T=r.get(p);T&&t.remove(T),r.set(p,_)}function f(p){const x=r.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(const p in n){const x=n[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function Gm(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){s.drawElements(i,f,r,u*a),e.update(f,i,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(i,f,r,u*a,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Hm(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Ce("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Vm(s,t,e){const i=new WeakMap,n=new Ze;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==u){let I=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();const d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let S=0;d===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let _=o.attributes.position.count*S,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);const T=new Float32Array(_*w*4*u),v=new Bh(T,_,w,u);v.type=bn,v.needsUpdate=!0;const M=S*4;for(let D=0;D<u;D++){const N=m[D],U=g[D],z=y[D],P=_*w*4*D;for(let q=0;q<N.count;q++){const K=q*M;d===!0&&(n.fromBufferAttribute(N,q),T[P+K+0]=n.x,T[P+K+1]=n.y,T[P+K+2]=n.z,T[P+K+3]=0),p===!0&&(n.fromBufferAttribute(U,q),T[P+K+4]=n.x,T[P+K+5]=n.y,T[P+K+6]=n.z,T[P+K+7]=0),x===!0&&(n.fromBufferAttribute(z,q),T[P+K+8]=n.x,T[P+K+9]=n.y,T[P+K+10]=n.z,T[P+K+11]=z.itemSize===4?n.w:1)}}f={count:u,texture:v,size:new Tt(_,w)},i.set(o,f),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];const p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function Wm(s,t,e,i,n){let r=new WeakMap;function a(c){const h=n.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const Xm={[xh]:"LINEAR_TONE_MAPPING",[yh]:"REINHARD_TONE_MAPPING",[_h]:"CINEON_TONE_MAPPING",[Mh]:"ACES_FILMIC_TONE_MAPPING",[bh]:"AGX_TONE_MAPPING",[wh]:"NEUTRAL_TONE_MAPPING",[Sh]:"CUSTOM_TONE_MAPPING"};function Ym(s,t,e,i,n,r){const a=new An(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new ui;h.setAttribute("position",new Ue([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ue([0,2,0,0,2,0],2));const u=new kf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new At(h,u),d=new zf(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,y=null,S=[],_=!1;this.setSize=function(w,T){a.setSize(w,T),o!==null&&o.setSize(w,T),l!==null&&l.setSize(w,T);for(let v=0;v<S.length;v++){const M=S[v];M.setSize&&M.setSize(w,T)}},this.setEffects=function(w){S=w,_=S.length>0&&S[0].isRenderPass===!0;const T=a.width,v=a.height;S.length>0&&o===null&&(o=new An(T,v,{type:En,depthBuffer:!1,stencilBuffer:!1}),l=new An(T,v,{type:En,depthBuffer:!1,stencilBuffer:!1}));const M=n===!0&&S.some(I=>I.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new Ys(T,v),r===!0&&(c.format=ts,c.type=Xs)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let I=0;I<S.length;I++){const D=S[I];D.setSize&&D.setSize(T,v),M&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(w,T){if(m||w.toneMapping===On&&S.length===0)return!1;if(y=T,T!==null){const v=T.width,M=T.height;(a.width!==v||a.height!==M)&&this.setSize(v,M)}return _===!1&&w.setRenderTarget(a),g=w.toneMapping,w.toneMapping=On,!0},this.hasRenderPass=function(){return _},this.end=function(w,T){w.toneMapping=g,m=!0;let v=a,M=o;for(let I=0;I<S.length;I++){const D=S[I];D.enabled!==!1&&(D.render(w,M,v,T),D.needsSwap!==!1&&(v=M,M=M===o?l:o))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,u.defines={},we.getTransfer(p)===Ge&&(u.defines.SRGB_TRANSFER="");const I=Xm[x];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=v.texture,w.setRenderTarget(y),w.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const lu=new Ci,cu=new Ys(1,1),hu=new Yh(1),uu=new Bh,du=new kd,fu=new Xh,Rc=[],Pc=[],Lc=new Float32Array(16),Dc=new Float32Array(9),Ic=new Float32Array(4);function Ks(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let r=Rc[n];if(r===void 0&&(r=new Float32Array(n),Rc[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function pi(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function mi(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Ua(s,t){let e=Pc[t];e===void 0&&(e=new Int32Array(t),Pc[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function qm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Zm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2fv(this.addr,t),mi(e,t)}}function $m(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(pi(e,t))return;s.uniform3fv(this.addr,t),mi(e,t)}}function Km(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4fv(this.addr,t),mi(e,t)}}function Jm(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Ic.set(i),s.uniformMatrix2fv(this.addr,!1,Ic),mi(e,i)}}function Qm(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Dc.set(i),s.uniformMatrix3fv(this.addr,!1,Dc),mi(e,i)}}function jm(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Lc.set(i),s.uniformMatrix4fv(this.addr,!1,Lc),mi(e,i)}}function tg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function eg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2iv(this.addr,t),mi(e,t)}}function ig(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pi(e,t))return;s.uniform3iv(this.addr,t),mi(e,t)}}function ng(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4iv(this.addr,t),mi(e,t)}}function sg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function rg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2uiv(this.addr,t),mi(e,t)}}function ag(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pi(e,t))return;s.uniform3uiv(this.addr,t),mi(e,t)}}function og(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4uiv(this.addr,t),mi(e,t)}}function ka(s){return s.version===0&&(s.compareFunction=Nh,s.needsUpdate=!0),s}function lg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=ka(cu):r=lu,e.setTexture2D(t||r,n)}function cg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||du,n)}function hg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=ka(hu):r=fu,e.setTextureCube(t||r,n)}function ug(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||uu,n)}function dg(s){switch(s){case 5126:return qm;case 35664:return Zm;case 35665:return $m;case 35666:return Km;case 35674:return Jm;case 35675:return Qm;case 35676:return jm;case 5124:case 35670:return tg;case 35667:case 35671:return eg;case 35668:case 35672:return ig;case 35669:case 35673:return ng;case 5125:return sg;case 36294:return rg;case 36295:return ag;case 36296:return og;case 35678:case 36198:case 36298:case 36306:case 35682:return lg;case 35679:case 36299:case 36307:return cg;case 35680:case 36300:case 36308:case 36293:return hg;case 36289:case 36303:case 36311:case 36292:return ug}}function fg(s,t){s.uniform1fv(this.addr,t)}function pg(s,t){const e=Ks(t,this.size,2);s.uniform2fv(this.addr,e)}function mg(s,t){const e=Ks(t,this.size,3);s.uniform3fv(this.addr,e)}function gg(s,t){const e=Ks(t,this.size,4);s.uniform4fv(this.addr,e)}function vg(s,t){const e=Ks(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function xg(s,t){const e=Ks(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function yg(s,t){const e=Ks(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function _g(s,t){s.uniform1iv(this.addr,t)}function Mg(s,t){s.uniform2iv(this.addr,t)}function Sg(s,t){s.uniform3iv(this.addr,t)}function bg(s,t){s.uniform4iv(this.addr,t)}function wg(s,t){s.uniform1uiv(this.addr,t)}function Ag(s,t){s.uniform2uiv(this.addr,t)}function Tg(s,t){s.uniform3uiv(this.addr,t)}function Eg(s,t){s.uniform4uiv(this.addr,t)}function Cg(s,t,e){const i=this.cache,n=t.length,r=Ua(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=ka(cu):a=lu;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function Rg(s,t,e){const i=this.cache,n=t.length,r=Ua(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||du,r[a])}function Pg(s,t,e){const i=this.cache,n=t.length,r=Ua(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=ka(hu):a=fu;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function Lg(s,t,e){const i=this.cache,n=t.length,r=Ua(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||uu,r[a])}function Dg(s){switch(s){case 5126:return fg;case 35664:return pg;case 35665:return mg;case 35666:return gg;case 35674:return vg;case 35675:return xg;case 35676:return yg;case 5124:case 35670:return _g;case 35667:case 35671:return Mg;case 35668:case 35672:return Sg;case 35669:case 35673:return bg;case 5125:return wg;case 36294:return Ag;case 36295:return Tg;case 36296:return Eg;case 35678:case 36198:case 36298:case 36306:case 35682:return Cg;case 35679:case 36299:case 36307:return Rg;case 35680:case 36300:case 36308:case 36293:return Pg;case 36289:case 36303:case 36311:case 36292:return Lg}}class Ig{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=dg(e.type)}}class Fg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Dg(e.type)}}class Ng{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.setValue(t,e[o.id],i)}}}const mo=/(\w+)(\])?(\[|\.)?/g;function Fc(s,t){s.seq.push(t),s.map[t.id]=t}function Ug(s,t,e){const i=s.name,n=i.length;for(mo.lastIndex=0;;){const r=mo.exec(i),a=mo.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Fc(e,c===void 0?new Ig(o,s,t):new Fg(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Ng(o),Fc(e,u)),e=u}}}class ya{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ug(o,l,this)}const n=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){const r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,r=t.length;n!==r;++n){const a=t[n];a.id in e&&i.push(a)}return i}}function Nc(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const kg=37297;let Og=0;function Bg(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Uc=new he;function zg(s){we._getMatrix(Uc,we.workingColorSpace,s);const t=`mat3( ${Uc.elements.map(e=>e.toFixed(4))} )`;switch(we.getTransfer(s)){case Ta:return[t,"LinearTransferOETF"];case Ge:return[t,"sRGBTransferOETF"];default:return se("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function kc(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Bg(s.getShaderSource(t),o)}else return r}function Gg(s,t){const e=zg(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Hg={[xh]:"Linear",[yh]:"Reinhard",[_h]:"Cineon",[Mh]:"ACESFilmic",[bh]:"AgX",[wh]:"Neutral",[Sh]:"Custom"};function Vg(s,t){const e=Hg[t];return e===void 0?(se("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ra=new E;function Wg(){we.getLuminanceCoefficients(ra);const s=ra.x.toFixed(4),t=ra.y.toFixed(4),e=ra.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xg(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(pr).join(`
`)}function Yg(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function qg(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const r=s.getActiveAttrib(t,n),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function pr(s){return s!==""}function Oc(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Bc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Zg=/^[ \t]*#include +<([\w\d./]+)>/gm;function pl(s){return s.replace(Zg,$g)}function $g(s,t){const e=ve[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return pl(e)}const Kg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function zc(s){return s.replace(Kg,Jg)}function Jg(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Gc(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}const Qg={[fa]:"SHADOWMAP_TYPE_PCF",[dr]:"SHADOWMAP_TYPE_VSM"};function jg(s){return Qg[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const tv={[wr]:"ENVMAP_MODE_REFRACTION"};function ev(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":tv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const iv={[vh]:"ENVMAP_BLENDING_MULTIPLY",[ed]:"ENVMAP_BLENDING_MIX",[id]:"ENVMAP_BLENDING_ADD"};function nv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":iv[s.combine]||"ENVMAP_BLENDING_NONE"}function sv(s,t,e,i){const n=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=jg(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ev(e),u=nv(e),f=Xg(e),d=Yg(r),p=n.createProgram();let x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(pr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(pr).join(`
`),m.length>0&&(m+=`
`)):(x=[Gc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(pr).join(`
`),m=[Gc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==On?"#define TONE_MAPPING":"",e.toneMapping!==On?ve.tonemapping_pars_fragment:"",e.toneMapping!==On?Vg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ve.colorspace_pars_fragment,Gg("linearToOutputTexel",e.outputColorSpace),Wg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(pr).join(`
`)),a=pl(a),a=Oc(a,e),a=Bc(a,e),o=pl(o),o=Oc(o,e),o=Bc(o,e),a=zc(a),o=zc(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Xl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Xl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=g+x+a,S=g+m+o,_=Nc(n,n.VERTEX_SHADER,y),w=Nc(n,n.FRAGMENT_SHADER,S);n.attachShader(p,_),n.attachShader(p,w),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function T(D){if(s.debug.checkShaderErrors){const N=n.getProgramInfoLog(p)||"",U=n.getShaderInfoLog(_)||"",z=n.getShaderInfoLog(w)||"",P=N.trim(),q=U.trim(),K=z.trim();let O=!0,Q=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(O=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,_,w);else{const G=kc(n,_,"vertex"),H=kc(n,w,"fragment");Ce("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+P+`
`+G+`
`+H)}else P!==""?se("WebGLProgram: Program Info Log:",P):(q===""||K==="")&&(Q=!1);Q&&(D.diagnostics={runnable:O,programLog:P,vertexShader:{log:q,prefix:x},fragmentShader:{log:K,prefix:m}})}n.deleteShader(_),n.deleteShader(w),v=new ya(n,p),M=qg(n,p)}let v;this.getUniforms=function(){return v===void 0&&T(this),v};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(p,kg)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Og++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=w,this}let rv=0;class av{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new ov(t),e.set(t,i)),i}}class ov{constructor(t){this.id=rv++,this.code=t,this.usedTimes=0}}function lv(s){return s===ps||s===ba||s===wa}function cv(s,t,e,i,n,r){const a=new Rl,o=new av,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,M,I,D,N,U){const z=D.fog,P=N.geometry,q=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?D.environment:null,K=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,O=t.get(v.envMap||q,K),Q=f[v.type];let G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&se("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));const H=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,J=H!==void 0?H.length:0;let bt=0;P.morphAttributes.position!==void 0&&(bt=1),P.morphAttributes.normal!==void 0&&(bt=2),P.morphAttributes.color!==void 0&&(bt=3);let Ot,$,pt,mt;if(Q){const yt=Sn[Q];Ot=yt.vertexShader,$=yt.fragmentShader}else{Ot=v.vertexShader,$=v.fragmentShader;const yt=o.getVertexShaderStage(v),fe=o.getFragmentShaderStage(v);o.update(v,yt,fe),pt=yt.id,mt=fe.id}const Dt=s.getRenderTarget(),wt=s.state.buffers.depth.getReversed(),Jt=N.isInstancedMesh===!0,Re=N.isBatchedMesh===!0,Rt=!!v.map,de=!!v.matcap,_e=!!O,ee=_e&&O.isPMREMTexture===!0,Ve=!!v.aoMap,De=!!v.lightMap,$e=!!v.bumpMap&&v.wireframe===!1,Ie=!!v.normalMap,Ri=!!v.displacementMap,Ye=!!v.emissiveMap,gi=!!v.metalnessMap,di=!!v.roughnessMap,ci=v.anisotropy>0,B=v.clearcoat>0,ge=v.diffuseRoughness>0,ae=v.dispersion>0,Se=v.retroreflectivity>0,ct=v.iridescence>0,We=v.sheen>0,$t=v.transmission>0,Qt=ci&&!!v.anisotropyMap,R=B&&!!v.clearcoatMap,b=B&&!!v.clearcoatNormalMap,Y=B&&!!v.clearcoatRoughnessMap,at=ge&&!!v.diffuseRoughnessMap,nt=ct&&!!v.iridescenceMap,vt=ct&&!!v.iridescenceThicknessMap,Mt=We&&!!v.sheenColorMap,j=We&&!!v.sheenRoughnessMap,et=!!v.specularMap,gt=!!v.specularColorMap,F=!!v.specularIntensityMap,it=$t&&!!v.transmissionMap,tt=$t&&!!v.thicknessMap,lt=!!v.gradientMap,dt=!!v.alphaMap,ut=v.alphaTest>0,Bt=!!v.alphaHash,jt=!!v.extensions;let ot=On;v.toneMapped&&(Dt===null||Dt.isXRRenderTarget===!0)&&(ot=s.toneMapping);const It=ee?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Wt={shaderID:Q,shaderType:v.type,shaderName:v.name,vertexShader:Ot,fragmentShader:$,defines:v.defines,customVertexShaderID:pt,customFragmentShaderID:mt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:Re,batchingColor:Re&&N._colorsTexture!==null,instancing:Jt,instancingColor:Jt&&N.instanceColor!==null,instancingMorph:Jt&&N.morphTexture!==null,outputColorSpace:Dt===null?s.outputColorSpace:Dt.isXRRenderTarget===!0?Dt.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Rt,matcap:de,envMap:_e,envMapMode:_e&&O.mapping,envMapPMREM:ee,envMapMaxLod:ee?It.length-1:null,envMapSize:ee?It[0].width:null,aoMap:Ve,lightMap:De,bumpMap:$e,normalMap:Ie,displacementMap:Ri,emissiveMap:Ye,normalMapObjectSpace:Ie&&v.normalMapType===rd,normalMapTangentSpace:Ie&&v.normalMapType===Wl,packedNormalMap:Ie&&v.normalMapType===Wl&&lv(v.normalMap.format),metalnessMap:gi,roughnessMap:di,anisotropy:ci,anisotropyMap:Qt,clearcoat:B,clearcoatMap:R,clearcoatNormalMap:b,clearcoatRoughnessMap:Y,diffuseRoughness:ge,diffuseRoughnessMap:at,dispersion:ae,retroreflection:Se,iridescence:ct,iridescenceMap:nt,iridescenceThicknessMap:vt,sheen:We,sheenColorMap:Mt,sheenRoughnessMap:j,specularMap:et,specularColorMap:gt,specularIntensityMap:F,transmission:$t,transmissionMap:it,thicknessMap:tt,gradientMap:lt,opaque:v.transparent===!1&&v.blending===mr&&v.alphaToCoverage===!1,alphaMap:dt,alphaTest:ut,alphaHash:Bt,combine:v.combine,mapUv:Rt&&d(v.map.channel),aoMapUv:Ve&&d(v.aoMap.channel),lightMapUv:De&&d(v.lightMap.channel),bumpMapUv:$e&&d(v.bumpMap.channel),normalMapUv:Ie&&d(v.normalMap.channel),displacementMapUv:Ri&&d(v.displacementMap.channel),emissiveMapUv:Ye&&d(v.emissiveMap.channel),metalnessMapUv:gi&&d(v.metalnessMap.channel),roughnessMapUv:di&&d(v.roughnessMap.channel),anisotropyMapUv:Qt&&d(v.anisotropyMap.channel),clearcoatMapUv:R&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:b&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:Mt&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:j&&d(v.sheenRoughnessMap.channel),specularMapUv:et&&d(v.specularMap.channel),specularColorMapUv:gt&&d(v.specularColorMap.channel),specularIntensityMapUv:F&&d(v.specularIntensityMap.channel),transmissionMapUv:it&&d(v.transmissionMap.channel),thicknessMapUv:tt&&d(v.thicknessMap.channel),alphaMapUv:dt&&d(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Ie||ci),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!P.attributes.uv&&(Rt||dt),fog:!!z,useFog:v.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&Ie===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:wt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:bt,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:U.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:ot,decodeVideoTexture:Rt&&v.map.isVideoTexture===!0&&we.getTransfer(v.map.colorSpace)===Ge,decodeVideoTextureEmissive:Ye&&v.emissiveMap.isVideoTexture===!0&&we.getTransfer(v.emissiveMap.colorSpace)===Ge,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Bi,flipSided:v.side===Gi,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:jt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(jt&&v.extensions.multiDraw===!0||Re)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Wt.vertexUv1s=l.has(1),Wt.vertexUv2s=l.has(2),Wt.vertexUv3s=l.has(3),l.clear(),Wt}function x(v){const M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(const I in v.defines)M.push(I),M.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(M,v),g(M,v),M.push(s.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function m(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapPMREM),v.push(M.envMapMaxLod),v.push(M.envMapSize),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.diffuseRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.numSunLights),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numSunLightShadows),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.numLightProbeGrids),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function g(v,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function y(v){const M=f[v.type];let I;if(M){const D=Sn[M];I=Ff.clone(D.uniforms)}else I=v.uniforms;return I}function S(v,M){let I=h.get(M);return I!==void 0?++I.usedTimes:(I=new sv(s,M,v,n),c.push(I),h.set(M,I)),I}function _(v){if(--v.usedTimes===0){const M=c.indexOf(v);c[M]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function w(v){o.remove(v)}function T(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:S,releaseProgram:_,releaseShaderCache:w,programs:c,dispose:T}}function hv(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function uv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Hc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Vc(){const s=[];let t=0;const e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,x,m,g){let y=s[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:a(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},s[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=a(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=m,y.group=g),t++,y}function l(f,d,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);const S=o(f,d,p,x,m,g);p.transmission>0?i.push(S):p.transparent===!0?n.push(S):e.push(S)}function c(f,d,p,x,m,g){const y=o(f,d,p,x,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||uv),i.length>1&&i.sort(d||Hc),n.length>1&&n.sort(d||Hc)}function u(){for(let f=t,d=s.length;f<d;f++){const p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function dv(){let s=new WeakMap;function t(i,n){const r=s.get(i);let a;return r===void 0?(a=new Vc,s.set(i,[a])):n>=r.length?(a=new Vc,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function fv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new E,color:new Vt};break;case"SpotLight":e={position:new E,direction:new E,color:new Vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new E,color:new Vt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new E,skyColor:new Vt,groundColor:new Vt};break;case"RectAreaLight":e={color:new Vt,position:new E,halfWidth:new E,halfHeight:new E};break}return s[t.id]=e,e}}}function pv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let mv=0;function gv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function vv(s){const t=new fv,e=pv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new E);const n=new E,r=new He,a=new He;function o(c){let h=0,u=0,f=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let d=0,p=0,x=0,m=0,g=0,y=0,S=0,_=0,w=0,T=0,v=0,M=0,I=0,D=0;c.sort(gv);for(let U=0,z=c.length;U<z;U++){const P=c[U],q=P.color,K=P.intensity,O=P.distance;let Q=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ps?Q=P.shadow.map.texture:Q=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=q.r*K,u+=q.g*K,f+=q.b*K;else if(P.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(P.sh.coefficients[G],K);D++}else if(P.isSunLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const H=P.shadow,J=e.get(P);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),i.sunShadow[p]=J,i.sunShadowMap[p]=Q;const bt=H.getViewportCount();for(let Ot=0;Ot<bt;Ot++)i.sunShadowMatrix[x+Ot]=H.getMatrix(Ot),i.sunShadowCascade[x+Ot]=H._cascadeData[Ot];x+=bt,p++}i.sun[d]=G,d++}else if(P.isDirectionalLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const H=P.shadow,J=e.get(P);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,i.directionalShadow[m]=J,i.directionalShadowMap[m]=Q,i.directionalShadowMatrix[m]=P.shadow.matrix,w++}i.directional[m]=G,m++}else if(P.isSpotLight){const G=t.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(q).multiplyScalar(K),G.distance=O,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,i.spot[y]=G;const H=P.shadow;if(P.map&&(i.spotLightMap[M]=P.map,M++,H.updateMatrices(P),P.castShadow&&I++),i.spotLightMatrix[y]=H.matrix,P.castShadow){const J=e.get(P);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,i.spotShadow[y]=J,i.spotShadowMap[y]=Q,v++}y++}else if(P.isRectAreaLight){const G=t.get(P);G.color.copy(q).multiplyScalar(K),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),i.rectArea[S]=G,S++}else if(P.isPointLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){const H=P.shadow,J=e.get(P);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,J.shadowCameraNear=H.camera.near,J.shadowCameraFar=H.camera.far,i.pointShadow[g]=J,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=P.shadow.matrix,T++}i.point[g]=G,g++}else if(P.isHemisphereLight){const G=t.get(P);G.skyColor.copy(P.color).multiplyScalar(K),G.groundColor.copy(P.groundColor).multiplyScalar(K),i.hemi[_]=G,_++}}S>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Lt.LTC_FLOAT_1,i.rectAreaLTC2=Lt.LTC_FLOAT_2):(i.rectAreaLTC1=Lt.LTC_HALF_1,i.rectAreaLTC2=Lt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;const N=i.hash;(N.sunLength!==d||N.directionalLength!==m||N.pointLength!==g||N.spotLength!==y||N.rectAreaLength!==S||N.hemiLength!==_||N.numSunShadows!==p||N.numDirectionalShadows!==w||N.numPointShadows!==T||N.numSpotShadows!==v||N.numSpotMaps!==M||N.numLightProbes!==D)&&(i.sun.length=d,i.directional.length=m,i.spot.length=y,i.rectArea.length=S,i.point.length=g,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+M-I,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=D,N.sunLength=d,N.directionalLength=m,N.pointLength=g,N.spotLength=y,N.rectAreaLength=S,N.hemiLength=_,N.numSunShadows=p,N.numDirectionalShadows=w,N.numPointShadows=T,N.numSpotShadows=v,N.numSpotMaps=M,N.numLightProbes=D,i.version=mv++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,m=0;const g=h.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){const _=c[y];if(_.isSunLight){const w=i.sun[u];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(g),u++}else if(_.isDirectionalLight){const w=i.directional[f];w.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),f++}else if(_.isSpotLight){const w=i.spot[p];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),p++}else if(_.isRectAreaLight){const w=i.rectArea[x];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(_.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(_.width*.5,0,0),w.halfHeight.set(0,_.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){const w=i.point[d];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),d++}else if(_.isHemisphereLight){const w=i.hemi[m];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:i}}function Wc(s){const t=new vv(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function xv(s){let t=new WeakMap;function e(n,r=0){const a=t.get(n);let o;return a===void 0?(o=new Wc(s),t.set(n,[o])):r>=a.length?(o=new Wc(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const yv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_v=`uniform sampler2D shadow_pass;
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
}`,Mv=[new E(1,0,0),new E(-1,0,0),new E(0,1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1)],Sv=[new E(0,-1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1),new E(0,-1,0),new E(0,-1,0)],Xc=new He,cr=new E,go=new E;function bv(s,t,e){let i=new La;const n=new Tt,r=new Tt,a=new Ze,o=new Of,l=new Bf,c={},h=e.maxTextureSize,u={[ns]:Gi,[Gi]:ns,[Bi]:Bi},f=new Cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Tt},radius:{value:4}},vertexShader:yv,fragmentShader:_v}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const p=new ui;p.setAttribute("position",new ai(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new At(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fa;let g=this.type;this.render=function(T,v,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===Uu&&(se("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fa);const I=s.getRenderTarget(),D=s.getActiveCubeFace(),N=s.getActiveMipmapLevel(),U=s.state;U.setBlending(Hs),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const z=g!==this.type;z&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(q=>q.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,q=T.length;P<q;P++){const K=T[P],O=K.shadow;if(O===void 0){se("WebGLShadowMap:",K,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;n.copy(O.mapSize);const Q=O.getFrameExtents();n.multiply(Q),r.copy(O.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/Q.x),n.x=r.x*Q.x,O.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/Q.y),n.y=r.y*Q.y,O.mapSize.y=r.y));const G=s.state.buffers.depth.getReversed();if(O.camera._reversedDepth=G,O.map===null||z===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===dr){if(K.isPointLight){se("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new An(n.x,n.y,{format:ps,type:En,minFilter:zi,magFilter:zi,generateMipmaps:!1}),O.map.texture.name=K.name+".shadowMap",O.map.depthTexture=new Ys(n.x,n.y,bn),O.map.depthTexture.name=K.name+".shadowMapDepth",O.map.depthTexture.format=ss,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Si,O.map.depthTexture.magFilter=Si}else K.isPointLight?(O.map=new Nl(n.x),O.map.depthTexture=new Yh(n.x,Tn)):(O.map=new An(n.x,n.y),O.map.depthTexture=new Ys(n.x,n.y,Tn)),O.map.depthTexture.name=K.name+".shadowMap",O.map.depthTexture.format=ss,this.type===fa?(O.map.depthTexture.compareFunction=G?Fh:Ih,O.map.depthTexture.minFilter=zi,O.map.depthTexture.magFilter=zi):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Si,O.map.depthTexture.magFilter=Si);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==n.x||O.map.height!==n.y)&&O.map.setSize(n.x,n.y);const H=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();K.isPointLight!==!0&&O.updateMatrices(K,M);const J=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:M.layers;for(let bt=0;bt<H;bt++){const Ot=O.getCamera(bt);if(K.isPointLight){const $=O.camera,pt=O.matrix,mt=K.distance||$.far;mt!==$.far&&($.far=mt,$.updateProjectionMatrix()),cr.setFromMatrixPosition(K.matrixWorld),$.position.copy(cr),go.copy($.position),go.add(Mv[bt]),$.up.copy(Sv[bt]),$.lookAt(go),$.updateMatrixWorld(),pt.makeTranslation(-cr.x,-cr.y,-cr.z),Xc.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Xc,$.coordinateSystem,$.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)s.setRenderTarget(O.map,bt),s.clear();else{bt===0&&(s.setRenderTarget(O.map),s.clear());const $=O.getViewport(bt);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),U.viewport(a)}i=O.getFrustum(bt),_(v,M,Ot,K,J,this.type)}O.isPointLightShadow!==!0&&this.type===dr&&y(O,M),O.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(I,D,N)};function y(T,v){const M=t.update(x);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null?T.mapPass=new An(n.x,n.y,{format:ps,type:En}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),f.uniforms.shadow_pass.value=T.map.depthTexture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(v,null,M,f,x,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(v,null,M,d,x,null)}function S(T,v,M,I){let D=null;const N=M.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(N!==void 0)D=N;else if(D=M.isPointLight===!0?l:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const U=D.uuid,z=v.uuid;let P=c[U];P===void 0&&(P={},c[U]=P);let q=P[z];q===void 0&&(q=D.clone(),P[z]=q,v.addEventListener("dispose",w)),D=q}if(D.visible=v.visible,D.wireframe=v.wireframe,I===dr?D.side=v.shadowSide!==null?v.shadowSide:v.side:D.side=v.shadowSide!==null?v.shadowSide:u[v.side],D.alphaMap=v.alphaMap,D.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,D.map=v.map,D.clipShadows=v.clipShadows,D.clippingPlanes=v.clippingPlanes,D.clipIntersection=v.clipIntersection,D.displacementMap=v.displacementMap,D.displacementScale=v.displacementScale,D.displacementBias=v.displacementBias,D.wireframeLinewidth=v.wireframeLinewidth,D.linewidth=v.linewidth,M.isPointLight===!0&&D.isMeshDistanceMaterial===!0){const U=s.properties.get(D);U.light=M}return D}function _(T,v,M,I,D,N){if(T.visible===!1)return;if(T.layers.test(D)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&N===dr)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,T.matrixWorld);const P=t.update(T),q=T.material;if(Array.isArray(q)){const K=P.groups;for(let O=0,Q=K.length;O<Q;O++){const G=K[O],H=q[G.materialIndex];if(H&&H.visible){const J=S(T,H,I,N);T.onBeforeShadow(s,T,v,M,P,J,G),s.renderBufferDirect(M,null,P,J,T,G),T.onAfterShadow(s,T,v,M,P,J,G)}}}else if(q.visible){const K=S(T,q,I,N);T.onBeforeShadow(s,T,v,M,P,K,null),s.renderBufferDirect(M,null,P,K,T,null),T.onAfterShadow(s,T,v,M,P,K,null)}}const z=T.children;for(let P=0,q=z.length;P<q;P++)_(z[P],v,M,I,D,N)}function w(T){T.target.removeEventListener("dispose",w);for(const M in c){const I=c[M],D=T.target.uuid;D in I&&(I[D].dispose(),delete I[D])}}}function wv(s,t){function e(){let F=!1;const it=new Ze;let tt=null;const lt=new Ze(0,0,0,0);return{setMask:function(dt){tt!==dt&&!F&&(s.colorMask(dt,dt,dt,dt),tt=dt)},setLocked:function(dt){F=dt},setClear:function(dt,ut,Bt,jt,ot){ot===!0&&(dt*=jt,ut*=jt,Bt*=jt),it.set(dt,ut,Bt,jt),lt.equals(it)===!1&&(s.clearColor(dt,ut,Bt,jt),lt.copy(it))},reset:function(){F=!1,tt=null,lt.set(-1,0,0,0)}}}function i(){let F=!1,it=!1,tt=null,lt=null,dt=null;return{setReversed:function(ut){if(it!==ut){const Bt=t.get("EXT_clip_control");ut?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT),it=ut;const jt=dt;dt=null,this.setClear(jt)}},getReversed:function(){return it},setTest:function(ut){ut?wt(s.DEPTH_TEST):Jt(s.DEPTH_TEST)},setMask:function(ut){tt!==ut&&!F&&(s.depthMask(ut),tt=ut)},setFunc:function(ut){if(it&&(ut=md[ut]),lt!==ut){switch(ut){case wo:s.depthFunc(s.NEVER);break;case Ao:s.depthFunc(s.ALWAYS);break;case To:s.depthFunc(s.LESS);break;case br:s.depthFunc(s.LEQUAL);break;case Eo:s.depthFunc(s.EQUAL);break;case Co:s.depthFunc(s.GEQUAL);break;case Ro:s.depthFunc(s.GREATER);break;case Po:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}lt=ut}},setLocked:function(ut){F=ut},setClear:function(ut){dt!==ut&&(dt=ut,it&&(ut=1-ut),s.clearDepth(ut))},reset:function(){F=!1,tt=null,lt=null,dt=null,it=!1}}}function n(){let F=!1,it=null,tt=null,lt=null,dt=null,ut=null,Bt=null,jt=null,ot=null;return{setTest:function(It){F||(It?wt(s.STENCIL_TEST):Jt(s.STENCIL_TEST))},setMask:function(It){it!==It&&!F&&(s.stencilMask(It),it=It)},setFunc:function(It,Wt,yt){(tt!==It||lt!==Wt||dt!==yt)&&(s.stencilFunc(It,Wt,yt),tt=It,lt=Wt,dt=yt)},setOp:function(It,Wt,yt){(ut!==It||Bt!==Wt||jt!==yt)&&(s.stencilOp(It,Wt,yt),ut=It,Bt=Wt,jt=yt)},setLocked:function(It){F=It},setClear:function(It){ot!==It&&(s.clearStencil(It),ot=It)},reset:function(){F=!1,it=null,tt=null,lt=null,dt=null,ut=null,Bt=null,jt=null,ot=null}}}const r=new e,a=new i,o=new n;let l={};const c=new WeakMap;let h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,S=null,_=null,w=null,T=null,v=null,M=new Vt(0,0,0),I=0,D=!1,N=null,U=null,z=null,P=null,q=null;const K=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,Q=0;const G=s.getParameter(s.VERSION);G.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(G)[1]),O=Q>=1):G.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),O=Q>=2);let H=null,J={};const bt=s.getParameter(s.SCISSOR_BOX),Ot=s.getParameter(s.VIEWPORT),$=new Ze().fromArray(bt),pt=new Ze().fromArray(Ot);function mt(F,it,tt,lt){const dt=new Uint8Array(4),ut=s.createTexture();s.bindTexture(F,ut),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Bt=0;Bt<tt;Bt++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(it,0,s.RGBA,1,1,lt,0,s.RGBA,s.UNSIGNED_BYTE,dt):s.texImage2D(it+Bt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,dt);return ut}const Dt={};Dt[s.TEXTURE_2D]=mt(s.TEXTURE_2D,s.TEXTURE_2D,1),Dt[s.TEXTURE_CUBE_MAP]=mt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Dt[s.TEXTURE_2D_ARRAY]=mt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Dt[s.TEXTURE_3D]=mt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),wt(s.DEPTH_TEST),a.setFunc(br),$e(!1),Ie(zl),wt(s.CULL_FACE),Ve(Hs);function wt(F){h[F]!==!0&&(s.enable(F),h[F]=!0)}function Jt(F){h[F]!==!1&&(s.disable(F),h[F]=!1)}function Re(F,it){return f[F]!==it?(s.bindFramebuffer(F,it),f[F]=it,F===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=it),F===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=it),!0):!1}function Rt(F,it){let tt=p,lt=!1;if(F){tt=d.get(it),tt===void 0&&(tt=[],d.set(it,tt));const dt=F.textures;if(tt.length!==dt.length||tt[0]!==s.COLOR_ATTACHMENT0){for(let ut=0,Bt=dt.length;ut<Bt;ut++)tt[ut]=s.COLOR_ATTACHMENT0+ut;tt.length=dt.length,lt=!0}}else tt[0]!==s.BACK&&(tt[0]=s.BACK,lt=!0);lt&&s.drawBuffers(tt)}function de(F){return x!==F?(s.useProgram(F),x=F,!0):!1}const _e={[Os]:s.FUNC_ADD,[Ou]:s.FUNC_SUBTRACT,[Bu]:s.FUNC_REVERSE_SUBTRACT};_e[zu]=s.MIN,_e[Gu]=s.MAX;const ee={[Hu]:s.ZERO,[Vu]:s.ONE,[Wu]:s.SRC_COLOR,[mh]:s.SRC_ALPHA,[Ku]:s.SRC_ALPHA_SATURATE,[Zu]:s.DST_COLOR,[Yu]:s.DST_ALPHA,[Xu]:s.ONE_MINUS_SRC_COLOR,[gh]:s.ONE_MINUS_SRC_ALPHA,[$u]:s.ONE_MINUS_DST_COLOR,[qu]:s.ONE_MINUS_DST_ALPHA,[Ju]:s.CONSTANT_COLOR,[Qu]:s.ONE_MINUS_CONSTANT_COLOR,[ju]:s.CONSTANT_ALPHA,[td]:s.ONE_MINUS_CONSTANT_ALPHA};function Ve(F,it,tt,lt,dt,ut,Bt,jt,ot,It){if(F===Hs){m===!0&&(Jt(s.BLEND),m=!1);return}if(m===!1&&(wt(s.BLEND),m=!0),F!==ku){if(F!==g||It!==D){if((y!==Os||w!==Os)&&(s.blendEquation(s.FUNC_ADD),y=Os,w=Os),It)switch(F){case mr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Gl:s.blendFunc(s.ONE,s.ONE);break;case Hl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Vl:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ce("WebGLState: Invalid blending: ",F);break}else switch(F){case mr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Gl:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Hl:Ce("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Vl:Ce("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ce("WebGLState: Invalid blending: ",F);break}S=null,_=null,T=null,v=null,M.set(0,0,0),I=0,g=F,D=It}return}dt=dt||it,ut=ut||tt,Bt=Bt||lt,(it!==y||dt!==w)&&(s.blendEquationSeparate(_e[it],_e[dt]),y=it,w=dt),(tt!==S||lt!==_||ut!==T||Bt!==v)&&(s.blendFuncSeparate(ee[tt],ee[lt],ee[ut],ee[Bt]),S=tt,_=lt,T=ut,v=Bt),(jt.equals(M)===!1||ot!==I)&&(s.blendColor(jt.r,jt.g,jt.b,ot),M.copy(jt),I=ot),g=F,D=!1}function De(F,it){F.side===Bi?Jt(s.CULL_FACE):wt(s.CULL_FACE);let tt=F.side===Gi;it&&(tt=!tt),$e(tt),F.blending===mr&&F.transparent===!1?Ve(Hs):Ve(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const lt=F.stencilWrite;o.setTest(lt),lt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Ye(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?wt(s.SAMPLE_ALPHA_TO_COVERAGE):Jt(s.SAMPLE_ALPHA_TO_COVERAGE)}function $e(F){N!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),N=F)}function Ie(F){F!==Fu?(wt(s.CULL_FACE),F!==U&&(F===zl?s.cullFace(s.BACK):F===Nu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Jt(s.CULL_FACE),U=F}function Ri(F){F!==z&&(O&&s.lineWidth(F),z=F)}function Ye(F,it,tt){F?(wt(s.POLYGON_OFFSET_FILL),(P!==it||q!==tt)&&(P=it,q=tt,a.getReversed()&&(it=-it,tt=-tt),s.polygonOffset(it,tt))):Jt(s.POLYGON_OFFSET_FILL)}function gi(F){F?wt(s.SCISSOR_TEST):Jt(s.SCISSOR_TEST)}function di(F){F===void 0&&(F=s.TEXTURE0+K-1),H!==F&&(s.activeTexture(F),H=F)}function ci(F,it,tt){tt===void 0&&(H===null?tt=s.TEXTURE0+K-1:tt=H);let lt=J[tt];lt===void 0&&(lt={type:void 0,texture:void 0},J[tt]=lt),(lt.type!==F||lt.texture!==it)&&(H!==tt&&(s.activeTexture(tt),H=tt),s.bindTexture(F,it||Dt[F]),lt.type=F,lt.texture=it)}function B(){const F=J[H];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ge(){try{s.compressedTexImage2D(...arguments)}catch(F){Ce("WebGLState:",F)}}function ae(){try{s.compressedTexImage3D(...arguments)}catch(F){Ce("WebGLState:",F)}}function Se(){try{s.texSubImage2D(...arguments)}catch(F){Ce("WebGLState:",F)}}function ct(){try{s.texSubImage3D(...arguments)}catch(F){Ce("WebGLState:",F)}}function We(){try{s.compressedTexSubImage2D(...arguments)}catch(F){Ce("WebGLState:",F)}}function $t(){try{s.compressedTexSubImage3D(...arguments)}catch(F){Ce("WebGLState:",F)}}function Qt(){try{s.texStorage2D(...arguments)}catch(F){Ce("WebGLState:",F)}}function R(){try{s.texStorage3D(...arguments)}catch(F){Ce("WebGLState:",F)}}function b(){try{s.texImage2D(...arguments)}catch(F){Ce("WebGLState:",F)}}function Y(){try{s.texImage3D(...arguments)}catch(F){Ce("WebGLState:",F)}}function at(F){return u[F]!==void 0?u[F]:s.getParameter(F)}function nt(F,it){u[F]!==it&&(s.pixelStorei(F,it),u[F]=it)}function vt(F){$.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),$.copy(F))}function Mt(F){pt.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),pt.copy(F))}function j(F,it){let tt=c.get(it);tt===void 0&&(tt=new WeakMap,c.set(it,tt));let lt=tt.get(F);lt===void 0&&(lt=s.getUniformBlockIndex(it,F.name),s.uniformBlockBinding(it,lt,lt),tt.set(F,lt))}function et(F,it,tt){const dt=c.get(it).get(F);l[dt]!==tt&&(s.bindBufferBase(s.UNIFORM_BUFFER,dt,tt),l[dt]=tt)}function gt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},H=null,J={},f={},l={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,S=null,_=null,w=null,T=null,v=null,M=new Vt(0,0,0),I=0,D=!1,N=null,U=null,z=null,P=null,q=null,$.set(0,0,s.canvas.width,s.canvas.height),pt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:wt,disable:Jt,bindFramebuffer:Re,drawBuffers:Rt,useProgram:de,setBlending:Ve,setMaterial:De,setFlipSided:$e,setCullFace:Ie,setLineWidth:Ri,setPolygonOffset:Ye,setScissorTest:gi,activeTexture:di,bindTexture:ci,unbindTexture:B,compressedTexImage2D:ge,compressedTexImage3D:ae,texImage2D:b,texImage3D:Y,pixelStorei:nt,getParameter:at,updateUBOMapping:j,uniformBlockBinding:et,texStorage2D:Qt,texStorage3D:R,texSubImage2D:Se,texSubImage3D:ct,compressedTexSubImage2D:We,compressedTexSubImage3D:$t,scissor:vt,viewport:Mt,reset:gt}}function Av(s,t,e,i,n,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Tt,h=new WeakMap,u=new Set;let f;const d=new WeakMap,p=new Set,x=new FinalizationRegistry(R=>p.delete(R));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,b){return m?new OffscreenCanvas(R,b):Ca("canvas")}function y(R,b,Y){let at=1;const nt=Qt(R);if((nt.width>Y||nt.height>Y)&&(at=Y/Math.max(nt.width,nt.height)),at<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const vt=Math.floor(at*nt.width),Mt=Math.floor(at*nt.height);f===void 0&&(f=g(vt,Mt));const j=b?g(vt,Mt):f;return j.width=vt,j.height=Mt,j.getContext("2d").drawImage(R,0,0,vt,Mt),se("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+vt+"x"+Mt+")."),j}else return"data"in R&&se("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),R;return R}function S(R){return R.generateMipmaps}function _(R){s.generateMipmap(R)}function w(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function T(R,b,Y,at,nt,vt=!1){if(R!==null){if(s[R]!==void 0)return s[R];se("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Mt;at&&(Mt=t.get("EXT_texture_norm16"),Mt||se("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=b;if(b===s.RED&&(Y===s.FLOAT&&(j=s.R32F),Y===s.HALF_FLOAT&&(j=s.R16F),Y===s.UNSIGNED_BYTE&&(j=s.R8),Y===s.UNSIGNED_SHORT&&Mt&&(j=Mt.R16_EXT),Y===s.SHORT&&Mt&&(j=Mt.R16_SNORM_EXT)),b===s.RED_INTEGER&&(Y===s.UNSIGNED_BYTE&&(j=s.R8UI),Y===s.UNSIGNED_SHORT&&(j=s.R16UI),Y===s.UNSIGNED_INT&&(j=s.R32UI),Y===s.BYTE&&(j=s.R8I),Y===s.SHORT&&(j=s.R16I),Y===s.INT&&(j=s.R32I)),b===s.RG&&(Y===s.FLOAT&&(j=s.RG32F),Y===s.HALF_FLOAT&&(j=s.RG16F),Y===s.UNSIGNED_BYTE&&(j=s.RG8),Y===s.UNSIGNED_SHORT&&Mt&&(j=Mt.RG16_EXT),Y===s.SHORT&&Mt&&(j=Mt.RG16_SNORM_EXT)),b===s.RG_INTEGER&&(Y===s.UNSIGNED_BYTE&&(j=s.RG8UI),Y===s.UNSIGNED_SHORT&&(j=s.RG16UI),Y===s.UNSIGNED_INT&&(j=s.RG32UI),Y===s.BYTE&&(j=s.RG8I),Y===s.SHORT&&(j=s.RG16I),Y===s.INT&&(j=s.RG32I)),b===s.RGB_INTEGER&&(Y===s.UNSIGNED_BYTE&&(j=s.RGB8UI),Y===s.UNSIGNED_SHORT&&(j=s.RGB16UI),Y===s.UNSIGNED_INT&&(j=s.RGB32UI),Y===s.BYTE&&(j=s.RGB8I),Y===s.SHORT&&(j=s.RGB16I),Y===s.INT&&(j=s.RGB32I)),b===s.RGBA_INTEGER&&(Y===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),Y===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),Y===s.UNSIGNED_INT&&(j=s.RGBA32UI),Y===s.BYTE&&(j=s.RGBA8I),Y===s.SHORT&&(j=s.RGBA16I),Y===s.INT&&(j=s.RGBA32I)),b===s.RGB&&(Y===s.UNSIGNED_SHORT&&Mt&&(j=Mt.RGB16_EXT),Y===s.SHORT&&Mt&&(j=Mt.RGB16_SNORM_EXT),Y===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),Y===s.UNSIGNED_INT_10F_11F_11F_REV&&(j=s.R11F_G11F_B10F)),b===s.RGBA){const et=vt?Ta:we.getTransfer(nt);Y===s.FLOAT&&(j=s.RGBA32F),Y===s.HALF_FLOAT&&(j=s.RGBA16F),Y===s.UNSIGNED_BYTE&&(j=et===Ge?s.SRGB8_ALPHA8:s.RGBA8),Y===s.UNSIGNED_SHORT&&Mt&&(j=Mt.RGBA16_EXT),Y===s.SHORT&&Mt&&(j=Mt.RGBA16_SNORM_EXT),Y===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),Y===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function v(R,b){let Y;return R?b===null||b===Tn||b===Xs?Y=s.DEPTH24_STENCIL8:b===bn?Y=s.DEPTH32F_STENCIL8:b===Ar&&(Y=s.DEPTH24_STENCIL8,se("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Tn||b===Xs?Y=s.DEPTH_COMPONENT24:b===bn?Y=s.DEPTH_COMPONENT32F:b===Ar&&(Y=s.DEPTH_COMPONENT16),Y}function M(R,b){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==Si&&R.minFilter!==zi?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function I(R){const b=new WeakRef(R);i.get(R).__ref=b,p.add(b),x.register(R,b,b)}function D(R){const b=i.get(R).__ref;b!==void 0&&(p.delete(b),x.unregister(b))}function N(R){z(R.target)}function U(R){P(R.target)}function z(R){R.removeEventListener("dispose",N),D(R),K(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function P(R){R.removeEventListener("dispose",U),D(R),Q(R)}function q(){for(const R of p){const b=R.deref();b!==void 0&&(b.isRenderTarget===!0?P(b):z(b))}p.clear(),u.clear()}function K(R){const b=i.get(R);if(b.__webglInit===void 0)return;const Y=R.source,at=d.get(Y);if(at){const nt=at[b.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&O(R),Object.keys(at).length===0&&d.delete(Y)}i.remove(R)}function O(R){const b=i.get(R);s.deleteTexture(b.__webglTexture);const Y=R.source,at=d.get(Y);delete at[b.__cacheKey],a.memory.textures--}function Q(R){const b=i.get(R);b.__depthDisposeCallback&&b.__depthDisposeCallback();const Y=R.depthTexture;if(Y&&Y.renderTarget===R&&z(Y),R.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(b.__webglFramebuffer[nt]))for(let vt=0;vt<b.__webglFramebuffer[nt].length;vt++)s.deleteFramebuffer(b.__webglFramebuffer[nt][vt]);else s.deleteFramebuffer(b.__webglFramebuffer[nt]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[nt])}else{if(Array.isArray(b.__webglFramebuffer))for(let nt=0;nt<b.__webglFramebuffer.length;nt++)s.deleteFramebuffer(b.__webglFramebuffer[nt]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let nt=0;nt<b.__webglColorRenderbuffer.length;nt++)b.__webglColorRenderbuffer[nt]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[nt]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const at=R.textures;for(let nt=0,vt=at.length;nt<vt;nt++){const Mt=i.get(at[nt]);Mt.__webglTexture&&(s.deleteTexture(Mt.__webglTexture),a.memory.textures--),i.remove(at[nt])}i.remove(R)}let G=0;function H(){G=0}function J(){return G}function bt(R){G=R}function Ot(){const R=G;return R>=n.maxTextures&&se("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),G+=1,R}function $(R){const b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.mipmapsAutoUpdate),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function pt(R,b){const Y=i.get(R);if(R.isVideoTexture&&We(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&Y.__version!==R.version){const at=R.image;if(at===null)se("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)se("WebGLRenderer: Texture marked for update but image is incomplete");else{De(Y,R,b);return}}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,Y.__webglTexture,s.TEXTURE0+b)}function mt(R,b){const Y=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){De(Y,R,b);return}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,Y.__webglTexture,s.TEXTURE0+b)}function Dt(R,b){const Y=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){De(Y,R,b);return}e.bindTexture(s.TEXTURE_3D,Y.__webglTexture,s.TEXTURE0+b)}function wt(R,b){const Y=i.get(R);if(R.version>0&&Y.__version!==R.version){$e(Y,R,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture,s.TEXTURE0+b)}const Jt={[Lo]:s.REPEAT,[kn]:s.CLAMP_TO_EDGE,[Do]:s.MIRRORED_REPEAT},Re={[Si]:s.NEAREST,[nd]:s.NEAREST_MIPMAP_NEAREST,[Ir]:s.NEAREST_MIPMAP_LINEAR,[zi]:s.LINEAR,[Ha]:s.LINEAR_MIPMAP_NEAREST,[jn]:s.LINEAR_MIPMAP_LINEAR},Rt={[od]:s.NEVER,[Nh]:s.ALWAYS,[ld]:s.LESS,[Ih]:s.LEQUAL,[cd]:s.EQUAL,[Fh]:s.GEQUAL,[hd]:s.GREATER,[ud]:s.NOTEQUAL};function de(R,b){if(b.type===bn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===zi||b.magFilter===Ha||b.magFilter===Ir||b.magFilter===jn||b.minFilter===zi||b.minFilter===Ha||b.minFilter===Ir||b.minFilter===jn)&&se("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,Jt[b.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Jt[b.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Jt[b.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,Re[b.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,Re[b.minFilter]),b.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Rt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Si||b.minFilter!==Ir&&b.minFilter!==jn||b.type===bn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const Y=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,n.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function _e(R,b){let Y=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",N),I(b));const at=b.source;let nt=d.get(at);nt===void 0&&(nt={},d.set(at,nt));const vt=$(b);if(vt!==R.__cacheKey){nt[vt]===void 0&&(nt[vt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,Y=!0),nt[vt].usedTimes++;const Mt=nt[R.__cacheKey];Mt!==void 0&&(nt[R.__cacheKey].usedTimes--,Mt.usedTimes===0&&O(b)),R.__cacheKey=vt,R.__webglTexture=nt[vt].texture}return Y}function ee(R,b,Y){return Math.floor(Math.floor(R/Y)/b)}function Ve(R,b,Y,at){const vt=R.updateRanges;if(vt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,b.width,b.height,Y,at,b.data);else{vt.sort((F,it)=>F.start-it.start);let Mt=0;for(let F=1;F<vt.length;F++){const it=vt[Mt],tt=vt[F],lt=it.start+it.count,dt=ee(tt.start,b.width,4),ut=ee(it.start,b.width,4);tt.start<=lt+1&&dt===ut&&ee(tt.start+tt.count-1,b.width,4)===dt?it.count=Math.max(it.count,tt.start+tt.count-it.start):(++Mt,vt[Mt]=tt)}vt.length=Mt+1;const j=e.getParameter(s.UNPACK_ROW_LENGTH),et=e.getParameter(s.UNPACK_SKIP_PIXELS),gt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,b.width);for(let F=0,it=vt.length;F<it;F++){const tt=vt[F],lt=Math.floor(tt.start/4),dt=Math.ceil(tt.count/4),ut=lt%b.width,Bt=Math.floor(lt/b.width),jt=dt,ot=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ut),e.pixelStorei(s.UNPACK_SKIP_ROWS,Bt),e.texSubImage2D(s.TEXTURE_2D,0,ut,Bt,jt,ot,Y,at,b.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,j),e.pixelStorei(s.UNPACK_SKIP_PIXELS,et),e.pixelStorei(s.UNPACK_SKIP_ROWS,gt)}}function De(R,b,Y){let at=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(at=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(at=s.TEXTURE_3D);const nt=_e(R,b),vt=b.source;e.bindTexture(at,R.__webglTexture,s.TEXTURE0+Y);const Mt=i.get(vt);if(vt.version!==Mt.__version||nt===!0){if(e.activeTexture(s.TEXTURE0+Y),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const ot=we.getPrimaries(we.workingColorSpace),It=b.colorSpace===Qn?null:we.getPrimaries(b.colorSpace),Wt=b.colorSpace===Qn||ot===It?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Wt)}e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment);let et=y(b.image,!1,n.maxTextureSize);et=$t(b,et);const gt=r.convert(b.format,b.colorSpace),F=r.convert(b.type);let it=T(b.internalFormat,gt,F,b.normalized,b.colorSpace,b.isVideoTexture);de(at,b);let tt;const lt=b.mipmaps,dt=b.isVideoTexture!==!0,ut=Mt.__version===void 0||nt===!0,Bt=vt.dataReady,jt=M(b,et);if(b.isDepthTexture)it=v(b.format===ts,b.type),ut&&(dt?e.texStorage2D(s.TEXTURE_2D,1,it,et.width,et.height):e.texImage2D(s.TEXTURE_2D,0,it,et.width,et.height,0,gt,F,null));else if(b.isDataTexture)if(lt.length>0){dt&&ut&&e.texStorage2D(s.TEXTURE_2D,jt,it,lt[0].width,lt[0].height);for(let ot=0,It=lt.length;ot<It;ot++)tt=lt[ot],dt?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,tt.width,tt.height,gt,F,tt.data):e.texImage2D(s.TEXTURE_2D,ot,it,tt.width,tt.height,0,gt,F,tt.data);b.generateMipmaps=!1}else dt?(ut&&e.texStorage2D(s.TEXTURE_2D,jt,it,et.width,et.height),Bt&&Ve(b,et,gt,F)):e.texImage2D(s.TEXTURE_2D,0,it,et.width,et.height,0,gt,F,et.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){dt&&ut&&e.texStorage3D(s.TEXTURE_2D_ARRAY,jt,it,lt[0].width,lt[0].height,et.depth);for(let ot=0,It=lt.length;ot<It;ot++)if(tt=lt[ot],b.format!==wn)if(gt!==null)if(dt){if(Bt)if(b.layerUpdates.size>0){const Wt=wc(tt.width,tt.height,b.format,b.type);for(const yt of b.layerUpdates){const fe=tt.data.subarray(yt*Wt/tt.data.BYTES_PER_ELEMENT,(yt+1)*Wt/tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,yt,tt.width,tt.height,1,gt,fe)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,tt.width,tt.height,et.depth,gt,tt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ot,it,tt.width,tt.height,et.depth,0,tt.data,0,0);else se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else dt?Bt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,tt.width,tt.height,et.depth,gt,F,tt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,ot,it,tt.width,tt.height,et.depth,0,gt,F,tt.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{dt&&ut&&e.texStorage2D(s.TEXTURE_2D,jt,it,lt[0].width,lt[0].height);for(let ot=0,It=lt.length;ot<It;ot++)tt=lt[ot],b.format!==wn?gt!==null?dt?Bt&&e.compressedTexSubImage2D(s.TEXTURE_2D,ot,0,0,tt.width,tt.height,gt,tt.data):e.compressedTexImage2D(s.TEXTURE_2D,ot,it,tt.width,tt.height,0,tt.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):dt?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,tt.width,tt.height,gt,F,tt.data):e.texImage2D(s.TEXTURE_2D,ot,it,tt.width,tt.height,0,gt,F,tt.data)}else if(b.isDataArrayTexture)if(dt){if(ut&&e.texStorage3D(s.TEXTURE_2D_ARRAY,jt,it,et.width,et.height,et.depth),Bt)if(b.layerUpdates.size>0){const ot=wc(et.width,et.height,b.format,b.type);for(const It of b.layerUpdates){const Wt=et.data.subarray(It*ot/et.data.BYTES_PER_ELEMENT,(It+1)*ot/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,It,et.width,et.height,1,gt,F,Wt)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,gt,F,et.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,it,et.width,et.height,et.depth,0,gt,F,et.data);else if(b.isData3DTexture)dt?(ut&&e.texStorage3D(s.TEXTURE_3D,jt,it,et.width,et.height,et.depth),Bt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,gt,F,et.data)):e.texImage3D(s.TEXTURE_3D,0,it,et.width,et.height,et.depth,0,gt,F,et.data);else if(b.isFramebufferTexture){if(ut)if(dt)e.texStorage2D(s.TEXTURE_2D,jt,it,et.width,et.height);else{let ot=et.width,It=et.height;for(let Wt=0;Wt<jt;Wt++)e.texImage2D(s.TEXTURE_2D,Wt,it,ot,It,0,gt,F,null),ot>>=1,It>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in s){const ot=s.canvas;if(ot.hasAttribute("layoutsubtree")||ot.setAttribute("layoutsubtree","true"),et.parentNode!==ot){ot.appendChild(et),u.add(b),ot.onpaint=It=>{const Wt=It.changedElements;for(const yt of u)Wt.includes(yt.image)&&(yt.needsUpdate=!0)},ot.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,et);else{const Wt=s.RGBA,yt=s.RGBA,fe=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Wt,yt,fe,et)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(lt.length>0){if(dt&&ut){const ot=Qt(lt[0]);e.texStorage2D(s.TEXTURE_2D,jt,it,ot.width,ot.height)}for(let ot=0,It=lt.length;ot<It;ot++)tt=lt[ot],dt?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,gt,F,tt):e.texImage2D(s.TEXTURE_2D,ot,it,gt,F,tt);b.generateMipmaps=!1}else if(dt){if(ut){const ot=Qt(et);e.texStorage2D(s.TEXTURE_2D,jt,it,ot.width,ot.height)}Bt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,gt,F,et)}else e.texImage2D(s.TEXTURE_2D,0,it,gt,F,et);S(b)&&b.mipmapsAutoUpdate===!0&&_(at),Mt.__version=vt.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function $e(R,b,Y){if(b.image.length!==6)return;const at=_e(R,b),nt=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+Y);const vt=i.get(nt);if(nt.version!==vt.__version||at===!0){e.activeTexture(s.TEXTURE0+Y);const Mt=we.getPrimaries(we.workingColorSpace),j=b.colorSpace===Qn?null:we.getPrimaries(b.colorSpace),et=b.colorSpace===Qn||Mt===j?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,et);const gt=b.isCompressedTexture||b.image[0].isCompressedTexture,F=b.image[0]&&b.image[0].isDataTexture,it=[];for(let yt=0;yt<6;yt++)!gt&&!F?it[yt]=y(b.image[yt],!0,n.maxCubemapSize):it[yt]=F?b.image[yt].image:b.image[yt],it[yt]=$t(b,it[yt]);const tt=it[0],lt=r.convert(b.format,b.colorSpace),dt=r.convert(b.type);let ut=T(b.internalFormat,lt,dt,b.normalized,b.colorSpace);const Bt=b.isVideoTexture!==!0,jt=vt.__version===void 0||at===!0,ot=nt.dataReady;let It=M(b,tt);de(s.TEXTURE_CUBE_MAP,b);let Wt;if(b.isDepthTexture){if(ut=v(b.format===ts,b.type),jt)if(Bt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ut,tt.width,tt.height);else for(let yt=0;yt<6;yt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,ut,tt.width,tt.height,0,lt,dt,null)}else if(gt){Bt&&jt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,It,ut,tt.width,tt.height);for(let yt=0;yt<6;yt++){Wt=it[yt].mipmaps;for(let fe=0;fe<Wt.length;fe++){const pe=Wt[fe];b.format!==wn?lt!==null?Bt?ot&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe,0,0,pe.width,pe.height,lt,pe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe,ut,pe.width,pe.height,0,pe.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe,0,0,pe.width,pe.height,lt,dt,pe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe,ut,pe.width,pe.height,0,lt,dt,pe.data)}}}else{if(Wt=b.mipmaps,Bt&&jt){Wt.length>0&&It++;const yt=Qt(it[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,It,ut,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(F){Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,it[yt].width,it[yt].height,lt,dt,it[yt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,ut,it[yt].width,it[yt].height,0,lt,dt,it[yt].data);for(let fe=0;fe<Wt.length;fe++){const le=Wt[fe].image[yt].image;Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe+1,0,0,le.width,le.height,lt,dt,le.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe+1,ut,le.width,le.height,0,lt,dt,le.data)}}else{Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,lt,dt,it[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,ut,lt,dt,it[yt]);for(let fe=0;fe<Wt.length;fe++){const pe=Wt[fe];Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe+1,0,0,lt,dt,pe.image[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,fe+1,ut,lt,dt,pe.image[yt])}}}S(b)&&b.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),vt.__version=nt.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function Ie(R,b,Y,at,nt,vt){const Mt=r.convert(Y.format,Y.colorSpace),j=r.convert(Y.type),et=T(Y.internalFormat,Mt,j,Y.normalized,Y.colorSpace),gt=i.get(b),F=i.get(Y);if(F.__renderTarget=b,!gt.__hasExternalTextures){const it=Math.max(1,b.width>>vt),tt=Math.max(1,b.height>>vt);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,vt,et,it,tt,b.depth,0,Mt,j,null):e.texImage2D(nt,vt,et,it,tt,0,Mt,j,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),ct(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,at,nt,F.__webglTexture,0,Se(b)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,at,nt,F.__webglTexture,vt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ri(R,b,Y){if(s.bindRenderbuffer(s.RENDERBUFFER,R),b.depthBuffer){const at=b.depthTexture,nt=at&&at.isDepthTexture?at.type:null,vt=v(b.stencilBuffer,nt),Mt=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ct(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Se(b),vt,b.width,b.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Se(b),vt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,vt,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Mt,s.RENDERBUFFER,R)}else{const at=b.textures;for(let nt=0;nt<at.length;nt++){const vt=at[nt],Mt=r.convert(vt.format,vt.colorSpace),j=r.convert(vt.type),et=T(vt.internalFormat,Mt,j,vt.normalized,vt.colorSpace);ct(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Se(b),et,b.width,b.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Se(b),et,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,et,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ye(R,b,Y){const at=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const nt=i.get(b.depthTexture);nt.__renderTarget=b;const vt=at?b.depthTexture.image[0]:b.depthTexture.image;(!nt.__webglTexture||vt.width!==b.width||vt.height!==b.height)&&(vt.width=b.width,vt.height=b.height,b.depthTexture.needsUpdate=!0),at?wt(b.depthTexture,0):pt(b.depthTexture,0);const Mt=nt.__webglTexture,j=Se(b),et=at?s.TEXTURE_CUBE_MAP_POSITIVE_X+Y:s.TEXTURE_2D,gt=b.depthTexture.format===ts?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(b.depthTexture.format===ss)ct(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,gt,et,Mt,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,gt,et,Mt,0);else if(b.depthTexture.format===ts)ct(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,gt,et,Mt,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,gt,et,Mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function gi(R){const b=i.get(R),Y=R.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==R.depthTexture){const at=R.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),at){const nt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,at.removeEventListener("dispose",nt)};at.addEventListener("dispose",nt),b.__depthDisposeCallback=nt}b.__boundDepthTexture=at}if(R.depthTexture&&!b.__autoAllocateDepthBuffer)if(Y)for(let at=0;at<6;at++)Ye(b.__webglFramebuffer[at],R,at);else R.texture.mipmaps.length>0?Ye(b.__webglFramebuffer[0],R,0):Ye(b.__webglFramebuffer,R,0);else if(Y){b.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[at]),b.__webglDepthbuffer[at]===void 0)b.__webglDepthbuffer[at]=s.createRenderbuffer(),Ri(b.__webglDepthbuffer[at],R,!1);else{const nt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,vt=b.__webglDepthbuffer[at];s.bindRenderbuffer(s.RENDERBUFFER,vt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,vt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),Ri(b.__webglDepthbuffer,R,!1);else{const nt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,vt=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,vt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,vt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function di(R,b,Y){const at=i.get(R);b!==void 0&&Ie(at.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Y!==void 0&&gi(R)}function ci(R){const b=R.texture,Y=i.get(R),at=i.get(b);R.addEventListener("dispose",U),I(R);const nt=R.textures,vt=R.isWebGLCubeRenderTarget===!0,Mt=nt.length>1;if(Mt||(at.__webglTexture===void 0&&(at.__webglTexture=s.createTexture()),at.__version=b.version,a.memory.textures++),vt){Y.__webglFramebuffer=[];for(let j=0;j<6;j++)if(b.mipmaps.length>0){Y.__webglFramebuffer[j]=[];for(let et=0;et<b.mipmaps.length;et++)Y.__webglFramebuffer[j][et]=s.createFramebuffer()}else Y.__webglFramebuffer[j]=s.createFramebuffer()}else{if(b.mipmaps.length>0){Y.__webglFramebuffer=[];for(let j=0;j<b.mipmaps.length;j++)Y.__webglFramebuffer[j]=s.createFramebuffer()}else Y.__webglFramebuffer=s.createFramebuffer();if(Mt)for(let j=0,et=nt.length;j<et;j++){const gt=i.get(nt[j]);gt.__webglTexture===void 0&&(gt.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&ct(R)===!1){Y.__webglMultisampledFramebuffer=s.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let j=0;j<nt.length;j++){const et=nt[j];Y.__webglColorRenderbuffer[j]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Y.__webglColorRenderbuffer[j]);const gt=r.convert(et.format,et.colorSpace),F=r.convert(et.type),it=T(et.internalFormat,gt,F,et.normalized,et.colorSpace,R.isXRRenderTarget===!0),tt=Se(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,tt,it,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+j,s.RENDERBUFFER,Y.__webglColorRenderbuffer[j])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(Y.__webglDepthRenderbuffer=s.createRenderbuffer(),Ri(Y.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(vt){e.bindTexture(s.TEXTURE_CUBE_MAP,at.__webglTexture),de(s.TEXTURE_CUBE_MAP,b);for(let j=0;j<6;j++)if(b.mipmaps.length>0)for(let et=0;et<b.mipmaps.length;et++)Ie(Y.__webglFramebuffer[j][et],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et);else Ie(Y.__webglFramebuffer[j],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);S(b)?_(s.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}else if(Mt){for(let j=0,et=nt.length;j<et;j++){const gt=nt[j],F=i.get(gt);let it=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(it=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(it,F.__webglTexture),de(it,gt),Ie(Y.__webglFramebuffer,R,gt,s.COLOR_ATTACHMENT0+j,it,0),S(gt)&&_(it)}e.unbindTexture()}else{let j=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(j=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,at.__webglTexture),de(j,b),b.mipmaps.length>0)for(let et=0;et<b.mipmaps.length;et++)Ie(Y.__webglFramebuffer[et],R,b,s.COLOR_ATTACHMENT0,j,et);else Ie(Y.__webglFramebuffer,R,b,s.COLOR_ATTACHMENT0,j,0);S(b)?_(j):b.mipmaps.length>0&&s.texParameteri(j,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&gi(R)}function B(R){const b=R.textures;for(let Y=0,at=b.length;Y<at;Y++){const nt=b[Y];if(S(nt)&&nt.mipmapsAutoUpdate===!0){const vt=w(R),Mt=i.get(nt).__webglTexture;e.bindTexture(vt,Mt),_(vt),e.unbindTexture()}}}const ge=[];function ae(R){if(R.samples>0){if(ct(R)===!1){const b=R.textures,Y=R.width,at=R.height;let nt=s.COLOR_BUFFER_BIT;const vt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Mt=i.get(R),j=b.length>1;if(j)for(let gt=0;gt<b.length;gt++)e.bindFramebuffer(s.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Mt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let gt=0;gt<b.length;gt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),j){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Mt.__webglColorRenderbuffer[gt]);const F=i.get(b[gt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,F,0)}s.blitFramebuffer(0,0,Y,at,0,0,Y,at,nt,s.NEAREST),l===!0&&(ge.length=0,ge.push(s.COLOR_ATTACHMENT0+gt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&ge.push(vt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ge))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),j)for(let gt=0;gt<b.length;gt++){e.bindFramebuffer(s.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.RENDERBUFFER,Mt.__webglColorRenderbuffer[gt]);const F=i.get(b[gt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Mt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.TEXTURE_2D,F,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const b=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function Se(R){return Math.min(n.maxSamples,R.samples)}function ct(R){const b=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function We(R){const b=a.render.frame;h.get(R)!==b&&(h.set(R,b),R.update())}function $t(R,b){const Y=R.colorSpace,at=R.format,nt=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||Y!==Aa&&Y!==Qn&&(we.getTransfer(Y)===Ge?(at!==wn||nt!==Ji)&&se("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ce("WebGLTextures: Unsupported texture color space:",Y)),b}function Qt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ot,this.resetTextureUnits=H,this.getTextureUnits=J,this.setTextureUnits=bt,this.setTexture2D=pt,this.setTexture2DArray=mt,this.setTexture3D=Dt,this.setTextureCube=wt,this.rebindTextures=di,this.setupRenderTarget=ci,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=gi,this.setupFrameBufferTexture=Ie,this.useMultisampledRTT=ct,this.dispose=q}function Tv(s,t){function e(i,n=Qn){let r;const a=we.getTransfer(n);if(i===Ji)return s.UNSIGNED_BYTE;if(i===_l)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Ml)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Ch)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Rh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Th)return s.BYTE;if(i===Eh)return s.SHORT;if(i===Ar)return s.UNSIGNED_SHORT;if(i===yl)return s.INT;if(i===Tn)return s.UNSIGNED_INT;if(i===bn)return s.FLOAT;if(i===En)return s.HALF_FLOAT;if(i===Ph)return s.ALPHA;if(i===Lh)return s.RGB;if(i===wn)return s.RGBA;if(i===ss)return s.DEPTH_COMPONENT;if(i===ts)return s.DEPTH_STENCIL;if(i===Dh)return s.RED;if(i===Sl)return s.RED_INTEGER;if(i===ps)return s.RG;if(i===bl)return s.RG_INTEGER;if(i===wl)return s.RGBA_INTEGER;if(i===pa||i===ma||i===ga||i===va)if(a===Ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===pa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===pa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ga)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===va)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Io||i===Fo||i===No||i===Uo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Io)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Fo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===No)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Uo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ko||i===Oo||i===Bo||i===zo||i===Go||i===ba||i===Ho)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ko||i===Oo)return a===Ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Bo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===zo)return r.COMPRESSED_R11_EAC;if(i===Go)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ba)return r.COMPRESSED_RG11_EAC;if(i===Ho)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Vo||i===Wo||i===Xo||i===Yo||i===qo||i===Zo||i===$o||i===Ko||i===Jo||i===Qo||i===jo||i===tl||i===el||i===il)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Vo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Wo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Xo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Yo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Zo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===$o)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ko)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Jo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Qo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===jo)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===tl)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===el)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===il)return a===Ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===nl||i===sl||i===rl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===nl)return a===Ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===al||i===ol||i===wa||i===ll)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===al)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ll)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Xs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const Ev=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cv=`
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

}`;class Rv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new qh(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Cn({vertexShader:Ev,fragmentShader:Cv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new At(new is(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Pv extends gs{constructor(t,e){super();const i=this;let n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null;const x=typeof XRWebGLBinding<"u",m=new Rv,g={},y=e.getContextAttributes();let S=null,_=null;const w=[],T=[],v=new Tt;let M=null,I=null;const D=new cn;D.viewport=new Ze;const N=new cn;N.viewport=new Ze;const U=[D,N],z=new Gf;let P=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let pt=w[$];return pt===void 0&&(pt=new $a,w[$]=pt),pt.getTargetRaySpace()},this.getControllerGrip=function($){let pt=w[$];return pt===void 0&&(pt=new $a,w[$]=pt),pt.getGripSpace()},this.getHand=function($){let pt=w[$];return pt===void 0&&(pt=new $a,w[$]=pt),pt.getHandSpace()};function K($){const pt=T.indexOf($.inputSource);if(pt===-1)return;const mt=w[pt];mt!==void 0&&(mt.update($.inputSource,$.frame,c||a),mt.dispatchEvent({type:$.type,data:$.inputSource}))}function O(){n.removeEventListener("select",K),n.removeEventListener("selectstart",K),n.removeEventListener("selectend",K),n.removeEventListener("squeeze",K),n.removeEventListener("squeezestart",K),n.removeEventListener("squeezeend",K),n.removeEventListener("end",O),n.removeEventListener("inputsourceschange",Q);for(let $=0;$<w.length;$++){const pt=T[$];pt!==null&&(T[$]=null,w[$].disconnect(pt))}P=null,q=null,m.reset();for(const $ in g)delete g[$];if(t.setRenderTarget(S),d=null,f=null,u=null,n=null,_=null,Ot.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(v.width,v.height,!1),I!==null){const $=I.camera;$.fov=I.fov,$.zoom=I.zoom,$.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&se("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,i.isPresenting===!0&&se("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function($){if(n=$,n!==null){if(S=t.getRenderTarget(),n.addEventListener("select",K),n.addEventListener("selectstart",K),n.addEventListener("selectend",K),n.addEventListener("squeeze",K),n.addEventListener("squeezestart",K),n.addEventListener("squeezeend",K),n.addEventListener("end",O),n.addEventListener("inputsourceschange",Q),y.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let mt=null,Dt=null,wt=null;y.depth&&(wt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,mt=y.stencil?ts:ss,Dt=y.stencil?Xs:Tn);const Jt={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Jt),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new An(f.textureWidth,f.textureHeight,{format:wn,type:Ji,depthTexture:new Ys(f.textureWidth,f.textureHeight,Dt,void 0,void 0,void 0,void 0,void 0,void 0,mt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const mt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(n,e,mt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new An(d.framebufferWidth,d.framebufferHeight,{format:wn,type:Ji,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Ot.setContext(n),Ot.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q($){for(let pt=0;pt<$.removed.length;pt++){const mt=$.removed[pt],Dt=T.indexOf(mt);Dt>=0&&(T[Dt]=null,w[Dt].disconnect(mt))}for(let pt=0;pt<$.added.length;pt++){const mt=$.added[pt];let Dt=T.indexOf(mt);if(Dt===-1){for(let Jt=0;Jt<w.length;Jt++)if(Jt>=T.length){T.push(mt),Dt=Jt;break}else if(T[Jt]===null){T[Jt]=mt,Dt=Jt;break}if(Dt===-1)break}const wt=w[Dt];wt&&wt.connect(mt)}}function G($,pt){pt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(pt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(n===null)return;let pt=$.near,mt=$.far;m.texture!==null&&(m.depthNear>0&&(pt=m.depthNear),m.depthFar>0&&(mt=m.depthFar)),z.near=N.near=D.near=pt,z.far=N.far=D.far=mt,(P!==z.near||q!==z.far)&&(n.updateRenderState({depthNear:z.near,depthFar:z.far}),P=z.near,q=z.far),z.layers.mask=$.layers.mask|6,D.layers.mask=z.layers.mask&-5,N.layers.mask=z.layers.mask&-3;const Dt=$.parent,wt=z.cameras;G(z,Dt);for(let Jt=0;Jt<wt.length;Jt++)G(wt[Jt],Dt);z.projectionMatrix.copy(D.projectionMatrix),z.projectionMatrixInverse.copy(D.projectionMatrixInverse),I===null&&$.isPerspectiveCamera&&(I={camera:$,fov:$.fov,zoom:$.zoom}),H($,z,Dt)};function H($,pt,mt){mt===null?$.matrix.copy(pt.matrixWorld):($.matrix.copy(mt.matrixWorld),$.matrix.invert(),$.matrix.multiply(pt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(pt.projectionMatrix),$.projectionMatrixInverse.copy(pt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Tr*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(z)},this.getCameraTexture=function($){return g[$]};let J=null;function bt($,pt){if(h=pt.getViewerPose(c||a),p=pt,h!==null){const mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Dt=!1;mt.length!==z.cameras.length&&(z.cameras.length=0,Dt=!0);for(let Rt=0;Rt<mt.length;Rt++){const de=mt[Rt];let _e=null;if(d!==null)_e=d.getViewport(de);else{const Ve=u.getViewSubImage(f,de);_e=Ve.viewport,Rt===0&&(t.setRenderTargetTextures(_,Ve.colorTexture,Ve.depthStencilTexture),t.setRenderTarget(_))}let ee=U[Rt];ee===void 0&&(ee=new cn,ee.layers.enable(Rt),ee.viewport=new Ze,U[Rt]=ee),ee.matrix.fromArray(de.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(de.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(_e.x,_e.y,_e.width,_e.height),Rt===0&&(z.matrix.copy(ee.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),Dt===!0&&z.cameras.push(ee)}const wt=n.enabledFeatures;if(wt&&wt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();const Rt=u.getDepthInformation(mt[0]);Rt&&Rt.isValid&&Rt.texture&&m.init(Rt,n.renderState)}if(wt&&wt.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let Rt=0;Rt<mt.length;Rt++){const de=mt[Rt].camera;if(de){let _e=g[de];_e||(_e=new qh,g[de]=_e);const ee=u.getCameraImage(de);_e.sourceTexture=ee}}}}for(let mt=0;mt<w.length;mt++){const Dt=T[mt],wt=w[mt];Dt!==null&&wt!==void 0&&wt.update(Dt,pt,c||a)}J&&J($,pt),pt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:pt}),p=null}const Ot=new su;Ot.setAnimationLoop(bt),this.setAnimationLoop=function($){J=$},this.dispose=function(){}}}const Lv=new He,pu=new he;pu.set(-1,0,0,0,1,0,0,0,1);function Dv(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,iu(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,y,S,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,y,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Gi&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Gi&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const y=t.get(g),S=y.envMap,_=y.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Lv.makeRotationFromEuler(_)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(pu),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Gi&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Iv(s,t,e,i){let n={},r={};function a(y,S){const _=S.program;i.uniformBlockBinding(y,_,n[y.id])}function o(y,S){let _=n[y.id];_===void 0&&(p(y),_=l(y),n[y.id]=_,y.addEventListener("dispose",m));const w=S.program;i.updateUBOMapping(y,w);const T=t.render.frame;r[y.id]!==T&&(c(y),r[y.id]=T)}function l(y){const S=s.createBuffer(),_=y.__size,w=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,_,w),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function c(y){const S=n[y.id],_=y.uniforms,w=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let T=0,v=_.length;T<v;T++){const M=_[T];if(Array.isArray(M))for(let I=0,D=M.length;I<D;I++)h(M[I],T,I,w);else h(M,T,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,S,_,w){if(f(y,S,_,w)===!0){const T=y.__offset,v=y.value;if(Array.isArray(v)){let M=0;for(let I=0;I<v.length;I++){const D=v[I],N=x(D,!0);u(D,y.__data,M),M+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,T,y.__data)}}function u(y,S,_){typeof y=="number"||typeof y=="boolean"?S[_]=y:y.isMatrix3?(S[_]=y.elements[0],S[_+1]=y.elements[1],S[_+2]=y.elements[2],S[_+3]=0,S[_+4]=y.elements[3],S[_+5]=y.elements[4],S[_+6]=y.elements[5],S[_+7]=0,S[_+8]=y.elements[6],S[_+9]=y.elements[7],S[_+10]=y.elements[8],S[_+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-_),_):y.toArray(S,_)}function f(y,S,_,w){const T=y.value,v=S+"_"+_;if(Array.isArray(T)){w[v]===void 0&&(w[v]=[]);const M=w[v];let I=!1;for(let D=0;D<T.length;D++)d(T[D],M,D)===!0&&(I=!0);return I}return d(T,w,v)}function d(y,S,_){if(S[_]===void 0)return typeof y=="number"||typeof y=="boolean"?S[_]=y:ArrayBuffer.isView(y)?S[_]=y.slice():S[_]=y.clone(),!0;{const w=S[_];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return S[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function p(y){const S=y.uniforms;let _=0;const w=16;for(let v=0,M=S.length;v<M;v++){const I=Array.isArray(S[v])?S[v]:[S[v]];for(let D=0,N=I.length;D<N;D++){const U=I[D],z=Array.isArray(U.value)?U.value:[U.value],P=Array.isArray(S[v])||Array.isArray(U.value);let q=_;for(let O=0,Q=z.length;O<Q;O++){const G=z[O],H=x(G,P),J=_%w,bt=J%H.boundary,Ot=J+bt;_+=bt,Ot!==0&&w-Ot<H.storage&&(_+=w-Ot),O===0&&(q=_),_+=H.storage}const K=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new K((_-q)/Float32Array.BYTES_PER_ELEMENT),U.__offset=q}}const T=_%w;return T>0&&(_+=w-T),y.__size=_,y.__cache={},this}function x(y,S){const _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?se("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):se("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(y){const S=y.target;S.removeEventListener("dispose",m),s.deleteBuffer(n[S.id]),delete n[S.id],delete r[S.id]}function g(){for(const y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:a,update:o,dispose:g}}const Fv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let yn=null;function Nv(){return yn===null&&(yn=new tf(Fv,16,16,ps,En),yn.name="DFG_LUT",yn.minFilter=zi,yn.magFilter=zi,yn.wrapS=kn,yn.wrapT=kn,yn.generateMipmaps=!1,yn.needsUpdate=!0),yn}class Uv{constructor(t={}){const{canvas:e=fd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Ji}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;const x=d,m=new Set([wl,bl,Sl]),g=new Set([Ji,Tn,Ar,Xs,_l,Ml]),y=new Uint32Array(4),S=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]};let w=null,T=null;const v=[],M=[];let I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=On,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const D=this;let N=!1,U=null,z=null,P=null,q=null;this._outputColorSpace=Mi;let K=0,O=0,Q=null,G=-1,H=null;const J=new Ze,bt=new Ze;let Ot=null;const $=new Vt(0);let pt=0,mt=e.width,Dt=e.height,wt=1,Jt=null,Re=null;const Rt=new Ze(0,0,mt,Dt),de=new Ze(0,0,mt,Dt);let _e=!1;const ee=new La,Ve=new Ll;let De=!1,$e=!1;const Ie=new He,Ri=new E,Ye=new Ze,gi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let di=!1;function ci(){return Q===null?wt:1}let B=i;function ge(A,k){return e.getContext(A,k)}let ae,Se,ct,We,$t,Qt,R,b,Y,at,nt,vt,Mt,j,et,gt,F,it,tt,lt,dt,ut,Bt;try{const A={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${xl}`),e.addEventListener("webglcontextlost",It,!1),e.addEventListener("webglcontextrestored",Wt,!1),e.addEventListener("webglcontextcreationerror",yt,!1),B===null){const k="webgl2";if(B=ge(k,A),B===null)throw ge(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}jt()}catch(A){throw e.removeEventListener("webglcontextlost",It,!1),e.removeEventListener("webglcontextrestored",Wt,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),Ce("WebGLRenderer: "+A.message),A}function jt(){ae=new Bm(B),ae.init(),dt=new Tv(B,ae),Se=new Cm(B,ae,t,dt),ct=new wv(B,ae),Se.reversedDepthBuffer&&f&&ct.buffers.depth.setReversed(!0),z=B.createFramebuffer(),P=B.createFramebuffer(),q=B.createFramebuffer(),We=new Hm(B),$t=new hv,Qt=new Av(B,ae,ct,$t,Se,dt,We),R=new Om(D),b=new Wf(B),ut=new Tm(B,b),Y=new zm(B,b,We,ut),at=new Wm(B,Y,b,ut,We),it=new Vm(B,Se,Qt),et=new Rm($t),nt=new cv(D,R,ae,Se,ut,et),vt=new Dv(D,$t),Mt=new dv,j=new xv(ae),F=new Am(D,R,ct,at,p,l),gt=new bv(D,at,Se),Bt=new Iv(B,We,Se,ct),tt=new Em(B,ae,We),lt=new Gm(B,ae,We),We.programs=nt.programs,D.capabilities=Se,D.extensions=ae,D.properties=$t,D.renderLists=Mt,D.shadowMap=gt,D.state=ct,D.info=We}x!==Ji&&(I=new Ym(x,e.width,e.height,o,n,r));const ot=new Pv(D,B);this.xr=ot,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const A=ae.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=ae.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return wt},this.setPixelRatio=function(A){A!==void 0&&(wt=A,this.setSize(mt,Dt,!1))},this.getSize=function(A){return A.set(mt,Dt)},this.setSize=function(A,k,Z=!0){if(ot.isPresenting){se("WebGLRenderer: Can't change size while VR device is presenting.");return}mt=A,Dt=k,e.width=Math.floor(A*wt),e.height=Math.floor(k*wt),Z===!0&&(e.style.width=A+"px",e.style.height=k+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,A,k)},this.getDrawingBufferSize=function(A){return A.set(mt*wt,Dt*wt).floor()},this.setDrawingBufferSize=function(A,k,Z){mt=A,Dt=k,wt=Z,e.width=Math.floor(A*Z),e.height=Math.floor(k*Z),this.setViewport(0,0,A,k)},this.setEffects=function(A){if(x===Ji){Ce("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let k=0;k<A.length;k++)if(A[k].isOutputPass===!0){se("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(J)},this.getViewport=function(A){return A.copy(Rt)},this.setViewport=function(A,k,Z,V){A.isVector4?Rt.set(A.x,A.y,A.z,A.w):Rt.set(A,k,Z,V),ct.viewport(J.copy(Rt).multiplyScalar(ci()).round())},this.getScissor=function(A){return A.copy(de)},this.setScissor=function(A,k,Z,V){A.isVector4?de.set(A.x,A.y,A.z,A.w):de.set(A,k,Z,V),ct.scissor(bt.copy(de).multiplyScalar(ci()).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(A){ct.setScissorTest(_e=A)},this.setOpaqueSort=function(A){Jt=A},this.setTransparentSort=function(A){Re=A},this.getClearColor=function(A){return A.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(A=!0,k=!0,Z=!0){let V=0;if(A){let W=!1;if(Q!==null){const _t=Q.texture.format;W=m.has(_t)}if(W){const _t=Q.texture.type,Ft=g.has(_t),St=F.getClearColor(),Ct=F.getClearAlpha(),zt=St.r,ne=St.g,me=St.b;Ft?(y[0]=zt,y[1]=ne,y[2]=me,y[3]=Ct,B.clearBufferuiv(B.COLOR,0,y)):(S[0]=zt,S[1]=ne,S[2]=me,S[3]=Ct,B.clearBufferiv(B.COLOR,0,S))}else V|=B.COLOR_BUFFER_BIT}k&&(V|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(V|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&B.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),U=A},this.dispose=function(){e.removeEventListener("webglcontextlost",It,!1),e.removeEventListener("webglcontextrestored",Wt,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),F.dispose(),Mt.dispose(),j.dispose(),Qt.dispose(),$t.dispose(),R.dispose(),at.dispose(),Y.dispose(),ut.dispose(),Bt.dispose(),nt.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",un),ot.removeEventListener("sessionend",bi),vi.stop()};function It(A){A.preventDefault(),Ra("WebGLRenderer: Context Lost."),N=!0}function Wt(){Ra("WebGLRenderer: Context Restored."),N=!1;const A=We.autoReset,k=gt.enabled,Z=gt.autoUpdate,V=gt.needsUpdate,W=gt.type;jt(),We.autoReset=A,gt.enabled=k,gt.autoUpdate=Z,gt.needsUpdate=V,gt.type=W}function yt(A){Ce("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function fe(A){const k=A.target;k.removeEventListener("dispose",fe),pe(k)}function pe(A){le(A),$t.remove(A)}function le(A){const k=$t.get(A).programs;k!==void 0&&(k.forEach(function(Z){nt.releaseProgram(Z)}),A.isShaderMaterial&&nt.releaseShaderCache(A))}this.renderBufferDirect=function(A,k,Z,V,W,_t){k===null&&(k=gi);const Ft=W.isMesh&&W.matrixWorld.determinantAffine()<0,St=xs(A,k,Z,V,W);ct.setMaterial(V,Ft);let Ct=Z.index,zt=1;if(V.wireframe===!0){if(Ct=Y.getWireframeAttribute(Z),Ct===void 0)return;zt=2}const ne=Z.drawRange,me=Z.attributes.position;let Nt=ne.start*zt,ce=(ne.start+ne.count)*zt;_t!==null&&(Nt=Math.max(Nt,_t.start*zt),ce=Math.min(ce,(_t.start+_t.count)*zt)),Ct!==null?(Nt=Math.max(Nt,0),ce=Math.min(ce,Ct.count)):me!=null&&(Nt=Math.max(Nt,0),ce=Math.min(ce,me.count));const qe=ce-Nt;if(qe<0||qe===1/0)return;ut.setup(W,V,St,Z,Ct);let Ae,Pe=tt;if(Ct!==null&&(Ae=b.get(Ct),Pe=lt,Pe.setIndex(Ae)),W.isMesh)V.wireframe===!0?(ct.setLineWidth(V.wireframeLinewidth*ci()),Pe.setMode(B.LINES)):Pe.setMode(B.TRIANGLES);else if(W.isLine){let ni=V.linewidth;ni===void 0&&(ni=1),ct.setLineWidth(ni*ci()),W.isLineSegments?Pe.setMode(B.LINES):W.isLineLoop?Pe.setMode(B.LINE_LOOP):Pe.setMode(B.LINE_STRIP)}else W.isPoints?Pe.setMode(B.POINTS):W.isSprite&&Pe.setMode(B.TRIANGLES);if(W.isBatchedMesh)if(ae.get("WEBGL_multi_draw"))Pe.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{const ni=W._multiDrawStarts,kt=W._multiDrawCounts,si=W._multiDrawCount,Me=Ct?b.get(Ct).bytesPerElement:1,Ui=$t.get(V).currentProgram.getUniforms();for(let oi=0;oi<si;oi++)Ui.setValue(B,"_gl_DrawID",oi),Pe.render(ni[oi]/Me,kt[oi])}else if(W.isInstancedMesh)Pe.renderInstances(Nt,qe,W.count);else if(Z.isInstancedBufferGeometry){const ni=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,kt=Math.min(Z.instanceCount,ni);Pe.renderInstances(Nt,qe,kt)}else Pe.render(Nt,qe)};function Ke(A,k,Z,V){U!==null&&A.isNodeMaterial&&U.setObject(V,A),De===!0&&et.setState(A,Z,!1),A.transparent===!0&&A.side===Bi&&A.forceSinglePass===!1?(A.side=Gi,A.needsUpdate=!0,pn(A,k,V),A.side=ns,A.needsUpdate=!0,pn(A,k,V),A.side=Bi):pn(A,k,V)}this.compile=function(A,k,Z=null){Z===null&&(Z=A),U!==null&&U.renderStart(A,k,Z),T=j.get(Z),T.init(k),M.push(T),Z.traverseVisible(function(W){W.isLight&&W.layers.test(k.layers)&&(T.pushLight(W),W.castShadow&&T.pushShadow(W))}),A!==Z&&A.traverseVisible(function(W){W.isLight&&W.layers.test(k.layers)&&(T.pushLight(W),W.castShadow&&T.pushShadow(W))}),T.setupLights(),U!==null&&U.updateLights(T.state.lightsArray),$e=this.localClippingEnabled,De=et.init(this.clippingPlanes,$e),De===!0&&et.setGlobalState(this.clippingPlanes,k),U!==null&&gt.render(T.state.shadowsArray,Z,k);const V=new Set;return A.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;const _t=W.material;if(_t)if(Array.isArray(_t))for(let Ft=0;Ft<_t.length;Ft++){const St=_t[Ft];Ke(St,Z,k,W),V.add(St)}else Ke(_t,Z,k,W),V.add(_t)}),T=M.pop(),U!==null&&U.renderEnd(),V},this.compileAsync=function(A,k,Z=null){const V=this.compile(A,k,Z);return new Promise(W=>{function _t(){if(V.forEach(function(Ft){const Ct=$t.get(Ft).currentProgram;(Ct===void 0||Ct.isReady())&&V.delete(Ft)}),V.size===0){W(A);return}setTimeout(_t,10)}ae.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let ei=null;function ii(A){ei&&ei(A)}function un(){vi.stop()}function bi(){vi.start()}const vi=new su;vi.setAnimationLoop(ii),typeof self<"u"&&vi.setContext(self),this.setAnimationLoop=function(A){ei=A,ot.setAnimationLoop(A),A===null?vi.stop():vi.start()},ot.addEventListener("sessionstart",un),ot.addEventListener("sessionend",bi),this.render=function(A,k){if(k!==void 0&&k.isCamera!==!0){Ce("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(A,k);const Z=ot.enabled===!0&&ot.isPresenting===!0,V=I!==null&&(Q===null||Z)&&I.begin(D,Q);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(k),k=ot.getCamera()),A.isScene===!0&&A.onBeforeRender(D,A,k,Q),T=j.get(A,M.length),T.init(k),T.state.textureUnits=Qt.getTextureUnits(),M.push(T),Ie.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?Ve.setFromArrayCamera(k):ee.setFromProjectionMatrix(Ie,hn,k.reversedDepth),$e=this.localClippingEnabled,De=et.init(this.clippingPlanes,$e),w=Mt.get(A,v.length),w.init(),v.push(w),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){const Ft=D.xr.getDepthSensingMesh();Ft!==null&&Yi(Ft,k,-1/0,D.sortObjects)}Yi(A,k,0,D.sortObjects),w.finish(),U!==null&&U.updateLights(T.state.lightsArray),D.sortObjects===!0&&w.sort(Jt,Re),di=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,di&&F.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),De===!0&&et.beginShadows();const W=T.state.shadowsArray;if(gt.render(W,A,k),De===!0&&et.endShadows(),(V&&I.hasRenderPass())===!1){const Ft=w.opaque,St=w.transmissive;if(T.setupLights(),k.isArrayCamera){const Ct=k.cameras;if(St.length>0)for(let zt=0,ne=Ct.length;zt<ne;zt++){const me=Ct[zt];dn(Ft,St,A,me)}di&&F.render(A);for(let zt=0,ne=Ct.length;zt<ne;zt++){const me=Ct[zt];rs(w,A,me,me.viewport)}}else St.length>0&&dn(Ft,St,A,k),di&&F.render(A),rs(w,A,k)}Q!==null&&O===0&&(Qt.updateMultisampleRenderTarget(Q),Qt.updateRenderTargetMipmap(Q)),V&&I.end(D),A.isScene===!0&&A.onAfterRender(D,A,k),ut.resetDefaultState(),G=-1,H=null,M.pop(),M.length>0?(T=M[M.length-1],Qt.setTextureUnits(T.state.textureUnits),De===!0&&et.setGlobalState(D.clippingPlanes,T.state.camera)):T=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,U!==null&&U.renderEnd()};function Yi(A,k,Z,V){if(A.visible===!1)return;if(A.layers.test(k.layers)){if(A.isGroup)Z=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(k);else if(A.isLight)T.pushLight(A),A.castShadow&&T.pushShadow(A);else if(A.isSprite){const Ft=k.isArrayCamera?Ve:ee;if(!A.frustumCulled||A.intersectsFrustum(Ft)){V&&Ye.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Ie);const St=at.update(A),Ct=A.material;Ct.visible&&w.push(A,St,Ct,Z,Ye.z,null,k)}}else if(A.isMesh||A.isLine||A.isPoints){const Ft=k.isArrayCamera?Ve:ee;if(!A.frustumCulled||A.intersectsFrustum(Ft)){const St=at.update(A),Ct=A.material;if(V&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Ye.copy(A.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),Ye.copy(St.boundingSphere.center)),Ye.applyMatrix4(A.matrixWorld).applyMatrix4(Ie)),Array.isArray(Ct)){const zt=St.groups;for(let ne=0,me=zt.length;ne<me;ne++){const Nt=zt[ne],ce=Ct[Nt.materialIndex];ce&&ce.visible&&w.push(A,St,ce,Z,Ye.z,Nt,k)}}else Ct.visible&&w.push(A,St,Ct,Z,Ye.z,null,k)}}}const _t=A.children;for(let Ft=0,St=_t.length;Ft<St;Ft++)Yi(_t[Ft],k,Z,V)}function rs(A,k,Z,V){const{opaque:W,transmissive:_t,transparent:Ft}=A;T.setupLightsView(Z),De===!0&&et.setGlobalState(D.clippingPlanes,Z),V&&ct.viewport(J.copy(V)),W.length>0&&en(W,k,Z),_t.length>0&&en(_t,k,Z),Ft.length>0&&en(Ft,k,Z),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function dn(A,k,Z,V){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[V.id]===void 0){const Nt=ae.has("EXT_color_buffer_half_float")||ae.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[V.id]=new An(1,1,{generateMipmaps:!0,type:Nt?En:Ji,minFilter:jn,samples:Math.max(4,Se.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}const _t=T.state.transmissionRenderTarget[V.id],Ft=V.viewport||J;_t.setSize(Ft.z*D.transmissionResolutionScale,Ft.w*D.transmissionResolutionScale);const St=D.getRenderTarget(),Ct=D.getActiveCubeFace(),zt=D.getActiveMipmapLevel();D.setRenderTarget(_t),D.getClearColor($),pt=D.getClearAlpha(),pt<1&&D.setClearColor(16777215,.5),D.clear(),di&&F.render(Z);const ne=D.toneMapping;D.toneMapping=On;const me=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),T.setupLightsView(V),De===!0&&et.setGlobalState(D.clippingPlanes,V),en(A,Z,V),Qt.updateMultisampleRenderTarget(_t),Qt.updateRenderTargetMipmap(_t),ae.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let ce=0,qe=k.length;ce<qe;ce++){const Ae=k[ce],{object:Pe,geometry:ni,material:kt,group:si}=Ae;if(kt.side===Bi&&Pe.layers.test(V.layers)){const Me=kt.side;kt.side=Gi,kt.needsUpdate=!0,fn(Pe,Z,V,ni,kt,si),kt.side=Me,kt.needsUpdate=!0,Nt=!0}}Nt===!0&&(Qt.updateMultisampleRenderTarget(_t),Qt.updateRenderTargetMipmap(_t))}D.setRenderTarget(St,Ct,zt),D.setClearColor($,pt),me!==void 0&&(V.viewport=me),D.toneMapping=ne}function en(A,k,Z){const V=k.isScene===!0?k.overrideMaterial:null;for(let W=0,_t=A.length;W<_t;W++){const Ft=A[W],{object:St,geometry:Ct,group:zt}=Ft;let ne=Ft.material;ne.allowOverride===!0&&V!==null&&(ne=V),St.layers.test(Z.layers)&&fn(St,k,Z,Ct,ne,zt)}}function fn(A,k,Z,V,W,_t){U!==null&&W.isNodeMaterial&&U.setObject(A,W),A.onBeforeRender(D,k,Z,V,W,_t),A.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),W.onBeforeRender(D,k,Z,V,A,_t),W.transparent===!0&&W.side===Bi&&W.forceSinglePass===!1?(W.side=Gi,W.needsUpdate=!0,D.renderBufferDirect(Z,k,V,W,A,_t),W.side=ns,W.needsUpdate=!0,D.renderBufferDirect(Z,k,V,W,A,_t),W.side=Bi):D.renderBufferDirect(Z,k,V,W,A,_t),A.onAfterRender(D,k,Z,V,W,_t)}function vs(A){let k=0;for(const Z of A)Z.texture!==null&&k++;return k}function pn(A,k,Z){k.isScene!==!0&&(k=gi);const V=$t.get(A),W=T.state.lights,_t=T.state.shadowsArray,Ft=W.state.version,St=nt.getParameters(A,W.state,_t,k,Z,T.state.lightProbeGridArray),Ct=nt.getProgramCacheKey(St);let zt=V.programs;V.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?k.environment:null,V.fog=k.fog;const ne=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;V.envMap=R.get(A.envMap||V.environment,ne),V.envMapRotation=V.environment!==null&&A.envMap===null?k.environmentRotation:A.envMapRotation,zt===void 0&&(A.addEventListener("dispose",fe),zt=new Map,V.programs=zt,V.programVariants=new Map);let me=zt.get(Ct);if(me!==void 0){if(V.currentProgram===me&&V.lightsStateVersion===Ft)return Pn(A,St),me}else St.uniforms=nt.getUniforms(A),U!==null&&A.isNodeMaterial&&U.build(A,Z,St),A.onBeforeCompile(St,D),me=nt.acquireProgram(St,Ct),zt.set(Ct,me),V.uniforms=St.uniforms;const Nt=V.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Nt.clippingPlanes=et.uniform),Pn(A,St),V.needsLights=Qs(A),V.lightsStateVersion=Ft,V.needsLights&&(Nt.ambientLightColor.value=W.state.ambient,Nt.lightProbe.value=W.state.probe,Nt.sunLights.value=W.state.sun,Nt.sunLightShadows.value=W.state.sunShadow,Nt.directionalLights.value=W.state.directional,Nt.directionalLightShadows.value=W.state.directionalShadow,Nt.spotLights.value=W.state.spot,Nt.spotLightShadows.value=W.state.spotShadow,Nt.rectAreaLights.value=W.state.rectArea,Nt.ltc_1.value=W.state.rectAreaLTC1,Nt.ltc_2.value=W.state.rectAreaLTC2,Nt.pointLights.value=W.state.point,Nt.pointLightShadows.value=W.state.pointShadow,Nt.hemisphereLights.value=W.state.hemi,Nt.sunShadowMatrix.value=W.state.sunShadowMatrix,Nt.sunShadowCascade.value=W.state.sunShadowCascade,Nt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Nt.spotLightMatrix.value=W.state.spotLightMatrix,Nt.spotLightMap.value=W.state.spotLightMap,Nt.pointShadowMatrix.value=W.state.pointShadowMatrix),V.numLightProbeGrids=vs(T.state.lightProbeGridArray),V.currentProgram=me,V.uniformsList=null,me}function Js(A,k,Z,V,W){const _t=$t.get(A),Ft=_t.currentProgram.id+","+V+","+W;let St=_t.programVariants.get(Ft);return St===void 0?(St=pn(A,k,Z),_t.programVariants.set(Ft,St)):(_t.currentProgram=St,_t.uniformsList=null,_t.outputColorSpace=V,_t.toneMapping=W),St}function wi(A){if(A.uniformsList===null){const k=A.currentProgram.getUniforms();A.uniformsList=ya.seqWithValue(k.seq,A.uniforms)}return A.uniformsList}function Pn(A,k){const Z=$t.get(A);Z.outputColorSpace=k.outputColorSpace,Z.batching=k.batching,Z.batchingColor=k.batchingColor,Z.instancing=k.instancing,Z.instancingColor=k.instancingColor,Z.instancingMorph=k.instancingMorph,Z.skinning=k.skinning,Z.morphTargets=k.morphTargets,Z.morphNormals=k.morphNormals,Z.morphColors=k.morphColors,Z.morphTargetsCount=k.morphTargetsCount,Z.numClippingPlanes=k.numClippingPlanes,Z.numIntersection=k.numClipIntersection,Z.vertexAlphas=k.vertexAlphas,Z.vertexTangents=k.vertexTangents,Z.toneMapping=k.toneMapping}function xs(A,k,Z,V,W){k.isScene!==!0&&(k=gi),Qt.resetTextureUnits();const _t=k.fog,Ft=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?k.environment:null,St=Q===null?D.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:we.workingColorSpace,Ct=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,zt=R.get(V.envMap||Ft,Ct),ne=V.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,me=!!Z.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Nt=!!Z.morphAttributes.position,ce=!!Z.morphAttributes.normal,qe=!!Z.morphAttributes.color;let Ae=On;V.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Ae=D.toneMapping);const Pe=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,ni=Pe!==void 0?Pe.length:0,kt=$t.get(V),si=T.state.lights;if(De===!0&&($e===!0||A!==H)){const Ne=A===H&&V.id===G;et.setState(V,A,Ne)}let Me=!1,Ui=!1;V.version===kt.__version?kt.needsLights&&kt.lightsStateVersion!==si.state.version||W.isBatchedMesh&&kt.batching===!1||!W.isBatchedMesh&&kt.batching===!0||W.isBatchedMesh&&kt.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&kt.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&kt.instancing===!1||!W.isInstancedMesh&&kt.instancing===!0||W.isSkinnedMesh&&kt.skinning===!1||!W.isSkinnedMesh&&kt.skinning===!0||W.isInstancedMesh&&kt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&kt.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&kt.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&kt.instancingMorph===!1&&W.morphTexture!==null||kt.envMap!==zt||V.fog===!0&&kt.fog!==_t||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==et.numPlanes||kt.numIntersection!==et.numIntersection)||kt.vertexAlphas!==ne||kt.vertexTangents!==me||kt.morphTargets!==Nt||kt.morphNormals!==ce||kt.morphColors!==qe||kt.morphTargetsCount!==ni||kt.numLightProbeGrids!==vs(T.state.lightProbeGridArray)?Me=!0:(kt.outputColorSpace!==St||kt.toneMapping!==Ae)&&(Ui=!0):(Me=!0,kt.__version=V.version);let oi=kt.currentProgram;(Me===!0||Ui===!0)&&(oi=Ui===!0?Js(V,k,W,St,Ae):pn(V,k,W),U&&V.isNodeMaterial&&U.onUpdateProgram(V,oi,kt));let ri=!1,ki=!1,Pi=!1;const Xt=oi.getUniforms(),Je=kt.uniforms;if(ct.useProgram(oi.program)&&(ri=!0,ki=!0,Pi=!0),V.id!==G&&(G=V.id,ki=!0),ri||H!==A){ct.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Xt.setValue(B,"projectionMatrix",A.projectionMatrix),Xt.setValue(B,"viewMatrix",A.matrixWorldInverse);const L=Xt.map.cameraPosition;L!==void 0&&L.setValue(B,Ri.setFromMatrixPosition(A.matrixWorld)),Se.logarithmicDepthBuffer&&Xt.setValue(B,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&Xt.setValue(B,"isOrthographic",A.isOrthographicCamera===!0),H!==A&&(H=A,ki=!0,Pi=!0)}if(kt.needsLights&&(si.state.sunShadowMap.length>0&&Xt.setValue(B,"sunShadowMap",si.state.sunShadowMap,Qt),si.state.directionalShadowMap.length>0&&Xt.setValue(B,"directionalShadowMap",si.state.directionalShadowMap,Qt),si.state.spotShadowMap.length>0&&Xt.setValue(B,"spotShadowMap",si.state.spotShadowMap,Qt),si.state.pointShadowMap.length>0&&Xt.setValue(B,"pointShadowMap",si.state.pointShadowMap,Qt)),W.isSkinnedMesh){Xt.setOptional(B,W,"bindMatrix"),Xt.setOptional(B,W,"bindMatrixInverse");const Ne=W.skeleton;Ne&&(Ne.boneTexture===null&&Ne.computeBoneTexture(),Xt.setValue(B,"boneTexture",Ne.boneTexture,Qt))}W.isBatchedMesh&&(Xt.setOptional(B,W,"batchingTexture"),Xt.setValue(B,"batchingTexture",W._matricesTexture,Qt),Xt.setOptional(B,W,"batchingIdTexture"),Xt.setValue(B,"batchingIdTexture",W._indirectTexture,Qt),Xt.setOptional(B,W,"batchingColorTexture"),W._colorsTexture!==null&&Xt.setValue(B,"batchingColorTexture",W._colorsTexture,Qt));const Fe=Z.morphAttributes;if((Fe.position!==void 0||Fe.normal!==void 0||Fe.color!==void 0)&&it.update(W,Z,oi),(ki||kt.receiveShadow!==W.receiveShadow)&&(kt.receiveShadow=W.receiveShadow,Xt.setValue(B,"receiveShadow",W.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&k.environment!==null&&(Je.envMapIntensity.value=k.environmentIntensity),Je.dfgLUT!==void 0&&(Je.dfgLUT.value=Nv()),ki){if(Xt.setValue(B,"toneMappingExposure",D.toneMappingExposure),kt.needsLights&&qi(Je,Pi),_t&&V.fog===!0&&vt.refreshFogUniforms(Je,_t),vt.refreshMaterialUniforms(Je,V,wt,Dt,T.state.transmissionRenderTarget[A.id]),kt.needsLights&&kt.numLightProbeGrids>0){const Ne=_;let L=0;for(const rt of T.state.lightProbeGridArray)rt.texture!==null&&(Ne.textures[L]=rt.texture,Ne.min[L]=rt.boundingBox.min,Ne.max[L]=rt.boundingBox.max,Ne.resolution[L]=rt.resolution,L++);for(const rt in Ne)Ne[rt].length=L;Je.probesSH.value=Ne.textures,Je.probesMin.value=Ne.min,Je.probesMax.value=Ne.max,Je.probesResolution.value=Ne.resolution}ya.upload(B,wi(kt),Je,Qt)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(ya.upload(B,wi(kt),Je,Qt),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&Xt.setValue(B,"center",W.center),Xt.setValue(B,"modelViewMatrix",W.modelViewMatrix),Xt.setValue(B,"normalMatrix",W.normalMatrix),Xt.setValue(B,"modelMatrix",W.matrixWorld),V.uniformsGroups!==void 0){const Ne=V.uniformsGroups;for(let L=0,rt=Ne.length;L<rt;L++){const xt=Ne[L];Bt.update(xt,oi),Bt.bind(xt,oi)}}return oi}function qi(A,k){A.ambientLightColor.needsUpdate=k,A.lightProbe.needsUpdate=k,A.sunLights.needsUpdate=k,A.sunLightShadows.needsUpdate=k,A.directionalLights.needsUpdate=k,A.directionalLightShadows.needsUpdate=k,A.pointLights.needsUpdate=k,A.pointLightShadows.needsUpdate=k,A.spotLights.needsUpdate=k,A.spotLightShadows.needsUpdate=k,A.rectAreaLights.needsUpdate=k,A.hemisphereLights.needsUpdate=k}function Qs(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(A,k,Z){const V=$t.get(A);V.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),$t.get(A.texture).__webglTexture=k,$t.get(A.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:Z,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,k){const Z=$t.get(A);Z.__webglFramebuffer=k,Z.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(A,k=0,Z=0){Q=A,K=k,O=Z;let V=null,W=!1,_t=!1;if(A){const St=$t.get(A);if(St.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(B.FRAMEBUFFER,St.__webglFramebuffer),J.copy(A.viewport),bt.copy(A.scissor),Ot=A.scissorTest,ct.viewport(J),ct.scissor(bt),ct.setScissorTest(Ot),G=-1;return}else if(St.__webglFramebuffer===void 0)Qt.setupRenderTarget(A);else if(St.__hasExternalTextures)Qt.rebindTextures(A,$t.get(A.texture).__webglTexture,$t.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const ne=A.depthTexture;if(St.__boundDepthTexture!==ne){if(ne!==null&&$t.has(ne)&&(A.width!==ne.image.width||A.height!==ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(A)}}const Ct=A.texture;(Ct.isData3DTexture||Ct.isDataArrayTexture||Ct.isCompressedArrayTexture)&&(_t=!0);const zt=$t.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(zt[k])?V=zt[k][Z]:V=zt[k],W=!0):A.samples>0&&Qt.useMultisampledRTT(A)===!1?V=$t.get(A).__webglMultisampledFramebuffer:Array.isArray(zt)?V=zt[Z]:V=zt,J.copy(A.viewport),bt.copy(A.scissor),Ot=A.scissorTest}else J.copy(Rt).multiplyScalar(wt).floor(),bt.copy(de).multiplyScalar(wt).floor(),Ot=_e;if(Z!==0&&(V=z),ct.bindFramebuffer(B.FRAMEBUFFER,V)&&ct.drawBuffers(A,V),ct.viewport(J),ct.scissor(bt),ct.setScissorTest(Ot),W){const St=$t.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+k,St.__webglTexture,Z)}else if(_t){const St=k;for(let Ct=0;Ct<A.textures.length;Ct++){const zt=$t.get(A.textures[Ct]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Ct,zt.__webglTexture,Z,St)}}else if(A!==null&&Z!==0){const St=$t.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,St.__webglTexture,Z)}G=-1};function Vn(A){const k=$t.get(A);return(k.__readFormat!==A.format||k.__readType!==A.type)&&(k.__readFormat=A.format,k.__readType=A.type,k.__formatReadable=Se.textureFormatReadable(A.format),k.__typeReadable=Se.textureTypeReadable(A.type)),k}this.readRenderTargetPixels=function(A,k,Z,V,W,_t,Ft,St=0){if(!(A&&A.isWebGLRenderTarget)){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=$t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ft!==void 0&&(Ct=Ct[Ft],Array.isArray(Ct)&&(Ct=Ct[0])),Ct){ct.bindFramebuffer(B.FRAMEBUFFER,Ct);try{const zt=A.textures[St],ne=zt.format,me=zt.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+St);const Nt=Vn(zt);if(Nt.__formatReadable===!1){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Nt.__typeReadable===!1){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=A.width-V&&Z>=0&&Z<=A.height-W&&B.readPixels(k,Z,V,W,dt.convert(ne),dt.convert(me),_t)}finally{const zt=Q!==null?$t.get(Q).__webglFramebuffer:null;ct.bindFramebuffer(B.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(A,k,Z,V,W,_t,Ft,St=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=$t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ft!==void 0&&(Ct=Ct[Ft],Array.isArray(Ct)&&(Ct=Ct[0])),Ct)if(k>=0&&k<=A.width-V&&Z>=0&&Z<=A.height-W){ct.bindFramebuffer(B.FRAMEBUFFER,Ct);const zt=A.textures[St],ne=zt.format,me=zt.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+St);const Nt=Vn(zt);if(Nt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Nt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ce=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,ce),B.bufferData(B.PIXEL_PACK_BUFFER,_t.byteLength,B.STREAM_READ),B.readPixels(k,Z,V,W,dt.convert(ne),dt.convert(me),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const qe=Q!==null?$t.get(Q).__webglFramebuffer:null;ct.bindFramebuffer(B.FRAMEBUFFER,qe);const Ae=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await pd(B,Ae,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,ce),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,_t),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(ce),B.deleteSync(Ae),_t}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,k=null,Z=0){const V=Math.pow(2,-Z),W=Math.floor(A.image.width*V),_t=Math.floor(A.image.height*V),Ft=k!==null?k.x:0,St=k!==null?k.y:0;Qt.setTexture2D(A,0),B.copyTexSubImage2D(B.TEXTURE_2D,Z,0,0,Ft,St,W,_t),ct.unbindTexture()},this.copyTextureToTexture=function(A,k,Z=null,V=null,W=0,_t=0){let Ft,St,Ct,zt,ne,me,Nt,ce,qe;const Ae=A.isCompressedTexture?A.mipmaps[_t]:A.image;if(Z!==null)Ft=Z.max.x-Z.min.x,St=Z.max.y-Z.min.y,Ct=Z.isBox3?Z.max.z-Z.min.z:1,zt=Z.min.x,ne=Z.min.y,me=Z.isBox3?Z.min.z:0;else{const Xt=Math.pow(2,-W);Ft=Math.floor(Ae.width*Xt),St=Math.floor(Ae.height*Xt),A.isDataArrayTexture?Ct=Ae.depth:A.isData3DTexture?Ct=Math.floor(Ae.depth*Xt):Ct=1,zt=0,ne=0,me=0}V!==null?(Nt=V.x,ce=V.y,qe=V.z):(Nt=0,ce=0,qe=0);const Pe=dt.convert(k.format),ni=dt.convert(k.type);let kt;k.isData3DTexture?(Qt.setTexture3D(k,0),kt=B.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Qt.setTexture2DArray(k,0),kt=B.TEXTURE_2D_ARRAY):(Qt.setTexture2D(k,0),kt=B.TEXTURE_2D),ct.activeTexture(B.TEXTURE0),ct.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,k.flipY),ct.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),ct.pixelStorei(B.UNPACK_ALIGNMENT,k.unpackAlignment);const si=ct.getParameter(B.UNPACK_ROW_LENGTH),Me=ct.getParameter(B.UNPACK_IMAGE_HEIGHT),Ui=ct.getParameter(B.UNPACK_SKIP_PIXELS),oi=ct.getParameter(B.UNPACK_SKIP_ROWS),ri=ct.getParameter(B.UNPACK_SKIP_IMAGES);ct.pixelStorei(B.UNPACK_ROW_LENGTH,Ae.width),ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ae.height),ct.pixelStorei(B.UNPACK_SKIP_PIXELS,zt),ct.pixelStorei(B.UNPACK_SKIP_ROWS,ne),ct.pixelStorei(B.UNPACK_SKIP_IMAGES,me);const ki=A.isDataArrayTexture||A.isData3DTexture,Pi=k.isDataArrayTexture||k.isData3DTexture;if(A.isDepthTexture){const Xt=$t.get(A),Je=$t.get(k),Fe=$t.get(Xt.__renderTarget),Ne=$t.get(Je.__renderTarget);ct.bindFramebuffer(B.READ_FRAMEBUFFER,Fe.__webglFramebuffer),ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let L=0;L<Ct;L++)ki&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,$t.get(A).__webglTexture,W,me+L),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,$t.get(k).__webglTexture,_t,qe+L)),B.blitFramebuffer(zt,ne,zt+Ft,ne+St,Nt,ce,Nt+Ft,ce+St,B.DEPTH_BUFFER_BIT,B.NEAREST);ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(W!==0||A.isRenderTargetTexture||$t.has(A)){const Xt=$t.get(A),Je=$t.get(k);ct.bindFramebuffer(B.READ_FRAMEBUFFER,P),ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,q);for(let Fe=0;Fe<Ct;Fe++)ki?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Xt.__webglTexture,W,me+Fe):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Xt.__webglTexture,W),Pi?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Je.__webglTexture,_t,qe+Fe):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Je.__webglTexture,_t),W!==0?B.blitFramebuffer(zt,ne,zt+Ft,ne+St,Nt,ce,Nt+Ft,ce+St,B.COLOR_BUFFER_BIT,B.NEAREST):Pi?B.copyTexSubImage3D(kt,_t,Nt,ce,qe+Fe,zt,ne,Ft,St):B.copyTexSubImage2D(kt,_t,Nt,ce,zt,ne,Ft,St);ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Pi?A.isDataTexture||A.isData3DTexture?B.texSubImage3D(kt,_t,Nt,ce,qe,Ft,St,Ct,Pe,ni,Ae.data):k.isCompressedArrayTexture?B.compressedTexSubImage3D(kt,_t,Nt,ce,qe,Ft,St,Ct,Pe,Ae.data):B.texSubImage3D(kt,_t,Nt,ce,qe,Ft,St,Ct,Pe,ni,Ae):A.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,_t,Nt,ce,Ft,St,Pe,ni,Ae.data):A.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,_t,Nt,ce,Ae.width,Ae.height,Pe,Ae.data):B.texSubImage2D(B.TEXTURE_2D,_t,Nt,ce,Ft,St,Pe,ni,Ae);ct.pixelStorei(B.UNPACK_ROW_LENGTH,si),ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Me),ct.pixelStorei(B.UNPACK_SKIP_PIXELS,Ui),ct.pixelStorei(B.UNPACK_SKIP_ROWS,oi),ct.pixelStorei(B.UNPACK_SKIP_IMAGES,ri),_t===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&B.generateMipmap(kt),ct.unbindTexture()},this.initRenderTarget=function(A){$t.get(A).__webglFramebuffer===void 0&&Qt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Qt.setTextureCube(A,0):A.isData3DTexture?Qt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Qt.setTexture2DArray(A,0):Qt.setTexture2D(A,0),ct.unbindTexture()},this.resetState=function(){K=0,O=0,Q=null,ct.reset(),ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return hn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=we._getDrawingBufferColorSpace(t),e.unpackColorSpace=we._getUnpackColorSpace()}}function kv(s,t,e){return Math.max(t,Math.min(e,s))}function ml(s){const t=(s?.faceShape||"round").toLowerCase(),e=t==="square"||t==="wide"||t==="fox"||t==="oval"?t:"round",i=(s?.earShape||"cat").toLowerCase(),n=i==="round"||i==="tall"||i==="small"||i==="wide"||i==="folded"||i==="floppy"||i==="erect"?i:"cat",r=(s?.pupilShape||"oval").toLowerCase(),a=r==="round"||r==="slit"||r==="dot"||r==="star"?r:"oval",o=(s?.noseShape||"cat").toLowerCase(),l=o==="round"||o==="wide"||o==="small"||o==="none"?o:"cat",c=(s?.mouthShape||"w").toLowerCase(),h=c==="smile"||c==="flat"||c==="open"||c==="blep"||c==="none"?c:"w",u=(s?.eyebrowStyle||"none").toLowerCase(),f=u==="soft"||u==="thick"||u==="angry"||u==="worried"?u:"none",d=(m,g,y,S)=>typeof m=="number"&&Number.isFinite(m)?kv(m,g,y):S,p=e==="square"?1.14:e==="wide"?1.12:e==="fox"?.98:e==="oval"?.93:1,x=e==="square"?.88:e==="wide"?.36:0;return{faceShape:e,headWidth:d(s?.headWidth,.78,1.32,p),jawSquareness:d(s?.jawSquareness,0,1,x),earShape:n,earScale:d(s?.earScale,.55,1.55,1),earSpacing:d(s?.earSpacing,.7,1.35,1),earTilt:d(s?.earTilt,-.45,.65,0),eyeSquint:d(s?.eyeSquint,0,.75,0),eyeScale:d(s?.eyeScale,.55,1.45,1),eyeAspect:d(s?.eyeAspect,.6,1.4,1),eyeSpacing:d(s?.eyeSpacing,.72,1.35,1),eyeOffsetY:d(s?.eyeOffsetY,-1,1,0),eyeTilt:d(s?.eyeTilt,-.5,.5,0),pupilShape:a,pupilScale:d(s?.pupilScale,.4,1.45,1),noseShape:l,noseScale:d(s?.noseScale,.5,1.8,1),noseOffsetY:d(s?.noseOffsetY,-1,1,0),mouthShape:h,mouthScale:d(s?.mouthScale,.55,1.7,1),mouthOffsetY:d(s?.mouthOffsetY,-1,1,0),whiskerLength:d(s?.whiskerLength,0,1.6,1),eyebrowStyle:f,blushAlways:!!s?.blushAlways,blushScale:d(s?.blushScale,.5,1.6,1),bodyChubbiness:d(s?.bodyChubbiness,.8,1.25,1)}}function Ov(s){const t=s.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!t)return .5;let e=t[1];e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const i=parseInt(e.slice(0,2),16)/255,n=parseInt(e.slice(2,4),16)/255,r=parseInt(e.slice(4,6),16)/255;return .299*i+.587*n+.114*r}function Yc(s){return Ov(s)>.48}function Bv(s){const t=s.furColor||"#f2a452",e=!Yc(t),i=s.pattern||"solid",n=e?null:"#524840",r=s.outlineColor!==void 0?s.outlineColor||null:n,a=s.pawColor||(i==="tuxedo"?"#faf9f5":t),o=s.armColor||t,l=Yc(a);return{id:s.id,name:s.name||s.id,isDarkBase:e,furColor:t,furSecondaryColor:s.furSecondaryColor||t,outlineColor:r,legLineColor:s.legLineColor||(e?"rgba(214, 218, 224, 0.62)":"rgba(82, 72, 64, 0.62)"),pattern:i,maskColor:s.maskColor||(i==="siamese"?"#4a382c":i==="bicolor"?"#9e8e7f":null),foreheadBridgeColor:s.foreheadBridgeColor||null,flankColor:s.flankColor||null,bellyBibColor:s.bellyBibColor||(i==="tuxedo"?"#faf9f5":null),stripeColor:s.stripeColor||(i==="tabby"?"#9e5318":null),calicoPatchColor:s.calicoPatchColor||(i==="calico"?"#3a3533":null),earOuterColor:s.earOuterColor||s.maskColor||t,earTipColor:s.earTipColor||null,earInnerColor:s.earInnerColor||(e?null:"#efc4c8"),earTuftColor:s.earTuftColor||null,tailColor:s.tailColor||s.earOuterColor||s.maskColor||t,tailTipColor:s.tailTipColor||s.earTipColor||s.tailColor||t,tailFluffy:!!s.tailFluffy,tailStripes:!!(s.tailStripes||i==="tabby"),eyeColorTop:s.eyeColorTop||"#5a94d6",eyeColorBottom:s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",rightEyeColorTop:s.rightEyeColorTop||s.eyeColorTop||"#5a94d6",rightEyeColorBottom:s.rightEyeColorBottom||s.rightEyeColorTop||s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",pupilColor:s.pupilColor||"#10141e",eyeCatchlight:s.eyeCatchlight??!e,eyeRimColor:s.eyeRimColor||(e?null:"rgba(42, 46, 58, 0.78)"),squintColor:s.squintColor||(e?s.eyeColorTop||"#d4f044":"#2c2928"),squintGlowColor:s.squintGlowColor||null,noseColor:s.noseColor!==void 0?s.noseColor||null:e?null:"#ee8e9e",mouthColor:s.mouthColor||(e?null:"rgba(72, 68, 76, 0.78)"),blushColor:s.blushColor||(e?null:"#f492a6"),whiskerColor:s.whiskerColor||(e?"rgba(210, 214, 220, 0.56)":"rgba(84, 76, 70, 0.56)"),eyebrowColor:s.eyebrowColor||(e?"#e8e2d4":r||"#4a3d35"),armColor:o,pawColor:a,pawOutlineColor:s.pawOutlineColor!==void 0?s.pawOutlineColor||null:l?r||"#524840":null,armCreaseColor:s.armCreaseColor!==void 0?s.armCreaseColor||null:l?null:"rgba(216, 218, 222, 0.62)",accentColor:s.accentColor||"#d2f244",accentSideColor:s.accentSideColor||"#8cb014",contour:ml(s),spots:Array.isArray(s.spots)?s.spots:[]}}const zv={black:{id:"black",name:"小黑猫",emoji:"🐈‍⬛",furColor:"#141314",eyeColorTop:"#1a1a1a",eyeColorBottom:"#2b2b2b",pupilColor:"#000000",accentColor:"#d2f244",accentSideColor:"#8cb014"},white:{id:"white",name:"白猫",emoji:"🐱",furColor:"#f6f3ea",furSecondaryColor:"#ffffff",earInnerColor:"#f3c9cc",eyeColorTop:"#4c8fd0",eyeColorBottom:"#a8d8f0",noseColor:"#e79aa2",mouthColor:"#b9777e",tailFluffy:!0},tabby:{id:"tabby",name:"狸花猫",emoji:"🐈",furColor:"#9a8562",pattern:"tabby",stripeColor:"#3b3228",bellyBibColor:"#eee2c9",maskColor:"#8a7452",bodyChubbiness:.97,eyeColorTop:"#d9a520",eyeColorBottom:"#f2c94c",noseColor:"#c98d86",tailStripes:!0,tailFluffy:!0},golden:{id:"golden",name:"金渐层",emoji:"🐱",furColor:"#e7c78d",furSecondaryColor:"#f7e7c6",pattern:"tabby",bodyChubbiness:1.08,headWidth:1.03,stripeColor:"#c9a35f",bellyBibColor:"#f8efdc",earTipColor:"#8a6a3a",tailTipColor:"#7a5c30",eyeColorTop:"#7ba843",eyeColorBottom:"#c8e08a",noseColor:"#c58f7c",tailStripes:!0,tailFluffy:!0},calico:{id:"calico",name:"三花猫",emoji:"🐱",furColor:"#f5f0e6",pattern:"calico",calicoPatchColor:"#3a3533",maskColor:"#c8793f",bellyBibColor:"#fffaf0",eyeColorTop:"#c9a13b",eyeColorBottom:"#e8cf82",noseColor:"#e0a0a0",tailFluffy:!0}},gl="tabby",qc={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,tailLength:1.15,mane:1,muzzle:.9,tongue:!0,browMask:0},Gv={pomeranian:{id:"pomeranian",name:"博美",emoji:"🐶",furColor:"#e8a752",furSecondaryColor:"#f6d49a",bellyBibColor:"#fbeccd",earInnerColor:"#e5b9a4",earTipColor:"#d99a4e",noseColor:"#2a2320",mouthColor:"#8c5f46",eyeColorTop:"#7b4a1e",eyeColorBottom:"#e2b478",pupilColor:"#1d1412",faceShape:"round",earShape:"erect",earScale:.84,earSpacing:.94,earTilt:.2,pupilShape:"round",pupilScale:.95,eyeScale:.98,eyeAspect:.98,eyeSpacing:.98,noseShape:"round",noseScale:1,noseOffsetY:-.18,mouthShape:"smile",mouthScale:1.05,whiskerLength:.14,eyebrowStyle:"none",tailFluffy:!0,dog:{...qc,legLength:.82,bodyLength:.9,bodyHeight:.92,tailLength:.94,muzzle:.95}},husky:{id:"husky",name:"二哈",emoji:"🐕",furColor:"#3c4147",furSecondaryColor:"#eef2f6",bellyBibColor:"#f7fafc",maskColor:"#f2f5f8",earOuterColor:"#2b2f34",tailColor:"#3c4147",earInnerColor:"#c9b6b3",earTipColor:"#2b2f34",noseColor:"#1f1c1c",mouthColor:"#6f4a4a",eyeColorTop:"#5aa4d6",eyeColorBottom:"#a9d8ef",pupilColor:"#14171a",pattern:"solid",faceShape:"wide",earShape:"erect",earScale:.78,earSpacing:1.04,earTilt:.14,pupilShape:"round",pupilScale:1.1,eyeScale:.94,noseShape:"wide",noseScale:.96,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.06,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{...qc,tailStyle:"plume",legLength:1.02,bodyLength:1.02,bodyHeight:1,mane:.55,muzzle:1.05,tongue:!1,browMask:1}},golden:{id:"golden",name:"金毛",emoji:"🦮",furColor:"#e0a458",furSecondaryColor:"#f3cf95",bellyBibColor:"#f8e4bf",maskColor:"#eab97a",earInnerColor:"#dfb08c",earTipColor:"#c9903f",noseColor:"#2b2320",mouthColor:"#8a5c40",eyeColorTop:"#4d3419",eyeColorBottom:"#8f6534",pupilColor:"#1d1612",faceShape:"oval",earShape:"floppy",earScale:.82,earSpacing:1,earTilt:0,pupilShape:"round",pupilScale:1.05,eyeScale:.95,noseShape:"round",noseScale:.94,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.08,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{earStyle:"drop",earScale:.82,tailStyle:"plume",tailFluff:1,legLength:1,bodyLength:1.12,bodyHeight:1.04,tailLength:1.15,mane:.7,muzzle:1.15,tongue:!1,browMask:.35}},german:{id:"german",name:"德牧",emoji:"🐕‍🦺",furColor:"#3a2f28",furSecondaryColor:"#c98a3e",bellyBibColor:"#d9a25d",maskColor:"#d19a4d",earOuterColor:"#3a2f28",tailColor:"#3a2f28",earInnerColor:"#c9a084",earTipColor:"#2a211b",noseColor:"#1c1815",mouthColor:"#7a5233",eyeColorTop:"#8a5f2a",eyeColorBottom:"#d2ad6f",pupilColor:"#161110",pattern:"bicolor",faceShape:"square",earShape:"erect",earScale:.8,earSpacing:1,earTilt:.08,pupilShape:"round",pupilScale:1,eyeScale:.92,noseShape:"wide",noseScale:1,noseOffsetY:-.14,mouthShape:"flat",mouthScale:1.1,whiskerLength:.1,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:1.02,tailStyle:"plume",tailFluff:.7,legLength:1.16,bodyLength:1.14,bodyHeight:1.03,tailLength:1.15,mane:.35,muzzle:1.25,tongue:!1,browMask:.7}},tugou:{id:"tugou",name:"中华田园犬",emoji:"🐕",furColor:"#d9a253",furSecondaryColor:"#f2e3c6",bellyBibColor:"#fbf0da",earInnerColor:"#dcae95",earTipColor:"#c08a3e",noseColor:"#2a2320",mouthColor:"#8a5c40",eyeColorTop:"#4a3520",eyeColorBottom:"#8a6636",pupilColor:"#1d1612",faceShape:"oval",earShape:"erect",earScale:.9,earSpacing:1,earTilt:.18,pupilShape:"round",pupilScale:1.08,eyeScale:.96,noseShape:"round",noseScale:.9,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1,whiskerLength:.12,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:.88,tailStyle:"curl",tailFluff:.85,legLength:1,bodyLength:1,bodyHeight:.98,tailLength:1.15,mane:.45,muzzle:1.1,tongue:!1,browMask:.9}}},vl="pomeranian",Zc="synth-dog-pant",mu={cat:{happy:{oneShot:["cat-happy-mew"]},angry:{oneShot:["cat-angry-yowl"]},scared:{oneShot:["cat-scared-mew"]},fight:{oneShot:["cat-fight-yowl"]},sleep:{loop:"cat-sleep-purr"},yawn:{oneShot:["cat-yawn"]}},dog:{happy:{oneShot:["dog-happy-bark1","dog-happy-bark2","dog-happy-bark3"],loop:"dog-happy-pant"},angry:{oneShot:["dog-angry-growl","dog-angry-grumble"]},scared:{oneShot:["dog-scared-whine"]},fight:{oneShot:["dog-fight-snarl"]},sleep:{loop:"dog-sleep-snore"},yawn:{oneShot:["dog-yawn"]}}},Hv={cat:{"boop-sneeze":"cat-boop-sneeze",hiss:"cat-hiss","soft-land":"cat-soft-land",dizzy:"cat-dizzy","tail-flick":"cat-tail-flick","can-pop":"cat-can-pop"},dog:{"soft-land":"dog-soft-land",dizzy:"dog-dizzy","tail-flick":"dog-tail-flick","can-pop":"dog-can-pop"}};function zs(s,t){return Hv[s][t]??null}function Ni(s,t){const e=mu[s][t].oneShot;return!e||e.length===0?null:e[Math.floor(Math.random()*e.length)]}function aa(s,t){return mu[s][t].loop??null}const Ul=s=>`/PetAsset/Asset?name=${encodeURIComponent(s)}`,Vv=Ul("cat-happy-purr"),Wv=Ul("cat-angry-yowl"),$c="pet-audio-v1",Xv=360*60*1e3;class Ki{ctx=null;enabled=!0;idlePurrEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;gestureUnlockAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;voiceBuffers=new Map;voiceLoads=new Map;voiceRetryAt=new Map;audioFetchInFlight=new Map;loopVoiceName=null;loopVoiceSource=null;loopVoiceGain=null;loopVoiceTarget=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}species="cat";setSpecies(t){this.species=t}playRecordedFirst(t,e,i){if(!t){i();return}this.playVoice(t,{gain:e,onFallback:i})}isPurrToneAllowed(t){return this.enabled?t==="knead"||t==="idle"?this.idlePurrEnabled:!0:!1}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const n=e.currentTime;Number.isFinite(n)?t.gain.setTargetAtTime(i,n,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1;this.isEffectivelyMuted(),this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setMuted(t){const e=!!t;this.isEffectivelyMuted(),this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setEnabled(t){this.enabled=t,t?this.attachGestureUnlock():(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="idle"&&this.currentIntensity>.01&&this.setPurrIntensity(0)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled||(this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const n=t.currentTime;if(!Number.isFinite(n))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=n,!1;const r=e-this.lastHealthRealMs,a=n-this.lastHealthCtxTime;if(r>=700){if(a<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=n}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}attachGestureUnlock(){if(this.gestureUnlockAttached||typeof window>"u")return;this.gestureUnlockAttached=!0;const t=()=>{if(!this.enabled||this.isEffectivelyMuted())return;const e=this.ensureAudioContext();if(e){this.safeResume(e);try{const i=e.createBuffer(1,1,e.sampleRate||44100),n=e.createBufferSource();n.buffer=i,n.connect(e.destination),n.start(0)}catch{}}this.ctx&&this.ctx.state==="running"&&(window.removeEventListener("pointerdown",t,!0),window.removeEventListener("keydown",t,!0),window.removeEventListener("touchstart",t,!0))};window.addEventListener("pointerdown",t,{capture:!0,passive:!0}),window.addEventListener("keydown",t,{capture:!0,passive:!0}),window.addEventListener("touchstart",t,{capture:!0,passive:!0})}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopLoopVoice(),this.voiceBuffers.clear(),this.voiceLoads.clear(),this.voiceRetryAt.clear(),this.graphReady=!1,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=this.isPurrToneAllowed(t)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const n=i.state;(n==="closed"||n==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,n=e.getChannelData(0),r=Math.min(Math.floor(i*.12),Math.floor(n.length*.08)),a=Math.max(1024,n.length-r*2),o=Math.min(Math.floor(i*.55),Math.floor(a*.22)),l=Math.max(512,a-o),c=t.createBuffer(1,l,i),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=n[r+u];for(let u=0;u<o;u++){const f=u/o*Math.PI*.5,d=h[u],p=n[r+l+u];h[u]=d*Math.sin(f)+p*Math.cos(f)}return c}static buildSeamlessLoopBuffer(t,e,i=.25){const n=e.sampleRate,r=e.getChannelData(0),a=Math.min(Math.floor(n*.08),Math.floor(r.length*.05)),o=Math.max(1024,r.length-a*2),l=Math.min(Math.floor(n*i),Math.floor(o*.2)),c=Math.max(512,o-l),h=t.createBuffer(1,c,n),u=h.getChannelData(0);for(let f=0;f<c;f++)u[f]=r[a+f];for(let f=0;f<l;f++){const d=f/l*Math.PI*.5;u[f]=u[f]*Math.sin(d)+r[a+c+f]*Math.cos(d)}return h}static buildPantBuffer(t){const e=t.sampleRate,n=Math.max(1024,Math.floor(e*1.89)),r=t.createBuffer(1,n,e),a=r.getChannelData(0);let o=0;for(let l=0;l<n;l++){const c=l/e%.63,h=c<.2?Math.sin(c/.2*Math.PI)*.5:0,u=c>=.33&&c<.5?Math.sin((c-.33)/.17*Math.PI)*.16:0,f=Math.random()*2-1;o+=(f-o)*.16,a[l]=o*(h+u)}return r}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,n=i*2,r=Math.max(2048,Math.floor(e*n)),a=new Float32Array(r);let o=0,l=0,c=0,h=0,u=0,f=0,d=0;for(let w=0;w<r;w++){const v=w/e%i/i;let M=.05,I=!1;v<.46?M=Math.pow(Math.sin(v/.46*Math.PI),.65)*.86:v>=.52&&v<.95&&(I=!0,M=Math.pow(Math.sin((v-.52)/.43*Math.PI),.58)),d=d*.9992+(Math.random()*2-1)*.045,o+=((I?27.6:25.2)+d*1.4)/e,o>=1&&(o-=1);let D=0;o<.38?D=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(D=Math.cos(.5*Math.PI*((o-.38)/.16)));const N=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,U=(Math.random()*2-1)*(.07+.14*D)*(I?1.15:.85),z=((D-.28)*1.15+N+U)*M;l+=(z-l)*.065,c+=(l-c)*.11,h+=(z-h)*.24;const P=c*1.55+(h-c)*.48;u=.996*(u+P-f),f=P,a[w]=u}const p=Math.min(Math.floor(e*.35),Math.floor(r*.2)),x=r-p,m=t.createBuffer(1,x,e),g=m.getChannelData(0);let y=0;for(let w=0;w<x;w++){let T=a[w];if(w<p){const v=w/p*Math.PI*.5;T=T*Math.sin(v)+a[x+w]*Math.cos(v)}g[w]=T,y+=T*T}const _=.14/Math.sqrt(y/x+1e-12);for(let w=0;w<x;w++)g[w]=Math.max(-.92,Math.min(.92,g[w]*_));return m}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await Ki.fetchAudioArrayBuffer(Vv),r=await Ki.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.purrBuffer=Ki.buildSeamlessPurrBuffer(e,r),this.isPurrToneAllowed(this.currentPurrTone)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=Ki.buildGlottalFallbackBuffer(t)),n=t.createBufferSource();n.buffer=i,n.loop=!0;const r=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;n.playbackRate.value=r,n.connect(this.purrFilter);const a=e&&i.duration>.25?Math.random()*(i.duration-.15):0;n.start(0,a),this.purrSource=n}applyPurrParams(t,e,i,n){if(!this.purrGain)return;const r=t.currentTime;if(!Number.isFinite(r))return;const a=i==="chin"?.54:i==="knead"?.28:i==="idle"?.18:.44,o=e>.01?e*a:1e-4;if(this.purrGain.gain.setTargetAtTime(o,r,n),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:i==="idle"?2400:3400;this.purrFilter.frequency.setTargetAtTime(l,r,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"||i==="idle"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,r,.12)}}ensurePurrGraph(){if(!this.enabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}fetchAudioWithCache(t){const e=this.audioFetchInFlight.get(t);if(e)return e;const i=(async()=>{if(typeof caches<"u")try{const o=await(await caches.open($c)).match(t);if(o){const l=Number(o.headers.get("x-cached-at")??0);if(l>0&&Date.now()-l<Xv)return await o.arrayBuffer();const c=await o.arrayBuffer();return this.refreshAudioCache(t),c}}catch{}const n=await fetch(t);if(!n.ok)throw new Error(`Audio fetch failed (${n.status})`);const r=await n.clone().arrayBuffer();return this.putAudioCache(t,r,n.headers.get("content-type")),r})().finally(()=>{this.audioFetchInFlight.get(t)===i&&this.audioFetchInFlight.delete(t)});return this.audioFetchInFlight.set(t,i),i}async refreshAudioCache(t){if(!(typeof caches>"u"))try{const e=await fetch(t);if(!e.ok)return;const i=await e.clone().arrayBuffer();await this.putAudioCache(t,i,e.headers.get("content-type"))}catch{}}async putAudioCache(t,e,i){if(!(typeof caches>"u"))try{await(await caches.open($c)).put(t,new Response(e,{headers:{"content-type":i??"audio/mpeg","x-cached-at":String(Date.now())}}))}catch{}}static trimLeadingSilence(t,e,i=.06){const n=e.sampleRate,r=e.getChannelData(0),a=Math.min(r.length-64,Math.floor(n*i));let o=0;for(;o<a&&Math.abs(r[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||r.length-o<64)return e;const l=r.length-o,c=t.createBuffer(1,l,n);return c.getChannelData(0).set(r.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,n)=>{try{const r=t.decodeAudioData(e,a=>i(a),a=>n(a??new Error("decodeAudioData failed")));r&&typeof r.then=="function"&&r.then(i,n)}catch(r){n(r)}})}setPurrIntensity(t,e="normal"){const n=this.isPurrToneAllowed(e)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(n<=.01&&!this.graphReady||Math.abs(n-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const r=this.currentIntensity<=.01;if(this.currentIntensity=n,this.currentPurrTone=e,!(n>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){n>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{n>.01?(this.startPurrLoopIfNeeded(this.ctx,r),this.applyPurrParams(this.ctx,n,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(t=1){const e=Math.max(0,Math.min(1,t));this.playRecordedFirst(zs("cat","boop-sneeze"),.55*e,()=>this.playBoopSneezeSynth(e))}playBoopSneezeSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.008,r=e.createOscillator(),a=e.createGain();r.type="sine",r.frequency.setValueAtTime(520,n),r.frequency.exponentialRampToValueAtTime(780,n+.045),r.frequency.exponentialRampToValueAtTime(420,n+.11),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.075*i,n+.014),a.gain.exponentialRampToValueAtTime(1e-4,n+.12);const o=this.getMasterOutput(e);r.connect(a),a.connect(o),r.start(n),r.stop(n+.14),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}};const l=n+.3,c=Math.max(1,Math.floor(e.sampleRate*.14)),h=e.createBuffer(1,c,e.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=(Math.random()*2-1)*Math.exp(-x/(c*.45));const f=e.createBufferSource();f.buffer=h;const d=e.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(2400,l),d.frequency.exponentialRampToValueAtTime(1100,l+.11),d.Q.value=1.4;const p=e.createGain();p.gain.setValueAtTime(1e-4,l),p.gain.linearRampToValueAtTime(.085*i,l+.015),p.gain.exponentialRampToValueAtTime(1e-4,l+.12),f.connect(d),d.connect(p),p.connect(o),f.start(l),f.stop(l+.14),f.onended=()=>{try{f.disconnect(),d.disconnect(),p.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,n=(async()=>{try{const r=await Ki.fetchAudioArrayBuffer(Wv),a=await Ki.decodeAudioBuffer(i,r);if(this.ctx!==i)return;this.tailYowlBuffer=Ki.trimLeadingSilence(i,a,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===n&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=n}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const n=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const r=t.currentTime+.008,a=t.createBufferSource();a.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.48,r+.015),o.gain.setValueAtTime(.48,r+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,r+e.duration),a.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=a,this.tailYowlGain=o,a.onended=()=>{this.tailYowlSource===a&&(this.tailYowlSource=null,this.tailYowlGain=null);try{a.disconnect(),o.disconnect()}catch{}},a.start(r),i?.()};if(t.state==="suspended")try{const r=t.resume();if(r&&typeof r.then=="function"){r.then(n).catch(()=>{});return}}catch{}n()}playTailFlick(t=!1,e,i=1,n){const r=this.getReadyContext();if(!r)return;const a=Math.max(0,Math.min(1,i));if(!t){this.prewarmTailPokeYowlBuffer(r),this.playRecordedFirst(zs(n??this.species,"tail-flick"),.5*a,()=>this.playTailFlickChirp(!1,a));return}try{if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(r,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==r||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(r);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===r&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(r,this.tailYowlBuffer,e)});return}}this.playTailFlickChirp(!0,a)}catch{}}playTailFlickChirp(t,e){const i=this.getReadyContext();if(i)try{const n=i.currentTime+.006,r=i.createOscillator(),a=i.createGain();r.type=t?"triangle":"sine",r.frequency.setValueAtTime(t?340:460,n),r.frequency.exponentialRampToValueAtTime(t?210:690,n+.085),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime((t?.09:.06)*e,n+.012),a.gain.exponentialRampToValueAtTime(1e-4,n+.105),r.connect(a),a.connect(this.getMasterOutput(i)),r.start(n),r.stop(n+.12),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playBark(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01;for(let n=0;n<2;n++){const r=i+n*.17,a=n===0?330:280,o=t.createOscillator(),l=t.createGain();o.type="square",o.frequency.setValueAtTime(a,r),o.frequency.exponentialRampToValueAtTime(a*.55,r+.11),l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.05,r+.012),l.gain.exponentialRampToValueAtTime(1e-4,r+.13),o.connect(l),l.connect(e),o.start(r),o.stop(r+.15),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}};const c=Math.max(1,Math.floor(t.sampleRate*.11)),h=t.createBuffer(1,c,t.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=(Math.random()*2-1)*Math.exp(-x/(c*.32));const f=t.createBufferSource();f.buffer=h;const d=t.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(900,r),d.Q.setValueAtTime(.9,r);const p=t.createGain();p.gain.setValueAtTime(.055,r),p.gain.exponentialRampToValueAtTime(1e-4,r+.1),f.connect(d),d.connect(p),p.connect(e),f.start(r),f.stop(r+.12),f.onended=()=>{try{f.disconnect(),d.disconnect(),p.disconnect()}catch{}}}}catch{}}playSoftLand(t=1,e){const i=Math.max(0,Math.min(1,t));this.playRecordedFirst(zs(e??this.species,"soft-land"),.55*i,()=>this.playSoftLandSynth(i))}playSoftLandSynth(t=1){const e=this.getReadyContext();if(!e)return;const i=Math.max(0,Math.min(1,t));try{const n=e.currentTime+.005,r=e.createOscillator(),a=e.createGain();r.type="sine",r.frequency.setValueAtTime(165,n),r.frequency.exponentialRampToValueAtTime(88,n+.095),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.08*i,n+.012),a.gain.exponentialRampToValueAtTime(1e-4,n+.11),r.connect(a),a.connect(this.getMasterOutput(e)),r.start(n),r.stop(n+.125),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playDizzy(t){this.playRecordedFirst(zs(t??this.species,"dizzy"),.5,()=>this.playDizzySynth())}playDizzySynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(610,e),n.frequency.exponentialRampToValueAtTime(410,e+.16),n.frequency.exponentialRampToValueAtTime(490,e+.28),n.frequency.exponentialRampToValueAtTime(320,e+i),r.type="sine",r.frequency.setValueAtTime(12.5,e),a.gain.setValueAtTime(34,e),a.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(a),a.connect(n.frequency),n.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),r.start(e),n.stop(e+i+.02),r.stop(e+i+.02),n.onended=()=>{try{r.disconnect(),a.disconnect(),n.disconnect(),o.disconnect()}catch{}}}catch{}}playVoice(t,e={}){const i=this.getReadyContext();if(!i){e.onFallback?.();return}const n=Math.max(0,Math.min(1,e.gain??.55)),r=e.rate&&e.rate>0?e.rate:1;this.loadVoiceBuffer(t,i,!1).then(a=>{if(!a){e.onFallback?.();return}if(!(this.ctx!==i||!this.enabled||this.isEffectivelyMuted()))try{const o=i.currentTime+.01,l=a.duration/r,c=i.createBufferSource();c.buffer=a,c.playbackRate.value=r;const h=i.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.linearRampToValueAtTime(n,o+.012),h.gain.setValueAtTime(n,Math.max(o+.02,o+l-.06)),h.gain.linearRampToValueAtTime(1e-4,o+l),c.connect(h),h.connect(this.getMasterOutput(i)),c.onended=()=>{try{c.disconnect(),h.disconnect()}catch{}},c.start(o)}catch{e.onFallback?.()}})}setLoopVoice(t,e,i=.5){const n=t&&this.enabled&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,e)):0;if(!t||n<=.01){if(!this.loopVoiceName&&!this.loopVoiceSource)return;this.fadeOutLoopVoice();return}const r=this.getReadyContext();if(!r){this.stopLoopVoice();return}if(this.loopVoiceName===t){this.loopVoiceTarget=n*i,this.loopVoiceGain&&this.applyLoopGain(r,this.loopVoiceTarget);return}this.stopLoopVoice(),this.loopVoiceTarget=n*i,this.loopVoiceName=t,this.loadVoiceBuffer(t,r,!0).then(a=>{if(this.loopVoiceName===t){if(!a){if(t==="dog-happy-pant"){this.loadVoiceBuffer(Zc,r,!0).then(o=>{this.loopVoiceName!==t||this.ctx!==r||(o?this.startLoopBuffer(r,o):this.loopVoiceGain||(this.loopVoiceName=null))});return}this.loopVoiceGain||(this.loopVoiceName=null);return}this.startLoopBuffer(r,a)}})}startLoopBuffer(t,e){if(this.ctx===t&&!(!this.enabled||this.isEffectivelyMuted()))try{const i=t.createBufferSource();i.buffer=e,i.loop=!0;const n=t.createGain();n.gain.value=1e-4,i.connect(n),n.connect(this.getMasterOutput(t)),i.start(),this.loopVoiceSource=i,this.loopVoiceGain=n,this.applyLoopGain(t,this.loopVoiceTarget)}catch{}}applyLoopGain(t,e){const i=this.loopVoiceGain;if(i)try{i.gain.setTargetAtTime(Math.max(0,e),t.currentTime,.18)}catch{try{i.gain.value=e}catch{}}}fadeOutLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain,i=this.ctx;if(this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null,!t&&!e)return;try{i&&e&&e.gain.setTargetAtTime(1e-4,i.currentTime,.12)}catch{}const n=()=>{try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}};typeof window<"u"?window.setTimeout(n,420):n()}stopLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain;this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null;try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}}loadVoiceBuffer(t,e,i){const n=`${i?"loop":"one"}:${t}`,r=this.voiceBuffers.get(n);if(r)return Promise.resolve(r);const a=this.voiceLoads.get(n);if(a)return a;const o=typeof performance<"u"?performance.now():Date.now(),l=this.voiceRetryAt.get(n)??0;if(o<l)return Promise.resolve(null);const c=(async()=>{try{const h=t===Zc?Ki.buildPantBuffer(e):await Ki.decodeAudioBuffer(e,await this.fetchAudioWithCache(Ul(t)));if(this.ctx!==e)return null;const u=i?Ki.buildSeamlessLoopBuffer(e,h):h;return this.voiceBuffers.set(n,u),this.voiceRetryAt.delete(n),u}catch{return this.voiceRetryAt.set(n,o+5e3),null}})().finally(()=>{this.voiceLoads.get(n)===c&&this.voiceLoads.delete(n)});return this.voiceLoads.set(n,c),c}playHiss(){this.playRecordedFirst(zs("cat","hiss"),.5,()=>this.playHissSynth())}playHissSynth(){const t=this.getReadyContext();if(t)try{const i=Math.max(1,Math.floor(t.sampleRate*.55)),n=t.createBuffer(1,i,t.sampleRate),r=n.getChannelData(0);for(let c=0;c<i;c++){const h=c/t.sampleRate,u=Math.min(1,h/.04)*Math.exp(-h*3.4);r[c]=(Math.random()*2-1)*u}const a=t.createBufferSource();a.buffer=n;const o=t.createBiquadFilter();o.type="highpass",o.frequency.value=2400;const l=t.createGain();l.gain.value=.32,a.connect(o),o.connect(l),l.connect(this.getMasterOutput(t)),a.onended=()=>{try{a.disconnect(),o.disconnect(),l.disconnect()}catch{}},a.start()}catch{}}playYawn(t="cat"){this.playRecordedFirst(Ni(t,"yawn"),.5,()=>this.playYawnSynth(t))}playYawnSynth(t="cat"){const e=this.getReadyContext();if(e)try{const i=e.currentTime+.01,n=t==="dog"?1.45:1.1,r=t==="dog"?185:520,a=this.getMasterOutput(e),o=e.createOscillator();o.type="sawtooth",o.frequency.setValueAtTime(r,i),o.frequency.linearRampToValueAtTime(r*1.32,i+n*.32),o.frequency.linearRampToValueAtTime(r*.74,i+n);const l=e.createBiquadFilter();l.type="lowpass",l.Q.value=3,l.frequency.setValueAtTime(900,i),l.frequency.linearRampToValueAtTime(1700,i+n*.3),l.frequency.linearRampToValueAtTime(480,i+n);const c=e.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.085,i+.18),c.gain.setValueAtTime(.075,i+n*.62),c.gain.exponentialRampToValueAtTime(1e-4,i+n),o.connect(l),l.connect(c),c.connect(a),o.start(i),o.stop(i+n+.02);const h=Math.max(1,Math.floor(e.sampleRate*n)),u=e.createBuffer(1,h,e.sampleRate),f=u.getChannelData(0);for(let m=0;m<h;m++){const g=m/e.sampleRate,y=Math.sin(g/n*Math.PI)**1.5;f[m]=(Math.random()*2-1)*y*.5}const d=e.createBufferSource();d.buffer=u;const p=e.createBiquadFilter();p.type="bandpass",p.frequency.value=1100,p.Q.value=.7;const x=e.createGain();x.gain.value=.12,d.connect(p),p.connect(x),x.connect(a),d.start(i),o.onended=()=>{try{o.disconnect(),l.disconnect(),c.disconnect(),d.disconnect(),p.disconnect(),x.disconnect()}catch{}}}catch{}}playFightYowl(){this.playRecordedFirst(Ni("cat","fight"),.5,()=>this.playFightYowlSynth())}playFightYowlSynth(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.01,i=.95,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain(),l=t.createBiquadFilter();n.type="sawtooth",n.frequency.setValueAtTime(520,e),n.frequency.exponentialRampToValueAtTime(980,e+i*.35),n.frequency.exponentialRampToValueAtTime(400,e+i),r.type="sine",r.frequency.value=7.5,a.gain.value=42,r.connect(a),a.connect(n.frequency),l.type="lowpass",l.frequency.value=2200,l.Q.value=1.4,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.1,e+.06),o.gain.setValueAtTime(.09,e+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,e+i),n.connect(l),l.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),r.start(e),n.stop(e+i+.02),r.stop(e+i+.02),n.onended=()=>{try{n.disconnect(),r.disconnect(),a.disconnect(),l.disconnect(),o.disconnect()}catch{}}}catch{}}}const Yv=.96,hr=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],vo=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function qv(s){if(s<0||s>=Yv)return{open:0,width:1};const t=s/.04,e=Math.min(hr.length-1,Math.floor(t)),i=Math.min(hr.length-1,e+1),n=t-e;return{open:hr[e]+(hr[i]-hr[e])*n,width:vo[e]+(vo[i]-vo[e])*n}}const Ut=new Ki,$n=16,Zv=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function Xe(s,t){if(!s)return{hex:t};const e=s.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const n=Math.min(255,parseInt(i[1],10)),r=Math.min(255,parseInt(i[2],10)),a=Math.min(255,parseInt(i[3],10)),o=`#${n.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function $v(s,t){const e=t==="3d",i=s.accentColor||"#d4f044",n=s.accentSideColor||"#92ba12",a=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(s.builtin!==!1)switch(s.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#1a1a1a",eyeBottom:"#2b2b2b",pupil:"#000000",lid:"#2a2a2e",squintLine:"#8f8f96",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:a,accentSide:n};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:a,accentSide:n};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:a,accentSide:n};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:a,accentSide:n}}{const o=s.pattern||"solid",l=Xe(s.furColor,"#f2a452").hex,c=new Vt(l),h=.299*c.r+.587*c.g+.114*c.b<.16,u=Xe(s.whiskerColor,h?"#d8dce4":"#7f7268"),f=s.blushColor?Xe(s.blushColor,"#f4889e").hex:null;return{id:s.id||"custom",fur:l,light:Xe(s.bellyBibColor,"#faf8f2").hex,dark:Xe(s.stripeColor||s.furSecondaryColor||l,"#664422").hex,patchA:Xe(s.maskColor,"#ea9445").hex,patchB:Xe(s.calicoPatchColor,"#2e2927").hex,point:Xe(s.maskColor||s.earOuterColor,"#5a4436").hex,earOuter:s.earOuterColor&&s.earOuterColor.toLowerCase()!==l.toLowerCase()?Xe(s.earOuterColor,l).hex:null,earTip:s.earTipColor&&s.earTipColor.toLowerCase()!==(s.earOuterColor||l).toLowerCase()?Xe(s.earTipColor,l).hex:null,tailBase:s.tailColor&&s.tailColor.toLowerCase()!==l.toLowerCase()?Xe(s.tailColor,l).hex:null,tailTip:s.tailTipColor&&s.tailTipColor.toLowerCase()!==l.toLowerCase()?Xe(s.tailTipColor,l).hex:null,tailStripes:s.tailStripes||o==="tabby"?1:0,armColor:s.armColor&&s.armColor.toLowerCase()!==l.toLowerCase()?Xe(s.armColor,l).hex:null,blush:f,inner:Xe(s.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:s.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:s.earInnerColor?.9:0,shade:e?.86:0,paw:Xe(s.pawColor||l,"#faf8f2").hex,pawTuckLine:h?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:u.hex,whiskerOpacity:u.opacity??.6,nose:s.noseColor?Xe(s.noseColor,"#ee8e9e").hex:h?null:"#ee8e9e",mouth:s.mouthColor?Xe(s.mouthColor,"#5e5550").hex:h?null:"#5e5550",eyebrow:Xe(s.eyebrowColor,h?"#e8e2d4":s.outlineColor||"#4a3d35").hex,eyeTop:Xe(s.eyeColorTop,"#4a88d8").hex,eyeBottom:Xe(s.eyeColorBottom||s.eyeColorTop,"#a3d2f2").hex,rightEyeTop:s.rightEyeColorTop?Xe(s.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:s.rightEyeColorBottom||s.rightEyeColorTop?Xe(s.rightEyeColorBottom||s.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:Xe(s.pupilColor,"#10141c").hex,lid:Xe(s.squintColor,"#282c36").hex,squintLine:Xe(s.squintColor,"#282c36").hex,eyeCatchlight:s.eyeCatchlight!==!1,isDarkFur:h,lightContour:h?null:Xe(s.outlineColor,"#6b5e54").hex,accent:i,accentRight:a,accentSide:n}}}class Kv{uniforms;constructor(){this.uniforms={uFur:{value:new Vt("#141315")},uLight:{value:new Vt("#f7f5ee")},uDark:{value:new Vt("#141315")},uPatchA:{value:new Vt("#141315")},uPatchB:{value:new Vt("#141315")},uPoint:{value:new Vt("#141315")},uInner:{value:new Vt("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uRimColor:{value:new Vt("#7fd4e8")},uPawColor:{value:new Vt("#151417")},uEarOuter:{value:new Vt("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new Vt("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new Vt("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new Vt("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new Vt("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uDogMask:{value:0},uDogBrow:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:$n},()=>new Ze)},uSpotCol:{value:Array.from({length:$n},()=>new Ze)},uSpotMeta:{value:Array.from({length:$n},()=>new Ze)},uBend:{value:new Ze(0,0,0,0)},uHeadRot:{value:new E(-.04,0,0)},uCatStance:{value:0},uStanceDrop:{value:0},uCatHeadFwd:{value:0},uHeadPivotZ:{value:0}}}setBodyDeform(t,e,i,n,r,a,o,l=0,c=0,h=0,u=0){this.uniforms.uBend.value.set(t,e,i,n),this.uniforms.uHeadRot.value.set(r,a,o),this.uniforms.uCatStance.value=l,this.uniforms.uStanceDrop.value=c,this.uniforms.uCatHeadFwd.value=h,this.uniforms.uHeadPivotZ.value=u}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const n=`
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
          ${Zv}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,r=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip, uRimColor;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform float uDogMask, uDogBrow;
      uniform int uSpotCount;
      uniform vec4 uSpotPos[${$n}];
      uniform vec4 uSpotCol[${$n}];
      uniform vec4 uSpotMeta[${$n}];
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
            for (int si = 0; si < ${$n}; si++) {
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
    `;return new Cn({uniforms:this.uniforms,vertexShader:n,fragmentShader:r,defines:i})}applyPalette(t,e=[]){const i=(c,h)=>{this.uniforms[c].value.set(h)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,i("uRimColor",t.isDarkFur?"#7fd4e8":"#4a3d35"),t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const n=Array.isArray(e)?e.slice(0,$n):[],r=this.uniforms.uSpotPos.value,a=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new Vt;this.uniforms.uSpotCount.value=n.length;for(let c=0;c<n.length;c++){const h=n[c],u=h.part==="head"?0:h.part==="body"?1:h.part==="leftArm"?2:3;u===0?r[c].set(h.x,-h.y,Math.max(.06,h.rx/55),Math.max(.06,h.ry/45)):u===1?r[c].set(h.x,-h.y,Math.max(.06,h.rx/65),Math.max(.06,h.ry/65)):r[c].set(Math.max(.08,Math.min(.92,h.x)),h.y||0,Math.max(.06,h.rx/95),Math.max(.06,h.ry/30));try{l.set(h.color||"#3c3634")}catch{l.set("#3c3634")}a[c].set(l.r,l.g,l.b,h.opacity??.85),o[c].set(u,-(h.rotation||0),0,0)}}}class fi{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*r,this.x+=this.v*r;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class Jv{x;v=new E;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*r,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*r,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*r,this.x.x+=this.v.x*r,this.x.y+=this.v.y*r,this.x.z+=this.v.z*r;return this.x}}const Zt=(s,t)=>1-Math.exp(-s*t),Pt=(s,t,e)=>Math.max(t,Math.min(e,s)),Et=(s,t,e)=>s+(t-s)*e,qt=(s,t,e)=>{const i=Pt((e-s)/(t-s),0,1);return i*i*(3-2*i)};function hs(s){let t=0,e=0,i=!1;const n=s.map(({geo:d,matrix:p,color:x})=>{const m=d.clone();p&&m.applyMatrix4(p),m.attributes.normal||m.computeVertexNormals(),x!==void 0&&(i=!0);const g=m.attributes.position,y=m.getIndex();return t+=g.count,e+=y?y.count:g.count,{g:m,color:x}}),r=new Float32Array(t*3),a=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new Vt;let h=0,u=0;for(const{g:d,color:p}of n){const x=d.attributes.position,m=d.attributes.normal,g=x.count;for(let S=0;S<g;S++){const _=(h+S)*3;r[_]=x.getX(S),r[_+1]=x.getY(S),r[_+2]=x.getZ(S),a[_]=m.getX(S),a[_+1]=m.getY(S),a[_+2]=m.getZ(S)}if(o){c.set(p??"#ffffff");for(let S=0;S<g;S++){const _=(h+S)*3;o[_]=c.r,o[_+1]=c.g,o[_+2]=c.b}}const y=d.getIndex();if(y)for(let S=0;S<y.count;S++)l[u++]=y.getX(S)+h;else for(let S=0;S<g;S++)l[u++]=h+S;h+=g,d.dispose()}const f=new ui;return f.setAttribute("position",new ai(r,3)),f.setAttribute("normal",new ai(a,3)),o&&f.setAttribute("color",new ai(o,3)),f.setIndex(new ai(l,1)),f}class ds{mesh;n;m;pts;cosTable;sinTable;T=new E;N=new E;B=new E;tmp=new E;constructor(t,e,i,n=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const r=new ui,a=(t+1)*e;r.setAttribute("position",new ai(new Float32Array(a*3),3)),r.setAttribute("normal",new ai(new Float32Array(a*3),3)),r.setAttribute("along",new ai(Float32Array.from({length:a},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const h=l*e+c,u=l*e+(c+1)%e,f=h+e,d=u+e;o.push(h,u,f,u,d,f)}r.setIndex(o),this.mesh=new At(r,i),this.mesh.renderOrder=n,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new E)}update(t,e,i=0){const{n,m:r,pts:a,cosTable:o,sinTable:l,T:c,N:h,B:u,tmp:f}=this;for(let m=0;m<=n;m++)t(m/n,a[m]);const d=this.mesh.geometry.attributes.position.array,p=this.mesh.geometry.attributes.normal.array,x=typeof i=="function";for(let m=0;m<=n;m++){c.subVectors(a[Math.min(n,m+1)],a[Math.max(0,m-1)]).normalize(),m===0?(f.set(0,1,0),Math.abs(c.dot(f))>.9&&f.set(1,0,0),h.crossVectors(c,f).normalize()):(u.crossVectors(h,c),h.crossVectors(c,u).normalize()),u.crossVectors(c,h).normalize();const g=m/n,y=x?i(g):i,S=Math.max(8e-4,e(g)+y),_=a[m].x,w=a[m].y,T=a[m].z,v=h.x,M=h.y,I=h.z,D=u.x,N=u.y,U=u.z;for(let z=0;z<r;z++){const P=o[z],q=l[z],K=P*S,O=q*S,Q=(m*r+z)*3;d[Q]=_+v*K+D*O,d[Q+1]=w+M*K+N*O,d[Q+2]=T+I*K+U*O,p[Q]=v*P+D*q,p[Q+1]=M*P+N*q,p[Q+2]=I*P+U*q}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}function Qv(s,t){const e=new Ee,i=new At(new Ei(.165,.135,.02,24),s);i.position.y=.01;const n=new At(new Mn(.165,.012,8,24),t);return n.rotation.x=Math.PI/2,n.position.y=.02,e.add(i,n),e.traverse(r=>{r.isMesh&&(r.castShadow=!1,r.receiveShadow=!1)}),e}function jv(s){const t=new Ee,e=new At(new Ei(.1,.1,.14,20),s);e.position.y=.07;const i=new At(new Ei(.101,.101,.05,20,1,!0),new Kt({color:"#d9694a"}));i.position.y=.075;const n=new At(new Ei(.1,.1,.008,20),new Kt({color:"#cfcfcf",transparent:!0}));return n.position.y=.144,t.add(e,i,n),t.traverse(r=>{r.isMesh&&(r.castShadow=!1,r.receiveShadow=!1)}),{group:t,lid:n}}function tx(s,t=.22){const e=new Ee,i=new At(new Ei(.9,.9,t,40,1,!0,-Math.PI/2,Math.PI),s.front);i.position.y=t/2;const n=new At(new Ei(.9,.9,t*.45,40,1,!0,Math.PI/2,Math.PI),s.back);n.position.y=t*.45/2;const r=new At(new es(.9,40),s.bottom);r.rotation.x=-Math.PI/2,r.position.y=.004;const a=new At(new Mn(.9,.018,8,40),s.rim);a.rotation.x=Math.PI/2,a.position.y=t;const o=new At(new es(.84,40),new Kt({color:"#8fd0e8",transparent:!0,opacity:.72}));return o.rotation.x=-Math.PI/2,o.position.y=.1,e.add(i,n,r,a,o),e.traverse(l=>{l.isMesh&&(l.castShadow=!1,l.receiveShadow=!1)}),{group:e,water:o}}function ex(s,t){const e=new At(new ji(.12,.06,.08),s);if(t){const i=new At(new ji(.12,.012,.08),t);i.position.y=.036,i.castShadow=!1,i.receiveShadow=!1,e.add(i)}return e.castShadow=!1,e.receiveShadow=!1,e}function ix(s,t){const e=new At(new ji(.9,.02,.5),s);if(t)for(const i of[-.25,.25]){const n=new At(new ji(.1,.021,.5),t);n.position.x=i,n.castShadow=!1,n.receiveShadow=!1,e.add(n)}return e.castShadow=!1,e.receiveShadow=!1,e}function Kc(s){const t=new Ee,e=s.ringRadius??.86,i=s.ballRadius??.15,n=s.lowFx?Math.max(2,Math.round((s.count??4)/2)):s.count??4,r=new Vt(s.color??"#e8f4f8"),a=new Vt(s.highlight??"#ffffff"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Vt,h=new Te(i,12,10),u=h.attributes.position,f=new Float32Array(u.count*3);for(let p=0;p<u.count;p++){l.set(u.getX(p),u.getY(p),u.getZ(p)).normalize();const x=Math.pow(Math.max(0,l.dot(o)),6);c.copy(r).lerp(a,x*.85),f[p*3]=c.r,f[p*3+1]=c.g,f[p*3+2]=c.b}h.setAttribute("color",new ai(f,3));const d=new Kt({vertexColors:!0,transparent:!0,opacity:s.opacity??.9});for(let p=0;p<n;p++){const x=p/n*Math.PI*2-Math.PI/2,m=new At(h,d);m.position.set(Math.cos(x)*e,.22+p%2*.1,Math.sin(x)*e),m.castShadow=!1,m.receiveShadow=!1,t.add(m)}return t}const nx={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},_a=.175,Ma=.16,Us=.82,oa=1.98,_n=1.56,la=.9,Jc=17,sx=8,rx=1.02,Qc=.42,jc=.4,th=1.15,eh=1.1,Oi=2.4,ks=.66,ax=.82,xo=(.032+.115*.62)*Oi,ih=1;function nh(s){const t=new Te(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new ai(new Float32Array(e).fill(s),1)),t}function yo(s,t){const e=t.order??0,i=new ds(t.segments,t.radial,t.fill,e);s.add(i.mesh);const n=[],r=[];t.capStart!==!1&&r.push(0),t.capEnd!==!1&&r.push(1);for(let o=0;o<r.length;o++){const l=new At(r[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,s.add(l),n.push(l)}const a=new E;return{fill:i,caps:n,update(o,l){i.update(o,l),r.forEach((c,h)=>{o(c,a);const u=Math.max(.002,l(c));n[h].position.copy(a),n[h].scale.setScalar(u)})}}}function ca(s,t){return s.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},s}const tn=new Map;function ox(){for(const s of tn.values())s.tex.dispose();tn.clear()}function ha(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=tn.get(e);i&&(i.tex.dispose(),tn.delete(e))}function _o(s){const t=`fx:${s}`,e=tn.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const n=i.getContext("2d");if(s==="z")n.font='800 84px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("Z",64,68),n.fillStyle="#f8f8f2",n.fillText("Z",64,68);else if(s==="anger"){n.lineCap="round";const a=()=>{for(const[o,l,c,h]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])n.beginPath(),n.arc(o,l,31,c,h),n.stroke()};n.strokeStyle="#14151a",n.lineWidth=28,a(),n.stroke(),n.strokeStyle="#e5483d",n.lineWidth=14,a(),n.stroke()}else if(s==="bang"){n.beginPath();for(let a=0;a<20;a++){const o=a/20*Math.PI*2,l=a%2?26:58;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fbfaf3",n.fill(),n.strokeStyle="#1d1d1b",n.lineWidth=7,n.stroke()}else if(s==="heart")n.beginPath(),n.moveTo(64,108),n.bezierCurveTo(6,62,16,12,64,42),n.bezierCurveTo(112,12,122,62,64,108),n.closePath(),n.fillStyle="#ffcb52",n.fill(),n.strokeStyle="#241f1c",n.lineWidth=9,n.lineJoin="round",n.stroke();else if(s==="sparkle"){n.beginPath();for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=a%2===0?54:15;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fff5b8",n.fill(),n.strokeStyle="#332e22",n.lineWidth=6,n.lineJoin="round",n.stroke()}else if(s==="sneeze")n.beginPath(),n.arc(64,64,38,0,Math.PI*2),n.fillStyle="#e7f5ff",n.fill(),n.strokeStyle="#fbfaf3",n.lineWidth=10,n.stroke();else if(s==="sweat")n.beginPath(),n.moveTo(64,14),n.bezierCurveTo(92,54,102,76,94,96),n.bezierCurveTo(86,114,42,114,34,96),n.bezierCurveTo(26,76,36,54,64,14),n.closePath(),n.fillStyle="#58c8ff",n.fill(),n.strokeStyle="#182433",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.ellipse(52,74,8,16,-.22,0,Math.PI*2),n.fillStyle="rgba(255,255,255,0.85)",n.fill();else if(s==="dizzyStar"){n.beginPath();for(let a=0;a<10;a++){const o=a/10*Math.PI*2-Math.PI/2,l=a%2===0?52:23,c=64+Math.cos(o)*l,h=64+Math.sin(o)*l;a===0?n.moveTo(c,h):n.lineTo(c,h)}n.closePath(),n.fillStyle="#ffe14d",n.fill(),n.strokeStyle="#251d14",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.arc(54,52,9,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.78)",n.fill()}else s==="clash"?(n.beginPath(),n.moveTo(74,10),n.lineTo(36,62),n.lineTo(62,62),n.lineTo(48,118),n.lineTo(94,56),n.lineTo(68,56),n.closePath(),n.fillStyle="#ffd63b",n.fill(),n.strokeStyle="#201812",n.lineWidth=10,n.lineJoin="round",n.stroke()):s==="bubble"?(n.beginPath(),n.arc(64,64,42,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.18)",n.fill(),n.strokeStyle="rgba(255, 255, 255, 0.92)",n.lineWidth=7,n.stroke(),n.beginPath(),n.arc(46,44,10,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.95)",n.fill()):(n.beginPath(),n.arc(64,64,44,0,Math.PI*2),n.fillStyle="#f4f1e6",n.fill(),n.strokeStyle="#b9b4a4",n.lineWidth=8,n.stroke());const r=new Na(i);return r.colorSpace=Mi,tn.set(t,{tex:r,aspect:1}),r}function lx(s,t=!1){const e=`name:${t?"guest:":""}${s}`,i=tn.get(e);if(i)return i;const n='700 44px "Segoe UI", system-ui, sans-serif',r=document.createElement("canvas").getContext("2d");r.font=n;const a=Math.ceil(r.measureText(s).width),l=Ld.ceilPowerOfTwo(a+34*2),c=128,h=document.createElement("canvas");h.width=l,h.height=c;const u=h.getContext("2d"),f=l/2,d=c/2,p=30;u.fillStyle="rgba(18, 20, 28, 0.72)",u.beginPath(),u.moveTo(f-l/2+p,d-c/2),u.arcTo(f+l/2,d-c/2,f+l/2,d+c/2,p),u.arcTo(f+l/2,d+c/2,f-l/2,d+c/2,p),u.arcTo(f-l/2,d+c/2,f-l/2,d-c/2,p),u.arcTo(f-l/2,d-c/2,f+l/2,d-c/2,p),u.closePath(),u.fill(),u.font=n,u.textAlign="center",u.textBaseline="middle",u.lineJoin="round",u.lineWidth=8,u.strokeStyle="rgba(0, 0, 0, 0.9)",u.strokeText(s,f,d+2),u.fillStyle="#ffffff",u.fillText(s,f,d+2);const x=new Na(h);x.colorSpace=Mi;const m={tex:x,aspect:l/c};return tn.set(e,m),m}function cx(){const s="shadow:cat",t=tn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),n=i.createRadialGradient(128,128,28,128,128,122);n.addColorStop(0,"rgba(0, 0, 0, 0.50)"),n.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),n.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=n,i.fillRect(0,0,256,256);const r=new Na(e);return r.colorSpace=Mi,tn.set(s,{tex:r,aspect:1}),r}function hx(){const s="blush:soft",t=tn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),n=i.createRadialGradient(32,32,4,32,32,30);n.addColorStop(0,"rgba(255, 255, 255, 1)"),n.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),n.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=n,i.fillRect(0,0,64,64);const r=new Na(e);return r.colorSpace=Mi,tn.set(s,{tex:r,aspect:1}),r}function ux(s){return new Cn({uniforms:{uSide:{value:s},uScale:{value:new Tt(.156/_a,.136/Ma)},uTilt:{value:s*-.09},uEyeTop:{value:new Vt("#d7f346")},uEyeBottom:{value:new Vt("#bde62c")},uPupilCol:{value:new Vt("#0c0d0f")},uLashCol:{value:new Vt("#0b0c10")},uPupilCenter:{value:new Tt(0,0)},uPupilRad:{value:new Tt(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:ns,vertexShader:`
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
    `})}function ua(s,t=.22,e=.24,i="#8ea2c4"){return new Cn({uniforms:{uBase:{value:new Vt(s)},uRim:{value:new Vt(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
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
    `})}class dx{privacyMode=!1;canvas;renderer;scene=new Xd;camera;furSystem=new Kv;catRoot=new Ee;homePos=new E(.02,0,-.02);capGeoStart=nh(0);capGeoEnd=nh(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=ml(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=_a;eyePatchRy=Ma;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;blepMesh;eyebrowMat=new Kt({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new Kt({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new Ee;yowlGroup=new Ee;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new Ee;headsetGroup=new Ee;headsetShaderMats=[];headsetLedMat=new Kt({color:"#d4f53d"});headsetMicLedMat=new Kt({color:"#52f7d4"});sHeadset=new fi(0,5.4,.7);headsetOn=!1;collarGroup=new Ee;collarMat;bellGroup=new Ee;collarY=1.32;collarR;ears=[];eyes=[];faceGroup=new Ee;pawMat;toeMat=new Kt({color:"#343640",depthTest:!0});lidArcMat=new Kt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new Kt({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new Kt({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new Kt({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new Kt({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new Kt({color:"#f4889e",map:hx(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new Kt({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new E(.56,.24,-.14),new E(.84,.16,-.18),new E(1.1,.24,-.2),new E(1.26,.42,-.18),new E(1.36,.56,-.16),new E(1.48,.62,-.14)];tailSleepPts=[new E(.56,.12,-.14),new E(.96,.1,.02),new E(1.14,.1,.3),new E(1.04,.1,.58),new E(.82,.1,.72),new E(.56,.1,.76)];tailThumpPts=[new E(.56,.24,-.14),new E(.84,.12,-.12),new E(1.08,.06,-.02),new E(1.26,.05,.1),new E(1.42,.05,.18),new E(1.56,.06,.22)];tailStretchPts=[new E(.54,.28,-.16),new E(.76,.56,-.24),new E(.92,.92,-.28),new E(.98,1.24,-.26),new E(.9,1.46,-.2),new E(.76,1.54,-.14)];tailScruffPts=[new E(.5,.14,-.16),new E(.68,-.06,-.18),new E(.78,-.26,-.16),new E(.82,-.44,-.12),new E(.76,-.56,-.06),new E(.66,-.62,0)];tailHappyPts=[new E(.52,.26,-.16),new E(.66,.54,-.22),new E(.74,.88,-.26),new E(.74,1.2,-.28),new E(.66,1.46,-.26),new E(.54,1.62,-.22)];tailRecoilPts=[new E(.52,.16,-.12),new E(.68,.12,.04),new E(.72,.1,.22),new E(.62,.1,.36),new E(.46,.1,.42),new E(.32,.1,.42)];angerSprite;dizzyStars=[];fxList=[];petMeshes=[];raycaster=new Hf;torsoBox=new $s;sShift=new fi(0,1.85,.72);sHunch=new fi(0,1.75,.78);sSquash=new fi(0,2.3,.54);sYaw=new fi(0,2.8,.72);sPitch=new fi(-.04,2.6,.7);sRoll=new fi(0,2.4,.62);sGazeX=new fi(0,9.2,.94);sGazeY=new fi(0,9.2,.94);sEars=new fi(0,5.2,.36);sCross=new fi(0,1.8,.88);sCurious=new fi(0,3.6,.74);sScruff=new fi(0,5,.72);sScruffSwing=new fi(0,2.9,.24);sTailRecoil=new fi(0,7.6,.42);sPeek=new fi(0,4.4,.72);sPeekHover=new fi(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new fi(0,4.2,.86);sOrbitEl=new fi(24.5,4.2,.86);camAnchor=new E(.06,.82,.36);currentSkin=null;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;quiet=!1;renderScale=1;bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;idlePacingEnabled=!0;roamFacing=0;roamFacingTarget=0;exitTurn=0;exitTurnTarget=0;catQuadGroup=null;catQuadLegs=[];catQuadHits=[];catQuadTailPivot=null;stanceAmt=0;stanceHeadDrop=0;locomotionStretchOn=!1;locomotionStretchEnv=0;locomotionStretchMul=1;catQuadTorso=null;catQuadZFollow=[];species="cat";dogBodyGroup=null;dogHitMeshes=[];eyesFollowCursor=!0;shadowEnabled=!0;muzzleMesh=null;muzzleAmt=0;faceSnoutZ=0;dogTraits={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,tailLength:th,muzzle:.9*eh,tongue:!0,browMask:0};dogSitTarget=0;dogSitAmt=0;dogHeadDrop=0;dogHeadPitch=0;dogWagPhase=0;dogLegs=[];dogTailPivot=null;dogTailLift=0;dogBarkUntil=-100;dogBarkAmt=0;dogBarkPhase=0;dogWagUntil=-100;dogWagAmt=0;dogWagBoost=0;dogSniffUntil=-100;dogSniffAmt=0;dogBellyUpTarget=0;dogBellyUpAmt=0;dogBellyUpUntil=-100;dogRollStart=-100;dogRollDur=1.6;dogChaseStart=-100;dogChaseDur=2.2;dogShakeStart=-100;dogShakeDur=.9;dogHeadYaw=0;dogHeadRoll=0;dogHeadOffX=0;dogHeadOffY=0;dogHeadOffZ=0;paws;rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;cursorNdc=new Tt(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;sleepPose="curl";sleepRoll=0;tailRaiseAmt=0;tailRaiseUntil=-100;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;edgeFlickAt=-100;edgeFlickGapMin=40;edgeFlickGapMax=90;powerSave=!1;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;scratchAmt=0;scratchAmtL=0;scratchAmtR=0;scratchPhase=0;feedAmt=0;feedLickAmt=0;feedLickPhase=0;feedPhase=0;feedUntil=-100;feedItem="none";feedItemAmt=0;feedGroup=null;feedFishMesh=null;feedBowlMesh=null;feedBoneMesh=null;feedPlateMesh=null;feedCanMesh=null;feedCanLid=null;feedCanLidBaseY=.144;feedSparkleAt=0;feedSparkleCount=0;feedLidSound=!1;bathGroup=null;bathTub=null;bathWater=null;bathRimFoam=null;bathFoam=null;bathSponge=null;bathTowel=null;bathKind="basin";lastBathStyle="bubble";bathAmt=0;bathPhase=0;bathUntil=-100;bathDropAt=0;bathDropCount=0;bathWaterSound=!1;bathTowelSound=!1;bathEndSound=!1;bathShakeFired=!1;bathSparkleFired=!1;bathPurrActive=!1;bathSquint=0;bathPounce=0;bathPounceFired=!1;bathBubbleAt=0;bathBubbleCount=0;lastFeedStyle="can";feedChewAmt=0;feedFinishedFx=!1;feedPurrActive=!1;feedStageActive=!1;lowFx=!1;camPush=0;camLift=0;camShake=0;huntAmt=0;huntPhase=0;huntPounce=0;huntUntil=-100;huntStartAt=-100;huntGroup=null;huntMouseMesh=null;huntBallMesh=null;huntPropKind="mouse";travelAmt=0;travelTarget=0;travelGroup=null;friendGroup=null;friendBody=null;friendHead=null;ownNameplate=null;friendNameplate=null;ownName="";friendName="";nameplateAnchorY=.42;friendEarL=null;friendEarR=null;friendAmt=0;friendTarget=0;friendBounce=0;friendSide=1;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new E;tmpV2=new E;tmpV3=new E;tmpVec2=new Tt;tmpTailAttached=new E;tmpTailLoose=new E;tmpTailScratch=new E;tmpTailPath=[new E,new E,new E,new E];tmpPawLocal=new E;tmpPawQuatBase=new Bn;tmpPawQuatPriv=new Bn;tmpPawEuler=new Gn;tmpArmOff=new E;tmpFxPos=new E;tmpMat4=new He;tmpPeekC1=new E;tmpPeekC2=new E;fpsCap=0;dprCap=1.5;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;viewportSize=new Tt;cssViewportH=300;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,this.quiet=!!e?.quiet,this.renderer=new Uv({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(this.dprCap,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=Mi,this.camera=new cn(22,1.35,.1,100),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.catRoot.rotation.order="YXZ",this.scene.add(this.catRoot),this.catShadow=new At(new is(2.15,1.75),new Kt({map:cx(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new ln([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,oa]].map(([d,p])=>new E(d,p,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const n=i.getSpacedPoints(48).map(d=>new Tt(Math.max(0,d.x),d.y));n[0].x=0,n[n.length-1].x=0,this.bodyGeo=new Mr(n,56);const r=this.bodyGeo.attributes.position;for(let d=0;d<r.count;d++)r.setZ(d,r.getZ(d)*Us);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new At(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const a=this.makePlushPawGeo();for(const d of[-1,1]){const p=new At(a,this.pawMat);p.scale.set(.185,.11,.165);const x=d*.56,m=.065,g=.34;p.position.set(x,m,g),p.rotation.y=d*.24,this.catRoot.add(p),this.hindPaws.push({mesh:p,baseX:x,baseY:m,baseZ:g})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=ca(new Kt({color:"#d9483b"}),o);const l=ca(new Kt({color:"#edb938"}),o);yo(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((d,p)=>{const x=Et(-1.35,1.35,d);p.set(Math.sin(x)*(this.collarR+.012),.012*(1-Math.cos(x)),Math.cos(x)*(this.collarR+.012)*Us)},d=>.032*(.28+.72*qt(0,.22,Math.min(d,1-d))));{const p=new At(new Te(.068,20,14),l),x=_=>ca(new Kt({color:_,depthTest:!1}),o+.01),m=new At(new is(.068,.012),x("#1d1d1b"));m.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),m.rotation.x=-.33;const g=new At(new es(.014,12),x("#fff6d8"));g.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),g.rotation.set(-.35,-.35,0);const y=new At(new Mn(.019,.006,8,16),ca(new Kt({color:"#1d1d1b"}),o));y.position.y=.068+.009;const S=new Ee;S.position.y=-.084,S.add(p,m,g,y),this.bellGroup.add(S),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*Us)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.headMount.position.set(0,_n,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const d of[-1,1]){const p=new Ee;p.position.set(d*.295,.255,-.015),p.rotation.set(-.06,0,-d*.06),p.scale.set(1,1.04,1);const x=new At(this.earGeo,this.furSystem.createMaterial("EAR",d));x.scale.set(1,1,.56),p.add(x),this.headMount.add(p),this.ears.push({group:p,mesh:x,s:d,tilt:.06}),this.petMeshes.push(x)}this.refreshNameplateAnchor();for(const d of[-1,1]){const p=d*.232,x=.105,m=this.makeCurvedFacePatchGeo(p,x,_a,Ma,.024,20),g=ux(d),y=new At(m,g);y.renderOrder=10;const S=new ds(18,6,this.lidArcMat,14);S.update((M,I)=>{const D=p+Et(-.132,.132,M),N=x-.042*Math.sin(M*Math.PI);I.set(D,N,this.surfaceZ(D,N)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),S.mesh.visible=!1;const _=new ds(18,6,this.squintMat,14);_.update((M,I)=>{const D=p+Et(-.132,.132,M),N=x-.012*Math.sin(M*Math.PI)-d*(M-.5)*.016;I.set(D,N,this.surfaceZ(D,N)+.028)},M=>.011+.004*Math.sin(M*Math.PI)),_.mesh.visible=!1;const w=new ds(18,6,this.lidArcMat,14);w.update((M,I)=>{const D=p+Et(-.128,.128,M),N=x-.014+.05*Math.sin(M*Math.PI);I.set(D,N,this.surfaceZ(D,N)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),w.mesh.visible=!1;const T=this.makeCurvedFacePatchGeo(p+d*.06,x-.155,.1,.056,.016,8),v=new At(T,this.blushMat);v.renderOrder=9,v.visible=!1,this.headMount.add(v,y,S.mesh,_.mesh,w.mesh),this.eyes.push({s:d,mesh:y,mat:g,closedArc:S.mesh,closedArcTube:S,squintSlit:_.mesh,squintSlitTube:_,happyArc:w.mesh,happyArcTube:w,blush:v})}this.whiskerMesh=new At(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new At(new ui,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new At(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new ds(24,4,this.mouthMat,12),this.updateMouthTube("w",1,-.042,0);const p=new us;p.moveTo(-.024,0),p.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),p.closePath(),this.blepMesh=new At(new Jn(p,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const x=-.092,m=Math.max(this.surfaceZ(0,x),this.surfaceZ(0,x-.06))+.03,g=new us;g.moveTo(0,-.008),g.quadraticCurveTo(.036,.005,.068,-.014),g.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),g.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),g.quadraticCurveTo(-.036,.005,0,-.008);const y=new At(new Jn(g,18),new Kt({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));y.renderOrder=15;const S=new us;S.moveTo(-.046,-.064),S.quadraticCurveTo(0,-.045,.046,-.064),S.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const _=new At(new Jn(S,14),new Kt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));_.position.set(0,0,.004),_.renderOrder=16,this.yawnGroup.add(y,_),this.yawnGroup.position.set(0,x,m),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const w=new us;w.moveTo(0,-.009),w.quadraticCurveTo(.032,.004,.062,-.014),w.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),w.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),w.quadraticCurveTo(-.032,.004,0,-.009);const T=new At(new Jn(w,18),new Kt({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));T.renderOrder=16;const v=new us;v.moveTo(-.039,-.056),v.quadraticCurveTo(0,-.04,.039,-.056),v.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const M=new At(new Jn(v,14),new Kt({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));M.position.set(0,0,.004),M.renderOrder=17,this.yowlGroup.add(T,M),this.yowlGroup.position.set(0,x,m+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new At(new es(.04,16),new Kt({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new ln(this.tailRestPts.map(d=>d.clone()),!1,"catmullrom",.5),this.tailLimb=yo(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const h=new is(.024,.28);h.rotateX(-Math.PI/2);const u=hs([{geo:h,matrix:new He().makeTranslation(-.28,.68,.7)},{geo:h,matrix:new He().makeTranslation(.28,.68,.7)}]);h.dispose();for(const d of[-1,1]){const p=yo(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",d),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),x=new At(a,this.pawMat);x.renderOrder=20;const m=new At(u,this.toeMat);m.renderOrder=21,x.add(m);const g=new At;g.visible=!1,this.scene.add(x),this.arms.push({s:d,limb:p,paw:x,tuckArc:g,shoulderLocal:new E(d*.54,.78,.22),shoulder:new E,c1:new E,c2:new E,hand:new E})}const f=d=>{const p=new E(d*.28,.34,.62);return{side:d,pos:p,from:p.clone(),last:p.clone(),spring:new Jv(p,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:f(-1),R:f(1)},this.angerSprite=new lr(new Bs({map:_o("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let d=0;d<3;d++){const p=new lr(new Bs({map:_o("dizzyStar"),depthTest:!1,transparent:!0}));p.renderOrder=46,p.visible=!1,this.scene.add(p),this.dizzyStars.push(p)}this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=ua("#242934",.28,.28,"#8da4c9"),e=ua("#384050",.12,.16,"#7f8da6"),i=ua("#a2afc4",.58,.34,"#e6f0ff"),n=ua("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,n);const r=[],a=[],o=[],l=[],c=[],h=(U,z,P)=>{const q=new He,K=new Bn().setFromEuler(new Gn(z[0],z[1],z[2]));return q.compose(new E(...U),K,new E(...P)),q},u=new ln([new E(-.675,.09,-.015),new E(-.635,.33,-.068),new E(-.36,.495,-.106),new E(0,.535,-.114),new E(.36,.495,-.106),new E(.635,.33,-.068),new E(.675,.09,-.015)],!1,"centripetal"),f=new Gs(u,28,.046,10,!1),d=f.attributes.position;for(let U=0;U<d.count;U++){const z=d.getZ(U),P=d.getY(U),q=qt(.18,.52,P);d.setZ(U,z-q*.012)}f.computeVertexNormals(),r.push({geo:f}),c.push(f);const p=[];for(let U=0;U<=12;U++){const z=Et(.24,.76,U/12),P=u.getPoint(z);p.push(new E(P.x*.96,P.y-.036,P.z+.012))}const x=new Gs(new ln(p,!1,"centripetal"),16,.032,8,!1);a.push({geo:x}),c.push(x);for(const U of[-1,1]){const z=[u.getPoint(U<0?.02:.98),u.getPoint(U<0?.09:.91),u.getPoint(U<0?.16:.84)],P=new Gs(new ln(z),8,.052,8,!1);o.push({geo:P}),c.push(P)}const m=new Mn(.145,.058,12,20);m.rotateY(Math.PI/2);const g=new Te(.185,16,12),y=new Mn(.155,.022,10,20);y.rotateY(Math.PI/2);const S=new Mn(.112,.015,8,22);S.rotateY(Math.PI/2);const _=new Ei(.068,.078,.032,14);_.rotateZ(Math.PI/2);const w=new Te(.024,10,8),T=new Ei(.036,.042,.09,10);c.push(m,g,y,S,_,w,T);for(const U of[-1,1]){const z=h([U*.652,.045,.012],[0,U*.08,-U*.1],[1,1,1]),P=(q,K,O,Q,G)=>{q.push({geo:K,matrix:z.clone().multiply(h(O,Q,G))})};P(a,m,[0,0,0],[0,0,0],[.95,1.18,.94]),P(r,g,[U*.048,0,0],[0,0,0],[.56,1.12,.9]),P(o,y,[U*.068,0,0],[0,0,0],[.85,1.12,.91]),P(o,_,[U*.132,0,0],[0,0,0],[1,1.08,.92]),P(l,S,[U*.138,0,0],[0,0,0],[1,1.1,.92]),P(l,w,[U*.15,0,0],[0,0,0],[.45,1,1]),P(o,T,[U*.032,.195,-.025],[0,0,U*.16],[1,1,1])}const v=new ln([new E(-.64,-.065,.075),new E(-.585,-.148,.31),new E(-.415,-.168,.495),new E(-.235,-.132,.562)]),M=new At(new Gs(v,16,.017,8,!1),n);this.headsetGroup.add(M);const I=new Te(.032,10,8);o.push({geo:I,matrix:h([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(I);const D=new Te(.044,12,10);a.push({geo:D,matrix:h([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(D),this.headsetGroup.add(new At(hs(r),t),new At(hs(a),e),new At(hs(o),i),new At(hs(l),this.headsetLedMat));for(const U of c)U.dispose();const N=new At(new Te(.014,8,6),this.headsetMicLedMat);N.position.set(-.172,-.118,.588),this.headsetGroup.add(N),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new Te(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const n=e.getX(i),r=e.getY(i),a=e.getZ(i);e.setXYZ(i,n*(1+.1*a),r<0?r*.48:r,a)}return t.computeVertexNormals(),t}radiusAtY(t){const e=Pt(t,0,oa),i=this.outlineSamplePts;for(let n=0;n<i.length-1;n++){const r=i[n],a=i[n+1];if(e>=r.y&&e<=a.y||e<=r.y&&e>=a.y){const o=a.y-r.y,l=Math.abs(o)>1e-6?Pt((e-r.y)/o,0,1):0;return Et(r.x,a.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),n=new us;return t==="round"?n.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(n.moveTo(-.06*i,.014*i),n.quadraticCurveTo(0,.028*i,.06*i,.014*i),n.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),n.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?n.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(n.moveTo(-.04*i,.011*i),n.quadraticCurveTo(0,.023*i,.04*i,.011*i),n.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),n.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),n.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new Jn(n,10)}get showRestTongue(){return this.mouthEnabled&&(this.currentContour.mouthShape==="blep"||this.species==="dog"&&this.dogTraits.tongue)}updateMouthTube(t,e,i,n){const r=Math.max(.5,Math.min(1.8,e)),a=i-.032-n*.048,o=.064*r,l=.005*Math.max(.8,Math.sqrt(r));if(t==="smile")this.mouthTube.update((c,h)=>{const u=Et(-o*1.05,o*1.05,c),f=a+.006-.034*r*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="flat")this.mouthTube.update((c,h)=>{const u=Et(-o*.95,o*.95,c),f=a-.008+.004*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="open"){const c=.03*r,h=.034*r,u=a-.018*r;this.mouthTube.update((f,d)=>{const p=f*Math.PI*2,x=Math.cos(p)*c,m=u+Math.sin(p)*h;d.set(x,m,this.surfaceZ(x,m)+.024+this.faceSnoutZ)},()=>l*1.05)}else this.mouthTube.update((c,h)=>{const u=Et(-o,o,c),f=a-.02*r*Math.sin(Math.abs(u)/Math.max(.01,o)*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l)}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new ui;const e=[],i=t.eyeScale,n=t.eyeAspect,a=.105-t.eyeOffsetY*.085+.136*i*n+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const h=c*.232*t.eyeSpacing,u=new ds(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?u.update((f,d)=>{const p=h+c*Et(-.04,.026,f)*i,x=a+.01*Math.sin(f*Math.PI)+c*(f-.5)*.012;d.set(p,x,this.surfaceZ(p,x)+.028)},f=>(.014+.015*Math.sin(f*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?u.update((f,d)=>{const p=h+c*Et(-o,o,f),x=a+Et(-.028,.032,f);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.011+.005*Math.sin(f*Math.PI)):t.eyebrowStyle==="worried"?u.update((f,d)=>{const p=h+c*Et(-o,o,f),x=a+Et(.028,-.028,f)+.008*Math.sin(f*Math.PI);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.009+.004*Math.sin(f*Math.PI)):u.update((f,d)=>{const p=h+c*Et(-o,o,f),x=a-.008+.028*Math.sin(f*Math.PI);d.set(p,x,this.surfaceZ(p,x)+.028)},f=>.008+.003*Math.sin(f*Math.PI)),e.push({geo:u.mesh.geometry})}const l=hs(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"erect":e=[[.3,-.07],[.306,.04],[.292,.15],[.262,.27],[.216,.37],[.158,.445],[.096,.492],[.042,.516],[0,.528]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new Tt(0,e[0][1]),...e.map(([r,a])=>new Tt(r,a))],n=new Mr(new Fl(i).getSpacedPoints(20),26);if(t==="folded"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=qt(.06,.29,l),u=l-h*h*.14,f=c+h*.22;r.setXYZ(a,o,u,f)}n.computeVertexNormals()}else if(t==="floppy"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=qt(.06,-.54,l);r.setXYZ(a,o,l,c*.82+h*.13)}n.computeVertexNormals()}return n.setAttribute("rest",n.attributes.position.clone()),n}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new ui;const i=.38*Et(1,t,.55),n=[];for(const a of[-1,1])for(let o=0;o<3;o++){const l=new ds(8,4,this.whiskerMat,12),c=-.085-o*.048,h=a*i,u=this.surfaceZ(h,c)+.012,f=new E(h,c,u),d=new E(a*(i+.1*e),c-(.008+o*.006)*e,u-.03*e),p=new E(a*(i+.2*e),c-(.022+o*.016)*e,u-.09*e);l.update((x,m)=>{const g=1-x;m.set(g*g*f.x+2*g*x*d.x+x*x*p.x,g*g*f.y+2*g*x*d.y+x*x*p.y,g*g*f.z+2*g*x*d.z+x*x*p.z)},x=>.0042*(1-.35*x)),n.push({geo:l.mesh.geometry})}const r=hs(n);for(const a of n)a.geo.dispose();return r}applyContourGeometry(t){const e=t.contour??ml(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy,this.headMount.scale.setScalar(this.species==="dog"?la:1);const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3),this.species].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i,this.faceSnoutZ=this.species==="dog"?.13*this.dogTraits.muzzle:0;const n=this.faceSnoutZ,r=e.headWidth,a=e.jawSquareness,o=e.bodyChubbiness,l=e.faceShape==="fox",c=e.faceShape==="wide",h=e.faceShape==="oval",u=[[0,0],[.46*Et(1,o,.65),.006],[.6*o,.06],[.74*o,.19],[.8*o,.43],[.76*o,.67],[.68*o,.91],[.6*Et(o,r,.25),1.12],[.57*Et(o,r,.55)*(1+a*.06-(l?.08:0)),1.32],[.65*r*(l?.9:c?1.04:1)*(1+a*.05),1.5],[.61*r*(1+a*.08)*(h?.96:1),1.69],[.52*r*(1+a*.18)*(h?.95:1),1.87],[.34*r*(1+a*.38),1.948-a*.018+(h?.025:0)],[0,oa-a*.022+(h?.04:0)]],f=new ln((this.species==="dog"?u.map(([O,Q])=>{if(Q>=1.32)return[O*la,_n+(Q-_n)*la];const G=qt(.86,1.32,Q);return[O*G,Q]}):u).map(([O,Q])=>new E(O,Q,0)),!1,"centripetal");this.outlineSamplePts=f.getSpacedPoints(360);const d=f.getSpacedPoints(48).map(O=>new Tt(Math.max(0,O.x),O.y));d[0].x=0,d[d.length-1].x=0;const p=new Mr(d,56),x=p.attributes.position;for(let O=0;O<x.count;O++){let Q=x.getX(O);const G=x.getY(O);let H=x.getZ(O);if(a>.02){const J=qt(1.24,1.46,G)*(1-qt(1.9,1.97,G)),bt=a*J;if(bt>.005){const Ot=Math.hypot(Q,H);if(Ot>1e-5){const $=Math.abs(Q/Ot),pt=Math.abs(H/Ot),mt=Et(2,4.4,bt),Dt=1/Math.pow(Math.pow($,mt)+Math.pow(pt,mt),1/mt);Q*=Et(1,Dt,.85),H*=Et(1,Dt,.72)}}}x.setXYZ(O,Q,G,H*Us+this.dogHeadFwd(G))}p.computeVertexNormals(),p.setAttribute("rest",p.attributes.position.clone());const m=this.bodyGeo;this.bodyGeo=p,this.bodyMesh.geometry=p,m.dispose();const g=this.buildEarGeometry(e.earShape),y=this.earGeo;this.earGeo=g,this.earMountX=(e.earShape==="floppy"?.5*r+a*.05:.295*Et(1,r,.78)+a*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.1+a*.04:.255+a*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(h?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:e.earShape==="erect"?.12:.06)+e.earTilt,this.earBaseScale=e.earScale;const S=this.species==="dog"?e.earShape==="floppy"?.55:.66:1;this.species==="dog"&&e.earShape==="floppy"&&(this.earMountY-=.05,this.earBaseScale*=1.15);for(const O of this.ears)O.mesh.geometry=g,O.tilt=this.earBaseTilt,O.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale*S);y.dispose(),this.refreshNameplateAnchor();const _=e.eyeScale,w=e.eyeAspect;this.eyePatchRx=_a*Math.max(1,_*1.05),this.eyePatchRy=Ma*Math.max(1,_*w*1.05);const T=.105-e.eyeOffsetY*.085,v=e.blushScale;for(const O of this.eyes){const Q=O.s*.232*e.eyeSpacing,G=T;O.mat.uniforms.uTilt.value=O.s*(this.species==="dog"?-.02:-.09);const H=O.mesh.geometry;O.mesh.geometry=this.makeCurvedFacePatchGeo(Q,G,this.eyePatchRx,this.eyePatchRy,.024,20),H.dispose();const J=O.blush.geometry;O.blush.geometry=this.makeCurvedFacePatchGeo(Q+O.s*(.06*r),G-.155,.1*v,.056*v,.016,8),J.dispose();const bt=.132*_;O.closedArcTube.update(($,pt)=>{const mt=Q+Et(-bt,bt,$),Dt=G-.042*_*Math.sin($*Math.PI);pt.set(mt,Dt,this.surfaceZ(mt,Dt)+.028)},$=>.012+.005*Math.sin($*Math.PI)),O.squintSlitTube.update(($,pt)=>{const mt=Q+Et(-bt,bt,$),Dt=G-.012*_*Math.sin($*Math.PI)-O.s*($-.5)*.016*_;pt.set(mt,Dt,this.surfaceZ(mt,Dt)+.028)},$=>.011+.004*Math.sin($*Math.PI));const Ot=.128*_;O.happyArcTube.update(($,pt)=>{const mt=Q+Et(-Ot,Ot,$),Dt=G-.014+.05*_*Math.sin($*Math.PI);pt.set(mt,Dt,this.surfaceZ(mt,Dt)+.028)},$=>.012+.005*Math.sin($*Math.PI))}const M=-.042-e.noseOffsetY*.055;this.noseBaseY=M;const I=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),I.dispose(),this.noseMesh.position.set(0,M,this.surfaceZ(0,M)+.024+n);const D=this.species==="dog"?1.45:1;this.noseMesh.scale.set(D,D*.94,1);const N=-.092-e.mouthOffsetY*.048,U=Math.max(this.surfaceZ(0,N),this.surfaceZ(0,N-.06))+.03+n;this.yawnGroup.position.set(0,N,U),this.yowlGroup.position.set(0,N,U+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032+n),this.updateMouthTube(e.mouthShape,e.mouthScale,M,e.mouthOffsetY);const z=M-.034-e.mouthOffsetY*.048,P=this.species==="dog"&&this.dogTraits.tongue?Math.max(.6,this.dogTraits.muzzle):0;if(P>0){const O=this.surfaceZ(0,-.062)+.024+n;this.blepMesh.position.set(0,-.062-.082*.62,O-.012),this.blepMesh.scale.set(e.mouthScale*(1+P*1),e.mouthScale*(1+P*.9),1),this.blepMesh.rotation.x=-.28}else this.blepMesh.position.set(0,z,this.surfaceZ(0,z-.02)+.022+n),this.blepMesh.scale.setScalar(e.mouthScale),this.blepMesh.rotation.x=0;const q=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),q.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01&&this.species!=="dog";const K=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),K.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}dogHeadFwd(t){return this.species!=="dog"?0:Qc*qt(1.02,1.42,t)}surfaceZ(t,e){const i=_n+e;let n=Math.max(.05,this.radiusAtY(i));this.species==="dog"&&i>=1.32&&(n/=la);const r=Pt(t/n,-.985,.985),a=this.currentContour.jawSquareness;if(a>.02){const o=qt(1.24,1.46,i)*(1-qt(1.9,1.97,i)),l=a*o;if(l>.005){const c=Et(2,4.4,l),h=Math.pow(Math.max(0,1-Math.pow(Math.abs(r),c)),1/c);return n*Us*h}}return n*Us*Math.sqrt(Math.max(0,1-r*r))}makeCurvedFacePatchGeo(t,e,i,n,r,a=16){const o=new is(2,2,a,a),l=o.attributes.position;for(let c=0;c<l.count;c++){const h=l.getX(c),u=l.getY(c),f=t+h*i,d=e+u*n;l.setXYZ(c,f,d,this.surfaceZ(f,d)+r)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return qt(.14,1.75,t)**1.45}sinkWeight(t){return qt(.18,oa,t)}attachLocal(t,e){const i=this.spineWeight(t.y),n=1+this.bend.bellySwell*qt(1.3,.65,t.y)*qt(0,.25,t.y);return e.set(t.x*n+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*n+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){const t=this.stanceAmt*jc*this.locomotionStretchMul;this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll,this.species==="cat"?this.stanceAmt:0,this.stanceHeadDrop,this.species==="cat"?t:0,this.species==="cat"?t:Qc)}placeHeadAndCollar(){const t=this.spineWeight(_n),e=this.sinkWeight(_n),i=this.species==="dog",n=this.stanceHeadDrop,r=this.species==="cat"?this.stanceAmt*jc*this.locomotionStretchMul:0;if(this.headMount.position.set(this.bend.x*t+this.dogHeadOffX,_n*(1-this.bend.squash*e)+(i?this.dogHeadDrop+this.dogHeadOffY:0)-n,this.bend.z*t+this.dogHeadFwd(_n)+this.dogHeadOffZ+r),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw+this.dogHeadYaw,this.headRot.roll+this.dogHeadRoll,"YXZ"),!this.collarGroup.visible)return;const a=this.collarY-.18*Pt(this.headRot.pitch+.06,0,.45)-n*.55,o=this.radiusAtY(a)/Math.max(.05,this.collarR);this.collarGroup.scale.set(o,1,o);const l=this.spineWeight(a),c=(this.spineWeight(a+.01)-this.spineWeight(a-.01))/.02;this.collarGroup.position.set(this.bend.x*l,a*(1-this.bend.squash*this.sinkWeight(a)),this.bend.z*l+this.dogHeadFwd(a)+r*qt(1.14,1.44,a));const h=Pt(Math.atan(this.bend.z*c)*.45,-.16,.16),u=Pt(-Math.atan(this.bend.x*c)*.45,-.16,.16);this.collarGroup.rotation.set(h,0,u),this.bellGroup.rotation.set(-h,0,-u)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),n=Math.min(this.dprCap,window.devicePixelRatio||1),r=Math.abs(this.renderer.getPixelRatio()-n)>.001;r&&this.renderer.setPixelRatio(n),this.renderer.getSize(this.viewportSize),(r||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1),this.cssViewportH=i,this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.lastCamKey=""}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setDprCap(t){const e=Math.min(1.5,Math.max(.5,t));Math.abs(e-this.dprCap)<1e-4||(this.dprCap=e,this.resize())}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)this.quiet||n.map?.dispose(),n.dispose();else i&&(this.quiet||i.map?.dispose(),i.dispose())}),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),this.quiet?(this.ownName&&ha(this.ownName,!0),this.friendName&&ha(this.friendName,!0)):ox(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const u=t-this.directRafMs;u>=2.5&&u<=25&&(this.refreshMs=Math.min(1e3/60,u))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const u=Math.min(2.2,this.refreshMs*.35);if(t+u<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const n=performance.now(),r=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(r),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const a=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.elapsed<this.curiousUntil||this.fxList.some(u=>u.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||a||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const d=performance.now()-n,p=Math.max(8,Math.round(42-d-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},p);return}const u=1e3/(i?30:60),f=this.nextActiveFrameMs;this.nextActiveFrameMs=f>0&&t-f<u?f+u:t+u,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-n,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,h=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},h)};setCatSkin(t){this.currentSkin=t,this.applyContourGeometry(t);const e=$v(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue,e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const n=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,r=e.isDarkFur?"#0b0c10":e.lid;for(const a of this.eyes){const o=a.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=a.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;a.mat.uniforms.uEyeTop.value.set(o),a.mat.uniforms.uEyeBottom.value.set(l),a.mat.uniforms.uPupilCol.value.set(e.pupil),a.mat.uniforms.uLashCol.value.set(r),a.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,a.mat.uniforms.uPupilShape.value=n,a.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,a.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.currentSkin&&this.setCatSkin(this.currentSkin)}setCollar(t){this.collarId=t,t==="none"?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(nx[t]),this.placeHeadAndCollar())}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new Vt(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=this.shadowEnabled&&Pt(this.peekAmt,0,1)<.35))}setRenderScale(t){const e=Pt(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?18:28}}setPrivacyMode(t){this.privacyMode=t,t&&(this.paws.L.down=!1,this.paws.R.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector()),this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=Pt(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=Pt(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(t=!0){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),t&&this.species!=="dog"&&Ut.playHiss(),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45;const t=["curl","side","sprawl"];this.sleepPose=t[Math.floor(Math.random()*t.length)]??"curl",this.wakeRendering()}setSleepPose(t){this.sleepPose=t==="side"||t==="sprawl"?t:"curl",this.wakeRendering()}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.species!=="dog"?Ut.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1}):(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.25,rate:1.04+Math.random()*.05})),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.sleepPose="curl",this.endPropDemos(),this.wakeRendering()}endPropDemos(){this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.feedUntil=-100,this.feedItem="none",this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedGroup&&(this.feedGroup.visible=!1)}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,t==="yawn"&&Ut.playYawn(this.species),this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}setDogSit(t){this.dogSitTarget=Pt(t,0,1),this.wakeRendering()}triggerBarkDemo(t=1.4){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),Ut.playVoice(Ni("dog","angry")??"dog-angry-growl",{gain:.6,rate:.95+Math.random()*.1,onFallback:()=>Ut.playBark()}),this.wakeRendering())}triggerWagDemo(t=2.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ut.playBark()}),this.wakeRendering())}triggerTailRaise(t=2.8){this.species!=="dog"&&(this.tailRaiseUntil=Math.max(this.tailRaiseUntil,this.elapsed+t),this.wakeRendering())}triggerGreetDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.species==="dog"?(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.9),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.45,onFallback:()=>Ut.playBark()})):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),Ut.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1}),this.triggerTailRaise(t)),this.wakeRendering()}exitGreet(){this.species==="dog"?Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.42,onFallback:()=>Ut.playBark()}):Ut.playVoice(Ni("cat","happy")??"cat-happy-mew",{gain:.38,rate:.98+Math.random()*.06})}triggerSniffDemo(t=2.8){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogSniffUntil=Math.max(this.dogSniffUntil,this.elapsed+t),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ut.playBark()}),this.wakeRendering())}setDogBellyUp(t){this.dogBellyUpTarget=this.species==="dog"?Pt(t,0,1):0,this.wakeRendering()}triggerBellyUp(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=Math.max(this.dogBellyUpUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ut.playBark()}),this.wakeRendering())}triggerRoll(t=1.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogRollDur=Math.max(.5,t),this.dogRollStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogRollDur+.8),this.wakeRendering())}triggerTailChase(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogChaseDur=Math.max(.8,t),this.dogChaseStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogChaseDur),Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ut.playBark()}),this.wakeRendering())}triggerShake(t=.9){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogShakeDur=Math.max(.3,t),this.dogShakeStart=this.elapsed,this.wakeRendering())}triggerBathDemo(t,e){if(this.privacyMode)return;const i=t??this.nextBathStyle(),n=e??(i==="bubble"?6.5:6);this.resetStageProps(),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.dogSitTarget=0,this.bathKind=i,this.ensureBathProps(i),this.species==="dog"?this.setDogSit(.35):this.setProne(.55),this.species!=="dog"&&(Ut.setPurrIntensity(.6,"normal"),this.bathPurrActive=!0),this.bathPhase=this.elapsed,this.bathUntil=this.elapsed+n,this.bathAmt=0,this.bathDropAt=0,this.bathDropCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathGroup&&(this.bathGroup.visible=!0,this.bathGroup.position.y=-.15,this.bathGroup.scale.setScalar(.2)),this.nextIdleAct=this.elapsed+n+4,this.wakeRendering()}nextBathStyle(){return this.lastBathStyle=this.lastBathStyle==="basin"?"bubble":"basin",this.lastBathStyle}ensureBathProps(t){if(this.bathGroup||(this.bathGroup=new Ee,this.bathGroup.visible=!1,this.catRoot.add(this.bathGroup)),!this.bathTub){const{group:e,water:i}=tx({front:new Kt({color:"#dceae8",side:Bi}),back:new Kt({color:"#c4d9d6",side:Bi}),bottom:new Kt({color:"#f5faf8",side:Bi}),rim:new Kt({color:"#a8c5c2",side:Bi})});e.position.set(0,0,.08),this.bathTub=e,this.bathWater=i,this.bathGroup.add(e)}this.bathSponge||(this.bathSponge=ex(new Kt({color:"#f2d38a"}),new Kt({color:"#8fbf7a"})),this.bathSponge.visible=!1,this.bathGroup.add(this.bathSponge)),this.bathTowel||(this.bathTowel=ix(new Kt({color:"#dbe7f2"}),new Kt({color:"#ffffff"})),this.bathTowel.visible=!1,this.bathGroup.add(this.bathTowel)),this.bathRimFoam||(this.bathRimFoam=Kc({lowFx:this.lowFx,ringRadius:.86,ballRadius:.15,count:4}),this.bathGroup.add(this.bathRimFoam)),this.bathFoam||(this.bathFoam=Kc({lowFx:this.lowFx,ringRadius:.9,ballRadius:.18,count:8}),this.bathGroup.add(this.bathFoam)),this.bathRimFoam.visible=t==="basin",this.bathFoam.visible=t==="bubble",this.bathWater&&(this.bathWater.visible=t==="basin")}resetBathStage(){this.bathGroup&&(this.bathGroup.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathPhase=0,this.bathDropAt=0,this.bathDropCount=0,this.bathShakeFired=!1,this.bathSparkleFired=!1,this.bathSquint=0,this.bathPounce=0,this.bathPounceFired=!1,this.bathBubbleAt=0,this.bathBubbleCount=0,this.bathWaterSound=!1,this.bathTowelSound=!1,this.bathEndSound=!1,this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathPurrActive&&(Ut.setPurrIntensity(0),this.bathPurrActive=!1),this.setProne(0),this.setDogSit(0)}updateBathStage(t,e){if(this.bathUntil<0)return;const i=this.bathUntil-this.bathPhase,n=e-this.bathPhase,r=i>.001?Pt(n/i,0,1):1;if(r>=1){this.bathEndSound||(this.bathEndSound=!0,Ut.playYawn(this.species==="dog"?"dog":"cat")),this.bathPurrActive&&(Ut.setPurrIntensity(0),this.bathPurrActive=!1),this.bathGroup&&(this.bathGroup.visible=!1),this.bathSponge&&(this.bathSponge.visible=!1),this.bathTowel&&(this.bathTowel.visible=!1),this.bathUntil=-100,this.bathAmt=0,this.bathSquint=0,this.bathPounce=0,this.camPush=0,this.camLift=0,this.camShake=0,this.setProne(0),this.setDogSit(0);return}const a=r>=.1?1:qt(0,.1,r);if(this.bathAmt+=(a-this.bathAmt)*Zt(8,t),this.bathGroup&&(this.bathGroup.scale.setScalar(.2+.8*this.bathAmt),this.bathGroup.position.y=-.15*(1-this.bathAmt)),this.bathKind==="bubble"){const l=r>=.2&&r<.9?.6:0;if(this.bathSquint+=(l-this.bathSquint)*Zt(6,t),r>=.2&&r<.9&&e>=this.bathBubbleAt&&this.bathBubbleCount<(this.lowFx?4:8)){this.bathBubbleAt=e+.6,this.bathBubbleCount++,this.catRoot.updateMatrixWorld(!1);const h=Math.random()*Math.PI*2,u=.8+Math.random()*.12,f=new E(Math.cos(h)*u,.32+Math.random()*.35,Math.sin(h)*u).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("bubble",f,new E(0,.35,0),.14+Math.random()*.08,1.6)}this.species==="dog"&&r>=.18&&!this.bathPounceFired&&(this.bathPounceFired=!0,this.bathPounce=1,this.lowFx||(this.camShake=.006)),this.bathPounce=Math.max(0,this.bathPounce-t*3.5);const c=r>=.1&&r<.9?6:0;this.camLift+=(c-this.camLift)*Zt(6,t)}else this.bathSquint=0,this.bathPounce=0;if(this.bathKind==="basin"&&r>=.22&&r<.55){if(this.bathWaterSound||(this.bathWaterSound=!0,Ut.playSoftLand(.5,this.species)),!this.lowFx&&this.bathSponge){const c=(r-.22)/.33*2%1;this.bathSponge.visible=!0,this.bathSponge.position.set(0,1.02,.3-.6*c),this.bathSponge.rotation.z=Math.sin(c*Math.PI)*.35}if(this.bathDropCount<(this.lowFx?2:999)&&e>=this.bathDropAt){this.bathDropAt=e+.16,this.bathDropCount++,this.catRoot.updateMatrixWorld(!1);const l=Math.random()<.5?-1:1,c=new E(l*(.12+Math.random()*.24),1.25+Math.random()*.2,-.05+Math.random()*.3).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sweat",c,new E(l*.05,-.45,.03),.12,.55)}}else this.bathSponge&&(this.bathSponge.visible=!1);if(r>=.55&&r<.7&&!this.bathShakeFired&&(this.bathShakeFired=!0,this.species==="dog"?this.triggerShake(.7):(this.sSquash.kick(.9),this.sYaw.kick(1.1)),this.lowFx||(this.camShake=.01)),this.camShake>0&&(this.camShake=Math.max(0,this.camShake-t*.06)),this.bathKind==="basin"&&r>=.7&&r<.88&&!this.lowFx){if(this.bathTowelSound||(this.bathTowelSound=!0,Ut.playTailFlick(!1,void 0,.4,this.species)),this.bathTowel){const c=(r-.7)/.18*2%1;this.bathTowel.visible=!0,this.bathTowel.position.set(0,1.05,.32-.64*c)}}else this.bathTowel&&(this.bathTowel.visible=!1);if(r>=.88&&!this.bathSparkleFired&&!this.lowFx){this.bathSparkleFired=!0,this.catRoot.updateMatrixWorld(!1);for(let l=0;l<3;l++){const c=new E(-.3+l*.3,.9,.2).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",c,new E(0,.2,0),.16,.7)}}const o=r<.1?.06:r>=.22&&r<.55?-.06:0;this.camPush+=(o-this.camPush)*Zt(6,t)}triggerScratchDemo(){this.startIdleVignette("scratch",3.8)}triggerEatFishDemo(t=5.2){this.startFeed("fish",t)}triggerDrinkDemo(t=4.4){this.startFeed("water",t)}triggerChewDemo(t=4.6){this.startFeed("bone",t)}triggerHuntDemo(t=6){this.startHunt("mouse",t)}triggerBallDemo(t=5.4){this.startHunt("ball",t)}startHunt(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.huntPropKind=t,this.ensureHuntProp(),this.huntUntil=this.elapsed+e,this.huntStartAt=this.elapsed,this.huntPounce=0,this.nextIdleAct=this.elapsed+e+3.4+Math.random()*3,this.wakeRendering())}setTravel(t){this.travelTarget=Pt(t,0,1),this.travelTarget>.001&&this.ensureTravelProp()}setOwnName(t){const e=(t??"").trim();if(e!==this.ownName){if(this.quiet&&this.ownName&&ha(this.ownName,!0),this.ownName=e,!e){this.ownNameplate&&(this.ownNameplate.visible=!1);return}this.ownNameplate||(this.ownNameplate=new lr(new Bs({transparent:!0,depthTest:!1})),this.ownNameplate.renderOrder=45,this.scene.add(this.ownNameplate)),this.applyNameplate(this.ownNameplate,e)}}setFriendName(t){const e=(t??"").trim();if(e!==this.friendName){if(this.quiet&&this.friendName&&ha(this.friendName,!0),this.friendName=e,!e){this.friendNameplate&&(this.friendNameplate.visible=!1);return}this.friendNameplate||(this.friendNameplate=new lr(new Bs({transparent:!0,depthTest:!1})),this.friendNameplate.renderOrder=45,this.scene.add(this.friendNameplate)),this.applyNameplate(this.friendNameplate,e)}}applyNameplate(t,e){const{tex:i,aspect:n}=lx(e,this.quiet),r=t.material;r.map=i,r.needsUpdate=!0,t.userData.nameAspect=n,t.scale.set(.2*n,.2,1),t.visible=!0}refreshNameplateAnchor(){this.earGeo.computeBoundingBox();const t=(this.earGeo.boundingBox?.max.y??0)*this.earBaseScale*1.04+this.earMountY;this.nameplateAnchorY=Math.max(.42,t)}nameplateWorldPerPx(t){const e=this.camera.getWorldDirection(this.tmpV2),i=Math.max(.25,this.tmpV1.copy(t).sub(this.camera.position).dot(e)),n=Math.tan(this.camera.fov*Math.PI/360);return 2*i*n/Math.max(1,this.cssViewportH)}placeNameplate(t,e){const i=this.nameplateWorldPerPx(e),n=typeof t.userData.nameAspect=="number"?t.userData.nameAspect:1,r=Jc*i;t.scale.set(r*n,r,1),this.camera.updateMatrixWorld();const a=this.tmpV3.setFromMatrixColumn(this.camera.matrixWorld,1).normalize();t.position.copy(e).addScaledVector(a,(sx+Jc/2)*i)}setFriendPresence(t,e=1,i=!1){if(this.friendTarget=Pt(t,0,1),this.friendSide=e<0?-1:1,this.friendTarget>.001&&this.ensureFriend(),this.friendEarL&&this.friendEarR){const n=i?1:0;this.friendEarL.rotation.z=-.35-n*1.05,this.friendEarR.rotation.z=.35+n*1.05,this.friendEarL.scale.set(.038,.052-n*.016,.03),this.friendEarR.scale.set(.038,.052-n*.016,.03)}}ensureFriend(){if(this.friendGroup)return;const t=new Ee,i=this.currentPalette?.fur??"#b0a89c",n=new Kt({color:i}),r=new Te(1,16,12),a=r.attributes.position;for(let g=0;g<a.count;g++){const y=a.getY(g),S=1-Math.max(0,y)*.32;a.setXYZ(g,a.getX(g)*S,y,a.getZ(g)*S)}r.computeVertexNormals();const o=new At(r,n);o.scale.set(.3,.34,.26),o.position.set(0,.34,0);const l=new Te(1,16,12);l.scale(1.16,.96,1);const c=new At(l,n);c.scale.setScalar(.225),c.position.set(0,.78,.02);const h=new Da(1,1,12);h.scale(.34,1,.2);const u=new At(h,n);u.position.set(-.105,.955,.01),u.scale.set(.038,.052,.03),u.rotation.z=-.35;const f=new At(h,n);f.position.set(.105,.955,.01),f.scale.set(.038,.052,.03),f.rotation.z=.35;const d=new Te(.0175,8,6),p=new Kt({color:"#20222a"}),x=new At(d,p);x.position.set(-.07,.8,.205);const m=new At(d,p);m.position.set(.07,.8,.205),t.add(o,c,u,f,x,m),t.visible=!1,this.scene.add(t),this.friendGroup=t,this.friendBody=o,this.friendHead=c,this.friendEarL=u,this.friendEarR=f}ensureTravelProp(){if(this.travelGroup)return;const t=new Ee,e=new Kt({color:"#c4683f"}),i=new Kt({color:"#5a3722"}),n=new ji(.15,.185,.075),r=new At(n,e),a=new Mn(.03,.0085,8,14,Math.PI),o=new At(a,i);o.position.set(0,.096,0);const l=new At(new ji(.151,.022,.077),i);l.position.set(0,.032,0);const c=new At(new ji(.151,.022,.077),i);c.position.set(0,-.032,0);const h=new Te(.017,10,8),u=new At(h,i);u.position.set(-.058,-.1,.02);const f=new At(h,i);f.position.set(.058,-.1,.02),t.add(r,o,l,c,u,f),t.position.set(0,-.235,this.surfaceZ(0,-.2)+.055),t.rotation.x=.18,t.visible=!1,this.headMount.add(t),this.travelGroup=t}ensureHuntProp(){if(this.huntGroup)return;const t=new Ee;t.visible=!1,this.catRoot.add(t),this.huntGroup=t;const e=new Ee,i=new Kt({color:"#9aa3ab"}),n=new Kt({color:"#e8b4b8"}),r=new Te(1,16,12);r.scale(1.55,.86,.92);const a=new At(r,i);a.scale.setScalar(.055);const o=new Te(1,10,8);o.scale(.86,1,.42);const l=new At(o,n);l.position.set(-.018,.052,.008),l.scale.setScalar(.03);const c=new At(o,n);c.position.set(.018,.052,.008),c.scale.setScalar(.03);const h=new Ei(.0045,.0022,.115,8);h.rotateZ(Math.PI/2);const u=new At(h,n);u.position.set(-.1,.012,0),u.rotation.y=.34;const f=new Te(.006,8,6),d=new Kt({color:"#2a2a2a"}),p=new At(f,d);p.position.set(.042,.012,.045),e.add(a,l,c,u,p),e.scale.setScalar(Oi),t.add(e),this.huntMouseMesh=e;const x=this.buildBallProp();x.scale.setScalar(Oi),t.add(x),this.huntBallMesh=x}buildBallProp(){const t=new Ee,e=new Te(.082,24,18),i=e.attributes.position,n=new Float32Array(i.count*3),r=new Vt("#e5533d"),a=new Vt("#f3e7cf"),o=new E(.32,.58,.75).normalize(),l=new E,c=new Vt;for(let p=0;p<i.count;p++){l.set(i.getX(p),i.getY(p),i.getZ(p)).normalize();const x=Math.sin(Math.atan2(l.x,l.z)*2+Math.PI/2)>0?r:a,m=.55+.45*Math.max(0,l.dot(o));c.copy(x).multiplyScalar(m),n[p*3]=c.r,n[p*3+1]=c.g,n[p*3+2]=c.b}e.setAttribute("color",new ai(n,3));const h=new At(e,new Kt({vertexColors:!0})),u=new Kt({color:"#f7f1e3"}),f=new Mn(.0825,.011,8,28),d=new At(f,u);return d.rotation.set(Math.PI/2,0,.42),t.add(h,d),t}triggerFeedDemo(t){if(this.privacyMode)return;const e=t??this.nextFeedStyle();this.resetStageProps(),this.feedStageActive=!0,this.startFeed(e,e==="can"?5:4.5)}nextFeedStyle(){return this.lastFeedStyle=this.lastFeedStyle==="fish"?"can":"fish",this.lastFeedStyle}setLowFx(t){this.lowFx=t,this.wakeRendering()}resetStageProps(){this.feedItem="none",this.feedUntil=-100,this.feedAmt=0,this.feedLickAmt=0,this.feedItemAmt=0,this.feedStageActive=!1,this.feedGroup&&(this.feedGroup.visible=!1),this.huntUntil=-100,this.huntAmt=0,this.huntPounce=0,this.huntGroup&&(this.huntGroup.visible=!1),this.camPush=0,this.camLift=0,this.camShake=0,this.feedPurrActive&&(Ut.setPurrIntensity(0),this.feedPurrActive=!1),this.resetBathStage()}startFeed(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.feedItem=t,this.ensureFeedProp(t),this.feedFishMesh&&(this.feedFishMesh.visible=t==="fish"),this.feedBowlMesh&&(this.feedBowlMesh.visible=t==="water"),this.feedBoneMesh&&(this.feedBoneMesh.visible=t==="bone"),this.feedPlateMesh&&(this.feedPlateMesh.visible=t==="fish"),this.feedFishMesh&&(this.feedFishMesh.position.y=xo),this.feedCanMesh&&(this.feedCanMesh.visible=t==="can"),this.feedCanLid&&(this.feedCanLid.visible=!0,this.feedCanLid.position.y=this.feedCanLidBaseY,this.feedCanLid.rotation.y=0,this.feedCanLid.material.opacity=1),this.feedSparkleAt=0,this.feedSparkleCount=0,this.feedLidSound=!1,this.feedChewAmt=0,this.feedFinishedFx=!1,this.feedStageActive&&this.species!=="dog"&&(Ut.setPurrIntensity(.5,"normal"),this.feedPurrActive=!0),this.feedUntil=this.elapsed+e,this.feedPhase=this.elapsed,this.nextIdleAct=this.elapsed+e+3.6+Math.random()*3,this.wakeRendering())}onFeedFinished(){if(this.feedPurrActive&&(Ut.setPurrIntensity(0),this.feedPurrActive=!1),!!this.feedStageActive&&(this.species==="dog"?(Ut.playSoftLand(.45,this.species),this.triggerWagDemo(1.2)):this.triggerGroomDemo(),!this.lowFx)){if(this.feedItem==="can"&&this.species==="dog"){this.catRoot.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.16-t*.12,.18*Oi,ks-.1).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("dust",e,new E(t===0?.06:-.06,.12,0),.18,.8)}}this.headMount.updateMatrixWorld(!1);for(let t=0;t<2;t++){const e=new E(.06+t*.02,.02,.24).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("sparkle",e,new E(.04,.18,.02),.16,.7)}}}updateCanLid(t){const e=this.feedCanLid;if(!e)return;const i=qt(.12,.2,t);if(i>.01&&!this.feedLidSound){this.feedLidSound=!0;const n=zs(this.species,"can-pop");n?Ut.playVoice(n,{gain:.5,onFallback:()=>Ut.playBoopSneezeSynth(.5)}):Ut.playBoopSneezeSynth(.5)}e.visible=i<1,e.position.y=this.feedCanLidBaseY+.25*i,e.rotation.y=Math.PI*i,e.material.opacity=1-i}spawnCanSparkle(t,e){if(this.lowFx||this.feedSparkleCount>=3||e<=.22||e>=.82||(this.feedSparkleAt===0&&(this.feedSparkleAt=t),t<this.feedSparkleAt))return;this.feedSparkleAt=t+.7,this.feedSparkleCount++,this.catRoot.updateMatrixWorld(!1);const i=new E(.02,.16*Oi,ks).applyMatrix4(this.catRoot.matrixWorld);this.spawnFx("sparkle",i,new E(0,.25,0),.14,1.2)}ensureFeedProp(t){if(this.feedGroup||(this.feedGroup=new Ee,this.feedGroup.visible=!1,this.catRoot.add(this.feedGroup)),t==="fish"&&!this.feedFishMesh){const e=new Te(1,18,12),i=e.attributes.position;for(let c=0;c<i.count;c++){const h=i.getX(c),u=i.getY(c),f=i.getZ(c);i.setXYZ(c,h*2.05,u*.62,f*(h>0?.72:.52))}e.computeVertexNormals();const n=new At(e,new Kt({color:"#c9cdd2"}));n.scale.setScalar(.115);const r=new Da(1,1,3);r.scale(.3,.24,.1);const a=new At(r,new Kt({color:"#9fa5ac"}));a.position.set(-.3,0,0),a.rotation.z=Math.PI/2;const o=new At(new Te(.045,8,6),new Kt({color:"#4a4f55"}));o.position.set(.9,.22,.58),n.add(o);const l=new At;l.add(n),l.add(a),l.position.set(.02,xo,ks),l.scale.setScalar(Oi),l.rotation.y=.22,this.feedFishMesh=l,this.feedGroup.add(l)}if(t==="fish"&&!this.feedPlateMesh){const e=Qv(new Kt({color:"#f4efe4"}),new Kt({color:"#c9d6d3"}));e.position.set(.02,0,ks),e.scale.setScalar(Oi),this.feedPlateMesh=e,this.feedGroup.add(e)}if(t==="can"&&!this.feedCanMesh){const{group:e,lid:i}=jv(new Kt({color:"#b9bcc2"}));e.position.set(.02,0,ks),e.scale.setScalar(Oi),this.feedCanMesh=e,this.feedCanLid=i,this.feedGroup.add(e)}if(t==="water"&&!this.feedBowlMesh){const e=new Ee,i=new Ei(.15,.116,.085,22,1,!0),n=new Kt({color:"#dce6e0",side:Bi}),r=new At(i,n);r.position.y=.0425;const a=new es(.116,22);a.rotateX(-Math.PI/2);const o=new At(a,n),l=new es(.132,22);l.rotateX(-Math.PI/2);const c=new Kt({color:"#8fd0e8",transparent:!0,opacity:.86}),h=new At(l,c);h.position.y=.068,e.add(r,o,h),e.position.set(.02,.006,ks),e.scale.setScalar(Oi),this.feedBowlMesh=e,this.feedGroup.add(e)}if(t==="bone"&&!this.feedBoneMesh){const e=new Ee,i=new Kt({color:"#efe6d0"}),n=new Kt({color:"#ddd2b8"}),r=new Ei(.026,.026,.205,12);r.rotateZ(Math.PI/2);const a=new At(r,i);e.add(a);const o=new Te(.04,12,10);for(const l of[-1,1])for(const c of[-1,1]){const h=new At(o,n);h.position.set(l*.102,c*.026,0),e.add(h)}e.position.set(.02,.075*Oi,ax),e.scale.setScalar(Oi),e.rotation.y=.22,e.rotation.z=.1,this.feedBoneMesh=e,this.feedGroup.add(e)}}setGait(t,e=1.6){this.gait.amt=Pt(t,0,1),this.gait.speed=Pt(e,0,6),this.gait.amt>.02&&this.asleep&&this.wake("gentle"),this.gait.amt<=.001&&(this.roamFacingTarget=0)}setLocomotionStretch(t){this.locomotionStretchOn=!!t,this.wakeRendering()}setIdlePacingEnabled(t){this.idlePacingEnabled=!!t,!t&&(this.idleAct=null,this.asleep=!1,this.dozeDoneThisIdle=!1,this.yawnDoneThisIdle=!1)}setRoamFacing(t){this.roamFacingTarget=Pt(t,-1,1)}setExitTurn(t){this.exitTurnTarget=Pt(t,0,1)}setProne(t){this.proneAmt=Pt(t,0,1)}setMuzzle(t){this.muzzleAmt=Pt(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=this.faceSnoutZ,e=.106,i=.09,n=.092,r=-.062,a=new Te(1,20,14),o=a.attributes.position;for(let h=0;h<o.count;h++){const u=o.getZ(h);u<0&&o.setZ(h,u*.55)}a.computeVertexNormals();const l=this.furSystem.createMaterial("PAW"),c=new At(a,l);c.renderOrder=10,c.position.set(0,r,this.surfaceZ(0,r)+.024+t-n),c.scale.set(e,i,n),this.muzzleMesh=c,this.headMount.add(c)}setSpecies(t){if(Ut.setSpecies(t),this.species===t)return;this.species=t,this.furSystem.uniforms.uDogMask.value=t==="dog"?1:0,this.furSystem.uniforms.uDogBrow.value=t==="dog"?this.dogTraits.browMask:0,this.dogSitTarget=0,this.dogSitAmt=0,this.dogBarkUntil=-100,this.dogWagUntil=-100,this.dogSniffUntil=-100,this.dogBellyUpTarget=0,this.dogBellyUpAmt=0,this.dogBellyUpUntil=-100,this.dogRollStart=-100,this.dogChaseStart=-100,this.dogShakeStart=-100,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogBodyGroup||this.buildDogBody(),this.dogBodyGroup&&(this.dogBodyGroup.visible=t==="dog");const e=this.dogHitMeshes;for(const i of e){const n=this.petMeshes.indexOf(i);t==="dog"?n<0&&this.petMeshes.push(i):n>=0&&this.petMeshes.splice(n,1)}this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.wakeRendering()}setEyesFollowCursor(t){this.eyesFollowCursor=!!t,this.eyesFollowCursor||(this.cursorNdc.set(0,0),this.cursorActiveAt=-100),this.wakeRendering()}setPowerSave(t){this.powerSave=!!t,this.wakeRendering()}setEdgeFlickGap(t,e){const i=Math.max(.5,Number(t)||40),n=Math.max(i,Number(e)||90);this.edgeFlickGapMin=i,this.edgeFlickGapMax=n,this.edgeFlickAt=this.elapsed+i+Math.random()*(n-i),this.wakeRendering()}setShadowEnabled(t){this.shadowEnabled=!!t,this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&this.peekAmt<.35,this.wakeRendering()}buildCatQuadBody(){const i=new Ee;i.name="catQuadBody";const n=this.furSystem.createMaterial("QUADRUPED"),r=(y,S,_,w=[0,0,0,0],T)=>{const v=S.attributes.position.count;S.setAttribute("rest",S.attributes.position.clone());const M=new Float32Array(v),I=new Float32Array(v*4);for(let N=0;N<v;N++)M[N]=0,I[N*4]=w[0]??0,I[N*4+1]=w[1]??0,I[N*4+2]=w[2]??0,I[N*4+3]=w[3]??0;S.setAttribute("along",new ai(M,1)),S.setAttribute("quadPart",new ai(I,4));const D=new At(S,n);return D.position.set(_[0],_[1],_[2]),T&&D.scale.set(T[0],T[1],T[2]),D.frustumCulled=!1,y.add(D),this.catQuadHits.push(D),D},a=new Te(1,40,26);{const y=a.attributes.position,S=.52*.92,_=1*.92;for(let w=0;w<y.count;w++){const T=y.getX(w),v=y.getY(w),M=y.getZ(w),I=(M+1)*.5,D=Math.exp(-(((I-.78)/.3)**2)),N=Math.exp(-(((I-.16)/.28)**2)),z=Math.max(.95,.8+.2*Math.max(D,N*.98)),P=M<0?M*_:M*S;y.setX(w,T*z*.52*.96),y.setY(w,v*z*.44*.96+.94*.96),y.setZ(w,P)}y.needsUpdate=!0,a.computeVertexNormals()}this.catQuadTorso=r(i,a,[0,0,0]);const o=new Te(1,20,14),l=r(i,o,[0,1.38,.32],[0,0,0],[.15,.24,.26]);this.catQuadZFollow.push({obj:l,baseZ:.32,baseScaleZ:l.scale.z});const c=.155,h=(y,S)=>{const w=new Ee,T=S?.18:-.7*.92;w.position.set(y*(S?.235:.255),.864,T),i.add(w),this.catQuadZFollow.push({obj:w,baseZ:T});const v=.864*.92,M=new Ei(c*.86,c,v,12);M.translate(0,-v/2,0),r(w,M,[0,0,0],[1,0,0,0]);const I=new Te(1,14,10);r(w,I,[0,-.02,0],[1,0,0,0],[c*1.35,.22,c*1.4]);const D=new Te(1,14,10);r(w,D,[0,-v+.045,.03],[0,1,0,0],[c*1.28,.115,c*1.42]),this.catQuadLegs.push({pivot:w,side:y,front:S,baseY:.864})};for(const y of[-1,1])h(y,!0),h(y,!1);const u=new Ee,f=-.98*.92;u.position.set(0,.9*.96,f),i.add(u),this.catQuadZFollow.push({obj:u,baseZ:f});const d=[[0,.02,-.02,.09],[0,.16,-.2,.086],[0,.34,-.36,.078],[0,.54,-.4,.07],[0,.72,-.34,.062],[0,.84,-.22,.052]],p=new ln(d.map(([y,S,_])=>new E(y,S,_))),x=d.map(y=>y[3]),m=y=>{const S=y*(x.length-1),_=Math.min(x.length-2,Math.floor(S));return Et(x[_],x[_+1],S-_)},g=16;for(let y=0;y<g;y++){const S=y/(g-1),_=p.getPoint(S),w=m(S),T=new Te(1,12,9),v=r(u,T,[_.x,_.y,_.z],[0,0,1,S],[w*1.05,w*.98,w*1.05]),M=T.attributes.position.count,I=T.attributes.quadPart,D=T.attributes.along;for(let N=0;N<M;N++)I.setW(N,S),D.setX(N,S);I.needsUpdate=!0,D.needsUpdate=!0,v.renderOrder=1}this.catQuadTailPivot=u,i.visible=!1,this.catRoot.add(i),this.catQuadGroup=i}buildDogBody(){const t=this.dogTraits,e=t.bodyLength,i=t.bodyHeight,n=new Ee;n.name="dogBody";const r=this.furSystem.createMaterial("QUADRUPED"),a=(w,T,v,M=[0,0,0,0],I)=>{const D=T.attributes.position.count;T.setAttribute("rest",T.attributes.position.clone());const N=new Float32Array(D),U=new Float32Array(D*4);for(let P=0;P<D;P++)N[P]=0,U[P*4]=M[0]??0,U[P*4+1]=M[1]??0,U[P*4+2]=M[2]??0,U[P*4+3]=M[3]??0;T.setAttribute("along",new ai(N,1)),T.setAttribute("quadPart",new ai(U,4));const z=new At(T,r);return z.position.set(v[0],v[1],v[2]),I&&z.scale.set(I[0],I[1],I[2]),z.frustumCulled=!1,w.add(z),this.dogHitMeshes.push(z),z},o=new Te(1,44,28);{const w=o.attributes.position,T=.5*e,v=1.02*e;for(let M=0;M<w.count;M++){const I=w.getX(M),D=w.getY(M),N=w.getZ(M),U=(N+1)*.5,z=Math.exp(-(((U-.8)/.3)**2)),P=Math.exp(-(((U-.14)/.26)**2)),K=Math.max(.9,.8+.2*Math.max(z,P*.94)),O=N<0?N*v:N*T;w.setX(M,I*K*.45*i),w.setY(M,D*K*.37*i+.97*i),w.setZ(M,O)}w.needsUpdate=!0,o.computeVertexNormals()}a(n,o,[0,0,0]);const l=new Te(1,22,16);a(n,l,[0,1.4,.36],[0,0,0],[.16,.24,.36]);const c=.145/Math.sqrt(t.legLength),h=(w,T)=>{const v=.95*i,M=new Ee;M.position.set(w*(T?.225:.245),v,T?.27:-.72*e),n.add(M);const I=v*.97*t.legLength,D=new Ei(c*.8,c,I,12);D.translate(0,-I/2,0);const N=a(M,D,[0,0,0],[1,0,0,0]),U=new Te(1,16,12);a(M,U,[0,-.05,0],[1,0,0,0],[c*1.55,.3,c*1.6]);const z=new Te(1,16,12),P=a(M,z,[0,-I+.05,.045],[0,1,0,0],[c*1.34,.135,c*1.5]);this.dogLegs.push({pivot:M,shin:N,paw:P,side:w,front:T,baseY:v})};for(const w of[-1,1])h(w,!0),h(w,!1);const u=new Ee,f=-1*e;u.position.set(0,1*i,f),n.add(u);const d=[[0,.02,.02,.105],[0,.14,-.1,.125],[0,.34,-.16,.14],[0,.52,-.1,.13],[0,.62,.06,.11],[0,.58,.2,.085]],p=[[0,-.02,-.02,.1],[0,-.14,-.16,.12],[0,-.34,-.26,.13],[0,-.54,-.24,.115],[0,-.7,-.12,.09]],x=t.tailLength>0?t.tailLength:th,m=(t.tailStyle==="curl"?d:p).map(([w,T,v,M])=>[w,T*x,v*x,M]),g=new ln(m.map(([w,T,v])=>new E(w,T,v))),y=m.map(w=>w[3]),S=w=>{const T=w*(y.length-1),v=Math.min(y.length-2,Math.floor(T));return Et(y[v],y[v+1],T-v)},_=t.tailStyle==="curl"?20:16;for(let w=0;w<_;w++){const T=w/(_-1),v=g.getPoint(T),M=S(T)*(.9+.32*t.tailFluff),I=new Te(1,14,10),D=a(u,I,[v.x,v.y,v.z],[0,0,1,T],[M*1.12,M*.96,M*(1.12+.22*t.tailFluff)]),N=I.attributes.position.count,U=I.attributes.quadPart,z=I.attributes.along;for(let P=0;P<N;P++)U.setW(P,T),z.setX(P,T);U.needsUpdate=!0,z.needsUpdate=!0,D.renderOrder=1}this.dogTailPivot=u,n.visible=!1,this.catRoot.add(n),this.dogBodyGroup=n}rebuildDogBody(){if(this.dogBodyGroup){for(const e of this.dogHitMeshes){const i=this.petMeshes.indexOf(e);i>=0&&this.petMeshes.splice(i,1)}this.dogHitMeshes.length=0,this.dogBodyGroup.traverse(e=>{const i=e;i.isMesh&&i.geometry&&i.geometry.dispose()}),this.catRoot.remove(this.dogBodyGroup),this.dogBodyGroup=null,this.dogLegs=[],this.dogTailPivot=null}this.buildDogBody();const t=this.dogBodyGroup;if(t&&(t.visible=this.species==="dog"),this.species==="dog")for(const e of this.dogHitMeshes)this.petMeshes.indexOf(e)<0&&this.petMeshes.push(e)}setDogTraits(t){this.dogTraits={...t,muzzle:t.muzzle*eh},this.furSystem.uniforms.uDogBrow.value=this.species==="dog"?t.browMask:0,(this.species==="dog"||this.dogBodyGroup)&&this.rebuildDogBody(),this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.muzzleMesh&&(this.muzzleMesh.geometry.dispose(),this.muzzleMesh.removeFromParent(),this.muzzleMesh=null),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.wakeRendering()}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.edgeFlickAt=this.elapsed+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin),this.sPeek.kick(1.4)):(this.sSquash.kick(.95),Ut.playSoftLand(1,this.species)),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.species==="dog"?Ut.playVoice("dog-scared-whine",{gain:.45}):Ut.playVoice("cat-scared-mew",{gain:.45,rate:.95+Math.random()*.1}),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=Pt(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=Pt(t,-2.8,2.8),n=Pt(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,n,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const n=(o,l,c,h)=>{const u=Math.abs(o);if(u<.08)return{dir:l,opp:c,times:h,triggered:!1};const f=o>0?1:-1;if(l===0){const p=c+u;return p>=.8?{dir:f,opp:0,times:h,triggered:!1}:{dir:0,opp:p,times:h,triggered:!1}}if(f===l)return{dir:l,opp:Math.max(0,c-u*.5),times:h,triggered:!1};const d=c+u;if(d>=1.15){const p=h.length>0?h[h.length-1]:-100,x=h.filter(g=>i-g<=2.4);i-p>=.09&&x.push(i);const m=x.length>=3;return{dir:f,opp:0,times:m?x.slice(-2):x,triggered:m}}return{dir:l,opp:d,times:h,triggered:!1}},r=n(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=r.dir,this.scruffShakeXOpp=r.opp,this.scruffShakeXTimes=r.times;const a=n(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=a.dir,this.scruffShakeYOpp=a.opp,this.scruffShakeYTimes=a.times,(r.triggered||a.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,Ut.playDizzy(this.species)),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),Ut.playSoftLand(1,this.species);for(const t of[-1,1])this.spawnFx("dust",new E(this.homePos.x+t*.52,.1,this.homePos.z+.22),new E(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),this.species==="dog"?Ut.playVoice(Ni("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>Ut.playBark()}):Ut.playBoopSneeze(),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new ln(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new E(t.x,t.y+.14,t.z+.05),new E(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),this.species==="dog"?this.triggerBarkDemo(1.6):(Ut.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()}),this.triggerCrossDemo(!1))):this.species==="dog"?Ut.playVoice("dog-scared-whine",{gain:.35,rate:1.15}):Ut.playTailFlick(!1,void 0,1,this.species),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,n,r,a=r){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,h=1/0;for(let u=0;u<=o;u++){const f=u/o;t.getPoint(f,this.tmpV1),this.tmpV1.project(this.camera);const d=n.left+(this.tmpV1.x*.5+.5)*n.width,p=n.top+(-this.tmpV1.y*.5+.5)*n.height,x=Math.hypot(e-d,i-p);if(u===o&&x<=a)return!0;if(x<h&&(h=x),u>0){const m=d-l,g=p-c,y=m*m+g*g,S=y>1e-4?Pt(((e-l)*m+(i-c)*g)/y,0,1):0,_=Math.hypot(e-(l+m*S),i-(c+g*S));_<h&&(h=_)}l=d,c=p}return h<=r}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new Tt(n,r),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const a=this.raycaster.intersectObjects(this.petMeshes,!1);if(a.length===0)return null;if(this.species==="dog"&&this.dogTailPivot){let l=a[0].object;for(;l;){if(l===this.dogTailPivot)return"tail";l=l.parent}}this.headMount.updateMatrixWorld(!0);const o=a[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}hitTestRegionAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);if(i!=="body")return{zone:i,region:"upper"};const n=this.canvas.getBoundingClientRect();if(n.width<4||n.height<4)return{zone:i,region:"upper"};const r=(t-n.left)/n.width*2-1,a=-((e-n.top)/n.height*2-1);this.raycaster.setFromCamera(new Tt(r,a),this.camera);const o=this.raycaster.intersectObjects(this.petMeshes,!1),l=this.species==="dog"&&this.dogBodyGroup?this.dogBodyGroup:this.bodyMesh;this.torsoBox.setFromObject(l);const c=(this.torsoBox.min.y+this.torsoBox.max.y)/2,h=o.length>0?o[0].point.y:c;return{zone:i,region:h<c?"lower":"upper"}}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=Pt(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new E(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),n=new E(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),r=new E(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),a=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(r)},{zone:"nose",...e(i)},{zone:"chin",...e(n)},{zone:"tail",...e(a)}]}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),n=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<n)return;this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,this.wake("abrupt");const r=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&r>0&&r<=.14){const a=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);a>.0015&&a<.45&&this.pointerSamples.push({t:this.elapsed,dist:a})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,n){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const r=t-this.petStrokePrevX,a=e-this.petStrokePrevY,o=Math.hypot(r,a);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>n)return this.petStrokeCount>=1;const l=r/o,c=a/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){if(this.peekEdge!=="none"){const a=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=!1,this.peekHoveredNow=!1,!this.powerSave&&a>.0015&&(this.cursorNdc.set(Pt(t*2-1,-1.6,1.6),Pt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering());return}const n=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const r=this.peekEdge!=="none"&&i;r!==this.peekHoveredNow&&(this.peekHoveredNow=r,this.wakeRendering()),n>.0015&&(this.cursorNdc.set(Pt(t*2-1,-1.6,1.6),Pt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&this.elapsed>=this.boopUntil&&n>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Pt(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onPointerMove(t,e,i,n){const r=this.canvas.getBoundingClientRect();if(r.width<4||r.height<4)return!1;const a=(t-r.left)/r.width,o=(e-r.top)/r.height;this.cursorNdc.set(a*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,h=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&h>0&&h<=.14){const d=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);d>.0015&&d<.45&&this.pointerSamples.push({t:this.elapsed,dist:d})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.paws.L.lastActive=this.elapsed);let u=!1,f=!1;if(this.peekHoveredNow=!1,i&&n&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,r,28,32)&&(u=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const d=this.raycaster.intersectObjects(this.petMeshes,!1);if(d.length>0&&(this.peekAmt>.35||d[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const p=d[0].point.clone();this.headMount.worldToLocal(p),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(p.x)<.36&&p.y<=-.16&&p.y>-.52&&p.z>.04?(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||d[0].point.y>=1.15)&&(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Pt(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return f||this.resetPetRub(),u}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.idleAct?.kind==="scratch"?"后腿抓痒 🐾":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle,sleepPose:this.sleepPose}}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,n=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1),this.sleepPose="curl"),t==="abrupt"&&n&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}spawnFx(t,e,i,n,r){const a=new Bs({map:_o(t),transparent:!0,depthTest:!1}),o=new lr(a);o.position.copy(e),o.scale.set(n,n,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:r,size:n,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new E(t.x,t.y+.08,t.z+.04),new E(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new E(t.x+e*.07,t.y+.05,t.z+.06),new E(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const n=this.tmpMat4.elements,r=n[0]-t*n[3];return Math.abs(r)<1e-6?this.camAnchor.x:((t*n[7]-n[4])*e+(t*n[11]-n[8])*i+(t*n[15]-n[12]))/r}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,n=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,r=i*(1-Pt(this.peekAmt,0,1)),a=n+this.camLift*Math.PI/180,o=this.species==="dog"?.34*Pt(this.dogTailLift/1.35,0,1):0,l=`${r.toFixed(4)}|${a.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}|${o.toFixed(3)}|${this.camPush.toFixed(3)}|${this.camShake.toFixed(4)}`;if(l!==this.lastCamKey){this.lastCamKey=l;const L=8.1,rt=1.56+o,xt=Math.tan(this.camera.fov*Math.PI/360),re=rt/(xt*Math.max(.55,this.camera.aspect)),oe=Math.max(L,re)/Math.max(.25,this.renderScale)*(1+this.camPush);this.camera.position.set(this.camAnchor.x+Math.sin(r)*Math.cos(a)*oe,this.camAnchor.y+Math.sin(a)*oe,this.camAnchor.z+Math.cos(r)*Math.cos(a)*oe),this.camShake>0&&(this.camera.position.x+=Math.sin(this.elapsed*61)*this.camShake,this.camera.position.y+=Math.cos(this.elapsed*47)*this.camShake),this.camera.lookAt(this.camAnchor),this.camera.view?.enabled&&this.camera.clearViewOffset()}this.strokes=this.strokes.filter(L=>e-L<1);const c=this.strokes.length;this.excite+=(Math.min(1,c/7.5)-this.excite)*Zt(7.5,t);const h=!this.privacyMode&&this.peekPreviewEdge!=="none",u=!this.privacyMode&&!h&&(this.isDragging||e<this.scruffDemoUntil),f=!this.privacyMode&&(h||this.peekEdge!=="none"&&!u),d=h?.9:f?1:0;this.peekAmt=Pt(this.sPeek.step(d,t),0,1.06);const p=Pt(this.peekAmt,0,1),x=f&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||h?1:0;this.peekHover=Pt(this.sPeekHover.step(x,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=Pt(this.sScruff.step(u?1:0,t),0,1.12);const m=Pt(this.scruffAmt,0,1),g=u?Pt(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=Pt(this.sScruffSwing.step(g,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const y=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((y?1:0)-this.dizzyAmt)*Zt(y?14:5.5,t),this.dizzyAmt<.004&&!y&&(this.dizzyAmt=0);const S=Pt(this.dizzyAmt,0,1);S>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+S*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const _=!this.privacyMode&&!u&&e<this.boopUntil,w=_?e-this.boopStartAt:-1;if(this.boopAmt+=((_?1:0)-this.boopAmt)*Zt(_?18:8,t),this.boopAmt<.004&&!_&&(this.boopAmt=0),this.boopCrossEye=_&&w>=0&&w<1.62?Math.sin(Math.min(1,w/.08)*(Math.PI*.5))*(1-Math.max(0,(w-1.18)/.44)):0,_&&w>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const L of[-1,0,1]){const rt=this.tmpFxPos.set(L*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",rt,new E(L*.45,-.1+Math.random()*.12,.42),.16-Math.abs(L)*.03,.38)}}this.boopShake=_&&w>=.42&&w<.84?Math.sin((w-.42)*44)*.2*(1-(w-.42)/.42):0;const T=!this.privacyMode&&!this.isCross&&!u&&!_&&e<this.chinUntil;if(this.chinAmt+=((T?1:0)-this.chinAmt)*Zt(10,t),this.chinAmt<.004&&!T&&(this.chinAmt=0),T&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const L=Math.random()<.5?-1:1,rt=this.tmpFxPos.set(L*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",rt,new E(L*.08,.44,.02),.22,1.45)}this.tailRecoil=Pt(this.sTailRecoil.step(0,t),0,1.2);const v=!this.privacyMode&&!this.isCross&&!u&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((v?1:0)-this.tailGlanceAmt)*Zt(12,t),this.tailGlanceAmt<.004&&!v&&(this.tailGlanceAmt=0);const M=!this.privacyMode&&!u&&!_&&!y?qv(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(M.open-this.tailYowlAmt)*Zt(38,t),this.tailYowlAmt<.004&&M.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(M.width-this.tailYowlWidth)*Zt(28,t);const I=this.embedded?20:28,D=e-this.lastInput,N=u||y||f||_||T||this.petting||this.gait.amt>.001||this.idleAct!==null&&["doze","yawn","stretch","groom","knead"].includes(this.idleAct.kind);this.idlePacingEnabled&&!this.asleep&&!this.privacyMode&&!N&&D>I&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const U=this.asleep&&!this.privacyMode&&!u&&!y?1:0;this.sleepAmt+=(U-this.sleepAmt)*Zt(U?1.5:6.5,t),this.sleepAmt<.002&&!U&&(this.sleepAmt=0);const z=e<this.tailRaiseUntil&&!this.privacyMode&&!u&&!this.isCross&&this.sleepAmt<.5?1:0;this.tailRaiseAmt+=(z-this.tailRaiseAmt)*Zt(z?9:4,t),this.tailRaiseAmt<.004&&z===0&&(this.tailRaiseAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Zt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const P=this.petting&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y;this.pointerSamples=this.pointerSamples.filter(L=>e-L.t<=.22);const q=this.pointerSamples.reduce((L,rt)=>L+rt.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y&&!T&&this.pointerSamples.length>=4&&q>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const O=!this.asleep&&!this.privacyMode&&!this.isCross&&!u&&!_&&!y&&e<this.curiousUntil,Q=Pt(this.sCurious.step(O?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!u?(c>8.5&&this.pokeAnnoy((c-8.5)*.055*t),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const G=Pt(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),this.peekEdge!=="none"&&!this.powerSave&&!this.idleAct&&e>=this.edgeFlickAt&&(this.idleAct={kind:"ear",t0:e,dur:.46,side:this.peekVisualEdge==="left"?-1:1},this.edgeFlickAt=e+this.edgeFlickGapMin+Math.random()*(this.edgeFlickGapMax-this.edgeFlickGapMin)),!this.idleAct&&!this.asleep&&!this.privacyMode&&!u&&!f&&!_&&!y&&!T&&!P&&!this.isCross&&!O){if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(this.idlePacingEnabled){const L=new Date().getHours(),rt=L>=23||L<5,xt=this.embedded?13.5:rt?16:20.5,re=this.embedded?10:rt?11.5:14.5;if(!this.dozeDoneThisIdle&&D>xt&&D<I-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&D>re&&D<xt)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&D>2.6){const oe=D>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],ue=oe[Math.floor(Math.random()*oe.length)],ke={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8,scratch:3.8};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:ue,t0:e,dur:ke[ue],side:Math.random()<.5?-1:1},this.nextIdleAct=e+ke[ue]+3.2+Math.random()*4.2,ue==="yawn"&&Ut.playYawn(this.species)}}}const H=this.idleAct,J=H?Pt((e-H.t0)/H.dur,0,1):0,bt=H?qt(0,.25,J)*(1-qt(.7,1,J)):0;let Ot=0,$=0,pt=0,mt=0,Dt=0,wt=0,Jt=0,Re=0,Rt=0,de=0,_e=0,ee=0,Ve=0,De=0,$e=0;if(H&&H.kind==="doze")if(J<.54){const L=J/.54,rt=L<.42?Math.sin(L/.42*Math.PI)*.45:qt(.38,1,L);Ot=Math.min(.86,.25+rt*.65),$=rt,$e=H.side*.14*rt}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const L=(J-.54)/.46;Ot=L>.72?Math.sin((L-.72)/.28*Math.PI)*.75:0,$=-.18*(1-qt(0,.35,L)),$e=-H.side*.12*Math.sin(Math.min(1,L/.55)*Math.PI)}else if(H&&H.kind==="yawn")pt=qt(.06,.34,J)*(1-qt(.68,.94,J)),J>.82&&J<.96&&($e=Math.sin((J-.82)*58)*.09*(1-(J-.82)/.14));else if(H&&H.kind==="stretch")mt=qt(.06,.28,J)*(1-qt(.74,.96,J));else if(H&&H.kind==="groom"){if(Dt=qt(0,.14,J)*(1-qt(.86,1,J)),J>=.12&&J<.44){const L=(J-.12)/.32*2,rt=Math.sin(L%1*Math.PI);wt=rt,Ve=.16*rt,De=H.side*.14}else if(J>=.44&&J<.84){const rt=(J-.44)/.4*2%1,xt=Math.sin(qt(.18,.78,rt)*Math.PI);H.side<0?Jt=xt:Re=xt,De=H.side*(-.12+Math.sin(rt*Math.PI)*.18)}else if(J>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const L of[0,1]){const rt=this.tmpFxPos.set(H.side*(.44+L*.14),.16-L*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",rt,new E(H.side*.12,.26,.04),.22-L*.04,.65)}}}else if(H&&H.kind==="knead")Rt=qt(0,.14,J)*(1-qt(.84,1,J)),this.kneadPhase+=t*4.4;else if(H&&H.kind==="scratch"){if(de=qt(0,.12,J)*(1-qt(.86,1,J)),de>.001&&(this.scratchPhase+=t*11.5),J>=.08&&J<.55){const L=Math.sin(Math.min(1,(J-.08)/.47)*Math.PI);H.side<0?_e=L:ee=L}else if(J>=.55&&J<.92){const L=Math.sin(Math.min(1,(J-.55)/.37)*Math.PI);H.side<0?ee=L:_e=L}}Ot=Math.max(Ot,this.bathSquint*.6),this.dozeLidClose+=(Ot-this.dozeLidClose)*Zt(12,t),this.dozeNod+=($-this.dozeNod)*Zt(9,t),this.yawnAmt+=(pt-this.yawnAmt)*Zt(12,t),this.stretchAmt+=(mt-this.stretchAmt)*Zt(8,t),this.groomAmt+=(Dt-this.groomAmt)*Zt(12,t),this.groomLickAmt+=(wt-this.groomLickAmt)*Zt(18,t),this.groomEarPressL+=(Jt-this.groomEarPressL)*Zt(16,t),this.groomEarPressR+=(Re-this.groomEarPressR)*Zt(16,t),this.kneadAmt+=(Rt-this.kneadAmt)*Zt(9,t),this.scratchAmt+=(de-this.scratchAmt)*Zt(10,t),this.scratchAmtL+=(_e-this.scratchAmtL)*Zt(14,t),this.scratchAmtR+=(ee-this.scratchAmtR)*Zt(14,t);let Ie=0,Ri=0,Ye=0,gi=0,di=0;if(this.feedItem!=="none"&&e<this.feedUntil+1.6){const L=this.feedUntil-this.feedPhase,rt=e-this.feedPhase,xt=L>.001?Pt(rt/L,0,1):1;if(Ie=qt(0,.12,xt)*(1-qt(.86,1,xt)),xt>.14&&xt<.84&&(Ri=1),xt>=.35&&xt<=.75&&(Ye=1),this.feedItem==="fish"&&(gi=-.08*qt(0,.12,xt)*(1-qt(.86,1,xt)),this.feedFishMesh)){const re=qt(.12,.18,xt)*(1-qt(.26,.36,xt));this.feedFishMesh.position.y=xo+re*.15*Oi}this.feedItem==="can"&&(di=5*qt(.12,.2,xt)*(1-qt(.86,1,xt)),this.updateCanLid(xt),this.spawnCanSparkle(e,xt)),this.camPush+=(gi-this.camPush)*Zt(8,t),this.camLift+=(di-this.camLift)*Zt(8,t),rt>L&&(Ie=Math.max(0,1-(rt-L)/1.6),Ri=0,Ye=0,this.feedFinishedFx||(this.feedFinishedFx=!0,this.onFeedFinished()),rt>L+1.6&&(this.feedItem="none",this.camPush=0,this.camLift=0,this.feedGroup&&(this.feedGroup.visible=!1)))}this.feedAmt+=(Ie-this.feedAmt)*Zt(7,t),this.feedLickAmt+=(Ri-this.feedLickAmt)*Zt(9,t),this.feedChewAmt+=(Ye-this.feedChewAmt)*Zt(9,t),this.feedItemAmt+=((this.feedItem!=="none"?1:0)-this.feedItemAmt)*Zt(8,t),this.feedGroup&&(this.feedGroup.visible=this.feedItemAmt>.004,this.feedGroup.scale.setScalar(Math.max(.001,this.feedItemAmt))),this.feedAmt>.001&&(this.feedLickPhase=(this.feedLickPhase+t*(this.feedItem==="bone"?5.2:9)*this.feedAmt)%(Math.PI*2)),this.updateBathStage(t,e);let ci=0;if(this.huntUntil>-100){const L=e-this.huntStartAt,rt=this.huntUntil-this.huntStartAt;L<=rt?ci=qt(0,.1,L/Math.max(.001,rt))*(1-qt(.88,1,L/Math.max(.001,rt))):(ci=Math.max(0,1-(L-rt)/1),L>rt+1&&(this.huntUntil=-100,this.huntGroup&&(this.huntGroup.visible=!1))),ci>.001&&(this.huntPhase+=t*2.4);const xt=this.huntPhase%Math.PI;this.huntPounce=Math.max(0,Math.sin(xt)**6)}else this.huntPounce=0;if(this.huntAmt+=(ci-this.huntAmt)*Zt(8,t),this.travelAmt+=(this.travelTarget-this.travelAmt)*Zt(8,t),this.friendAmt+=(this.friendTarget-this.friendAmt)*Zt(5,t),this.friendGroup&&(this.friendGroup.visible=this.friendAmt>.004,this.friendGroup.visible)){this.friendBounce+=t*1.8;const L=this.catRoot.position.x+this.friendSide*.86*this.friendAmt,rt=this.catRoot.position.z-.1;this.friendGroup.position.set(L,this.catRoot.position.y+Math.abs(Math.sin(this.friendBounce))*.018,rt),this.friendGroup.rotation.y=-this.friendSide*.42*this.friendAmt,this.friendGroup.scale.setScalar(Math.max(.001,this.friendAmt)),this.friendHead&&(this.friendHead.rotation.x=Math.sin(this.friendBounce*1.4)*.05*this.friendAmt)}if(this.travelGroup&&(this.travelGroup.visible=this.travelAmt>.004,this.travelGroup.scale.setScalar(Math.max(.001,this.travelAmt))),this.huntGroup&&this.huntMouseMesh){const L=this.huntPropKind==="ball",rt=L?1:.92,xt=Math.sin(this.huntPhase)*(L?.34:.4),re=L?.082*Oi+Math.abs(Math.cos(this.huntPhase))*.155:.055*.86*Oi+Math.abs(Math.cos(this.huntPhase))*.045;if(this.huntGroup.visible=this.huntAmt>.004,this.huntGroup.position.set(xt,re,rt),this.huntGroup.scale.setScalar(Math.max(.001,this.huntAmt)),this.huntMouseMesh.visible=this.huntPropKind==="mouse",this.huntMouseMesh.visible&&(this.huntMouseMesh.rotation.y=Math.cos(this.huntPhase)>0?.5:-.5),this.huntBallMesh&&(this.huntBallMesh.visible=this.huntPropKind==="ball",this.huntBallMesh.visible)){const oe=this.huntPhase*1.7;this.huntBallMesh.rotation.x=oe,this.huntBallMesh.rotation.z=oe*.35}}const B=(P||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!u&&!_;this.squintAmt+=((B?1:0)-this.squintAmt)*Zt(_?32:12,t),this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&p<.35;const ge=1-p,ae=this.gait.amt*ge;ae>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const Se=this.gait.phase,ct=this.proneAmt*ge;this.applyDogPose(t,Se,ae,ct),this.applyCatStance(t,Se,ae,ct);let We=0;m>.08?We=-this.scruffSwing*.19*m:f?We=0:this.kneadAmt>.05&&(We=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const $t=m>.1?-.04*m:f?0:Q*.07+this.stretchAmt*.16+this.kneadAmt*.06+(P?-.05:0),Qt=this.sleepPose==="side"?.26:this.sleepPose==="sprawl"?.3:.2,R=this.sleepPose==="side"?.15:this.sleepPose==="sprawl"?.2:.095,b=(this.sleepAmt*Qt+(P?.06:0)+this.dozeNod*.07-Q*.04-this.yawnAmt*.06-this.stretchAmt*.12-m*.07)*ge+(P?.025*p:0)+Math.sin(e*2)*.014*(this.powerSave&&this.peekEdge!=="none"?0:1);this.bend.x=this.sShift.step(We*ge,t)*ge,this.bend.z=this.sHunch.step($t*ge,t)*ge,this.bend.squash=this.sSquash.step(b,t),this.bend.bellySwell=(this.sleepAmt*R-m*.16-this.stretchAmt*.05)*ge,ae>.001&&(this.bend.x+=Math.sin(Se)*.05*ae,this.bend.squash+=Math.sin(Se*2)*.03*ae),ct>.001&&(this.bend.squash+=ct*.22,this.bend.bellySwell+=ct*.1);const Y=(this.sleepPose==="side"?.28:this.sleepPose==="sprawl"?-.1:0)*this.sleepAmt*ge;this.sleepRoll+=(Y-this.sleepRoll)*Zt(6,t),Math.abs(this.sleepRoll)<.001&&(this.sleepRoll=0);const at=Pt(m*this.scruffSwing*.21,-.38,.38)+this.sleepRoll,nt=this.homePos.x+Math.sin(at)*1.32,vt=this.homePos.y+m*.08+(1-Math.cos(at))*.55+Math.abs(this.sleepRoll)*.22,Mt=this.homePos.z,j=this.peekVisualEdge==="left"?-1:1,et=-j,gt=this.camAnchor.y+.08,F=this.homePos.z+.35;if(p>.004){this.camera.updateMatrixWorld(!1);const L=_n*this.catRoot.scale.y,rt=this.peekHover*.12,xt=this.frustumEdgeX(j,gt,F),re=j*1.28,ue=xt+et*(.34+rt)+Math.sin(re)*L,ke=gt-Math.cos(re)*L;this.catRoot.position.set(Et(nt,ue,p),Et(vt,ke,p),Et(Mt,F,p)),this.catRoot.rotation.z=Et(at,re,p),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(nt,vt,Mt),this.catRoot.rotation.z=at;const it=this.species==="dog";this.roamFacing+=(this.roamFacingTarget-this.roamFacing)*Zt(9,t),this.roamFacingTarget===0&&Math.abs(this.roamFacing)<.001&&(this.roamFacing=0);const tt=Math.PI/2,lt=this.roamFacing*tt*ge;this.exitTurn+=(this.exitTurnTarget-this.exitTurn)*Zt(12,t),this.exitTurnTarget===0&&this.exitTurn<.001&&(this.exitTurn=0);const dt=this.exitTurn*Math.PI,ut=this.species==="cat"?this.stanceAmt:0,Bt=ae*.75*(1-ut);this.catRoot.rotation.x=it?ct*-.06:ct*-1.42+Bt+Math.sin(Se*2)*.02*ae,this.catRoot.rotation.y=(it?0:ct*Math.PI)+lt+dt+(it?this.dogSitAmt*ih:0),(ae>.001||ct>.001)&&(this.catRoot.rotation.z+=Math.sin(Se)*.03*ae*(it?.4:1),it||(this.catRoot.position.y+=ae*.28*(1-ut)+ct*.52,this.catRoot.position.z+=ae*.05*(1-ut)-ct*.42),this.catRoot.updateMatrixWorld(!0));const jt=Pt(this.scruffSwing,-1.6,1.6);for(let L=0;L<this.hindPaws.length;L++){const rt=this.hindPaws[L],xt=Se+(L===0?Math.PI:0),re=Math.max(0,Math.sin(xt))*ae,oe=Math.cos(xt)*ae;rt.mesh.visible=p<.3&&!it&&ut<.35,rt.mesh.position.set(rt.baseX*(1-m*.28+ct*.3)+m*jt*.04+oe*.085,rt.baseY-m*.1+Math.abs(jt)*m*.015+re*.075,rt.baseZ+m*.05-ct*.28+oe*.055);const ue=L===0?this.scratchAmtL:this.scratchAmtR;if(ue>.001){const ke=Math.sin(this.scratchPhase)*.045*ue,li=-Math.sign(rt.baseX)*.26*ue;rt.mesh.position.x+=li+ke,rt.mesh.position.y+=.3*ue,rt.mesh.position.z+=.1*ue,rt.mesh.position.y+=ke*.5}rt.mesh.rotation.x=m*.45+re*.55-ue*1.15,rt.mesh.rotation.z=m*jt*.14+ue*.35*-Math.sign(rt.baseX)}const ot=Math.tanh(this.cursorNdc.x*1.45),It=Math.tanh(this.cursorNdc.y*1.35);let Wt=ot,yt=It;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const L=Pt((this.lastMouseNX-.5)*2,-1,1),rt=Pt((.5-this.lastMouseNY)*2,-1,1),xt=Math.tanh(L*1.15),re=Math.tanh(rt*(rt>0?.82:1.05)),oe=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),ue=this.cursorOverCat?1:1-qt(.38,.82,oe);Wt=Et(xt,ot,ue),yt=Et(re,It,ue)}const fe=e-this.cursorActiveAt<2.5;let pe=0,le=-.03,Ke=0,ei=0,ii=0;if(this.privacyMode)le=.09,Ke=.05;else if(this.asleep)this.sleepPose==="side"?(le=.14,Ke=.2):this.sleepPose==="sprawl"?(le=.24,Ke=-.06):(le=.16,Ke=.08,pe=-.1);else if(m>.15)le=-.08,Ke=-this.scruffSwing*.1*m,ei=Pt(this.scruffSwing*.45,-.75,.75),ii=.15;else if(this.chinAmt>.2)this.rub+=t*3.6,le=-.22*this.chinAmt,Ke=Math.sin(this.rub)*.11*this.chinAmt;else if(P)this.rub+=t*4.5,pe=this.petX*.16,le=-.1,Ke=Math.sin(this.rub)*.14;else if(this.peekEdge!=="none"&&this.eyesFollowCursor&&!this.powerSave){const L=this.peekVisualEdge==="left"?-1.28:1.28,rt=Math.cos(L),xt=Math.sin(L),re=this.peekVisualEdge==="left"?Wt<0?Wt*.3:Wt:Wt>0?Wt*.3:Wt;let oe=re*rt+yt*xt,ue=-re*xt+yt*rt;const ke=Math.hypot(oe,ue);ke>.5&&(oe=oe/ke*.5,ue=ue/ke*.5),ei=oe,ii=ue}else this.eyesFollowCursor&&fe&&O&&(pe=Wt*(.2+Q*.14),le=-.04-yt*.14,Ke=Wt*(.05+Q*.13),ei=Wt,ii=yt);if(H){if(H.kind==="tilt"&&(Ke+=H.side*.19*bt),H.kind==="look"&&(pe+=H.side*.22*bt,ei=Et(ei,H.side*.85,bt)),H.kind==="doze"&&(le+=this.dozeNod*.3,Ke+=$e,J>=.54)){const L=(J-.54)/.46;ei=Math.sin(Math.min(1,L/.65)*Math.PI*2)*.78,ii=.12}H.kind==="yawn"&&(le-=this.yawnAmt*.22,Ke+=$e),H.kind==="stretch"&&(le-=this.stretchAmt*.16),H.kind==="groom"&&(le+=Ve,Ke+=De),H.kind==="knead"&&(le+=.06*this.kneadAmt,Ke+=Math.sin(this.kneadPhase)*.08*this.kneadAmt),H.kind==="scratch"&&(pe+=(this.scratchAmtL-this.scratchAmtR)*.26,le+=.04*this.scratchAmt,Ke+=Math.sin(this.scratchPhase*.5)*.05*this.scratchAmt)}if(this.travelAmt>.001&&(le+=.12*this.travelAmt,ii-=.2*this.travelAmt),this.huntAmt>.001){const L=Math.sin(this.huntPhase);pe+=L*.3*this.huntAmt,le+=(.1+this.huntPounce*.16)*this.huntAmt,Ke+=L*.07*this.huntAmt,ei=Et(ei,Pt(L*1.25,-1,1),this.huntAmt),ii=Et(ii,-.32,this.huntAmt)}if(this.bathPounce>.001&&(le+=this.bathPounce*.28,ii-=this.bathPounce*.4),this.feedAmt>.001){const L=Math.sin(this.feedLickPhase)*.055*this.feedLickAmt*(this.feedItem==="bone"?.45:1);le+=this.feedAmt*.3+L,this.feedItem==="can"&&this.species==="dog"&&(le+=this.feedAmt*.1);const rt=Math.sin(this.feedLickPhase*.5);le+=rt*.03*this.feedChewAmt,Jt+=rt*.04*this.feedChewAmt,Re+=rt*.04*this.feedChewAmt,ii-=this.feedAmt*.55,ei*=1-this.feedAmt*.7}this.tailGlanceAmt>.05&&(pe=Et(pe,.3,this.tailGlanceAmt*.82),ei=Et(ei,.9,this.tailGlanceAmt*.85),ii=Et(ii,-.32,this.tailGlanceAmt*.6)),G>.05&&(pe=Et(pe,this.crossHuffDir*.2,G*.65),ei=Et(ei,this.crossHuffDir*.72,G*.65)),this.tailYowlAmt>.02&&(le-=this.tailYowlAmt*.1);const un=e-this.wakeAt,bi=un>=0&&un<.55?Math.sin(un*36)*.2*(1-un/.55):0,vi=S*(1-m*.55);vi>.01&&(Ke+=Math.sin(this.dizzyWobblePhase)*.2*vi,pe+=Math.cos(this.dizzyWobblePhase*.5)*.14*vi,le+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*vi);const Yi=this.dizzyUntil-e,rs=!u&&S>.12&&Yi>0&&Yi<.42?Math.sin((1-Yi/.42)*Math.PI*6)*.24*(Yi/.42):0;ct>.001&&(le+=ct*(this.species==="dog"?0:.95)),this.species==="dog"&&(le+=this.dogHeadPitch),this.species==="dog"&&this.dogSitAmt>.01&&(pe-=this.dogSitAmt*ih),this.headRot.pitch=this.sPitch.step(le,t),this.headRot.yaw=this.sYaw.step(pe,t),this.headRot.roll=this.sRoll.step(Ke,t)+bi+this.boopShake+rs,this.deformCatBody(),this.placeHeadAndCollar();const dn=Math.max(this.yawnAmt,this.tailYowlAmt);if(dn>.04){const L=Math.min(1,dn);if(this.tailYowlAmt>this.yawnAmt){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const re=(.48+.54*L)*this.tailYowlWidth,oe=.16+.86*L;this.yowlGroup.scale.set(re,oe,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*L,.14+.86*L,1);const xt=this.mouthEnabled&&dn<.09;this.mouthTube.mesh.visible=xt,this.blepMesh.visible=xt&&this.showRestTongue}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue;if(this.groomLickAmt>.08){this.lickTongueMesh.visible=!0;const L=this.surfaceZ(0,-.112)+.032,rt=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,L),this.lickTongueMesh.scale.set(.88*rt,1.08*rt,1)}else this.lickTongueMesh.visible=!1;this.noseMesh&&(this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014);const en=Pt(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(en>.015){this.headsetGroup.visible=!0;const L=Math.min(1,en),rt=(1-L)*.42,xt=Et(.84,1,L)+Math.max(0,en-1)*.14;this.headsetGroup.position.set(0,rt,0),this.headsetGroup.scale.setScalar(xt);const re=.5+.5*Math.sin(e*2.3+this.excite*2),oe=.88+.12*Math.sin(e*5.2)+this.excite*.16,ue=Pt(Et(.83,.24,re*.58)*oe,0,1),ke=Pt(Et(.96,.95,re*.58)*oe,0,1),li=Pt(Et(.24,.92,re*.58)*oe,0,1);this.headsetLedMat.color.setRGB(ue,ke,li);const _i=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*_i,.97*_i,.82*_i)}else this.headsetGroup.visible=!1;const fn=this.powerSave&&this.peekEdge!=="none",vs=fn?this.sGazeX.x:this.sGazeX.step(ei,t),pn=fn?this.sGazeY.x:this.sGazeY.step(ii,t),Js=.12*this.excite*(1-G)+.16*Q+.14*p*(.4+.6*this.peekHover)-(P?.15:0)-.56*G-.22*m-.28*S-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,wi=this.sEars.step(Js,t),Pn=H&&H.kind==="ear"?Math.sin(J*Math.PI*2)*.22:0,xs=this.currentContour.earShape==="floppy";for(const L of this.ears){const rt=H&&H.kind==="ear"&&H.side===L.s?Pn:0,xt=L.s<0?this.groomEarPressL:this.groomEarPressR,re=G*.56+m*.16+xt*.52;xs?(L.group.rotation.z=-L.s*(L.tilt-re*.25-wi*.24+rt*.75),L.group.rotation.x=-.02+G*.08+Q*.06,L.group.rotation.y=this.species==="dog"?-L.s*.5:0,L.group.position.set(L.s*(this.earMountX+G*.03),this.earMountY-G*.02-xt*.02,.15)):(L.group.rotation.z=-L.s*(L.tilt+re-wi*.28+rt),L.group.rotation.x=-.06-G*.14-this.yawnAmt*.16+Q*.1,L.group.position.set(L.s*(this.earMountX+G*.06+m*.02),this.earMountY-G*.045-xt*.035,-.015))}(O||u||_||y)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let qi=0;if(this.powerSave&&this.peekEdge!=="none")this.nextBlink=e+3;else if(e>=this.nextBlink){const L=e-this.nextBlink;L<.14?qi=Math.sin(L/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}H&&H.kind==="slowBlink"&&(qi=Math.max(qi,Math.sin(J*Math.PI)));const Qs=this.dozeLidClose,Vn=Math.min(1,this.yawnAmt*1.45),A=Math.min(1,this.stretchAmt*1.25),k=Math.min(.85,this.groomAmt*.95),Z=_||S>.05,V=this.sleepAmt>.45||this.privacyClose>.45,W=!V&&!Z&&(Vn>.48||A>.52||this.chinAmt>.36&&qi<.3),_t=!V&&!Z&&!W&&(this.squintAmt>.38||k>.48)&&qi<.3,Ft=!V&&!Z&&!W&&!_t&&qi>.58,St=!V&&!W&&!_t&&!Ft,Ct=this.currentContour.blushAlways?.38:0,zt=Math.max(Ct,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:P?.46:S>.15?.42*S:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(zt-this.blushMat.opacity)*Zt(8,t),this.blushMat.opacity<.004&&zt===0&&(this.blushMat.opacity=0);const ne=this.blushMat.opacity>.004,me=this.species==="dog",Nt=this.sleepAmt>.45&&this.gait.amt<.02,ce=this.idleAct===null&&this.feedAmt<.02&&this.huntAmt<.02&&this.gait.amt<.02;this.quiet||(this.privacyMode||u||y||this.peekEdge!=="none"?(Ut.setPurrIntensity(0),Ut.setLoopVoice(null,0)):me?(Ut.setPurrIntensity(0),Nt?Ut.setLoopVoice(aa("dog","sleep"),this.sleepAmt*.55):e<this.dogWagUntil&&e>=this.dogBarkUntil?Ut.setLoopVoice(aa("dog","happy"),.55):D>30&&ce?Ut.setLoopVoice(aa("dog","happy"),Math.min(.45,(D-30)/30*.45)):Ut.setLoopVoice(null,0)):(Ut.setLoopVoice(null,0),Nt?(Ut.setPurrIntensity(0),Ut.setLoopVoice(aa("cat","sleep"),this.sleepAmt*.5)):this.chinAmt>.25?Ut.setPurrIntensity(this.chinAmt,"chin"):P?Ut.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?Ut.setPurrIntensity(this.kneadAmt*.72,"knead"):D>30&&ce?Ut.setPurrIntensity(.4,"idle"):Ut.setPurrIntensity(0)));const qe=this.currentPalette,Ae=Math.max(Q,m*.75,this.boopCrossEye*.65),Pe=qe?.eyeCatchlight?1+Ae*.2:Math.min(1.16,Ae*1.25);for(const L of this.eyes)if(L.blush.visible=ne,L.mesh.visible=St,L.closedArc.visible=V||Ft,L.happyArc.visible=W,L.squintSlit.visible=_t,St){const rt=S>.05?0:Math.max(qi*.8,Qs*.86),xt=this.species==="dog",re=this.currentContour.eyeScale,oe=xt?1:this.currentContour.eyeAspect,ue=(xt?.15:.156)*re*(1+Q*.06+m*.09+S*.05),ke=Math.max(.018,(xt?.146:.136)*re*oe*(1+Q*.09+m*.13+S*.08)*(1-rt)),li=1-this.boopCrossEye*.26,_i=this.currentContour.pupilScale*re,Zi=this.currentContour.pupilShape;let Li,Di;if(Zi==="round"){const ft=(.076+Q*.036+m*.03+this.excite*.006)*_i*(1-G*.24)*li;Li=Pt(ft,.028,ue-.016),Di=Pt(ft,.028,ke-.008)}else if(Zi==="slit")Li=Pt((.03+Q*.048+m*.04+this.excite*.004)*_i*(1-G*.35)*li,.016,ue-.018),Di=Pt((.104+Q*.016+m*.018)*_i*oe*li,.036,ke-.006);else if(Zi==="dot"){const ft=(.04+Q*.018+m*.016)*_i*li;Li=Pt(ft,.018,ue-.018),Di=Pt(ft,.018,ke-.008)}else Li=Pt((.064+Q*.048+m*.036+this.excite*.008)*_i*(1-G*.32)*li,.026,ue-.018),Di=Pt((.094+Q*.02+m*.022)*_i*oe*(1-G*.08)*li,.034,ke-.008);const mn=Math.max(.02,ue-Li-.012),te=Math.max(.014,ke-Di-.008),Qe=Et(vs,-L.s*1,this.boopCrossEye),C=Et(pn,-.5,this.boopCrossEye),X=Pt(Qe*mn,-mn,mn),st=Pt(C*te,-te,te);L.mat.uniforms.uScale.value.set(ue/this.eyePatchRx,ke/this.eyePatchRy),L.mat.uniforms.uTilt.value=xt?L.s*-.01:L.s*-(.06*(1-m*.8)+this.currentContour.eyeTilt),L.mat.uniforms.uPupilCenter.value.set(X/ue,st/ke),L.mat.uniforms.uPupilRad.value.set(Li/ue,Di/ke),L.mat.uniforms.uCross.value=S>.2?0:Math.max(G,this.tailGlanceAmt*.42),L.mat.uniforms.uCurious.value=Math.max(Q,m*.55),L.mat.uniforms.uDizzy.value=S,L.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,L.mat.uniforms.uShineAmt.value=Pe}let ni=0,kt=0;if(G>.08){const L=this.thumpPhase;this.thumpPhase+=t*2.55;const rt=Math.floor(this.thumpPhase),xt=this.thumpPhase-rt,re=rt%4===3;re||(ni=xt<.58?qt(0,.58,xt):xt<.72?1-((xt-.58)/.14)**2:0),kt=Math.sin(this.thumpPhase*Math.PI*.5);const oe=rt+.72;!re&&this.isCross&&L<oe&&this.thumpPhase>=oe&&this.spawnSlamFx()}this.thumpLift+=(ni-this.thumpLift)*Zt(38,t),this.thumpLash+=(kt-this.thumpLash)*Zt(18,t);const si=Et(1,2.5,this.excite)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*si)%(Math.PI*200);const Me=(1-.7*this.sleepAmt)*(1+.42*Q)+(H&&H.kind==="tail"?1.35*bt:0),Ui=this.tmpTailAttached,oi=this.tmpTailLoose,ri=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let L=0;L<this.tailRestPts.length;L++){const rt=L/(this.tailRestPts.length-1),xt=this.tailCurve.points[L].lerpVectors(this.tailRestPts[L],this.tailSleepPts[L],this.sleepAmt);this.tailRaiseAmt>.01&&(ri.copy(this.tailHappyPts[L]),ri.x+=Math.sin(this.tailPhase*1.9+L*.7)*.025*rt*this.tailRaiseAmt,xt.lerp(ri,this.tailRaiseAmt)),this.stretchAmt>.01&&(ri.copy(this.tailStretchPts[L]),ri.x+=Math.sin(e*18)*.05*rt*this.stretchAmt,xt.lerp(ri,this.stretchAmt)),m>.01&&(ri.copy(this.tailScruffPts[L]),ri.x+=this.scruffSwing*.48*rt*m,xt.lerp(ri,m)),this.tailRecoil>.01&&xt.lerp(this.tailRecoilPts[L],Math.min(1,this.tailRecoil)),G>.01&&(ri.copy(this.tailThumpPts[L]),ri.y+=this.thumpLift*1.02*rt**1.4,ri.x-=this.thumpLift*.18*rt**2,ri.z+=this.thumpLash*.34*rt**1.5,xt.lerp(ri,G)),xt.x+=Math.sin(this.tailPhase*1.5+L*.68)*.045*rt*Me,xt.y+=Math.sin(this.tailPhase*1.25+L*.85)*.05*rt*rt*Me,this.attachLocal(xt,Ui),oi.copy(xt).add(this.catRoot.position),xt.lerpVectors(Ui,oi,qt(.1,.7,rt))}const ki=this.tailFluffy?1.38:1,Pi=p<.5&&this.species==="cat"&&this.stanceAmt<.35;this.tailLimb.fill.mesh.visible=Pi;for(const L of this.tailLimb.caps)L.visible=Pi;Pi&&this.tailLimb.update((L,rt)=>this.tailCurve.getPoint(L,rt),L=>Et(.068,.044,L)*ki*(1-.12*Math.sin(L*Math.PI))),this.headMount.updateMatrixWorld(!1);const Xt=qt(.05,.92,this.privacyClose)*ge,Je=(L,rt)=>{const xt=this.privacyClose>.05&&p<.25,re=!xt&&m>.14&&!this.privacyMode,oe=!xt&&!re&&p>.22,ue=!xt&&!re&&!oe&&H!==null&&H.kind==="groom"&&(H.side<0&&rt||H.side>0&&!rt)&&this.groomAmt>.08,ke=!xt&&!re&&!oe&&this.stretchAmt>.1,li=!xt&&!re&&!oe&&this.kneadAmt>.1,_i=!xt&&!re&&!oe&&this.huntAmt>.1,Zi=!xt&&!re&&!oe&&!ue&&!ke&&!li&&!_i?1:0;L.tuckWeight+=(Zi-L.tuckWeight)*Zt(Zi?6.5:20,t);const Li=this.sleepPose==="sprawl"?this.sleepAmt:0,Di=this.sleepPose==="side"?this.sleepAmt:0;this.tmpPawLocal.set(L.side*(.24+Li*.12-Di*.05),.16-this.sleepAmt*.06+Di*.05,.54+Li*.06-Di*.05);const mn=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(xt){const te=this.currentContour.eyeSpacing,Qe=this.currentContour.eyeOffsetY,C=L.side*.236*te,X=.098-Qe*.085,st=this.surfaceZ(C,X)+.096,ft=0;this.tmpV1.set(C-L.side*ft*.35,X+ft,st+ft*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.lerp(this.tmpV1,Zt(20,t)),L.spring.x.copy(L.pos),L.spring.v.set(0,0,0),L.last.copy(L.pos);return}if(re){const te=jt*.045+Math.sin(e*5.2+L.side*.7)*.02,Qe=Math.abs(jt)*.016+Math.cos(e*4.6+L.side)*.012;this.tmpPawLocal.set(L.side*.31+te,.46-m*.06+Qe,.6);const C=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(C,t)),L.last.copy(L.pos);return}if(oe){const te=this.peekVisualEdge==="left"?L.side<0:L.side>0,Qe=Math.sin(e*2.4+(te?0:Math.PI))*.008,C=gt+(te?.64:-.55)+Qe,X=F+.34,st=this.frustumEdgeX(j,C,X);this.tmpV1.set(st+et*.055,C,X),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(ue&&H){const te=L.side;if(J<.44){const Qe=J>.12?Math.sin((J-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(te*.16,-.11+Qe*.06,.56)}else{const C=Math.min(1.999,(J-.44)/.4*2)%1;if(C<.35){const X=C/.35;this.tmpV1.set(te*Et(.16,.44,X),Et(-.1,.36,X),Et(.56,.38,X))}else{const X=(C-.35)/.65;this.tmpV1.set(te*Et(.44,.24,X),Et(.36,-.06,X),Et(.38,.56,X))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(ke){const te=this.stretchAmt;this.tmpV1.set(this.homePos.x+L.side*(.28+te*.26),.18+(1-te)*.06,this.homePos.z+.54+te*.62),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(li){const te=this.kneadPhase+(rt?0:Math.PI),Qe=Math.max(0,Math.sin(te)),C=Math.max(0,-Math.sin(te));this.tmpV1.set(this.homePos.x+L.side*.3,.19+Qe*.14-C*.03,this.homePos.z+.86),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(_i){const te=Math.sin(this.huntPhase)*(this.huntPropKind==="ball"?.34:.4),Qe=.94*this.catRoot.scale.x,C=this.huntPounce*(rt?te<0?1:.35:te>0?1:.35);this.tmpV1.set(te*this.huntAmt+L.side*.14,.16+C*.2,this.homePos.z+Qe-.2+C*.22),L.pos.copy(L.spring.step(this.tmpV1,t)),L.last.copy(L.pos);return}if(ae>.12){const te=Se+(rt?Math.PI:0),Qe=Math.max(0,Math.sin(te))*ae,C=Math.cos(te)*ae;this.tmpPawLocal.set(L.side*.28,.1+Qe*.12,.52+C*.16);const X=this.attachLocal(this.tmpPawLocal,this.tmpV1);L.pos.copy(L.spring.step(X,t)),L.last.copy(L.pos);return}L.pos.copy(L.spring.step(mn,t)),L.last.copy(L.pos)};Je(this.paws.L,!0),Je(this.paws.R,!1);const Fe=m*ge,Ne=this.species!=="dog"?this.stanceAmt<.35:p>.02;for(const L of this.arms){L.limb.fill.mesh.visible=Ne;for(const te of L.limb.caps)te.visible=Ne;L.paw.visible=Ne;const rt=L.s<0?this.paws.L:this.paws.R;this.attachLocal(L.shoulderLocal,L.shoulder),L.hand.copy(rt.pos);const xt=rt.tuckWeight,re=L.shoulder.distanceTo(L.hand),oe=(1-xt*.85)*(1-Fe*.86),ue=Et(.24,.06,Pt((re-.85)/.85,0,1))*(1-xt*.65)*(1-Fe*.85)*ge;if(this.tmpArmOff.set(L.s*Et(.14*oe,.2,Xt)*ge,((-.06-.05*Fe)*(1-Xt)-.04*Xt)*ge+ue*.32*(1-Xt),Et(Et(.18,.02,xt)*(1-Fe*.65)+.05*Fe,.14,Xt)*ge),L.c1.copy(L.shoulder).lerp(L.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(L.s*Et(.05*(1-xt)*(1-Fe*.85),.1,Xt)*ge,(ue*.85-.02*Fe)*(1-Xt)*ge-.07*Xt*ge,Et(Et(.12,.02,xt)*(1-Fe*.65)+.03*Fe,.06,Xt)*ge),L.c2.copy(L.shoulder).lerp(L.hand,.72).add(this.tmpArmOff),p>.004){const te=this.frustumEdgeX(j,L.hand.y,L.hand.z);this.tmpPeekC1.set(te+j*.34,L.hand.y,L.hand.z-.02),this.tmpPeekC2.set(te+j*.12,L.hand.y,L.hand.z),L.c1.lerp(this.tmpPeekC1,p),L.c2.lerp(this.tmpPeekC2,p)}const ke=L.hand.x+L.s*.015*Xt,li=L.hand.y-.055*Xt,_i=L.hand.z-.025*Xt;L.limb.update((te,Qe)=>{const C=1-te,X=C*C,st=te*te;Qe.set(X*C*L.shoulder.x+3*X*te*L.c1.x+3*C*st*L.c2.x+st*te*ke,X*C*L.shoulder.y+3*X*te*L.c1.y+3*C*st*L.c2.y+st*te*li,X*C*L.shoulder.z+3*X*te*L.c1.z+3*C*st*L.c2.z+st*te*_i)},te=>Et(.118,Et(.082,.094,p),qt(0,.88,te))*Et(1,.76,xt*(1-te*.4))*Et(1,.88,Fe*(1-te*.35))*Et(1,.96,p));const Zi=Et(1,.94,xt);L.paw.position.set(L.hand.x,L.hand.y-.01*ge*(1-Xt)+.028*Xt,L.hand.z+.014*ge*(1-Xt)+.024*Xt),L.paw.scale.set(Et(Et(Et(.126,.114,Fe),.102,p),.168,Xt)*Zi,Et(Et(Et(.08,.094,Fe),.142,p),.084,Xt)*Zi,Et(Et(.118,.112,Fe),.158,Xt)*Zi);const Li=Fe*.64,Di=Math.atan2(L.hand.x-L.c2.x,Math.max(.1,L.hand.z-L.c2.z))*.42*ge*(1-Fe*.65),mn=p>.01?j*Math.PI*.5*p:at*.72*Fe;Xt>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(Li,Di,mn)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-L.s*.14,Math.PI+L.s*.22)),L.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,Xt)):L.paw.rotation.set(Li,Di,mn)}this.updateScreenEffects(t,e,G,S)}applyCatStance(t,e,i,n){const r=this.species==="cat"&&i>.02&&n<.05?1:0;this.stanceAmt+=(r-this.stanceAmt)*Zt(r>this.stanceAmt?7:9,t),this.stanceAmt<.001&&(this.stanceAmt=0);const a=this.stanceAmt;this.stanceHeadDrop=this.species==="cat"?a*-.13:-.12;const o=this.locomotionStretchOn&&this.species==="cat"&&i>.02&&n<.05?1:0;this.locomotionStretchEnv+=(o-this.locomotionStretchEnv)*Zt(7,t),this.locomotionStretchEnv<.001&&(this.locomotionStretchEnv=0);const l=Math.sin(e);if(this.locomotionStretchMul=1+l*l*this.locomotionStretchEnv,!this.catQuadGroup){if(r===0)return;this.buildCatQuadBody()}const c=this.catQuadGroup;if(!c)return;const h=a>.002;if(c.visible=h,h){c.position.y=Et(-.16,0,a),c.scale.setScalar(Et(.94,1,a)),c.rotation.z=Math.sin(e)*.035*a;const f=this.locomotionStretchMul;this.catQuadTorso&&(this.catQuadTorso.scale.z=f);for(const p of this.catQuadZFollow)p.obj.position.z=p.baseZ*f,p.baseScaleZ!==void 0&&(p.obj.scale.z=p.baseScaleZ*f);const d=this.catQuadTailPivot;d&&(d.rotation.y=Math.sin(e*.5)*.22*a,d.rotation.x=Math.sin(e)*.06*a);for(const p of this.catQuadLegs){const x=e+(p.front&&p.side<0||!p.front&&p.side>0?0:Math.PI),m=Math.cos(x)*.62*a,g=Math.max(0,Math.sin(x))*.7*a;p.pivot.rotation.x=p.front?-m:m,p.pivot.position.y=p.baseY+g*.075}}const u=h;for(const f of this.catQuadHits){const d=this.petMeshes.indexOf(f);u?d<0&&this.petMeshes.push(f):d>=0&&this.petMeshes.splice(d,1)}}applyDogPose(t,e,i,n){if(this.species!=="dog"||!this.dogBodyGroup){this.dogSitAmt=0,this.dogBarkAmt=0,this.dogWagAmt=0,this.dogSniffAmt=0,this.dogHeadDrop=0,this.dogHeadPitch=0,this.dogBellyUpAmt=0,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogTailLift=0,this.bodyMesh.position.set(0,0,0),this.bodyMesh.rotation.set(0,0,0);return}const r=this.elapsed,a=r<this.dogBarkUntil?1:0;this.dogBarkAmt+=(a-this.dogBarkAmt)*Zt(a>this.dogBarkAmt?22:7,t);const o=r<this.dogWagUntil?1:0;this.dogWagAmt+=(o-this.dogWagAmt)*Zt(o>this.dogWagAmt?10:4,t);const l=r<this.dogSniffUntil?1:0;this.dogSniffAmt+=(l-this.dogSniffAmt)*Zt(l>this.dogSniffAmt?8:5,t),this.dogSitAmt+=(this.dogSitTarget-this.dogSitAmt)*Zt(6,t);const c=this.dogBarkAmt,h=this.dogWagAmt,u=this.dogSniffAmt,f=this.dogSitAmt,d=n,p=i,x=Pt((r-this.dogRollStart)/this.dogRollDur,0,1),m=Pt((r-this.dogChaseStart)/this.dogChaseDur,0,1),g=Pt((r-this.dogShakeStart)/this.dogShakeDur,0,1),y=x<1?Math.sin(x*Math.PI):0,S=m<1?Math.sin(m*Math.PI):0,_=g<1?Math.sin(g*Math.PI):0,w=r<this.dogBellyUpUntil?1:this.dogBellyUpTarget;this.dogBellyUpAmt+=(w-this.dogBellyUpAmt)*Zt(6,t);const T=this.dogBellyUpAmt,v=x<1?Math.PI*2*qt(0,1,x):0,M=m<1?Math.PI*4*qt(0,1,m):0,I=1.3*T-v,D=M+Math.sin(r*42)*.12*_,N=Pt(T+y,0,1);if(this.dogWagPhase+=t*(2+h*7.5+c*4+p*3+f*2.5),this.dogTailPivot){const Rt=.16+h*.55+c*.3+p*.3+f*.35,de=f*1.6,_e=f*.25;this.dogTailPivot.rotation.y=Math.sin(this.dogWagPhase)*Rt+de,this.dogTailPivot.rotation.z=Math.sin(this.dogWagPhase*.5)*.1*Rt+_e;const ee=this.dogTraits.tailStyle==="plume"?1.35*p:0;this.dogTailLift+=(ee-this.dogTailLift)*Zt(ee>this.dogTailLift?8:5,t),this.dogTailPivot.rotation.x=this.dogTailLift+f*.1}const U=.95*this.dogTraits.bodyHeight*.97*(1-this.dogTraits.legLength),z=d*.34+U,P=c*Math.abs(Math.sin(r*16))*.03+p*Math.abs(Math.sin(e*2))*.02,q=-.74*f,K=.95*this.dogTraits.bodyHeight,O=.27,Q=Math.cos(q),G=Math.sin(q),H=K-(K*Q-O*G),J=O-(K*G+O*Q),bt=.55*this.dogTraits.bodyHeight,Ot=Math.cos(I),$=Math.sin(I),pt=Math.cos(D),mt=Math.sin(D);this.dogBodyGroup.position.set(bt*$*pt,-z+P+H+bt*(1-Ot),J-bt*$*mt),this.dogBodyGroup.rotation.x=q-d*.1-c*.04*Math.sin(r*16),this.dogBodyGroup.rotation.y=D,this.dogBodyGroup.rotation.z=I,this.bodyMesh.position.set(bt*$*pt,bt-z+P-bt*Ot,-bt*$*mt),this.bodyMesh.rotation.set(0,D,I,"YXZ");const Dt=d*.5;for(const Rt of this.dogLegs){const de=e+(Rt.front&&Rt.side<0||!Rt.front&&Rt.side>0?0:Math.PI),_e=Math.cos(de)*.55*p,ee=Math.max(0,Math.sin(de))*.65*p;let Ve=Rt.front?-_e:_e;Ve+=Rt.front?-q-.4*d:.72*f-1.2*d,Ve+=.45*N+Math.sin(r*26+(Rt.front?0:Math.PI)+(Rt.side>0?.9:0))*.5*S,Rt.pivot.rotation.x=Ve;let De=1-.58*d;De*=1-.52*f*(Rt.front?0:1),De*=1-.35*N,Rt.pivot.scale.y=De,Rt.pivot.position.y=Rt.baseY-Dt+ee*.1*(1-d)+(Rt.front?0:.1*f),Rt.pivot.position.x=Rt.side*(Rt.front?.225:.245)*(1+d*.08)}const wt=-z+P-u*.06+c*.02;this.dogHeadDrop+=(wt-this.dogHeadDrop)*Zt(14,t);const Jt=-f*.1-d*.26-c*.22+u*.38;this.dogHeadPitch+=(Jt-this.dogHeadPitch)*Zt(12,t);const Re=bt-_n;this.dogHeadOffX=Re*$*pt,this.dogHeadOffY=Re*(1-Ot),this.dogHeadOffZ=-Re*$*mt,this.dogHeadYaw=D,this.dogHeadRoll=I}updateScreenEffects(t,e,i,n){if(i>.25){this.angerSprite.visible=!0;const r=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*r*qt(.25,.65,i))}else this.angerSprite.visible=!1;if(n>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const r=qt(.08,.35,n);for(let a=0;a<this.dizzyStars.length;a++){const o=this.dizzyStars[a],l=this.dizzyStarPhase+a*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const h=(.175+c*.065)*(.65+.35*r);o.scale.setScalar(h),o.material.opacity=r*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+a}}else for(const r of this.dizzyStars)r.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const r=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",r,new E(.08,.36,0),.22,2.3)}this.updateNameplates(),this.updateTransientFx(t,e)}updateNameplates(){const t=this.peekEdge!=="none"||this.privacyMode;if(this.ownNameplate&&(this.ownNameplate.visible=!t&&this.ownName.length>0,this.ownNameplate.visible)){this.headMount.updateWorldMatrix(!0,!1);const e=this.tmpFxPos.set(0,this.nameplateAnchorY,.02).applyMatrix4(this.headMount.matrixWorld);this.placeNameplate(this.ownNameplate,e),this.ownNameplate.material.opacity=1}if(this.friendNameplate){const e=this.friendGroup,i=e!==null&&e.visible&&this.friendAmt>.01;if(this.friendNameplate.visible=!t&&i&&this.friendName.length>0,this.friendNameplate.visible&&e){const n=this.friendAmt,r=this.tmpFxPos.set(e.position.x,e.position.y+rx*n,e.position.z);this.placeNameplate(this.friendNameplate,r),this.friendNameplate.material.opacity=Pt(n,0,1)}}}updateTransientFx(t,e){for(let i=this.fxList.length-1;i>=0;i--){const n=this.fxList[i],r=(e-n.t0)/n.dur;if(r>=1){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(n.sprite.position.addScaledVector(n.vel,t),n.kind==="z"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.2)*.08+r*.14;const a=n.size*(.65+.65*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=qt(0,.18,r)*(1-qt(.62,1,r))}else if(n.kind==="heart"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.8)*.09;const a=qt(0,.18,r),o=n.size*(.65+.45*a)*(1-r*.15);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a*(1-qt(.66,1,r))}else if(n.kind==="sparkle"){const a=Math.sin(r*Math.PI),o=n.size*(.45+.75*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a}else if(n.kind==="sneeze"){n.vel.multiplyScalar(1-Zt(3.5,t));const a=n.size*(.6+.8*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.9}else if(n.kind==="bang"){const a=n.size*(.55+.65*qt(0,.4,r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-qt(.35,1,r)}else if(n.kind==="clash"){const a=Math.sin(r*Math.PI),o=n.size*(.65+.55*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=Pt(a*1.4,0,1)}else if(n.kind==="sweat"){n.vel.y-=1.6*t;const a=n.size*(.7+.35*(1-r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-qt(.55,1,r)}else if(n.kind==="bubble"){n.sprite.position.x=n.baseX+Math.sin(r*3.2)*.05;const a=r>.8?1+(r-.8)*3:1,o=n.size*a;n.sprite.scale.set(o,o,1),n.sprite.material.opacity=r>.85?1-qt(.85,1,r):.85}else{n.vel.multiplyScalar(1-Zt(3.2,t));const a=n.size*(.8+.9*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.85}}}}const fx={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class sh{engine;canvas;species="cat";fleeTimer=null;constructor(t,e,i=!1){this.canvas=t,this.engine=new dx(t,{embedded:!0,quiet:i}),this.engine.setIdlePacingEnabled(!1),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1),this.engine.setDprCap(t?1:1.5),this.engine.setLowFx(t),this.engine.setPowerSave(t)}setTravel(t){this.engine.setTravel(t)}setFacing(t){this.engine.setRoamFacing(t)}setExitTurn(t){this.engine.setExitTurn(t)}setGait(t,e=1.6){this.engine.setGait(t,e)}wakeIfAsleep(){this.engine.getSleepStatus().asleep&&this.engine.triggerWakeDemo()}getSleepStatus(){return this.engine.getSleepStatus()}setFriend(t,e=1,i=!1){this.engine.setFriendPresence(t?1:0,e,i)}setOwnName(t){this.engine.setOwnName(t)}setFriendName(t){this.engine.setFriendName(t)}applySpecies(t,e=gl,i=vl){this.species=t,this.engine.setSpecies(t);const n=Gv[i],a={...t==="dog"?n:zv[e],...wu[t]},o=Bv(a);this.engine.setCatSkin(o),t==="dog"&&this.engine.setDogTraits(n.dog),this.engine.setMuzzle(t==="dog"?1:0)}setFpsCap(t){this.engine.setFpsCap(t)}setShadow(t){this.engine.setShadowEnabled(t)}setEyeTrack(t){this.engine.setEyesFollowCursor(t)}setTemperament(t){t==="gentle"?this.engine.setEdgeFlickGap(60,120):t==="lively"?this.engine.setEdgeFlickGap(20,50):this.engine.setEdgeFlickGap(40,90)}play(t){this.engine.setLocomotionStretch(t==="walk"||t==="run"),t!=="walk"&&t!=="run"&&t!=="lie"&&t!=="travel"&&(this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0)),t!=="hunt"&&t!=="ball"&&t!=="chew"&&t!=="eat"&&t!=="drink"&&this.engine.endPropDemos(),t!=="sit"&&this.engine.setDogSit(0);const e=this.species==="dog";switch(t){case"groom":e?this.engine.triggerWagDemo():this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerScratchDemo();return;case"eat":this.engine.triggerEatFishDemo();return;case"drink":this.engine.triggerDrinkDemo();return;case"hunt":e?this.engine.triggerBarkDemo():this.engine.triggerHuntDemo();return;case"ball":this.engine.triggerBallDemo();return;case"chew":this.engine.triggerChewDemo();return;case"stretch":this.engine.triggerStretchDemo();return;case"knead":e?this.engine.triggerSniffDemo():this.engine.triggerKneadDemo();return;case"bark":this.engine.triggerBarkDemo();return;case"wag":this.engine.triggerWagDemo();return;case"sniff":this.engine.triggerSniffDemo();return;case"bellyUp":e?this.engine.triggerBellyUp():this.engine.triggerWakeDemo();return;case"roll":e?this.engine.triggerRoll():this.engine.triggerWakeDemo();return;case"chase":e?this.engine.triggerTailChase():this.engine.triggerWakeDemo();return;case"shake":e?this.engine.triggerShake():this.engine.triggerWakeDemo();return;case"travel":this.engine.setTravel(1),this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"sit":this.engine.triggerWakeDemo(),e&&this.engine.setDogSit(1);return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){this.engine.setLocomotionStretch(!1),this.engine.setGait(0),this.engine.setProne(0);const e=this.species==="dog";switch(t){case"happy":e?this.engine.triggerWagDemo():this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":e?(this.engine.setDogSit(0),this.engine.triggerBarkDemo()):this.engine.triggerCrossDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:fx[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}hitTestRegion(t,e){return this.engine.hitTestRegionAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(t=1){this.species==="dog"?this.engine.triggerWagDemo(2*t):this.engine.applyRemotePet("head")}headTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerHappyDemo(1.8*t)}headDoubleTap(t=1){this.species==="dog"?this.engine.triggerBarkDemo(1.5*t):this.engine.triggerScruffDemo(2.2*t)}petChin(t=1){this.species==="dog"?this.engine.triggerSniffDemo(2.2*t):this.engine.applyRemotePet("chin")}bodyTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerGroomDemo()}bellyTap(t=1){this.species==="dog"?this.engine.triggerBellyUp(2.2*t):this.engine.triggerCrossDemo()}tailTap(t=1){this.species==="dog"?this.engine.triggerTailChase(2.2*t):this.engine.applyRemoteTap("tail")}bodyDoubleTap(t=1){this.species==="dog"?this.engine.triggerRoll(1.6*t):this.flee()}shake(){this.species==="dog"?this.engine.triggerShake():this.engine.triggerWakeDemo()}entranceGreet(){this.engine.triggerGreetDemo()}exitGreet(){this.engine.exitGreet()}feed(){this.engine.triggerFeedDemo()}bath(){this.engine.triggerBathDemo()}petStroke(){this.species==="dog"?this.engine.triggerWagDemo(1.6):this.engine.applyRemotePet("head")}flee(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.setLocomotionStretch(!1),this.engine.setProne(0),this.engine.setGait(1,3.4),this.fleeTimer=window.setTimeout(()=>{this.fleeTimer=null,this.engine.setGait(0),this.engine.triggerDizzyDemo(.8)},1200)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}resetIdlePose(){this.engine.setLocomotionStretch(!1),this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0),this.engine.setDogSit(0),this.engine.triggerWakeDemo()}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}const px=8e3;class mx{timer=null;disposed=!1;lastSnapshot={friends:[],onlineCount:0};listeners=new Set;collect;constructor(t){this.collect=t}subscribe(t){return this.listeners.add(t),t(this.lastSnapshot),()=>this.listeners.delete(t)}start(){this.timer!==null||this.disposed||(this.poll(),this.timer=window.setInterval(()=>{document.hidden||this.poll()},px))}stop(){this.disposed=!0,this.timer!==null&&(window.clearInterval(this.timer),this.timer=null),this.listeners.clear(),Sr("/PetPresence/Leave",{},{blockOnAuth:!1}).catch(()=>{})}async poll(){if(this.disposed)return;const t=this.collect();if(t)try{await Sr("/PetPresence/Report",t,{blockOnAuth:!1});const e=await Sa("/PetPresence/Friends",void 0,{blockOnAuth:!1});if(this.disposed)return;this.lastSnapshot=e;for(const i of this.listeners)i(e)}catch{}}get snapshot(){return this.lastSnapshot}}async function gx(s){await Sr("/PetSocial/Invite",{toHandle:s},{blockOnAuth:!1})}async function rh(s,t){await Sr("/PetSocial/Respond",{fromHandle:s,accept:t},{blockOnAuth:!1})}async function vx(){await Sr("/PetSocial/Stop",{},{blockOnAuth:!1})}async function xx(){return Sa("/PetSocial/Poll",void 0,{blockOnAuth:!1})}var yx=Vi("<div class=desk-pet-fallback role=img>🐾"),_x=Vi("<div class=desk-pet><canvas class=desk-pet-canvas>"),Mx=Vi("<div class=desk-pet-guest><canvas class=desk-pet-canvas>"),Sx=Vi("<div class=desk-pet-social-backdrop>"),bx=Vi("<div class=desk-pet-social-note>"),wx=Vi("<div class=desk-pet-social-list>"),Ax=Vi('<div class="desk-pet-social-note warn">'),Tx=Vi("<div class=desk-pet-social role=dialog><div class=desk-pet-social-head><span class=desk-pet-social-title></span><button type=button class=desk-pet-social-close>"),Ex=Vi('<div class=desk-pet-menu role=menu><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><div class=desk-pet-menu-sep role=separator></div><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class="desk-pet-menu-item danger"role=menuitem>'),Cx=Vi("<div class=desk-pet-social-empty>"),Rx=Vi("<div class=desk-pet-social-row><span class=desk-pet-social-dot aria-hidden=true></span><span class=desk-pet-social-name></span><span class=desk-pet-social-handle>#</span><span class=desk-pet-social-species></span><button type=button class=desk-pet-social-invite>"),Px=Vi("<span class=desk-pet-social-hint>"),Lx=Vi("<div class=desk-pet-invite role=dialog><div class=desk-pet-invite-head><div class=desk-pet-invite-text><span class=desk-pet-social-handle>#</span><span class=desk-pet-invite-countdown></span></div><button type=button class=desk-pet-social-close></button></div><div class=desk-pet-invite-actions><button type=button class=desk-pet-social-invite></button><button type=button class=desk-pet-social-close>"),Dx=Vi("<div class=desk-pet-playbar role=status><span class=desk-pet-playbar-text></span><button type=button class=desk-pet-social-invite></button><button type=button class=desk-pet-social-close>");const ah=300,Mo=6,oh=40,Ix=450,Fx=300,Nx=200,Ux=8e3,kx=1e3,lh=260,ch=300,Ox=42,Bx=130,zx=55,So=1.6,Gx=3.4,Hx=320,Vx=260,Wx=1600,Xx=1200,Yx=190,qx=200,Zx=45e3;function ur(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0}function hh(s){return{daze:s.idleDazeMinutes,bored:s.idleBoredMinutes,wander:s.idleWanderMinutes,sleep:s.idleSleepMinutes}}function uh(s){const t=Object.entries(s);let e=Math.random()*t.reduce((i,[,n])=>i+n,0);for(const[i,n]of t)if(e-=n,e<=0)return i;return t[t.length-1][0]}function dh(s,t){if(s.length===0)return t;const e=new Map(s.map(i=>[i.handle,i]));return t.map(i=>{const n=e.get(i.handle);return n&&n.name===i.name&&n.species===i.species?n:i})}function $x(s,t){const e={squint:1,happy:2,yawn:1};return s==="happy"?e.happy+=2:s==="bored"||s==="cry"?e.yawn+=2:s==="curious"&&(e.squint+=2),t==="gentle"?(e.squint+=2,e.yawn=Math.max(.2,e.yawn-.5)):t==="lively"&&(e.happy+=2,e.yawn=Math.max(.2,e.yawn-.5)),e}function Kx(s){return s==="gentle"?{cry:2,angry:.4,flee:.4}:s==="lively"?{cry:.4,angry:2,flee:2}:{cry:1,angry:1,flee:1}}function fh(s){return s==="gentle"?1.2:s==="lively"?.8:1}function Qx(s){let t,e,i,n=null,r=null,a=0,o=null,l=null,c="",h=null,u=null,f=null,d=null,p=null,x=null,m=!0,g="",y=s.settings.scale,S=s.settings.visible;function _(C){if(C.placed)return{x:C.x,y:C.y};const X=Math.round(lh*C.scale),st=Math.round(ch*C.scale);return{x:Math.max(0,window.innerWidth-X-C.x),y:Math.max(0,window.innerHeight-st-C.y)}}const[w,T]=je(_(s.settings)),[v,M]=je(!1),[I,D]=je(!1),[N,U]=je(!1),[z,P]=je(!1),[q,K]=je(null),[O,Q]=je(null),[G,H]=je(!1),[J,bt]=je(!1),[Ot,$]=je(!1),[pt,mt]=je(null),[Dt,wt]=je(!1),[Jt,Re]=je([]),[Rt,de]=je(null),[_e,ee]=je([]),[Ve,De]=je([]),[$e,Ie]=je(Date.now()),[Ri,Ye]=je(""),[gi,di]=je([]),[ci,B]=je([]),[ge,ae]=je(!1),[Se,ct]=je(""),[We,$t]=je("");let Qt=0,R=0,b=0,Y=0,at=!1,nt=0,vt=0,Mt=0,j=null,et=null,gt=null,F=!1,it=0,tt=null,lt=null,dt=0,ut=!1,Bt=1,jt=!0,ot=null,It=null,Wt=!1,yt=null,fe=!1,pe=null,le=null,Ke="",ei=0;function ii(){return{w:Math.round(lh*s.settings.scale),h:Math.round(ch*s.settings.scale)}}function un(C,X){const{w:st,h:ft}=ii(),ht=Math.max(0,window.innerWidth-st),Ht=Math.max(0,window.innerHeight-ft);return{x:Math.min(ht,Math.max(0,C)),y:Math.min(Ht,Math.max(0,X))}}function bi(C){s.onChange({...s.settings,...C})}function vi(){return Math.max(0,window.innerWidth-ii().w)}function Yi(){return Math.max(0,window.innerHeight-ii().h)}function rs(){const C=un(w().x,w().y);return x==="left"?{x:0,y:C.y}:x==="right"?{x:vi(),y:C.y}:C}function dn(C,X){return C>=X-.5?0:X}function en(C){Pn(),tt=C,h?.setGait(1,C.gaitSpeed),lt===null&&(ut=!1,dt=performance.now(),lt=requestAnimationFrame(fn))}function fn(C){lt=null;const X=tt;if(!X)return;const st=Math.min(.05,Math.max(0,(C-dt)/1e3));if(dt=C,C<X.pauseUntil){lt=requestAnimationFrame(fn);return}X.paused&&(X.paused=!1,h?.setGait(1,X.gaitSpeed));const ft=vi(),ht=Yi(),Ht=w(),Yt=X.targetX-Ht.x,be=X.targetY-Ht.y,xe=Math.hypot(Yt,be),ie=X.speed*st;if(xe<=Math.max(.5,ie)){T({x:Math.min(ft,Math.max(0,X.targetX)),y:Math.min(ht,Math.max(0,X.targetY))}),ut=!0,vs(X,C);return}const Oe=Math.min(ft,Math.max(0,Ht.x+Yt/xe*ie)),xi=Math.min(ht,Math.max(0,Ht.y+be/xe*ie));T({x:Oe,y:xi}),ut=!0,Math.abs(Yt)>.5&&h?.setFacing(Yt>0?1:-1),lt=requestAnimationFrame(fn)}function vs(C,X){const st=vi(),ft=Yi();h?.setGait(0),h?.setFacing(0),C.pauseUntil=X+Hx,C.paused=!0,C.kind==="roam"?(Bt=dn(C.targetX,st)===0?-1:1,C.targetX=Bt>0?st:0,C.targetY=Math.min(ft,Math.max(0,w().y))):jt?(jt=!1,C.targetX=dn(C.targetX,st),C.targetY=ft):(C.targetX=dn(C.targetX,st),C.targetY=ft),lt=requestAnimationFrame(fn)}function pn(C,X){if(C<=0){wi();return}if(x!==null)return;const st=vi(),ft=w();if(tt?.kind==="roam"){tt.speed=C,tt.gaitSpeed=X,tt.paused||h?.setGait(1,X);return}ft.x>=st-.5?Bt=-1:ft.x<=.5&&(Bt=1),en({kind:"roam",speed:C,gaitSpeed:X,targetX:Bt>0?st:0,targetY:ft.y,pauseUntil:0,paused:!1})}function Js(){if(x!==null)return;const C=vi(),X=w();jt=!0,en({kind:"travel",speed:zx,gaitSpeed:So,targetX:X.x<=C/2?C:0,targetY:Yi(),pauseUntil:0,paused:!1})}function wi(){lt!==null&&(cancelAnimationFrame(lt),lt=null);const C=tt;if(tt=null,C&&(h?.setGait(0),h?.setFacing(0),C.kind==="travel"&&h?.setTravel(0)),!ut)return;ut=!1;const X=w();bi({x:X.x,y:X.y})}function Pn(){ot!==null&&(cancelAnimationFrame(ot),ot=null)}function xs(C,X){wi(),Pn();const st=w(),ft=performance.now(),ht=Ht=>{const Yt=Math.min(1,(Ht-ft)/Vx),be=Yt*Yt*(3-2*Yt);if(T({x:st.x+(C-st.x)*be,y:st.y+(X-st.y)*be}),Yt>=1){ot=null;return}ot=requestAnimationFrame(ht)};ot=requestAnimationFrame(ht)}function qi(){if(!h)return;if(x!==null){u?.start();return}if(ur()){h.play("sit"),u?.start(),h.entranceGreet();return}const C=-Math.min(160,Math.max(70,w().y+40)),X=.62,st=performance.now();Wt=!0,bt(!0),K({scale:X,dy:C}),h.setGait(1,So);const ft=ht=>{if(It=null,!Wt)return;const Ht=Math.min(1,(ht-st)/Wx),Yt=Ht*Ht*(3-2*Ht);if(K({scale:X+(1-X)*Yt,dy:C*(1-Yt)}),Ht<1){It=requestAnimationFrame(ft);return}Qs()};It=requestAnimationFrame(ft)}function Qs(){Wt&&(Wt=!1,It!==null&&(cancelAnimationFrame(It),It=null),K(null),bt(!1),h?.setGait(0),h?.setFacing(0),u?.start(),h?.entranceGreet())}function Vn(C,X=!0){if(fe)return;fe=!0,mt(null),wi(),h?.wakeIfAsleep(),h?.exitGreet();const st=()=>{$(!1),X&&(fe=!1),C()};if(ur()){st();return}h?.setFacing(0),h?.play("walk"),h?.setExitTurn(1);const ft=-Math.min(180,Math.max(80,w().y+40)),ht=.45,Ht=performance.now();$(!0),K({scale:1,dy:0,opacity:1});const Yt=be=>{yt=null;const xe=Math.min(1,(be-Ht)/Xx),ie=xe*xe*(3-2*xe);if(K({scale:1+(ht-1)*ie,dy:ft*ie,opacity:1-ie}),xe<1){yt=requestAnimationFrame(Yt);return}st()};yt=requestAnimationFrame(Yt)}function A(C){if(!s.settings.pointerInteract||(C.preventDefault(),C.stopPropagation(),J()||Ot()))return;const X=Math.max(0,Math.min(C.clientX,window.innerWidth-Yx)),st=Math.max(0,Math.min(C.clientY,window.innerHeight-qx));mt({x:X,y:st})}function k(C){if(mt(null),u?.recordActivity(C==="feed"?"happy":void 0),C==="exit"){Vn(()=>{bi({visible:!1}),s.onExited?.()},!1);return}if(C==="settings"){Su("desk-pet");return}if(C==="mute"){bi({sound:!s.settings.sound});return}wi(),x!==null&&(x=null,P(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),Z()),C==="feed"?h?.feed():h?.bath()}function Z(C=ki()){if(!h)return;if(x!==null){h.setFriend(!1),h.setFriendName("");return}if(C){h.setFriend(!1),h.setFriendName("");return}const X=s.settings.showFriends?Jt()[0]:void 0;if(!X){h.setFriend(!1),h.setFriendName("");return}const{w:st}=ii(),ht=w().x+st/2>window.innerWidth/2?-1:1;h.setFriend(!0,ht,X.species==="dog"),h.setFriendName(X.name)}function V(C){Re(X=>dh(X,C.friends)),Z()}async function W(){try{const X=(await Sa("/Pet/Mine",void 0,{blockOnAuth:!1}))?.name??"";Ye(X),h?.setOwnName(X)}catch{}}function _t(){W()}function Ft(){pe||(pe=new mx(()=>({species:s.settings.species,scale:s.settings.scale,x:Math.round(w().x),y:Math.round(w().y),mood:u?.mood??"idle",action:u?.action??"sit",breed:s.settings.species==="dog"?s.settings.dogBreed:s.settings.catBreed})),pe.subscribe(C=>V(C)),pe.start())}function St(){pe?.stop(),pe=null,Re([]),Z()}function Ct(){return Jt().filter(C=>(C.name??"").trim().length>0)}async function zt(C){if(Rt()===null){ct(""),de(C);try{await gx(C),di(X=>[...X.filter(st=>st.toHandle!==C),{toHandle:C,state:"waiting"}])}catch(X){X instanceof Ol&&(X.code===400||X.code===409)&&ct(ze("settings.deskPet.inviteFailed"))}finally{de(null)}}}async function ne(){try{const C=await Sa("/PetPresence/Friends",void 0,{blockOnAuth:!1});Re(X=>dh(X,C.friends))}catch{}}function me(){s.settings.showFriends||ne(),wt(!0)}function Nt(){return s.settings.species==="dog"?"ball":"hunt"}function ce(){p!==null&&(window.clearInterval(p),p=null)}function qe(){ce();let C=0;p=window.setInterval(()=>{document.hidden||(C+=1,C%2===1?h?.play(Nt()):n?.play(Nt()))},2400)}function Ae(){r&&(r.dispose(),r=null)}function Pe(C){o!==null&&cancelAnimationFrame(o),l!==null&&window.clearTimeout(l),o=null,l=null,Ae();const X=++a;if(c=C.pairId,n){const st=C.species==="dog"?"dog":"cat",ft=st==="dog"?C.breed||vl:C.breed||gl;n.applySpecies(st,ft,ft),n.setOwnName(C.name);return}Q(X),o=requestAnimationFrame(()=>{if(o=null,X!==a||d!=="inviter")return;const st=i;if(!st||!st.isConnected||n)return;const ft=C.species==="dog"?"dog":"cat";n=new sh(st,ft,!0);const ht=ft==="dog"?C.breed||vl:C.breed||gl;n.applySpecies(ft,ht,ht),n.setOwnName(C.name),n.start();const Ht=st.parentElement;Ht&&!ur()&&(Ht.style.transition="none",Ht.style.opacity="0",Ht.style.transform="scale(0.7)",requestAnimationFrame(()=>{X===a&&(Ht.style.transition="opacity 700ms ease, transform 700ms ease",Ht.style.opacity="1",Ht.style.transform="scale(1)")})),qe()})}function ni(){if(o!==null&&(cancelAnimationFrame(o),o=null),a+=1,ce(),c="",!n){Ae(),Q(null);return}r=n,n=null,r.stop();const C=i?.parentElement,X=()=>{l=null,Ae(),!n&&d!=="inviter"&&Q(null),C&&(C.style.transition="")};C&&!ur()?(C.style.transition="opacity 600ms ease, transform 600ms ease",C.style.opacity="0",C.style.transform="scale(0.7)",l=window.setTimeout(X,600)):X()}function kt(){if(G())return;H(!0),wi(),Wt=!1,It!==null&&(cancelAnimationFrame(It),It=null),bt(!1),mt(null);const C=()=>K({scale:.45,dy:-120,opacity:0});if(ur()){C();return}h?.wakeIfAsleep(),h?.setFacing(0),h?.play("walk"),h?.setExitTurn(1),C()}function si(){G()&&(H(!1),K(null),h?.setExitTurn(0),h?.setFacing(0),h?.setGait(0),u?.recordActivity(),h?.entranceGreet())}function Me(C=!1){return!h||fe||!C&&(h.getSleepStatus().asleep||u?.asleep===!0)||!C&&(x!==null||Wt)?!1:(C||wi(),u?.recordActivity(),h.play(Nt()),!0)}const Ui=()=>_e().find(C=>!Ve().includes(C.fromHandle)&&Date.parse(C.expiresAt)>$e());function oi(C){const X=Date.parse(C.expiresAt)-$e();return X>0?Math.ceil(X/1e3):0}function ri(C){De(X=>X.includes(C)?X:[...X,C]),rh(C,!1).catch(()=>{})}const ki=()=>ci().find(C=>C.pairId!==We());function Pi(C){return gi().find(X=>X.toHandle===C)?.state??null}const Xt=new Set,Je=C=>`${C.fromHandle}|${C.expiresAt}`;function Fe(C){Ie(Date.now());const X=C.invites.filter(Yt=>!!Yt.name),st=C.plays.filter(Yt=>!!Yt.name);for(const Yt of X){const be=Je(Yt);if(Xt.has(be)||(Xt.add(be),x!==null))continue;const xe=Yt.species==="dog",ie=Ni(xe?"dog":"cat","happy");ie&&Ut.playVoice(ie,{gain:.8,onFallback:xe?()=>Ut.playBark():void 0})}const ft=new Set(X.map(Je));for(const Yt of Array.from(Xt))ft.has(Yt)||Xt.delete(Yt);ee(X),di(C.outgoing),B(st);const ht=X.length>0||st.length>0;le!==null&&ht!==rt&&xt(ht),De(Yt=>{const be=Yt.filter(xe=>X.some(ie=>ie.fromHandle===xe));return be.length===Yt.length?Yt:be});const Ht=st[0]?.pairId??"";!Ht||Ht===Ke||Me()&&(Ke=Ht)}function Ne(){ei===0||Date.now()-ei<=Zx||(ci().length>0&&B([]),gi().some(C=>C.state==="waiting")&&di(C=>C.filter(X=>X.state!=="waiting")))}async function L(){if(!document.hidden)try{Fe(await xx()),ei=Date.now()}catch{Ne()}}let rt=!1;function xt(C){le!==null&&window.clearInterval(le),rt=C;const X=C?kx:Ux;le=window.setInterval(()=>{Ie(Date.now()),document.hidden||Ne(),L()},X)}function re(){le===null&&(L(),xt(!1))}function oe(){le!==null&&(window.clearInterval(le),le=null,rt=!1)}async function ue(C){const X=Ui();if(!(!X||ge())){ae(!0);try{await rh(X.fromHandle,C),ee(st=>st.filter(ft=>ft.fromHandle!==X.fromHandle)),L()}catch(st){st instanceof Ol&&st.code===409&&ee(ft=>ft.filter(ht=>ht.fromHandle!==X.fromHandle))}finally{ae(!1)}}}yu(()=>{const C=()=>me();if(window.addEventListener("deskpet:open-online",C),Oa(()=>window.removeEventListener("deskpet:open-online",C)),!t)return;h=new sh(t,s.settings.species),u=new Iu({play:Gt=>{if(!fe){if(s.settings.powerSave&&(Gt==="walk"||Gt==="run"||Gt==="travel")){wi(),h?.play("sit");return}h?.play(Gt),Gt==="walk"?pn(Ox*s.settings.scale,So):Gt==="run"?pn(Bx*s.settings.scale,Gx):Gt==="travel"?Js():wi()}},mood:Gt=>{fe||(h?.mood(Gt),wi())}},Math.random,{autoBehavior:s.settings.autoBehavior,behaviorRate:s.settings.behaviorRate,syncAgentMood:s.settings.syncAgentMood,idleMinutes:hh(s.settings),species:s.settings.species}),Ut.setEnabled(s.settings.sound),Ut.setMasterVolume(s.settings.volume),Ut.setIdlePurrEnabled(!0),h.setPowerSave(s.settings.powerSave),h.setFpsCap(s.settings.fpsCap),h.setShadow(s.settings.showShadow),h.setEyeTrack(s.settings.eyeTrack),h.setTemperament(s.settings.temperament),h.applySpecies(s.settings.species,s.settings.catBreed,s.settings.dogBreed),g=`${s.settings.species}|${s.settings.catBreed}|${s.settings.dogBreed}`,s.settings.edge!=="none"&&s.settings.edgeDock&&(x=s.settings.edge,P(!0),h.setPeekEdge(x),h.resetIdlePose(),u?.setSuspended(!0)),s.settings.showFriends&&Ft(),re(),da(()=>{const Gt=ki();Dr(()=>{const Be=Gt?.role??null,nn=Gt?.pairId??"";if(x!==null){d==="inviter"?ni():d==="invitee"&&si(),d=null,Z(void 0);return}if(Be===d&&nn===c){Z(Gt);return}if(Be==="inviter"&&d==="inviter"&&nn!==c){Gt&&Pe(Gt),Z(Gt);return}d==="inviter"?ni():d==="invitee"&&si(),d=Be,Be==="inviter"&&Gt?Pe(Gt):Be==="invitee"&&kt(),Z(Gt)})}),W(),window.addEventListener("deskpet:profile-changed",_t),requestAnimationFrame(()=>{h?.start(),D(!0),qi()}),s.settings.placed||bi({placed:!0,x:w().x,y:w().y}),f=window.setInterval(()=>{fe||v()||s.settings.powerSave&&(document.hidden||!m)||u?.tick()},1e3);const X=()=>{document.hidden?h?.stop():(!s.settings.powerSave||m)&&h?.start()};document.addEventListener("visibilitychange",X);const st=()=>{m=!1,s.settings.powerSave&&h?.stop(),mt(null)},ft=()=>{m=!0,document.hidden||h?.start()};window.addEventListener("blur",st),window.addEventListener("focus",ft);const ht=()=>{if(h?.resize(),n?.resize(),v()||fe)return;const Gt=rs();if(!(Gt.x===w().x&&Gt.y===w().y)){if(J()||Ot()){T(Gt);return}xs(Gt.x,Gt.y),bi({x:Gt.x,y:Gt.y})}};window.addEventListener("resize",ht);const Ht=()=>mt(null),Yt=Gt=>{Gt.key==="Escape"&&((pt()||Dt())&&u?.recordActivity(),mt(null),wt(!1))};window.addEventListener("pointerdown",Ht),window.addEventListener("keydown",Yt);const be=Gt=>{if(Gt.key!=="Escape")return;const Be=Ui();if(Be){Gt.preventDefault(),Gt.stopPropagation(),ri(Be.fromHandle);return}Dt()&&(Gt.preventDefault(),Gt.stopPropagation(),wt(!1))};window.addEventListener("keydown",be,!0);const xe=Gt=>{Gt.preventDefault(),U(!0),h?.stop()},ie=()=>{U(!1),h?.resize(),!document.hidden&&(m||!s.settings.powerSave)&&h?.start()};t.addEventListener("webglcontextlost",xe,!1),t.addEventListener("webglcontextrestored",ie,!1);const Oe=Gt=>{if(!h||!t)return;const Be=t.getBoundingClientRect(),nn=(Gt.clientX-Be.left)/Math.max(1,Be.width),ys=(Gt.clientY-Be.top)/Math.max(1,Be.height),kl=nn>=0&&nn<=1&&ys>=0&&ys<=1;h.onWindowCursor(nn,ys,kl),kl&&s.settings.pointerInteract&&u?.asleep!==!0&&u?.recordActivity()};window.addEventListener("pointermove",Oe);const xi=Gt=>{if(!h||!s.settings.pointerInteract||!s.settings.touchPet)return;Gt.preventDefault();const Be=performance.now();Be-it<Nx||(it=Be,h.wakeIfAsleep(),h.petStroke(),u?.recordActivity("happy"))};e?.addEventListener("wheel",xi,{passive:!1}),Oa(()=>{document.removeEventListener("visibilitychange",X),window.removeEventListener("blur",st),window.removeEventListener("focus",ft),window.removeEventListener("resize",ht),window.removeEventListener("pointerdown",Ht),window.removeEventListener("deskpet:profile-changed",_t),window.removeEventListener("keydown",Yt),window.removeEventListener("keydown",be,!0),t?.removeEventListener("webglcontextlost",xe,!1),t?.removeEventListener("webglcontextrestored",ie,!1),window.removeEventListener("pointermove",Oe),e?.removeEventListener("wheel",xi),f!==null&&window.clearInterval(f),ce(),o!==null&&cancelAnimationFrame(o),l!==null&&window.clearTimeout(l),a+=1,Ae(),n?.dispose(),n=null,j!==null&&window.clearTimeout(j),li(),lt!==null&&cancelAnimationFrame(lt),lt=null,ot!==null&&cancelAnimationFrame(ot),ot=null,Wt=!1,It!==null&&cancelAnimationFrame(It),It=null,yt!==null&&cancelAnimationFrame(yt),yt=null,pe?.stop(),pe=null,oe(),h?.dispose(),h=null,u=null})}),da(()=>{const C=s.sessionId;if(!C)return;const X=Eu(C),st=Tu(ft=>u?.onAgent(ft));Oa(()=>{st(),X()})}),da(()=>{const C=s.settings;if(!I())return;Ut.setEnabled(C.sound),Ut.setMasterVolume(C.volume),h?.setPowerSave(C.powerSave),C.powerSave?(document.hidden||!m)&&h?.stop():document.hidden||h?.start(),h?.setFpsCap(C.fpsCap),h?.setShadow(C.showShadow),h?.setEyeTrack(C.eyeTrack),h?.setTemperament(C.temperament),C.visible!==S&&(S=C.visible,!C.visible&&G()&&si(),C.visible||Dr(()=>Vn(()=>{bi({visible:!1}),s.onExited?.()},!1)));const X=`${C.species}|${C.catBreed}|${C.dogBreed}`;if(X!==g){g=X;const st=()=>h?.applySpecies(C.species,C.catBreed,C.dogBreed);G()&&si(),C.visible&&!fe?Dr(()=>Vn(()=>{st(),h?.setExitTurn(0),qi()},!0)):st()}if(u?.updateOptions({autoBehavior:C.autoBehavior,behaviorRate:C.behaviorRate,syncAgentMood:C.syncAgentMood,idleMinutes:hh(C),species:C.species}),C.showFriends?Ft():St(),!C.edgeDock&&x!==null&&(x=null,P(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),bi({edge:"none"})),C.scale!==y){y=C.scale;const st=Dr(rs);(st.x!==w().x||st.y!==w().y)&&(xs(st.x,st.y),bi({x:st.x,y:st.y})),requestAnimationFrame(()=>{h?.resize(),n?.resize()})}});function ke(C,X){!s.settings.pointerInteract||!s.settings.touchPet||h?.hitTest(C,X)&&(li(),F=!0,h.petStroke(),u?.recordActivity("happy"),gt=window.setInterval(()=>{F&&(h?.petStroke(),u?.recordActivity("happy"))},Fx*fh(s.settings.temperament)))}function li(){const C=F;F=!1,gt!==null&&(window.clearInterval(gt),gt=null),et!==null&&(window.clearTimeout(et),et=null),C&&u?.recordActivity("happy")}function _i(C){if(!e||C.button!==0)return;C.preventDefault(),e.setPointerCapture(C.pointerId),Pn(),h?.wakeIfAsleep(),u?.recordActivity(),Qt=C.clientX,R=C.clientY;const X=w();if(b=X.x,Y=X.y,at=!1,li(),s.settings.pointerInteract&&s.settings.touchPet){const st=C.clientX,ft=C.clientY;et=window.setTimeout(()=>{et=null,!at&&ke(st,ft)},Ix)}}function Zi(C){if(!e||!e.hasPointerCapture(C.pointerId))return;const X=C.clientX-Qt,st=C.clientY-R;if(!at&&Math.hypot(X,st)>Mo&&li(),!at&&!s.settings.lockPosition&&Math.hypot(X,st)>Mo&&(at=!0,x!==null&&(x=null,P(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),bi({edge:"none"})),M(!0),h?.setDragging(!0),wi(),Pn()),!at)return;const ft=un(b+X,Y+st);T(ft),h?.updateDragVelocity(s.settings.dragPhysics?X:X*.2)}function Li(C){if(!e||C.button!==0&&C.type!=="pointercancel")return;e.releasePointerCapture?.(C.pointerId);const X=F;if(li(),at){M(!1),h?.setDragging(!1),s.settings.dragPhysics&&(h?.shake(),Ut.playSoftLand(1,s.settings.species)),Di();return}X||mn(C.clientX,C.clientY)}function Di(){u?.recordActivity();const C=w(),{w:X}=ii(),st=s.settings.edgeDock&&C.x<=oh,ft=s.settings.edgeDock&&C.x+X>=window.innerWidth-oh;let ht="none",Ht=C.x;if(st?(ht="left",Ht=0):ft&&(ht="right",Ht=Math.max(0,window.innerWidth-X)),ht!=="none"){const Yt={x:Ht,y:C.y};T(Yt),x=ht,P(!0),h?.setPeekEdge(ht),h?.resetIdlePose(),u?.setSuspended(!0),h?.setFriend(!1),bi({x:Yt.x,y:Yt.y,edge:ht})}else x=null,P(!1),h?.setPeekEdge("none"),u?.setSuspended(!1),bi({x:C.x,y:C.y,edge:"none"}),Z()}function mn(C,X){if(!s.settings.pointerInteract)return;const st=s.settings,ft=st.species==="dog",ht=fh(st.temperament),Ht=performance.now(),Yt=Ht-nt<=ah&&Math.hypot(C-vt,X-Mt)<=Mo,be=()=>h?.hitTestRegion(C,X)??null;if(Yt){j!==null&&(window.clearTimeout(j),j=null),nt=0;const ie=be()?.zone??null;if(!ie||ie==="tail"&&!st.tailPrank)return;if(ie==="head"){if(ft){h?.headDoubleTap(ht),u?.recordActivity("angry");return}const Oe=uh(Kx(st.temperament));Oe==="cry"?(h?.headDoubleTap(ht),u?.recordActivity("cry")):Oe==="angry"?(h?.mood("angry"),u?.recordActivity("angry")):(h?.flee(),u?.recordActivity());return}if(ie==="body"){ft||Ut.playHiss(),h?.bodyDoubleTap(ht),u?.recordActivity(ft?"happy":"angry");return}u?.recordActivity("angry");return}nt=Ht,vt=C,Mt=X,j!==null&&window.clearTimeout(j),j=window.setTimeout(()=>{j=null;const xe=be();if(xe?.zone&&!(xe.zone==="tail"&&!st.tailPrank))switch(xe.zone){case"head":{const ie=uh($x(u?.mood??"idle",st.temperament));ie==="squint"?(h?.petHead(ht),u?.recordActivity("happy")):ie==="happy"?(h?.headTap(ht),u?.recordActivity("happy")):(h?.play("yawn"),u?.recordActivity("bored"));return}case"nose":h?.tapZone("nose"),u?.recordActivity("curious");return;case"chin":h?.petChin(ht),u?.recordActivity("happy");return;case"tail":h?.tailTap(ht),u?.recordActivity(ft?"curious":"angry");return;case"body":default:xe.region==="lower"?(h?.bellyTap(ht),u?.recordActivity(ft?"happy":"angry")):(h?.bodyTap(ht),u?.recordActivity("happy"));return}},ah)}const te=()=>ii();function Qe(){const{w:C,h:X}=ii(),st=Math.round(C*.86),ft=Math.round(X*.86),ht=12,Ht=w().x+C+ht,Yt=w().x-st-ht,be=Ht+st<=window.innerWidth-8,xe=Yt>=8,ie=be?Ht:xe?Yt:Math.max(8,window.innerWidth-st-8);return{left:Math.max(8,Math.min(window.innerWidth-st-8,ie)),top:Math.max(8,Math.min(window.innerHeight-ft-8,w().y+X-ft)),width:st,height:ft}}return[(()=>{var C=_x(),X=C.firstChild;C.$$contextmenu=A,C.addEventListener("pointercancel",Li),C.$$pointerup=Li,C.$$pointermove=Zi,C.$$pointerdown=_i;var st=e;typeof st=="function"?Ba(st,C):e=C;var ft=t;return typeof ft=="function"?Ba(ft,X):t=X,Le(C,sn(gn,{get when(){return N()},get children(){var ht=yx();return Ln(()=>js(ht,"aria-label",ze("settings.tab.deskPet"))),ht}}),null),Ln(ht=>{var Ht=!!v(),Yt=!!I(),be=!!J(),xe=!!Ot(),ie=!!G(),Oe=`${te().w}px`,xi=`${te().h}px`,Gt=`translate3d(${w().x}px, ${w().y+(q()?.dy??0)}px, 0) scale(${q()?.scale??1})`,Be=q()?.opacity;return Ht!==ht.e&&C.classList.toggle("dragging",ht.e=Ht),Yt!==ht.t&&C.classList.toggle("loaded",ht.t=Yt),be!==ht.a&&C.classList.toggle("entering",ht.a=be),xe!==ht.o&&C.classList.toggle("exiting",ht.o=xe),ie!==ht.i&&C.classList.toggle("away",ht.i=ie),Oe!==ht.n&&vn(C,"width",ht.n=Oe),xi!==ht.s&&vn(C,"height",ht.s=xi),Gt!==ht.h&&vn(C,"transform",ht.h=Gt),Be!==ht.r&&vn(C,"opacity",ht.r=Be),ht},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0,h:void 0,r:void 0}),C})(),sn(gn,{get when(){return O()},keyed:!0,get children(){var C=Mx(),X=C.firstChild,st=i;return typeof st=="function"?Ba(st,X):i=X,Ln(ft=>{var ht=`${Qe().left}px`,Ht=`${Qe().top}px`,Yt=`${Qe().width}px`,be=`${Qe().height}px`;return ht!==ft.e&&vn(C,"left",ft.e=ht),Ht!==ft.t&&vn(C,"top",ft.t=Ht),Yt!==ft.a&&vn(C,"width",ft.a=Yt),be!==ft.o&&vn(C,"height",ft.o=be),ft},{e:void 0,t:void 0,a:void 0,o:void 0}),C}}),sn(gn,{get when(){return pt()},children:C=>(()=>{var X=Ex(),st=X.firstChild,ft=st.nextSibling,ht=ft.nextSibling,Ht=ht.nextSibling,Yt=Ht.nextSibling,be=Yt.nextSibling,xe=be.nextSibling;return X.$$contextmenu=ie=>{ie.preventDefault(),ie.stopPropagation()},X.$$pointerdown=ie=>ie.stopPropagation(),st.$$click=()=>k("feed"),Le(st,()=>ze("settings.deskPet.menu.feed")),ft.$$click=()=>k("bath"),Le(ft,()=>ze("settings.deskPet.menu.bath")),Ht.$$click=()=>k("settings"),Le(Ht,()=>ze("settings.deskPet.menu.settings")),Yt.$$click=()=>{mt(null),me()},Le(Yt,()=>ze("settings.deskPet.onlineList")),be.$$click=()=>k("mute"),Le(be,(()=>{var ie=tr(()=>!!s.settings.sound);return()=>ie()?ze("settings.deskPet.menu.mute"):ze("settings.deskPet.menu.unmute")})()),xe.$$click=()=>k("exit"),Le(xe,()=>ze("settings.deskPet.menu.exit")),Ln(ie=>{var Oe=`${C().x}px`,xi=`${C().y}px`;return Oe!==ie.e&&vn(X,"left",ie.e=Oe),xi!==ie.t&&vn(X,"top",ie.t=xi),ie},{e:void 0,t:void 0}),X})()}),sn(gn,{get when(){return Dt()},get children(){return[(()=>{var C=Sx();return C.$$pointerdown=()=>wt(!1),C})(),(()=>{var C=Tx(),X=C.firstChild,st=X.firstChild,ft=st.nextSibling;return C.$$contextmenu=ht=>{ht.preventDefault(),ht.stopPropagation()},C.$$pointerdown=ht=>ht.stopPropagation(),Le(st,()=>ze("settings.deskPet.onlineList")),ft.$$click=()=>wt(!1),Le(ft,()=>ze("common.close")),Le(C,sn(gn,{get when(){return!s.settings.showFriends},get children(){var ht=bx();return Le(ht,()=>ze("settings.deskPet.onlineNeedsFriends")),ht}}),null),Le(C,sn(gn,{get when(){return Ct().length>0},get fallback(){return(()=>{var ht=Cx();return Le(ht,()=>ze("settings.deskPet.onlineEmpty")),ht})()},get children(){var ht=wx();return Le(ht,sn(_u,{get each(){return Ct()},children:Ht=>(()=>{var Yt=Rx(),be=Yt.firstChild,xe=be.nextSibling,ie=xe.nextSibling;ie.firstChild;var Oe=ie.nextSibling,xi=Oe.nextSibling;return Le(xe,()=>Ht.name),Le(ie,()=>Ht.handle.slice(0,4),null),Le(Oe,(()=>{var Gt=tr(()=>Ht.species==="dog");return()=>Gt()?ze("settings.deskPet.dog"):ze("settings.deskPet.cat")})()),Le(Yt,sn(gn,{get when(){return Pi(Ht.handle)},children:Gt=>(()=>{var Be=Px();return Le(Be,(()=>{var nn=tr(()=>Gt()==="waiting");return()=>nn()?ze("settings.deskPet.inviteWaiting"):tr(()=>Gt()==="expired")()?ze("settings.deskPet.inviteExpired"):ze("settings.deskPet.inviteRejected")})()),Ln(()=>Be.classList.toggle("warn",Gt()!=="waiting")),Be})()}),xi),xi.$$click=()=>void zt(Ht.handle),Le(xi,()=>ze("settings.deskPet.invite")),Ln(Gt=>{var Be=Pi(Ht.handle)!==null,nn=Ht.name,ys=Rt()!==null||!s.settings.showFriends||Pi(Ht.handle)==="waiting";return Be!==Gt.e&&Yt.classList.toggle("pending",Gt.e=Be),nn!==Gt.t&&js(xe,"title",Gt.t=nn),ys!==Gt.a&&(xi.disabled=Gt.a=ys),Gt},{e:void 0,t:void 0,a:void 0}),Yt})()})),ht}}),null),Le(C,sn(gn,{get when(){return Se()},get children(){var ht=Ax();return Le(ht,Se),ht}}),null),Ln(()=>js(C,"aria-label",ze("settings.deskPet.onlineList"))),C})()]}}),sn(gn,{get when(){return Ui()},children:C=>(()=>{var X=Lx(),st=X.firstChild,ft=st.firstChild,ht=ft.firstChild;ht.firstChild;var Ht=ht.nextSibling,Yt=ft.nextSibling,be=st.nextSibling,xe=be.firstChild,ie=xe.nextSibling;return X.$$contextmenu=Oe=>{Oe.preventDefault(),Oe.stopPropagation()},X.$$pointerdown=Oe=>Oe.stopPropagation(),Le(ft,()=>ze("settings.deskPet.inviteIncoming",{name:C().name}),ht),Le(ht,()=>C().fromHandle.slice(0,4),null),Le(Ht,()=>ze("settings.deskPet.inviteCountdown",{seconds:oi(C())})),Yt.$$click=()=>ri(C().fromHandle),Le(Yt,()=>ze("common.close")),xe.$$click=()=>void ue(!0),Le(xe,()=>ze("settings.deskPet.inviteAccept")),ie.$$click=()=>void ue(!1),Le(ie,()=>ze("settings.deskPet.inviteDecline")),Ln(Oe=>{var xi=ze("settings.deskPet.inviteIncoming",{name:C().name}),Gt=ge(),Be=ge();return xi!==Oe.e&&js(X,"aria-label",Oe.e=xi),Gt!==Oe.t&&(xe.disabled=Oe.t=Gt),Be!==Oe.a&&(ie.disabled=Oe.a=Be),Oe},{e:void 0,t:void 0,a:void 0}),X})()}),sn(gn,{get when(){return tr(()=>!!z())()?void 0:ki()},children:C=>(()=>{var X=Dx(),st=X.firstChild,ft=st.nextSibling,ht=ft.nextSibling;return Le(st,()=>ze("settings.deskPet.playingWith",{name:C().name})),ft.$$click=()=>Me(!0),Le(ft,()=>ze("settings.deskPet.playTogether")),ht.$$click=()=>{$t(C().pairId),vx().catch(()=>{})},Le(ht,()=>ze("common.close")),Ln(()=>js(st,"title",C().name)),X})()})]}function jx(){return Mu()}bu(["pointerdown","pointermove","pointerup","contextmenu","click"]);export{Qx as DeskPet,iy as SCALE_MAX,ny as SCALE_MIN,jx as readDeskPetSettings,sy as saveSettings};
