const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./scene-Br1-Ly6C.js","./index-D6nYRTpn.js","./index-CbXKOGtG.css"])))=>i.map(i=>d[i]);
import{c as hu,g as uu,a as oo,_ as du,S as fu,b as ya,o as pu,d as Tl,e as mu,s as Ma,l as gu,t as vu,u as Al,f as bu,h as xu,i as Su,j as yu}from"./index-D6nYRTpn.js";const rh={streaming:!1,awaitingConfirm:!1,awaitingQuestion:!1,toolFailed:!1,roundDone:!1},lo=new Set;let Gn={...rh};function Mu(s){for(const t of s)if(t.kind==="assistant"){for(const e of t.blocks)if(e.kind==="tool"&&(e.tool.status==="failed"||e.tool.status==="denied"))return!0}return!1}function _u(s){return lo.add(s),s(Gn),()=>lo.delete(s)}function Cl(s){Gn=s;for(const t of lo)t(s)}function wu(s){let t=null,e=!1;return hu(i=>{const n=uu(s);oo(()=>{const r=n.streaming(),a=n.confirmation(),o=n.pendingQuestion(),l=n.items(),c=Mu(l),h=e&&!r&&!c;e=r;const u={streaming:r,awaitingConfirm:!!a,awaitingQuestion:!!o,toolFailed:c,roundDone:h};(u.streaming!==Gn.streaming||u.awaitingConfirm!==Gn.awaitingConfirm||u.awaitingQuestion!==Gn.awaitingQuestion||u.toolFailed!==Gn.toolFailed||u.roundDone!==Gn.roundDone)&&Cl(u)}),t=i}),()=>{t?.(),t=null,Cl({...rh})}}function Tu(s){return s.awaitingConfirm||s.awaitingQuestion?"curious":s.toolFailed?"angry":s.streaming?"focus":s.roundDone?"happy":null}const _a={daze:3*6e4,bored:5*6e4,wander:10*6e4},Au={daze:["sit","lie"],bored:["yawn","sleep","lie"],wander:["walk","run"]};class Cu{hooks;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;constructor(t,e=Math.random){this.hooks=t,this.reroll=e}start(){this.lastActivityAt=Date.now(),this.applyMood("idle"),this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}interact(t,e){this.lastActivityAt=Date.now(),this.sleeping=!1,e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.lastActivityAt=Date.now(),this.sleeping=!1,i&&this.applyMood(i),this.playAction(t,e)}onAgent(t){const e=Tu(t);e&&((t.streaming||t.awaitingConfirm||t.awaitingQuestion)&&(this.lastActivityAt=Date.now(),this.idleTier="active"),this.applyMood(e),!this.sleeping&&(e==="focus"||e==="angry")&&this.playAction(e==="angry"?"scratch":"sit",0))}tick(t=Date.now()){const e=t-this.lastActivityAt,i=e>=_a.wander?"wander":e>=_a.bored?"bored":e>=_a.daze?"daze":"active";if(i!==this.idleTier&&(this.idleTier=i,i==="daze"?(this.sleeping||this.applyMood("idle"),this.nextIdleActAt=0):i==="bored"?(this.applyMood("bored"),this.nextIdleActAt=0):i==="wander"?(this.applyMood("bored"),this.nextIdleActAt=0):this.applyMood("idle")),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),i==="active"||t<this.nextIdleActAt)return;const n=Au[i],r=n[Math.floor(this.reroll()*n.length)%n.length],a=8e3+this.reroll()*12e3;this.nextIdleActAt=t+a,this.playAction(r,0)}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const nl="187",Eu=0,El=1,Pu=2,Yr=1,Ru=2,Ws=3,Ln=0,xi=1,Hi=2,xs=0,Xs=1,Pl=2,Rl=3,Dl=4,Du=5,vs=100,Lu=101,Iu=102,ku=103,Nu=104,Uu=200,Fu=201,Ou=202,Bu=203,ah=204,oh=205,zu=206,Gu=207,Wu=208,Hu=209,Vu=210,Yu=211,Xu=212,qu=213,Zu=214,co=0,ho=1,uo=2,Qs=3,fo=4,po=5,mo=6,go=7,lh=0,Ku=1,Ju=2,xn=0,ch=1,hh=2,uh=3,dh=4,fh=5,ph=6,mh=7,gh=300,Ms=301,js=302,wa=303,Ta=304,tr=1e3,gn=1001,vo=1002,ai=1003,$u=1004,dr=1005,oi=1006,Aa=1007,vn=1008,Li=1009,vh=1010,bh=1011,er=1012,sl=1013,en=1014,Vi=1015,nn=1016,rl=1017,al=1018,_s=1020,xh=35902,Sh=35899,yh=1021,Mh=1022,ji=1023,In=1026,Dn=1027,ol=1028,ll=1029,Vn=1030,cl=1031,hl=1033,Xr=33776,qr=33777,Zr=33778,Kr=33779,bo=35840,xo=35841,So=35842,yo=35843,Mo=36196,_o=37492,wo=37496,To=37488,Ao=37489,ea=37490,Co=37491,Eo=37808,Po=37809,Ro=37810,Do=37811,Lo=37812,Io=37813,ko=37814,No=37815,Uo=37816,Fo=37817,Oo=37818,Bo=37819,zo=37820,Go=37821,Wo=36492,Ho=36494,Vo=36495,Yo=36283,Xo=36284,ia=36285,qo=36286,Qu=3200,Ll=0,ju=1,Rn="",Le="srgb",na="srgb-linear",sa="linear",Ne="srgb",Ca=7680,td=519,ed=512,id=513,nd=514,_h=515,sd=516,rd=517,wh=518,Th=519,Ah=35044,ad=35048,Il="300 es",Yi=2e3,ra=2001;function od(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function aa(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function ld(){const s=aa("canvas");return s.style.display="block",s}const kl={};function oa(...s){const t="THREE."+s.shift();console.log(t,...s)}function Ch(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function ae(...s){s=Ch(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Te(...s){s=Ch(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Jr(...s){const t=s.join(" ");t in kl||(kl[t]=!0,ae(...s))}function cd(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const hd={[co]:co,[uo]:mo,[fo]:fo,[Qs]:po,[ho]:ho,[mo]:uo,[go]:go,[po]:Qs};class Xn{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}}const ci=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Nl=1234567;const qs=Math.PI/180,ir=180/Math.PI;function _n(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ci[s&255]+ci[s>>8&255]+ci[s>>16&255]+ci[s>>24&255]+"-"+ci[t&255]+ci[t>>8&255]+"-"+ci[t>>16&15|64]+ci[t>>24&255]+"-"+ci[e&63|128]+ci[e>>8&255]+"-"+ci[e>>16&255]+ci[e>>24&255]+ci[i&255]+ci[i>>8&255]+ci[i>>16&255]+ci[i>>24&255]).toLowerCase()}function ve(s,t,e){return Math.max(t,Math.min(e,s))}function ul(s,t){return(s%t+t)%t}function ud(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function dd(s,t,e){return s!==t?(e-s)/(t-s):0}function Zs(s,t,e){return(1-e)*s+e*t}function fd(s,t,e,i){return Zs(s,t,1-Math.exp(-e*i))}function pd(s,t=1){return t-Math.abs(ul(s,t*2)-t)}function md(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function gd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function vd(s,t){return s+Math.floor(Math.random()*(t-s+1))}function bd(s,t){return s+Math.random()*(t-s)}function xd(s){return s*(.5-Math.random())}function Sd(s){s!==void 0&&(Nl=s);let t=Nl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function yd(s){return s*qs}function Md(s){return s*ir}function _d(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function wd(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Eh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Td(s,t,e,i,n){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),d=a((t-i)/2),f=r((i-t)/2),m=a((i-t)/2);switch(n){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*f,o*h,o*c);break;default:ae("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function ga(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function dl(s,t){if(t.constructor===Float32Array)return s;const e=ga(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function fl(s,t){if(t.constructor===Float32Array)return s;const e=ga(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const Ad={DEG2RAD:qs,RAD2DEG:ir,generateUUID:_n,clamp:ve,euclideanModulo:ul,mapLinear:ud,inverseLerp:dd,lerp:Zs,damp:fd,pingpong:pd,smoothstep:md,smootherstep:gd,randInt:vd,randFloat:bd,randFloatSpread:xd,seededRandom:Sd,degToRad:yd,radToDeg:Md,isPowerOfTwo:_d,ceilPowerOfTwo:wd,floorPowerOfTwo:Eh,setQuaternionFromProperEuler:Td,normalize:fl,denormalize:dl};class mt{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ve(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ve(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ki{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=r[a+0],f=r[a+1],m=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==f||h!==m){let g=l*d+c*f+h*m+u*v;g<0&&(d=-d,f=-f,m=-m,v=-v,g=-g);let p=1-o;if(g<.9995){const S=Math.acos(g),M=Math.sin(S);p=Math.sin(p*S)/M,o=Math.sin(o*S)/M,l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+v*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+v*o;const S=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=S,c*=S,h*=S,u*=S}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){const o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),d=l(i/2),f=l(n/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:ae("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-n)*f}else if(i>o&&i>u){const f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(n+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(n+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-i-o);this._w=(a-n)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ve(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class C{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ul.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ul.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this.z=ve(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this.z=ve(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ve(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ea.copy(this).projectOnVector(t),this.sub(Ea)}reflect(t){return this.sub(Ea.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ve(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ea=new C,Ul=new ki;class de{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],m=i[8],v=n[0],g=n[3],p=n[6],S=n[1],M=n[4],x=n[7],w=n[2],_=n[5],b=n[8];return r[0]=a*v+o*S+l*w,r[3]=a*g+o*M+l*_,r[6]=a*p+o*x+l*b,r[1]=c*v+h*S+u*w,r[4]=c*g+h*M+u*_,r[7]=c*p+h*x+u*b,r[2]=d*v+f*S+m*w,r[5]=d*g+f*M+m*_,r[8]=d*p+f*x+m*b,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,m=e*u+i*d+n*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return t[0]=u*v,t[1]=(n*c-h*i)*v,t[2]=(o*i-n*a)*v,t[3]=d*v,t[4]=(h*e-n*l)*v,t[5]=(n*r-o*e)*v,t[6]=f*v,t[7]=(i*l-c*e)*v,t[8]=(a*e-i*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Jr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Pa.makeScale(t,e)),this}rotate(t){return Jr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Pa.makeRotation(-t)),this}translate(t,e){return Jr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Pa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Pa=new de,Fl=new de().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ol=new de().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Cd(){const s={enabled:!0,workingColorSpace:na,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ne&&(n.r=Sn(n.r),n.g=Sn(n.g),n.b=Sn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ne&&(n.r=Ss(n.r),n.g=Ss(n.g),n.b=Ss(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Rn?sa:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[na]:{primaries:t,whitePoint:i,transfer:sa,toXYZ:Fl,fromXYZ:Ol,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:t,whitePoint:i,transfer:Ne,toXYZ:Fl,fromXYZ:Ol,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}}),s}const _e=Cd();function Sn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ss(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Zn;class Ed{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Zn===void 0&&(Zn=aa("canvas")),Zn.width=t.width,Zn.height=t.height;const n=Zn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Zn}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=aa("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=Sn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Sn(e[i]/255)*255):e[i]=Sn(e[i]);return{data:e,width:t.width,height:t.height}}else return ae("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Pd=0;class pl{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Pd++}),this.uuid=_n(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(Ra(n[a].image)):r.push(Ra(n[a]))}else r=Ra(n);i.url=r}return e||(t.images[this.uuid]=i),i}}function Ra(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Ed.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(ae("Texture: Unable to serialize Texture."),{})}let Rd=0;const Da=new C;class ui extends Xn{constructor(t=ui.DEFAULT_IMAGE,e=ui.DEFAULT_MAPPING,i=gn,n=gn,r=oi,a=vn,o=ji,l=Li,c=ui.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rd++}),this.uuid=_n(),this.name="",this.source=new pl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new de,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Da).x}get height(){return this.source.getSize(Da).y}get depth(){return this.source.getSize(Da).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){ae(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){ae(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==gh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case tr:t.x=t.x-Math.floor(t.x);break;case gn:t.x=t.x<0?0:1;break;case vo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case tr:t.y=t.y-Math.floor(t.y);break;case gn:t.y=t.y<0?0:1;break;case vo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ui.DEFAULT_IMAGE=null;ui.DEFAULT_MAPPING=gh;ui.DEFAULT_ANISOTROPY=1;class He{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,x=(f+1)/2,w=(p+1)/2,_=(h+d)/4,b=(u+v)/4,y=(m+g)/4;return M>x&&M>w?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=_/i,r=b/i):x>w?x<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(x),i=_/n,r=y/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=b/r,n=y/r),this.set(i,n,r,e),this}let S=Math.sqrt((g-m)*(g-m)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(g-m)/S,this.y=(u-v)/S,this.z=(d-h)/S,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this.z=ve(this.z,t.z,e.z),this.w=ve(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this.z=ve(this.z,t,e),this.w=ve(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ve(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Dd extends Xn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:oi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new He(0,0,t,e),this.scissorTest=!1,this.viewport=new He(0,0,t,e),this.textures=[];const n=i.count;for(let r=0;r<n;r++)this.textures[r]=new ui({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:oi,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new pl(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class tn extends Dd{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Ph extends ui{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ai,this.minFilter=ai,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Ld extends ui{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ai,this.minFilter=ai,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class we{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,a,o,l,c,h,u,d,f,m,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,d,f,m,v,g)}set(t,e,i,n,r,a,o,l,c,h,u,d,f,m,v,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=n,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new we().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,n=1/Kn.setFromMatrixColumn(t,0).length(),r=1/Kn.setFromMatrixColumn(t,1).length(),a=1/Kn.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-v*c,e[9]=-o*l,e[2]=v-d*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,m=c*h,v=c*u;e[0]=d+v*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=v+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,m=c*h,v=c*u;e[0]=d-v*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=v-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+v,e[1]=l*u,e[5]=v*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=v-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-v*u}else if(t.order==="XZY"){const d=a*l,f=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+v,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=v*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Id,t,kd)}lookAt(t,e,i){const n=this.elements;return wi.subVectors(t,e),wi.lengthSq()===0&&(wi.z=1),wi.normalize(),wn.crossVectors(i,wi),wn.lengthSq()===0&&(Math.abs(i.z)===1?wi.x+=1e-4:wi.z+=1e-4,wi.normalize(),wn.crossVectors(i,wi)),wn.normalize(),fr.crossVectors(wi,wn),n[0]=wn.x,n[4]=fr.x,n[8]=wi.x,n[1]=wn.y,n[5]=fr.y,n[9]=wi.y,n[2]=wn.z,n[6]=fr.z,n[10]=wi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],m=i[2],v=i[6],g=i[10],p=i[14],S=i[3],M=i[7],x=i[11],w=i[15],_=n[0],b=n[4],y=n[8],I=n[12],P=n[1],L=n[5],N=n[9],U=n[13],D=n[2],B=n[6],W=n[10],z=n[14],J=n[3],H=n[7],G=n[11],Z=n[15];return r[0]=a*_+o*P+l*D+c*J,r[4]=a*b+o*L+l*B+c*H,r[8]=a*y+o*N+l*W+c*G,r[12]=a*I+o*U+l*z+c*Z,r[1]=h*_+u*P+d*D+f*J,r[5]=h*b+u*L+d*B+f*H,r[9]=h*y+u*N+d*W+f*G,r[13]=h*I+u*U+d*z+f*Z,r[2]=m*_+v*P+g*D+p*J,r[6]=m*b+v*L+g*B+p*H,r[10]=m*y+v*N+g*W+p*G,r[14]=m*I+v*U+g*z+p*Z,r[3]=S*_+M*P+x*D+w*J,r[7]=S*b+M*L+x*B+w*H,r[11]=S*y+M*N+x*W+w*G,r[15]=S*I+M*U+x*z+w*Z,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],v=t[7],g=t[11],p=t[15],S=l*f-c*d,M=o*f-c*u,x=o*d-l*u,w=a*f-c*h,_=a*d-l*h,b=a*u-o*h;return e*(v*S-g*M+p*x)-i*(m*S-g*w+p*_)+n*(m*M-v*w+p*b)-r*(m*x-v*_+g*b)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],v=t[13],g=t[14],p=t[15],S=e*o-i*a,M=e*l-n*a,x=e*c-r*a,w=i*l-n*o,_=i*c-r*o,b=n*c-r*l,y=h*v-u*m,I=h*g-d*m,P=h*p-f*m,L=u*g-d*v,N=u*p-f*v,U=d*p-f*g,D=S*U-M*N+x*L+w*P-_*I+b*y;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const B=1/D;return t[0]=(o*U-l*N+c*L)*B,t[1]=(n*N-i*U-r*L)*B,t[2]=(v*b-g*_+p*w)*B,t[3]=(d*_-u*b-f*w)*B,t[4]=(l*P-a*U-c*I)*B,t[5]=(e*U-n*P+r*I)*B,t[6]=(g*x-m*b-p*M)*B,t[7]=(h*b-d*x+f*M)*B,t[8]=(a*N-o*P+c*y)*B,t[9]=(i*P-e*N-r*y)*B,t[10]=(m*_-v*x+p*S)*B,t[11]=(u*x-h*_-f*S)*B,t[12]=(o*I-a*L-l*y)*B,t[13]=(e*L-i*I+n*y)*B,t[14]=(v*M-m*w-g*S)*B,t[15]=(h*w-u*M+d*S)*B,this}scale(t){const e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,m=r*u,v=a*h,g=a*u,p=o*u,S=l*c,M=l*h,x=l*u,w=i.x,_=i.y,b=i.z;return n[0]=(1-(v+p))*w,n[1]=(f+x)*w,n[2]=(m-M)*w,n[3]=0,n[4]=(f-x)*_,n[5]=(1-(d+p))*_,n[6]=(g+S)*_,n[7]=0,n[8]=(m+M)*b,n[9]=(g-S)*b,n[10]=(1-(d+v))*b,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Kn.set(n[0],n[1],n[2]).length();const o=Kn.set(n[4],n[5],n[6]).length(),l=Kn.set(n[8],n[9],n[10]).length();r<0&&(a=-a),Oi.copy(this);const c=1/a,h=1/o,u=1/l;return Oi.elements[0]*=c,Oi.elements[1]*=c,Oi.elements[2]*=c,Oi.elements[4]*=h,Oi.elements[5]*=h,Oi.elements[6]*=h,Oi.elements[8]*=u,Oi.elements[9]*=u,Oi.elements[10]*=u,e.setFromRotationMatrix(Oi),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=Yi,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n);let m,v;if(l)m=r/(a-r),v=a*r/(a-r);else if(o===Yi)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===ra)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=Yi,l=!1){const c=this.elements,h=2/(e-t),u=2/(i-n),d=-(e+t)/(e-t),f=-(i+n)/(i-n);let m,v;if(l)m=1/(a-r),v=a/(a-r);else if(o===Yi)m=-2/(a-r),v=-(a+r)/(a-r);else if(o===ra)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Kn=new C,Oi=new we,Id=new C(0,0,0),kd=new C(1,1,1),wn=new C,fr=new C,wi=new C,Bl=new we,zl=new ki;class yn{constructor(t=0,e=0,i=0,n=yn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ve(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ve(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:ae("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Bl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Bl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zl.setFromEuler(this),this.setFromQuaternion(zl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}yn.DEFAULT_ORDER="XYZ";class ml{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Nd=0;const Gl=new C,Jn=new ki,hn=new we,pr=new C,Ps=new C,Ud=new C,Fd=new ki,Wl=new C(1,0,0),Hl=new C(0,1,0),Vl=new C(0,0,1),Yl={type:"added"},Od={type:"removed"},$n={type:"childadded",child:null},La={type:"childremoved",child:null};class Si extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Nd++}),this.uuid=_n(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Si.DEFAULT_UP.clone();const t=new C,e=new yn,i=new ki,n=new C(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new we},normalMatrix:{value:new de}}),this.matrix=new we,this.matrixWorld=new we,this.matrixAutoUpdate=Si.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Si.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ml,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Jn.setFromAxisAngle(t,e),this.quaternion.multiply(Jn),this}rotateOnWorldAxis(t,e){return Jn.setFromAxisAngle(t,e),this.quaternion.premultiply(Jn),this}rotateX(t){return this.rotateOnAxis(Wl,t)}rotateY(t){return this.rotateOnAxis(Hl,t)}rotateZ(t){return this.rotateOnAxis(Vl,t)}translateOnAxis(t,e){return Gl.copy(t).applyQuaternion(this.quaternion),this.position.add(Gl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wl,t)}translateY(t){return this.translateOnAxis(Hl,t)}translateZ(t){return this.translateOnAxis(Vl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?pr.copy(t):pr.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),Ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hn.lookAt(Ps,pr,this.up):hn.lookAt(pr,Ps,this.up),this.quaternion.setFromRotationMatrix(hn),n&&(hn.extractRotation(n.matrixWorld),Jn.setFromRotationMatrix(hn),this.quaternion.premultiply(Jn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Te("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Yl),$n.child=t,this.dispatchEvent($n),$n.child=null):Te("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Od),La.child=t,this.dispatchEvent(La),La.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Yl),$n.child=t,this.dispatchEvent($n),$n.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ps,t,Ud),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ps,Fd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=n,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Si.DEFAULT_UP=new C(0,1,0);Si.DEFAULT_MATRIX_AUTO_UPDATE=!0;Si.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class me extends Si{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bd={type:"move"};class Ia{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new me,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new me,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new me,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const g=e.getJointPose(v,i),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Bd)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new me;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Rh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Tn={h:0,s:0,l:0},mr={h:0,s:0,l:0};function ka(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class It{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,_e.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=_e.workingColorSpace){return this.r=t,this.g=e,this.b=i,_e.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=_e.workingColorSpace){if(t=ul(t,1),e=ve(e,0,1),i=ve(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ka(a,r,t+1/3),this.g=ka(a,r,t),this.b=ka(a,r,t-1/3)}return _e.colorSpaceToWorking(this,n),this}setStyle(t,e=Le){function i(r){r!==void 0&&parseFloat(r)<1&&ae("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ae("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);ae("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){const i=Rh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):ae("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Sn(t.r),this.g=Sn(t.g),this.b=Sn(t.b),this}copyLinearToSRGB(t){return this.r=Ss(t.r),this.g=Ss(t.g),this.b=Ss(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return _e.workingToColorSpace(hi.copy(this),t),Math.round(ve(hi.r*255,0,255))*65536+Math.round(ve(hi.g*255,0,255))*256+Math.round(ve(hi.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=_e.workingColorSpace){_e.workingToColorSpace(hi.copy(this),e);const i=hi.r,n=hi.g,r=hi.b,a=Math.max(i,n,r),o=Math.min(i,n,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=_e.workingColorSpace){return _e.workingToColorSpace(hi.copy(this),e),t.r=hi.r,t.g=hi.g,t.b=hi.b,t}getStyle(t=Le){_e.workingToColorSpace(hi.copy(this),t);const e=hi.r,i=hi.g,n=hi.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Tn),this.setHSL(Tn.h+t,Tn.s+e,Tn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Tn),t.getHSL(mr);const i=Zs(Tn.h,mr.h,e),n=Zs(Tn.s,mr.s,e),r=Zs(Tn.l,mr.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const hi=new It;It.NAMES=Rh;class zd extends Si{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Bi=new C,un=new C,Na=new C,dn=new C,Qn=new C,jn=new C,Xl=new C,Ua=new C,Fa=new C,Oa=new C,Ba=new He,za=new He,Ga=new He;class Ii{constructor(t=new C,e=new C,i=new C){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Bi.subVectors(t,e),n.cross(Bi);const r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Bi.subVectors(n,e),un.subVectors(i,e),Na.subVectors(t,e);const a=Bi.dot(Bi),o=Bi.dot(un),l=Bi.dot(Na),c=un.dot(un),h=un.dot(Na),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,dn)===null?!1:dn.x>=0&&dn.y>=0&&dn.x+dn.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,dn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,dn.x),l.addScaledVector(a,dn.y),l.addScaledVector(o,dn.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return Ba.setScalar(0),za.setScalar(0),Ga.setScalar(0),Ba.fromBufferAttribute(t,e),za.fromBufferAttribute(t,i),Ga.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(Ba,r.x),a.addScaledVector(za,r.y),a.addScaledVector(Ga,r.z),a}static isFrontFacing(t,e,i,n){return Bi.subVectors(i,e),un.subVectors(t,e),Bi.cross(un).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Bi.subVectors(this.c,this.b),un.subVectors(this.a,this.b),Bi.cross(un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ii.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ii.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return Ii.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return Ii.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ii.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,r=this.c;let a,o;Qn.subVectors(n,i),jn.subVectors(r,i),Ua.subVectors(t,i);const l=Qn.dot(Ua),c=jn.dot(Ua);if(l<=0&&c<=0)return e.copy(i);Fa.subVectors(t,n);const h=Qn.dot(Fa),u=jn.dot(Fa);if(h>=0&&u<=h)return e.copy(n);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(Qn,a);Oa.subVectors(t,r);const f=Qn.dot(Oa),m=jn.dot(Oa);if(m>=0&&f<=m)return e.copy(r);const v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(i).addScaledVector(jn,o);const g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return Xl.subVectors(r,n),o=(u-h)/(u-h+(f-m)),e.copy(n).addScaledVector(Xl,o);const p=1/(g+v+d);return a=v*p,o=d*p,e.copy(i).addScaledVector(Qn,a).addScaledVector(jn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class qn{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(zi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(zi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=zi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,zi):zi.fromBufferAttribute(r,a),zi.applyMatrix4(t.matrixWorld),this.expandByPoint(zi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),gr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),gr.copy(i.boundingBox)),gr.applyMatrix4(t.matrixWorld),this.union(gr)}const n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,zi),zi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Rs),vr.subVectors(this.max,Rs),ts.subVectors(t.a,Rs),es.subVectors(t.b,Rs),is.subVectors(t.c,Rs),An.subVectors(es,ts),Cn.subVectors(is,es),Fn.subVectors(ts,is);let e=[0,-An.z,An.y,0,-Cn.z,Cn.y,0,-Fn.z,Fn.y,An.z,0,-An.x,Cn.z,0,-Cn.x,Fn.z,0,-Fn.x,-An.y,An.x,0,-Cn.y,Cn.x,0,-Fn.y,Fn.x,0];return!Wa(e,ts,es,is,vr)||(e=[1,0,0,0,1,0,0,0,1],!Wa(e,ts,es,is,vr))?!1:(br.crossVectors(An,Cn),e=[br.x,br.y,br.z],Wa(e,ts,es,is,vr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,zi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(zi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(fn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),fn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),fn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),fn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),fn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),fn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),fn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),fn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(fn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const fn=[new C,new C,new C,new C,new C,new C,new C,new C],zi=new C,gr=new qn,ts=new C,es=new C,is=new C,An=new C,Cn=new C,Fn=new C,Rs=new C,vr=new C,br=new C,On=new C;function Wa(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){On.fromArray(s,r);const o=n.x*Math.abs(On.x)+n.y*Math.abs(On.y)+n.z*Math.abs(On.z),l=t.dot(On),c=e.dot(On),h=i.dot(On);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const $e=new C,xr=new mt;let Gd=0;class si extends Xn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ah,this.updateRanges=[],this.gpuType=Vi,this.version=0,this._normalizationScale=t!==void 0?ga(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)xr.fromBufferAttribute(this,e),xr.applyMatrix3(t),this.setXY(e,xr.x,xr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix3(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix4(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyNormalMatrix(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.transformDirection(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):dl(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):fl(t,this.array)}}class Dh extends si{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Lh extends si{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class ye extends si{constructor(t,e,i){super(new Float32Array(t),e,i)}}const Wd=new qn,Ds=new C,Ha=new C;class ar{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Wd.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ds.subVectors(t,this.center);const e=Ds.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Ds,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ha.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ds.copy(t.center).add(Ha)),this.expandByPoint(Ds.copy(t.center).sub(Ha))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Hd=0;const Ri=new we,Va=new Si,ns=new C,Ti=new qn,Ls=new qn,ii=new C;class Ze extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Hd++}),this.uuid=_n(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(od(t)?Lh:Dh)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new de().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ri.makeRotationFromQuaternion(t),this.applyMatrix4(Ri),this}rotateX(t){return Ri.makeRotationX(t),this.applyMatrix4(Ri),this}rotateY(t){return Ri.makeRotationY(t),this.applyMatrix4(Ri),this}rotateZ(t){return Ri.makeRotationZ(t),this.applyMatrix4(Ri),this}translate(t,e,i){return Ri.makeTranslation(t,e,i),this.applyMatrix4(Ri),this}scale(t,e,i){return Ri.makeScale(t,e,i),this.applyMatrix4(Ri),this}lookAt(t){return Va.lookAt(t),Va.updateMatrix(),this.applyMatrix4(Va.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ns).negate(),this.translate(ns.x,ns.y,ns.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,r=t.length;n<r;n++){const a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ye(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&ae("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Te("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const r=e[i];Ti.setFromBufferAttribute(r),this.morphTargetsRelative?(ii.addVectors(this.boundingBox.min,Ti.min),this.boundingBox.expandByPoint(ii),ii.addVectors(this.boundingBox.max,Ti.max),this.boundingBox.expandByPoint(ii)):(this.boundingBox.expandByPoint(Ti.min),this.boundingBox.expandByPoint(Ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Te('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ar);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Te("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){const i=this.boundingSphere.center;if(Ti.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Ls.setFromBufferAttribute(o),this.morphTargetsRelative?(ii.addVectors(Ti.min,Ls.min),Ti.expandByPoint(ii),ii.addVectors(Ti.max,Ls.max),Ti.expandByPoint(ii)):(Ti.expandByPoint(Ls.min),Ti.expandByPoint(Ls.max))}Ti.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)ii.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(ii));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ii.fromBufferAttribute(o,c),l&&(ns.fromBufferAttribute(t,c),ii.add(ns)),n=Math.max(n,i.distanceToSquared(ii))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Te('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Te("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,r=e.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new si(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new C,l[I]=new C;const h=new C,u=new C,d=new C,f=new mt,m=new mt,v=new mt,g=new C,p=new C;function S(I,P,L){c[I]=c[P]=c[L]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,P),d.fromBufferAttribute(i,L),f.fromBufferAttribute(r,I),m.fromBufferAttribute(r,P),v.fromBufferAttribute(r,L),u.sub(h),d.sub(h),m.sub(f),v.sub(f);const N=1/(m.x*v.y-v.x*m.y);isFinite(N)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(d,-m.y).multiplyScalar(N),p.copy(d).multiplyScalar(m.x).addScaledVector(u,-v.x).multiplyScalar(N),o[I].add(g),o[P].add(g),o[L].add(g),l[I].add(p),l[P].add(p),l[L].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let I=0,P=M.length;I<P;++I){const L=M[I],N=L.start,U=L.count;for(let D=N,B=N+U;D<B;D+=3)S(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const x=new C,w=new C,_=new C,b=new C;function y(I){_.fromBufferAttribute(n,I),b.copy(_);const P=o[I];x.copy(P),x.sub(_.multiplyScalar(_.dot(P))).normalize(),w.crossVectors(b,P);const N=w.dot(l[I])<0?-1:1;a.setXYZW(I,x.x,x.y,x.z,N)}for(let I=0,P=i.count;I<P;++I)c[I]&&y(I);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new si(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const n=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let d=0,f=t.count;d<f;d+=3){const m=t.getX(d+0),v=t.getX(d+1),g=t.getX(d+2);n.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ii.fromBufferAttribute(t,e),ii.normalize(),t.setXYZ(e,ii.x,ii.y,ii.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new si(d,h,u)}if(this.index===null)return ae("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ze,i=this.index.array,n=this.attributes;for(const o in n){const l=n[o],c=t(l,i);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const n=t.attributes;for(const c in n){const h=n[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vd{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ah,this.updateRanges=[],this.version=0,this.uuid=_n()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,r=this.stride;n<r;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=ql(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=ql(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function ql(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=_n()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const fi=new C;class la{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?ga(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)fi.fromBufferAttribute(this,e),fi.applyMatrix4(t),this.setXYZ(e,fi.x,fi.y,fi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)fi.fromBufferAttribute(this,e),fi.applyNormalMatrix(t),this.setXYZ(e,fi.x,fi.y,fi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)fi.fromBufferAttribute(this,e),fi.transformDirection(t),this.setXYZ(e,fi.x,fi.y,fi.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=r,this}clone(t){if(t===void 0){oa("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return new si(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new la(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){oa("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):dl(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):fl(t,this.data.array)}}const Ya=new C,Yd=new C,Xd=new de;class Ki{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=Ya.subVectors(i,e).cross(Yd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const n=t.delta(Ya),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Xd.getNormalMatrix(t),n=this.coplanarPoint(Ya).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let qd=0;class or extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qd++}),this.uuid=_n(),this.name="",this.type="Material",this.blending=Xs,this.side=Ln,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ah,this.blendDst=oh,this.blendEquation=vs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=Qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=td,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ca,this.stencilZFail=Ca,this.stencilZPass=Ca,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){ae(`Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){ae(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new It().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ki().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new mt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new mt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Hs extends or{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ss;const Is=new C,rs=new C,as=new C,os=new mt,ks=new mt,Ih=new we,Sr=new C,Ns=new C,yr=new C,Zl=new mt,Xa=new mt,Kl=new mt;class Mr extends Si{constructor(t=new Hs){if(super(),this.isSprite=!0,this.type="Sprite",ss===void 0){ss=new Ze;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Vd(e,5);ss.setIndex([0,1,2,0,2,3]),ss.setAttribute("position",new la(i,3,0,!1)),ss.setAttribute("uv",new la(i,2,3,!1))}this.geometry=ss,this.material=t,this.center=new mt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Te('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),rs.setFromMatrixScale(this.matrixWorld),Ih.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),as.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&rs.multiplyScalar(-as.z);const i=this.material.rotation;let n,r;i!==0&&(r=Math.cos(i),n=Math.sin(i));const a=this.center;_r(Sr.set(-.5,-.5,0),as,a,rs,n,r),_r(Ns.set(.5,-.5,0),as,a,rs,n,r),_r(yr.set(.5,.5,0),as,a,rs,n,r),Zl.set(0,0),Xa.set(1,0),Kl.set(1,1);let o=t.ray.intersectTriangle(Sr,Ns,yr,!1,Is);if(o===null&&(_r(Ns.set(-.5,.5,0),as,a,rs,n,r),Xa.set(0,1),o=t.ray.intersectTriangle(Sr,yr,Ns,!1,Is),o===null))return;const l=t.ray.origin.distanceTo(Is);l<t.near||l>t.far||e.push({distance:l,point:Is.clone(),uv:Ii.getInterpolation(Is,Sr,Ns,yr,Zl,Xa,Kl,new mt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function _r(s,t,e,i,n,r){os.subVectors(s,e).addScalar(.5).multiply(i),n!==void 0?(ks.x=r*os.x-n*os.y,ks.y=n*os.x+r*os.y):ks.copy(os),s.copy(t),s.x+=ks.x,s.y+=ks.y,s.applyMatrix4(Ih)}const pn=new C,qa=new C,wr=new C,Tr=new C;class gl{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,pn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=pn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(pn.copy(this.origin).addScaledVector(this.direction,e),pn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){qa.copy(t).add(e).multiplyScalar(.5),wr.copy(e).sub(t).normalize(),Tr.copy(this.origin).sub(qa);const r=t.distanceTo(e)*.5,a=-this.direction.dot(wr),o=Tr.dot(this.direction),l=-Tr.dot(wr),c=Tr.lengthSq(),h=Math.abs(1-a*a);let u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){const v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(qa).addScaledVector(wr,d),f}intersectSphere(t,e){if(t.radius<0)return null;pn.subVectors(t.center,this.origin);const i=pn.dot(this.direction),n=pn.dot(pn)-i*i,r=t.radius*t.radius;if(n>r)return null;const a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,pn)!==null}intersectTriangle(t,e,i,n,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,m=e.x-a.x,v=e.y-a.y,g=e.z-a.z,p=i.x-a.x,S=i.y-a.y,M=i.z-a.z,x=Math.abs(l),w=Math.abs(c),_=Math.abs(h);let b,y,I,P,L,N,U,D,B,W,z,J;if(x>=w&&x>=_?(I=l,N=u,B=m,J=p,l>=0?(b=c,y=h,P=d,L=f,U=v,D=g,W=S,z=M):(b=h,y=c,P=f,L=d,U=g,D=v,W=M,z=S)):w>=_?(I=c,N=d,B=v,J=S,c>=0?(b=h,y=l,P=f,L=u,U=g,D=m,W=M,z=p):(b=l,y=h,P=u,L=f,U=m,D=g,W=p,z=M)):(I=h,N=f,B=g,J=M,h>=0?(b=l,y=c,P=u,L=d,U=m,D=v,W=p,z=S):(b=c,y=l,P=d,L=u,U=v,D=m,W=S,z=p)),I===0)return null;const H=b/I,G=y/I,Z=1/I,Mt=P-H*N,et=L-G*N,Y=U-H*B,ot=D-G*B,pt=W-H*J,vt=z-G*J,ft=pt*ot-vt*Y,kt=Mt*vt-et*pt,Se=Y*et-ot*Mt;if(n){if(ft<0||kt<0||Se<0)return null}else if((ft<0||kt<0||Se<0)&&(ft>0||kt>0||Se>0))return null;const Gt=ft+kt+Se;if(Gt===0)return null;const ee=Z*(ft*N+kt*B+Se*J);return(Gt>0?ee<0:ee>0)?null:this.at(ee/Gt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ot extends or{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=lh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Jl=new we,Bn=new gl,Ar=new ar,$l=new C,Cr=new C,Er=new C,Pr=new C,Za=new C,Rr=new C,Ql=new C,Dr=new C;class dt extends Si{constructor(t=new Ze,e=new Ot){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){const o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const o=this.morphTargetInfluences;if(r&&o){Rr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Za.fromBufferAttribute(u,t),a?Rr.addScaledVector(Za,h):Rr.addScaledVector(Za.sub(e),h))}e.add(Rr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ar.copy(i.boundingSphere),Ar.applyMatrix4(r),Bn.copy(t.ray).recast(t.near),!(Ar.containsPoint(Bn.origin)===!1&&(Bn.intersectSphere(Ar,$l)===null||Bn.origin.distanceToSquared($l)>(t.far-t.near)**2))&&(Jl.copy(r).invert(),Bn.copy(t.ray).applyMatrix4(Jl),!(i.boundingBox!==null&&Bn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Bn)))}_computeIntersections(t,e,i){let n;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){const g=d[m],p=a[g.materialIndex],S=Math.max(g.start,f.start),M=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=S,w=M;x<w;x+=3){const _=o.getX(x),b=o.getX(x+1),y=o.getX(x+2);n=Lr(this,p,t,i,c,h,u,_,b,y),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{const m=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){const S=o.getX(g),M=o.getX(g+1),x=o.getX(g+2);n=Lr(this,a,t,i,c,h,u,S,M,x),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){const g=d[m],p=a[g.materialIndex],S=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=S,w=M;x<w;x+=3){const _=x,b=x+1,y=x+2;n=Lr(this,p,t,i,c,h,u,_,b,y),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{const m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){const S=g,M=g+1,x=g+2;n=Lr(this,a,t,i,c,h,u,S,M,x),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}}}function Zd(s,t,e,i,n,r,a,o){let l;if(t.side===xi?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===Ln,o),l===null)return null;Dr.copy(o),Dr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Dr);return c<e.near||c>e.far?null:{distance:c,point:Dr.clone(),object:s}}function Lr(s,t,e,i,n,r,a,o,l,c){s.getVertexPosition(o,Cr),s.getVertexPosition(l,Er),s.getVertexPosition(c,Pr);const h=Zd(s,t,e,i,Cr,Er,Pr,Ql);if(h){const u=new C;Ii.getBarycoord(Ql,Cr,Er,Pr,u),n&&(h.uv=Ii.getInterpolatedAttribute(n,o,l,c,u,new mt)),r&&(h.uv1=Ii.getInterpolatedAttribute(r,o,l,c,u,new mt)),a&&(h.normal=Ii.getInterpolatedAttribute(a,o,l,c,u,new C),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new C,materialIndex:0};Ii.getNormal(Cr,Er,Pr,d.normal),h.face=d,h.barycoord=u}return h}class kh extends ui{constructor(t=null,e=1,i=1,n,r,a,o,l,c=ai,h=ai,u,d){super(null,a,o,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ca extends si{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ls=new we,jl=new we,Ir=[],tc=new qn,Kd=new we,Us=new dt,Fs=new ar;class $r extends dt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ca(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Kd)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new qn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ls),tc.copy(t.boundingBox).applyMatrix4(ls),this.boundingBox.union(tc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ar),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ls),Fs.copy(t.boundingSphere).applyMatrix4(ls),this.boundingSphere.union(Fs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){const i=this.matrixWorld,n=this.count;if(Us.geometry=this.geometry,Us.material=this.material,Us.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fs.copy(this.boundingSphere),Fs.applyMatrix4(i),t.ray.intersectsSphere(Fs)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,ls),jl.multiplyMatrices(i,ls),Us.matrixWorld=jl,Us.raycast(t,Ir);for(let a=0,o=Ir.length;a<o;a++){const l=Ir[a];l.instanceId=r,l.object=this,e.push(l)}Ir.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ca(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new kh(new Float32Array(n*this.count),n,this.count,ol,Vi));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const zn=new ar,Jd=new mt(.5,.5),kr=new C;class ha{constructor(t=new Ki,e=new Ki,i=new Ki,n=new Ki,r=new Ki,a=new Ki){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Yi,i=!1){const n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],v=r[9],g=r[10],p=r[11],S=r[12],M=r[13],x=r[14],w=r[15];if(n[0].setComponents(c-a,f-h,p-m,w-S).normalize(),n[1].setComponents(c+a,f+h,p+m,w+S).normalize(),n[2].setComponents(c+o,f+u,p+v,w+M).normalize(),n[3].setComponents(c-o,f-u,p-v,w-M).normalize(),i)n[4].setComponents(l,d,g,x).normalize(),n[5].setComponents(c-l,f-d,p-g,w-x).normalize();else if(n[4].setComponents(c-l,f-d,p-g,w-x).normalize(),e===Yi)n[5].setComponents(c+l,f+d,p+g,w+x).normalize();else if(e===ra)n[5].setComponents(l,d,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),zn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),zn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(zn)}intersectsSprite(t){zn.center.set(0,0,0);const e=Jd.distanceTo(t.center);return zn.radius=.7071067811865476+e,zn.applyMatrix4(t.matrixWorld),this.intersectsSphere(zn)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(kr.x=n.normal.x>0?t.max.x:t.min.x,kr.y=n.normal.y>0?t.max.y:t.min.y,kr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(kr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const ec=new we;class vl{constructor(){this.coordinateSystem=Yi,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){const r=e[n];ec.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new ha),i[n].setFromProjectionMatrix(ec,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new ha),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new vl().copy(this)}}class Nh extends ui{constructor(t=[],e=Ms,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ri extends ui{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ws extends ui{constructor(t,e,i=en,n,r,a,o=ai,l=ai,c,h=In,u=1){if(h!==In&&h!==Dn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new pl(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class Uh extends ws{constructor(t,e=en,i=Ms,n,r,a=ai,o=ai,l,c=In){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Fh extends ui{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Qi extends Ze{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};const o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;m("z","y","x",-1,-1,i,e,t,a,r,0),m("z","y","x",1,-1,i,e,-t,a,r,1),m("x","z","y",1,1,t,i,e,n,a,2),m("x","z","y",1,-1,t,i,-e,n,a,3),m("x","y","z",1,-1,t,e,i,n,r,4),m("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new ye(c,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(u,2));function m(v,g,p,S,M,x,w,_,b,y,I){const P=x/b,L=w/y,N=x/2,U=w/2,D=_/2,B=b+1,W=y+1;let z=0,J=0;const H=new C;for(let G=0;G<W;G++){const Z=G*L-U;for(let Mt=0;Mt<B;Mt++){const et=Mt*P-N;H[v]=et*S,H[g]=Z*M,H[p]=D,c.push(H.x,H.y,H.z),H[v]=0,H[g]=0,H[p]=_>0?1:-1,h.push(H.x,H.y,H.z),u.push(Mt/b),u.push(1-G/y),z+=1}}for(let G=0;G<y;G++)for(let Z=0;Z<b;Z++){const Mt=d+Z+B*G,et=d+Z+B*(G+1),Y=d+(Z+1)+B*(G+1),ot=d+(Z+1)+B*G;l.push(Mt,et,ot),l.push(et,Y,ot),J+=6}o.addGroup(f,J,I),f+=J,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class ua extends Ze{constructor(t=1,e=1,i=4,n=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:n,heightSegments:r},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),n=Math.max(3,Math.floor(n)),r=Math.max(1,Math.floor(r));const a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,m=i*2+r,v=n+1,g=new C,p=new C;for(let S=0;S<=m;S++){let M=0,x=0,w=0,_=0;if(S<=i){const I=S/i,P=I*Math.PI/2;x=-h-t*Math.cos(P),w=t*Math.sin(P),_=-t*Math.cos(P),M=I*u}else if(S<=i+r){const I=(S-i)/r;x=-h+I*e,w=t,_=0,M=u+I*d}else{const I=(S-i-r)/i,P=I*Math.PI/2;x=h+t*Math.sin(P),w=t*Math.cos(P),_=t*Math.sin(P),M=u+d+I*u}const b=Math.max(0,Math.min(1,M/f));let y=0;S===0?y=.5/n:S===m&&(y=-.5/n);for(let I=0;I<=n;I++){const P=I/n,L=P*Math.PI*2,N=Math.sin(L),U=Math.cos(L);p.x=-w*U,p.y=x,p.z=w*N,o.push(p.x,p.y,p.z),g.set(-w*U,_,w*N),g.normalize(),l.push(g.x,g.y,g.z),c.push(P+y,b)}if(S>0){const I=(S-1)*v;for(let P=0;P<n;P++){const L=I+P,N=I+P+1,U=S*v+P,D=S*v+P+1;a.push(L,N,U),a.push(N,D,U)}}}this.setIndex(a),this.setAttribute("position",new ye(o,3)),this.setAttribute("normal",new ye(l,3)),this.setAttribute("uv",new ye(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ua(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class ys extends Ze{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new C,h=new mt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=i+u/e*n;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ye(a,3)),this.setAttribute("normal",new ye(o,3)),this.setAttribute("uv",new ye(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ys(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class ze extends Ze{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;n=Math.floor(n),r=Math.floor(r);const h=[],u=[],d=[],f=[];let m=0;const v=[],g=i/2;let p=0;S(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ye(u,3)),this.setAttribute("normal",new ye(d,3)),this.setAttribute("uv",new ye(f,2));function S(){const x=new C,w=new C;let _=0;const b=(e-t)/i;for(let y=0;y<=r;y++){const I=[],P=y/r,L=P*(e-t)+t;for(let N=0;N<=n;N++){const U=N/n,D=U*l+o,B=Math.sin(D),W=Math.cos(D);w.x=L*B,w.y=-P*i+g,w.z=L*W,u.push(w.x,w.y,w.z),x.set(B,b,W).normalize(),d.push(x.x,x.y,x.z),f.push(U,1-P),I.push(m++)}v.push(I)}for(let y=0;y<n;y++)for(let I=0;I<r;I++){const P=v[I][y],L=v[I+1][y],N=v[I+1][y+1],U=v[I][y+1];(t>0||I!==0)&&(h.push(P,L,U),_+=3),(e>0||I!==r-1)&&(h.push(L,N,U),_+=3)}c.addGroup(p,_,0),p+=_}function M(x){const w=m,_=new mt,b=new C;let y=0;const I=x===!0?t:e,P=x===!0?1:-1;for(let N=1;N<=n;N++)u.push(0,g*P,0),d.push(0,P,0),f.push(.5,.5),m++;const L=m;for(let N=0;N<=n;N++){const D=N/n*l+o,B=Math.cos(D),W=Math.sin(D);b.x=I*W,b.y=g*P,b.z=I*B,u.push(b.x,b.y,b.z),d.push(0,P,0),_.x=B*.5+.5,_.y=W*.5*P+.5,f.push(_.x,_.y),m++}for(let N=0;N<n;N++){const U=w+N,D=L+N;x===!0?h.push(D,D+1,U):h.push(D+1,D,U),y+=3}c.addGroup(p,y,x===!0?1:2),p+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class sn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ae("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let n=0;const r=i.length;let a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);const h=i[n],d=i[n+1]-h,f=(a-h)/d;return(n+f)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);const a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new mt:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new C,n=[],r=[],a=[],o=new C,l=new we;for(let f=0;f<=t;f++){const m=f/t;n[f]=this.getTangentAt(m,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE;const h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(ve(n[f-1].dot(n[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(n[f],r[f])}if(e===!0){let f=Math.acos(ve(r[0].dot(r[t]),-1,1));f/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(n[m],f*m)),a[m].crossVectors(n[m],r[m])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class bl extends sn{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new mt){const i=e,n=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $d extends bl{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function xl(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,n(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+i*o}}}const ic=new C,nc=new C,Ka=new xl,Ja=new xl,$a=new xl;class Zi extends sn{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new C){const i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(nc.subVectors(n[0],n[1]).add(n[0]),c=nc);const u=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(ic.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=ic),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),Ka.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,v,g),Ja.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,v,g),$a.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,v,g)}else this.curveType==="catmullrom"&&(Ka.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Ja.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),$a.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(Ka.calc(l),Ja.calc(l),$a.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new C().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function sc(s,t,e,i,n){const r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function Qd(s,t){const e=1-s;return e*e*t}function jd(s,t){return 2*(1-s)*s*t}function tf(s,t){return s*s*t}function Ks(s,t,e,i){return Qd(s,t)+jd(s,e)+tf(s,i)}function ef(s,t){const e=1-s;return e*e*e*t}function nf(s,t){const e=1-s;return 3*e*e*s*t}function sf(s,t){return 3*(1-s)*s*s*t}function rf(s,t){return s*s*s*t}function Js(s,t,e,i,n){return ef(s,t)+nf(s,e)+sf(s,i)+rf(s,n)}class Oh extends sn{constructor(t=new mt,e=new mt,i=new mt,n=new mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new mt){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Js(t,n.x,r.x,a.x,o.x),Js(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class af extends sn{constructor(t=new C,e=new C,i=new C,n=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new C){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Js(t,n.x,r.x,a.x,o.x),Js(t,n.y,r.y,a.y,o.y),Js(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Bh extends sn{constructor(t=new mt,e=new mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new mt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class of extends sn{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class zh extends sn{constructor(t=new mt,e=new mt,i=new mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new mt){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(Ks(t,n.x,r.x,a.x),Ks(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Gh extends sn{constructor(t=new C,e=new C,i=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new C){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(Ks(t,n.x,r.x,a.x),Ks(t,n.y,r.y,a.y),Ks(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Sl extends sn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new mt){const i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(sc(o,l.x,c.x,h.x,u.x),sc(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new mt().fromArray(n))}return this}}var da=Object.freeze({__proto__:null,ArcCurve:$d,CatmullRomCurve3:Zi,CubicBezierCurve:Oh,CubicBezierCurve3:af,EllipseCurve:bl,LineCurve:Bh,LineCurve3:of,QuadraticBezierCurve:zh,QuadraticBezierCurve3:Gh,SplineCurve:Sl});class lf extends sn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new da[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),n=this.getCurveLengths();let r=0;for(;r<n.length;){if(n[r]>=i){const a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let n=0,r=this.curves;n<r.length;n++){const a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(new da[n.type]().fromJSON(n))}return this.cacheLengths=null,this}}class rc extends lf{constructor(t){super(),this.type="Path",this.currentPoint=new mt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Bh(this.currentPoint.clone(),new mt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){const r=new zh(this.currentPoint.clone(),new mt(t,e),new mt(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){const o=new Oh(this.currentPoint.clone(),new mt(t,e),new mt(i,n),new mt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Sl(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){const c=new bl(t,e,i,n,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class bi extends rc{constructor(t){super(t),this.uuid=_n(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(new rc().fromJSON(n))}return this}}function cf(s,t,e=2){const i=t&&t.length,n=i?t[0]*e:s.length;let r=Wh(s,0,n,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=pf(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<n;d+=e){const f=s[d],m=s[d+1];f<o&&(o=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return nr(r,a,e,o,l,c,0),a}function Wh(s,t,e,i,n){let r;if(n===Tf(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=ac(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=ac(a/i|0,s[a],s[a+1],r);return r&&Ts(r,r.next)&&(rr(r),r=r.next),r}function Yn(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(Ts(e,e.next)||Xe(e.prev,e,e.next)===0)){if(rr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function nr(s,t,e,i,n,r,a){if(!s)return;!a&&r&&xf(s,i,n,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?uf(s,i,n,r):hf(s)){t.push(l.i,s.i,c.i),rr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=df(Yn(s),t),nr(s,t,e,i,n,r,2)):a===2&&ff(s,t,e,i,n,r):nr(Yn(s),t,e,i,n,r,1);break}}}function hf(s){const t=s.prev,e=s,i=s.next;if(Xe(t,e,i)>=0)return!1;const n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),d=Math.max(n,r,a),f=Math.max(o,l,c);let m=i.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Vs(n,o,r,l,a,c,m.x,m.y)&&Xe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function uf(s,t,e,i){const n=s.prev,r=s,a=s.next;if(Xe(n,r,a)>=0)return!1;const o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,d=a.y,f=Math.min(o,l,c),m=Math.min(h,u,d),v=Math.max(o,l,c),g=Math.max(h,u,d),p=Zo(f,m,t,e,i),S=Zo(v,g,t,e,i);let M=s.prevZ,x=s.nextZ;for(;M&&M.z>=p&&x&&x.z<=S;){if(M.x>=f&&M.x<=v&&M.y>=m&&M.y<=g&&M!==n&&M!==a&&Vs(o,h,l,u,c,d,M.x,M.y)&&Xe(M.prev,M,M.next)>=0||(M=M.prevZ,x.x>=f&&x.x<=v&&x.y>=m&&x.y<=g&&x!==n&&x!==a&&Vs(o,h,l,u,c,d,x.x,x.y)&&Xe(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;M&&M.z>=p;){if(M.x>=f&&M.x<=v&&M.y>=m&&M.y<=g&&M!==n&&M!==a&&Vs(o,h,l,u,c,d,M.x,M.y)&&Xe(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;x&&x.z<=S;){if(x.x>=f&&x.x<=v&&x.y>=m&&x.y<=g&&x!==n&&x!==a&&Vs(o,h,l,u,c,d,x.x,x.y)&&Xe(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function df(s,t){let e=s;do{const i=e.prev,n=e.next.next;!Ts(i,n)&&Vh(i,e,e.next,n)&&sr(i,n)&&sr(n,i)&&(t.push(i.i,e.i,n.i),rr(e),rr(e.next),e=s=n),e=e.next}while(e!==s);return Yn(e)}function ff(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Mf(a,o)){let l=Yh(a,o);a=Yn(a,a.next),l=Yn(l,l.next),nr(a,t,e,i,n,r,0),nr(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function pf(s,t,e,i){const n=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=Wh(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(yf(c))}n.sort(mf);for(let r=0;r<n.length;r++)e=gf(n[r],e);return e}function mf(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function gf(s,t){const e=vf(s,t);if(!e)return t;const i=Yh(e,s);return Yn(i,i.next),Yn(e,e.next)}function vf(s,t){let e=t;const i=s.x,n=s.y;let r=-1/0,a;if(Ts(s,e))return e;do{if(Ts(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){const u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Hh(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){const u=Math.abs(n-e.y)/(i-e.x);sr(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&bf(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function bf(s,t){return Xe(s.prev,s,t.prev)<0&&Xe(t.next,s,s.next)<0}function xf(s,t,e,i){let n=s;do n.z===0&&(n.z=Zo(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,Sf(n)}function Sf(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function Zo(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function yf(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Hh(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function Vs(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&Hh(s,t,e,i,n,r,a,o)}function Mf(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!_f(s,t)&&(sr(s,t)&&sr(t,s)&&wf(s,t)&&(Xe(s.prev,s,t.prev)||Xe(s,t.prev,t))||Ts(s,t)&&Xe(s.prev,s,s.next)>0&&Xe(t.prev,t,t.next)>0)}function Xe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Ts(s,t){return s.x===t.x&&s.y===t.y}function Vh(s,t,e,i){const n=Ur(Xe(s,t,e)),r=Ur(Xe(s,t,i)),a=Ur(Xe(e,i,s)),o=Ur(Xe(e,i,t));return!!(n!==r&&a!==o||n===0&&Nr(s,e,t)||r===0&&Nr(s,i,t)||a===0&&Nr(e,s,i)||o===0&&Nr(e,t,i))}function Nr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Ur(s){return s>0?1:s<0?-1:0}function _f(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Vh(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function sr(s,t){return Xe(s.prev,s,s.next)<0?Xe(s,t,s.next)>=0&&Xe(s,s.prev,t)>=0:Xe(s,t,s.prev)<0||Xe(s,s.next,t)<0}function wf(s,t){let e=s,i=!1;const n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Yh(s,t){const e=Ko(s.i,s.x,s.y),i=Ko(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function ac(s,t,e,i){const n=Ko(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function rr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Ko(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Tf(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}class Af{static triangulate(t,e,i=2){return cf(t,e,i)}}class bn{static area(t){const e=t.length;let i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return bn.area(t)<0}static triangulateShape(t,e){const i=[],n=[],r=[];oc(t),lc(i,t);let a=t.length;e.forEach(oc);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,lc(i,e[l]);const o=Af.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function oc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function lc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Mn extends Ze{constructor(t=new bi([new mt(.5,.5),new mt(-.5,.5),new mt(-.5,-.5),new mt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,n=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new ye(n,3)),this.setAttribute("uv",new ye(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,S=e.UVGenerator!==void 0?e.UVGenerator:Cf;let M,x=!1,w,_,b,y;if(p){M=p.getSpacedPoints(h),x=!0,d=!1;const rt=p.isCatmullRomCurve3?p.closed:!1;w=p.computeFrenetFrames(h,rt),_=new C,b=new C,y=new C}d||(g=0,f=0,m=0,v=0);const I=o.extractPoints(c);let P=I.shape;const L=I.holes;if(!bn.isClockWise(P)){P=P.reverse();for(let rt=0,Tt=L.length;rt<Tt;rt++){const St=L[rt];bn.isClockWise(St)&&(L[rt]=St.reverse())}}function U(rt){const St=10000000000000001e-36;let Ft=rt[0];for(let Et=1;Et<=rt.length;Et++){const Jt=Et%rt.length,Rt=rt[Jt],$t=Rt.x-Ft.x,ce=Rt.y-Ft.y,oe=$t*$t+ce*ce,F=Math.max(Math.abs(Rt.x),Math.abs(Rt.y),Math.abs(Ft.x),Math.abs(Ft.y)),Ae=St*F*F;if(oe<=Ae){rt.splice(Jt,1),Et--;continue}Ft=Rt}}U(P),L.forEach(U);const D=L.length,B=P;for(let rt=0;rt<D;rt++){const Tt=L[rt];P=P.concat(Tt)}function W(rt,Tt,St){return Tt||Te("ExtrudeGeometry: vec does not exist"),rt.clone().addScaledVector(Tt,St)}const z=P.length;function J(rt,Tt,St){let Ft,Et,Jt;const Rt=rt.x-Tt.x,$t=rt.y-Tt.y,ce=St.x-rt.x,oe=St.y-rt.y,F=Rt*Rt+$t*$t,Ae=Rt*oe-$t*ce;if(Math.abs(Ae)>Number.EPSILON){const Yt=Math.sqrt(F),Ce=Math.sqrt(ce*ce+oe*oe),_t=Tt.x-$t/Yt,Re=Tt.y+Rt/Yt,Xt=St.x-oe/Ce,Qt=St.y+ce/Ce,R=((Xt-_t)*oe-(Qt-Re)*ce)/(Rt*oe-$t*ce);Ft=_t+Rt*R-rt.x,Et=Re+$t*R-rt.y;const T=Ft*Ft+Et*Et;if(T<=2)return new mt(Ft,Et);Jt=Math.sqrt(T/2)}else{let Yt=!1;Rt>Number.EPSILON?ce>Number.EPSILON&&(Yt=!0):Rt<-Number.EPSILON?ce<-Number.EPSILON&&(Yt=!0):Math.sign($t)===Math.sign(oe)&&(Yt=!0),Yt?(Ft=-$t,Et=Rt,Jt=Math.sqrt(F)):(Ft=Rt,Et=$t,Jt=Math.sqrt(F/2))}return new mt(Ft/Jt,Et/Jt)}const H=[];for(let rt=0,Tt=B.length,St=Tt-1,Ft=rt+1;rt<Tt;rt++,St++,Ft++)St===Tt&&(St=0),Ft===Tt&&(Ft=0),H[rt]=J(B[rt],B[St],B[Ft]);const G=[];let Z,Mt=H.concat();for(let rt=0,Tt=D;rt<Tt;rt++){const St=L[rt];Z=[];for(let Ft=0,Et=St.length,Jt=Et-1,Rt=Ft+1;Ft<Et;Ft++,Jt++,Rt++)Jt===Et&&(Jt=0),Rt===Et&&(Rt=0),Z[Ft]=J(St[Ft],St[Jt],St[Rt]);G.push(Z),Mt=Mt.concat(Z)}let et;if(g===0)et=bn.triangulateShape(B,L);else{const rt=[],Tt=[];for(let St=0;St<g;St++){const Ft=St/g,Et=f*Math.cos(Ft*Math.PI/2),Jt=m*Math.sin(Ft*Math.PI/2)+v;for(let Rt=0,$t=B.length;Rt<$t;Rt++){const ce=W(B[Rt],H[Rt],Jt);kt(ce.x,ce.y,-Et),Ft===0&&rt.push(ce)}for(let Rt=0,$t=D;Rt<$t;Rt++){const ce=L[Rt];Z=G[Rt];const oe=[];for(let F=0,Ae=ce.length;F<Ae;F++){const Yt=W(ce[F],Z[F],Jt);kt(Yt.x,Yt.y,-Et),Ft===0&&oe.push(Yt)}Ft===0&&Tt.push(oe)}}et=bn.triangulateShape(rt,Tt)}const Y=et.length,ot=m+v;for(let rt=0;rt<z;rt++){const Tt=d?W(P[rt],Mt[rt],ot):P[rt];x?(b.copy(w.normals[0]).multiplyScalar(Tt.x),_.copy(w.binormals[0]).multiplyScalar(Tt.y),y.copy(M[0]).add(b).add(_),kt(y.x,y.y,y.z)):kt(Tt.x,Tt.y,0)}for(let rt=1;rt<=h;rt++)for(let Tt=0;Tt<z;Tt++){const St=d?W(P[Tt],Mt[Tt],ot):P[Tt];x?(b.copy(w.normals[rt]).multiplyScalar(St.x),_.copy(w.binormals[rt]).multiplyScalar(St.y),y.copy(M[rt]).add(b).add(_),kt(y.x,y.y,y.z)):kt(St.x,St.y,u/h*rt)}for(let rt=g-1;rt>=0;rt--){const Tt=rt/g,St=f*Math.cos(Tt*Math.PI/2),Ft=m*Math.sin(Tt*Math.PI/2)+v;for(let Et=0,Jt=B.length;Et<Jt;Et++){const Rt=W(B[Et],H[Et],Ft);kt(Rt.x,Rt.y,u+St)}for(let Et=0,Jt=L.length;Et<Jt;Et++){const Rt=L[Et];Z=G[Et];for(let $t=0,ce=Rt.length;$t<ce;$t++){const oe=W(Rt[$t],Z[$t],Ft);x?kt(oe.x,oe.y+M[h-1].y,M[h-1].x+St):kt(oe.x,oe.y,u+St)}}}pt(),vt();function pt(){const rt=n.length/3;if(d){let Tt=0,St=z*Tt;for(let Ft=0;Ft<Y;Ft++){const Et=et[Ft];Se(Et[2]+St,Et[1]+St,Et[0]+St)}Tt=h+g*2,St=z*Tt;for(let Ft=0;Ft<Y;Ft++){const Et=et[Ft];Se(Et[0]+St,Et[1]+St,Et[2]+St)}}else{for(let Tt=0;Tt<Y;Tt++){const St=et[Tt];Se(St[2],St[1],St[0])}for(let Tt=0;Tt<Y;Tt++){const St=et[Tt];Se(St[0]+z*h,St[1]+z*h,St[2]+z*h)}}i.addGroup(rt,n.length/3-rt,0)}function vt(){const rt=n.length/3;let Tt=0;ft(B,Tt),Tt+=B.length;for(let St=0,Ft=L.length;St<Ft;St++){const Et=L[St];ft(Et,Tt),Tt+=Et.length}i.addGroup(rt,n.length/3-rt,1)}function ft(rt,Tt){let St=rt.length;for(;--St>=0;){const Ft=St;let Et=St-1;Et<0&&(Et=rt.length-1);for(let Jt=0,Rt=h+g*2;Jt<Rt;Jt++){const $t=z*Jt,ce=z*(Jt+1),oe=Tt+Ft+$t,F=Tt+Et+$t,Ae=Tt+Et+ce,Yt=Tt+Ft+ce;Gt(oe,F,Ae,Yt)}}}function kt(rt,Tt,St){l.push(rt),l.push(Tt),l.push(St)}function Se(rt,Tt,St){ee(rt),ee(Tt),ee(St);const Ft=n.length/3,Et=S.generateTopUV(i,n,Ft-3,Ft-2,Ft-1);he(Et[0]),he(Et[1]),he(Et[2])}function Gt(rt,Tt,St,Ft){ee(rt),ee(Tt),ee(Ft),ee(Tt),ee(St),ee(Ft);const Et=n.length/3,Jt=S.generateSideWallUV(i,n,Et-6,Et-3,Et-2,Et-1);he(Jt[0]),he(Jt[1]),he(Jt[3]),he(Jt[1]),he(Jt[2]),he(Jt[3])}function ee(rt){n.push(l[rt*3+0]),n.push(l[rt*3+1]),n.push(l[rt*3+2])}function he(rt){r.push(rt.x),r.push(rt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return Ef(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];i.push(o)}const n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new da[n.type]().fromJSON(n)),new Mn(i,t.options)}}const Cf={generateTopUV:function(s,t,e,i,n){const r=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[n*3],h=t[n*3+1];return[new mt(r,a),new mt(o,l),new mt(c,h)]},generateSideWallUV:function(s,t,e,i,n,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[n*3],f=t[n*3+1],m=t[n*3+2],v=t[r*3],g=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new mt(a,1-l),new mt(c,1-u),new mt(d,1-m),new mt(v,1-p)]:[new mt(o,1-l),new mt(h,1-u),new mt(f,1-m),new mt(g,1-p)]}};function Ef(s,t,e){if(e.shapes=[],Array.isArray(s))for(let i=0,n=s.length;i<n;i++){const r=s[i];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class $s extends Ze{constructor(t=[new mt(0,-.5),new mt(.5,0),new mt(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=ve(n,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new C,d=new mt,f=new C,m=new C,v=new C;let g=0,p=0;for(let S=0;S<=t.length-1;S++)switch(S){case 0:g=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,f.x=p*1,f.y=-g,f.z=p*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:v.normalize(),l.push(v.x,v.y,v.z);break;default:g=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,f.x=p*1,f.y=-g,f.z=p*0,m.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(m)}for(let S=0;S<=e;S++){const M=i+S*h*n,x=Math.sin(M),w=Math.cos(M);for(let _=0;_<=t.length-1;_++){u.x=t[_].x*x,u.y=t[_].y,u.z=t[_].x*w,a.push(u.x,u.y,u.z),d.x=S/e,d.y=_/(t.length-1),o.push(d.x,d.y);const b=l[3*_+0]*x,y=l[3*_+1],I=l[3*_+0]*w;c.push(b,y,I)}}for(let S=0;S<e;S++)for(let M=0;M<t.length-1;M++){const x=M+S*t.length,w=x,_=x+t.length,b=x+t.length+1,y=x+1;r.push(w,_,y),r.push(b,y,_)}this.setIndex(r),this.setAttribute("position",new ye(a,3)),this.setAttribute("uv",new ye(o,2)),this.setAttribute("normal",new ye(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $s(t.points,t.segments,t.phiStart,t.phiLength)}}class Ge extends Ze{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],v=[],g=[];for(let p=0;p<h;p++){const S=p*d-a;for(let M=0;M<c;M++){const x=M*u-r;m.push(x,-S,0),v.push(0,0,1),g.push(M/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let S=0;S<o;S++){const M=S+c*p,x=S+c*(p+1),w=S+1+c*(p+1),_=S+1+c*p;f.push(M,x,_),f.push(x,w,_)}this.setIndex(f),this.setAttribute("position",new ye(m,3)),this.setAttribute("normal",new ye(v,3)),this.setAttribute("uv",new ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ge(t.width,t.height,t.widthSegments,t.heightSegments)}}class Ji extends Ze{constructor(t=new bi([new mt(0,.5),new mt(-.5,-.5),new mt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],n=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new ye(n,3)),this.setAttribute("normal",new ye(r,3)),this.setAttribute("uv",new ye(a,2));function c(h){const u=n.length/3,d=h.extractPoints(e);let f=d.shape;const m=d.holes;bn.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,p=m.length;g<p;g++){const S=m[g];bn.isClockWise(S)===!0&&(m[g]=S.reverse())}const v=bn.triangulateShape(f,m);for(let g=0,p=m.length;g<p;g++){const S=m[g];f=f.concat(S)}for(let g=0,p=f.length;g<p;g++){const S=f[g];n.push(S.x,S.y,0),r.push(0,0,1),a.push(S.x,S.y)}for(let g=0,p=v.length;g<p;g++){const S=v[g],M=S[0]+u,x=S[1]+u,w=S[2]+u;i.push(M,x,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Pf(e,t)}static fromJSON(t,e){const i=[];for(let n=0,r=t.shapes.length;n<r;n++){const a=e[t.shapes[n]];i.push(a)}return new Ji(i,t.curveSegments)}}function Pf(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){const n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}class ni extends Ze{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new C,d=new C,f=[],m=[],v=[],g=[];for(let p=0;p<=i;p++){const S=[],M=p/i,x=a+M*o,w=t*Math.cos(x),_=Math.sqrt(t*t-w*w);let b=0;p===0&&a===0?b=.5/e:p===i&&l===Math.PI&&(b=-.5/e);for(let y=0;y<=e;y++){const I=y/e,P=n+I*r;u.x=-_*Math.cos(P),u.y=w,u.z=_*Math.sin(P),m.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),g.push(I+b,1-M),S.push(c++)}h.push(S)}for(let p=0;p<i;p++)for(let S=0;S<e;S++){const M=h[p][S+1],x=h[p][S],w=h[p+1][S],_=h[p+1][S+1];(p!==0||a>0)&&f.push(M,x,_),(p!==i-1||l<Math.PI)&&f.push(x,w,_)}this.setIndex(f),this.setAttribute("position",new ye(m,3)),this.setAttribute("normal",new ye(v,3)),this.setAttribute("uv",new ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ni(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ni extends Ze{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);const l=[],c=[],h=[],u=[],d=new C,f=new C,m=new C;for(let v=0;v<=i;v++){const g=a+v/i*o;for(let p=0;p<=n;p++){const S=p/n*r;f.x=(t+e*Math.cos(g))*Math.cos(S),f.y=(t+e*Math.cos(g))*Math.sin(S),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(S),d.y=t*Math.sin(S),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(p/n),u.push(v/i)}}for(let v=1;v<=i;v++)for(let g=1;g<=n;g++){const p=(n+1)*v+g-1,S=(n+1)*(v-1)+g-1,M=(n+1)*(v-1)+g,x=(n+1)*v+g;l.push(p,S,x),l.push(S,M,x)}this.setIndex(l),this.setAttribute("position",new ye(c,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ni(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class Wn extends Ze{constructor(t=new Gh(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),e=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new C,l=new C,c=new mt;let h=new C;const u=[],d=[],f=[],m=[];v(),this.setIndex(m),this.setAttribute("position",new ye(u,3)),this.setAttribute("normal",new ye(d,3)),this.setAttribute("uv",new ye(f,2));function v(){for(let M=0;M<e;M++)g(M);g(r===!1?e:0),S(),p()}function g(M){h=t.getPointAt(M/e,h);const x=a.normals[M],w=a.binormals[M];for(let _=0;_<=n;_++){const b=_/n*Math.PI*2,y=Math.sin(b),I=-Math.cos(b);l.x=I*x.x+y*w.x,l.y=I*x.y+y*w.y,l.z=I*x.z+y*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let M=1;M<=e;M++)for(let x=1;x<=n;x++){const w=(n+1)*(M-1)+(x-1),_=(n+1)*M+(x-1),b=(n+1)*M+x,y=(n+1)*(M-1)+x;m.push(w,_,y),m.push(_,b,y)}}function S(){for(let M=0;M<=e;M++)for(let x=0;x<=n;x++)c.x=M/e,c.y=x/n,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Wn(new da[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function As(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];if(cc(n))n.isRenderTargetTexture?(ae("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(cc(n[0])){const r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function pi(s){const t={};for(let e=0;e<s.length;e++){const i=As(s[e]);for(const n in i)t[n]=i[n]}return t}function cc(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Rf(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Xh(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:_e.workingColorSpace}const Df={clone:As,merge:pi};var Lf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,If=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class yi extends or{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lf,this.fragmentShader=If,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=As(t.uniforms),this.uniformsGroups=Rf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new It().setHex(n.value);break;case"v2":this.uniforms[i].value=new mt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new C().fromArray(n.value);break;case"v4":this.uniforms[i].value=new He().fromArray(n.value);break;case"m3":this.uniforms[i].value=new de().fromArray(n.value);break;case"m4":this.uniforms[i].value=new we().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class kf extends yi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Nf extends or{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Uf extends or{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Fr=new C,Or=new ki,Xi=new C;class qh extends Si{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new we,this.projectionMatrix=new we,this.projectionMatrixInverse=new we,this.coordinateSystem=Yi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Fr,Or,Xi),Xi.x===1&&Xi.y===1&&Xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Fr,Or,Xi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Fr,Or,Xi),Xi.x===1&&Xi.y===1&&Xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Fr,Or,Xi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const En=new C,hc=new mt,uc=new mt;class Wi extends qh{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ir*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(qs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ir*2*Math.atan(Math.tan(qs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){En.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(En.x,En.y).multiplyScalar(-t/En.z),En.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(En.x,En.y).multiplyScalar(-t/En.z)}getViewSize(t,e){return this.getViewBounds(t,hc,uc),e.subVectors(uc,hc)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(qs*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Ff extends qh{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const cs=-90,hs=1;class Jo extends Si{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new Wi(cs,hs,t,e);n.layers=this.layers,this.add(n);const r=new Wi(cs,hs,t,e);r.layers=this.layers,this.add(r);const a=new Wi(cs,hs,t,e);a.layers=this.layers,this.add(a);const o=new Wi(cs,hs,t,e);o.layers=this.layers,this.add(o);const l=new Wi(cs,hs,t,e);l.layers=this.layers,this.add(l);const c=new Wi(cs,hs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Yi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ra)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=v,t.setRenderTarget(i,5,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}}class Of extends Wi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const dc=new we;class Bf{constructor(t,e,i=0,n=1/0){this.ray=new gl(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new ml,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Te("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return dc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(dc),this}intersectObject(t,e=!0,i=[]){return $o(t,this,i,e),i.sort(fc),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)$o(t[n],this,i,e);return i.sort(fc),i}}function fc(s,t){return s.distance-t.distance}function $o(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)$o(r[a],t,e,!0)}}function pc(s,t,e,i){const n=zf(i);switch(e){case yh:return s*t;case ol:return s*t/n.components*n.byteLength;case ll:return s*t/n.components*n.byteLength;case Vn:return s*t*2/n.components*n.byteLength;case cl:return s*t*2/n.components*n.byteLength;case Mh:return s*t*3/n.components*n.byteLength;case ji:return s*t*4/n.components*n.byteLength;case hl:return s*t*4/n.components*n.byteLength;case Xr:case qr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Zr:case Kr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case xo:case yo:return Math.max(s,16)*Math.max(t,8)/4;case bo:case So:return Math.max(s,8)*Math.max(t,8)/2;case Mo:case _o:case To:case Ao:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case wo:case ea:case Co:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Eo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Po:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Ro:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Do:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Lo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Io:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ko:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case No:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Uo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Oo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Bo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case zo:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Go:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Wo:case Ho:case Vo:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Yo:case Xo:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ia:case qo:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function zf(s){switch(s){case Li:case vh:return{byteLength:1,components:1};case er:case bh:case nn:return{byteLength:2,components:1};case rl:case al:return{byteLength:2,components:4};case en:case sl:case Vi:return{byteLength:4,components:1};case xh:case Sh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:nl}}));typeof window<"u"&&(window.__THREE__?ae("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=nl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Zh(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Gf(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){const m=u[d],v=u[f];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){const v=u[f];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}var Wf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Hf=`#ifdef USE_ALPHAHASH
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
#endif`,Vf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Yf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zf=`#ifdef USE_AOMAP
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
#endif`,Kf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Jf=`#ifdef USE_BATCHING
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
#endif`,$f=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,tp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ep=`#ifdef USE_IRIDESCENCE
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
#endif`,ip=`#ifdef USE_BUMPMAP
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
#endif`,np=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,sp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,op=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,lp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,cp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,hp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,up=`#define PI 3.141592653589793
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
} // validated`,dp=`vec3 transformedNormal = objectNormal;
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
#endif`,fp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,mp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vp="gl_FragColor = linearToOutputTexel( gl_FragColor );",bp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,xp=`#ifdef USE_ENVMAP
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
#endif`,Sp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,yp=`#ifdef USE_ENVMAP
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
#endif`,Mp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_p=`#ifdef USE_ENVMAP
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
#endif`,wp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ap=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Cp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ep=`#ifdef USE_GRADIENTMAP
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
}`,Pp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Dp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Lp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Ip=`#ifdef USE_ENVMAP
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
material.diffuseColor = diffuseColor.rgb;`,Np=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Up=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Fp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Op=`PhysicalMaterial material;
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
#endif`,Bp=`uniform sampler2D dfgLUT;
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
}`,zp=`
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
#endif`,Gp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Wp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Hp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Vp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Yp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Zp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Kp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$p=`#if defined( USE_POINTS_UV )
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
#endif`,Qp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,t0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,e0=`#if defined( USE_MORPHCOLORS )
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
#endif`,i0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n0=`#ifdef USE_MORPHTARGETS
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
#endif`,s0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,r0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,a0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,o0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,l0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,c0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,h0=`#ifdef USE_NORMALMAP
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
#endif`,u0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,d0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,f0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,p0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,m0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,g0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,v0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,b0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,x0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,S0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,y0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,M0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,w0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,T0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,A0=`float getShadowMask() {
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
}`,C0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,E0=`#ifdef USE_SKINNING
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
#endif`,P0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,R0=`#ifdef USE_SKINNING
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
#endif`,D0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,L0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,I0=`#if defined( TONE_MAPPING )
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,N0=`#ifdef USE_TRANSMISSION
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
#endif`,U0=`#ifdef USE_TRANSMISSION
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
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,B0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,z0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const G0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,W0=`uniform sampler2D t2D;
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
}`,H0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V0=`uniform float backgroundBlurriness;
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
}`,Y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,X0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,q0=`#include <common>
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
}`,Z0=`#if DEPTH_PACKING == 3200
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
}`,K0=`#define DISTANCE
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
}`,J0=`#define DISTANCE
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
}`,$0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Q0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j0=`uniform float scale;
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
}`,tm=`uniform vec3 diffuse;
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
}`,em=`#include <common>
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
}`,im=`uniform vec3 diffuse;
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
}`,nm=`#define LAMBERT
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
}`,sm=`#define LAMBERT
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
}`,rm=`#define MATCAP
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
}`,am=`#define MATCAP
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
}`,om=`#define NORMAL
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
}`,lm=`#define NORMAL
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
}`,cm=`#define PHONG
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
}`,hm=`#define PHONG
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
}`,um=`#define STANDARD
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
}`,dm=`#define STANDARD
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
}`,fm=`#define TOON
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
}`,pm=`#define TOON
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
}`,mm=`uniform float size;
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
}`,gm=`uniform vec3 diffuse;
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
}`,vm=`#include <common>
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
}`,bm=`uniform vec3 color;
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
}`,xm=`uniform float rotation;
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
}`,Sm=`uniform vec3 diffuse;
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
}`,ge={alphahash_fragment:Wf,alphahash_pars_fragment:Hf,alphamap_fragment:Vf,alphamap_pars_fragment:Yf,alphatest_fragment:Xf,alphatest_pars_fragment:qf,aomap_fragment:Zf,aomap_pars_fragment:Kf,batching_pars_vertex:Jf,batching_vertex:$f,begin_vertex:Qf,beginnormal_vertex:jf,bsdfs:tp,iridescence_fragment:ep,bumpmap_pars_fragment:ip,clipping_planes_fragment:np,clipping_planes_pars_fragment:sp,clipping_planes_pars_vertex:rp,clipping_planes_vertex:ap,color_fragment:op,color_pars_fragment:lp,color_pars_vertex:cp,color_vertex:hp,common:up,defaultnormal_vertex:dp,displacementmap_pars_vertex:fp,displacementmap_vertex:pp,emissivemap_fragment:mp,emissivemap_pars_fragment:gp,colorspace_fragment:vp,colorspace_pars_fragment:bp,envmap_fragment:xp,envmap_common_pars_fragment:Sp,envmap_pars_fragment:yp,envmap_pars_vertex:Mp,envmap_physical_pars_fragment:Ip,envmap_vertex:_p,fog_vertex:wp,fog_pars_vertex:Tp,fog_fragment:Ap,fog_pars_fragment:Cp,gradientmap_pars_fragment:Ep,lightmap_pars_fragment:Pp,lights_lambert_fragment:Rp,lights_lambert_pars_fragment:Dp,lights_pars_begin:Lp,lights_toon_fragment:kp,lights_toon_pars_fragment:Np,lights_phong_fragment:Up,lights_phong_pars_fragment:Fp,lights_physical_fragment:Op,lights_physical_pars_fragment:Bp,lights_fragment_begin:zp,lights_fragment_maps:Gp,lights_fragment_end:Wp,lightprobes_pars_fragment:Hp,logdepthbuf_fragment:Vp,logdepthbuf_pars_fragment:Yp,logdepthbuf_pars_vertex:Xp,logdepthbuf_vertex:qp,map_fragment:Zp,map_pars_fragment:Kp,map_particle_fragment:Jp,map_particle_pars_fragment:$p,metalnessmap_fragment:Qp,metalnessmap_pars_fragment:jp,morphinstance_vertex:t0,morphcolor_vertex:e0,morphnormal_vertex:i0,morphtarget_pars_vertex:n0,morphtarget_vertex:s0,normal_fragment_begin:r0,normal_fragment_maps:a0,normal_pars_fragment:o0,normal_pars_vertex:l0,normal_vertex:c0,normalmap_pars_fragment:h0,clearcoat_normal_fragment_begin:u0,clearcoat_normal_fragment_maps:d0,clearcoat_pars_fragment:f0,iridescence_pars_fragment:p0,opaque_fragment:m0,packing:g0,premultiplied_alpha_fragment:v0,project_vertex:b0,dithering_fragment:x0,dithering_pars_fragment:S0,roughnessmap_fragment:y0,roughnessmap_pars_fragment:M0,shadowmap_pars_fragment:_0,shadowmap_pars_vertex:w0,shadowmap_vertex:T0,shadowmask_pars_fragment:A0,skinbase_vertex:C0,skinning_pars_vertex:E0,skinning_vertex:P0,skinnormal_vertex:R0,specularmap_fragment:D0,specularmap_pars_fragment:L0,tonemapping_fragment:I0,tonemapping_pars_fragment:k0,transmission_fragment:N0,transmission_pars_fragment:U0,uv_pars_fragment:F0,uv_pars_vertex:O0,uv_vertex:B0,worldpos_vertex:z0,background_vert:G0,background_frag:W0,backgroundCube_vert:H0,backgroundCube_frag:V0,cube_vert:Y0,cube_frag:X0,depth_vert:q0,depth_frag:Z0,distance_vert:K0,distance_frag:J0,equirect_vert:$0,equirect_frag:Q0,linedashed_vert:j0,linedashed_frag:tm,meshbasic_vert:em,meshbasic_frag:im,meshlambert_vert:nm,meshlambert_frag:sm,meshmatcap_vert:rm,meshmatcap_frag:am,meshnormal_vert:om,meshnormal_frag:lm,meshphong_vert:cm,meshphong_frag:hm,meshphysical_vert:um,meshphysical_frag:dm,meshtoon_vert:fm,meshtoon_frag:pm,points_vert:mm,points_frag:gm,shadow_vert:vm,shadow_frag:bm,sprite_vert:xm,sprite_frag:Sm},Ut={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new de},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new de}},envmap:{envMap:{value:null},envMapRotation:{value:new de},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new de}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new de}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new de},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new de},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new de},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new de}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new de}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new de}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0},uvTransform:{value:new de}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new de},alphaMap:{value:null},alphaMapTransform:{value:new de},alphaTest:{value:0}}},$i={basic:{uniforms:pi([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.fog]),vertexShader:ge.meshbasic_vert,fragmentShader:ge.meshbasic_frag},lambert:{uniforms:pi([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,Ut.lights,{emissive:{value:new It(0)},envMapIntensity:{value:1}}]),vertexShader:ge.meshlambert_vert,fragmentShader:ge.meshlambert_frag},phong:{uniforms:pi([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,Ut.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ge.meshphong_vert,fragmentShader:ge.meshphong_frag},standard:{uniforms:pi([Ut.common,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.roughnessmap,Ut.metalnessmap,Ut.fog,Ut.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag},toon:{uniforms:pi([Ut.common,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.gradientmap,Ut.fog,Ut.lights,{emissive:{value:new It(0)}}]),vertexShader:ge.meshtoon_vert,fragmentShader:ge.meshtoon_frag},matcap:{uniforms:pi([Ut.common,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,{matcap:{value:null}}]),vertexShader:ge.meshmatcap_vert,fragmentShader:ge.meshmatcap_frag},points:{uniforms:pi([Ut.points,Ut.fog]),vertexShader:ge.points_vert,fragmentShader:ge.points_frag},dashed:{uniforms:pi([Ut.common,Ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ge.linedashed_vert,fragmentShader:ge.linedashed_frag},depth:{uniforms:pi([Ut.common,Ut.displacementmap]),vertexShader:ge.depth_vert,fragmentShader:ge.depth_frag},normal:{uniforms:pi([Ut.common,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,{opacity:{value:1}}]),vertexShader:ge.meshnormal_vert,fragmentShader:ge.meshnormal_frag},sprite:{uniforms:pi([Ut.sprite,Ut.fog]),vertexShader:ge.sprite_vert,fragmentShader:ge.sprite_frag},background:{uniforms:{uvTransform:{value:new de},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ge.background_vert,fragmentShader:ge.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new de}},vertexShader:ge.backgroundCube_vert,fragmentShader:ge.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ge.cube_vert,fragmentShader:ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ge.equirect_vert,fragmentShader:ge.equirect_frag},distance:{uniforms:pi([Ut.common,Ut.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ge.distance_vert,fragmentShader:ge.distance_frag},shadow:{uniforms:pi([Ut.lights,Ut.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:ge.shadow_vert,fragmentShader:ge.shadow_frag}};$i.physical={uniforms:pi([$i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new de},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new de},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new de},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new de},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new de},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new de},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new de},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new de},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new de},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new de},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new de},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new de},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new de}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag};const Br={r:0,b:0,g:0},ym=new we,Kh=new de;Kh.set(-1,0,0,0,1,0,0,0,1);function Mm(s,t,e,i,n,r){const a=new It(0);let o=n===!0?0:1,l,c,h=null,u=0,d=null;function f(S){let M=S.isScene===!0?S.background:null;if(M&&M.isTexture){const x=S.backgroundBlurriness>0;M=t.get(M,x)}return M}function m(S){let M=!1;const x=f(S);x===null?g(a,o):x&&x.isColor&&(g(x,1),M=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(S,M){const x=f(M);x&&x.isCubeTexture?(c===void 0&&(c=new dt(new Qi(1,1,1),new yi({name:"BackgroundCubeMaterial",uniforms:As($i.backgroundCube.uniforms),vertexShader:$i.backgroundCube.vertexShader,fragmentShader:$i.backgroundCube.fragmentShader,side:xi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,_,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ym.makeRotationFromEuler(M.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Kh),c.material.toneMapped=_e.getTransfer(x.colorSpace)!==Ne,(h!==x||u!==x.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,d=s.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new dt(new Ge(2,2),new yi({name:"BackgroundMaterial",uniforms:As($i.background.uniforms),vertexShader:$i.background.vertexShader,fragmentShader:$i.background.fragmentShader,side:Ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=_e.getTransfer(x.colorSpace)!==Ne,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,d=s.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function g(S,M){S.getRGB(Br,Xh(s)),e.buffers.color.setClear(Br.r,Br.g,Br.b,M,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(S,M=1){a.set(S),o=M,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,g(a,o)},render:m,addToRenderList:v,dispose:p}}function _m(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null);let r=n,a=!1;function o(L,N,U,D,B){let W=!1;const z=u(L,D,U,N);r!==z&&(r=z,c(r.object)),W=f(L,D,U,B),W&&m(L,D,U,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,x(L,N,U,D),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(L){return s.bindVertexArray(L)}function h(L){return s.deleteVertexArray(L)}function u(L,N,U,D){const B=D.wireframe===!0;let W=i[N.id];W===void 0&&(W={},i[N.id]=W);const z=L.isInstancedMesh===!0?L.id:0;let J=W[z];J===void 0&&(J={},W[z]=J);let H=J[U.id];H===void 0&&(H={},J[U.id]=H);let G=H[B];return G===void 0&&(G=d(l()),H[B]=G),G}function d(L){const N=[],U=[],D=[];for(let B=0;B<e;B++)N[B]=0,U[B]=0,D[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:U,attributeDivisors:D,object:L,attributes:{},index:null}}function f(L,N,U,D){const B=r.attributes,W=N.attributes;let z=0;const J=U.getAttributes();for(const H in J)if(J[H].location>=0){const Z=B[H];let Mt=W[H];if(Mt===void 0&&(H==="instanceMatrix"&&L.instanceMatrix&&(Mt=L.instanceMatrix),H==="instanceColor"&&L.instanceColor&&(Mt=L.instanceColor)),Z===void 0||Z.attribute!==Mt||Mt&&Z.data!==Mt.data)return!0;z++}return r.attributesNum!==z||r.index!==D}function m(L,N,U,D){const B={},W=N.attributes;let z=0;const J=U.getAttributes();for(const H in J)if(J[H].location>=0){let Z=W[H];Z===void 0&&(H==="instanceMatrix"&&L.instanceMatrix&&(Z=L.instanceMatrix),H==="instanceColor"&&L.instanceColor&&(Z=L.instanceColor));const Mt={};Mt.attribute=Z,Z&&Z.data&&(Mt.data=Z.data),B[H]=Mt,z++}r.attributes=B,r.attributesNum=z,r.index=D}function v(){const L=r.newAttributes;for(let N=0,U=L.length;N<U;N++)L[N]=0}function g(L){p(L,0)}function p(L,N){const U=r.newAttributes,D=r.enabledAttributes,B=r.attributeDivisors;U[L]=1,D[L]===0&&(s.enableVertexAttribArray(L),D[L]=1),B[L]!==N&&(s.vertexAttribDivisor(L,N),B[L]=N)}function S(){const L=r.newAttributes,N=r.enabledAttributes;for(let U=0,D=N.length;U<D;U++)N[U]!==L[U]&&(s.disableVertexAttribArray(U),N[U]=0)}function M(L,N,U,D,B,W,z){z===!0?s.vertexAttribIPointer(L,N,U,B,W):s.vertexAttribPointer(L,N,U,D,B,W)}function x(L,N,U,D){v();const B=D.attributes,W=U.getAttributes(),z=N.defaultAttributeValues;for(const J in W){const H=W[J];if(H.location>=0){let G=B[J];if(G===void 0&&(J==="instanceMatrix"&&L.instanceMatrix&&(G=L.instanceMatrix),J==="instanceColor"&&L.instanceColor&&(G=L.instanceColor)),G!==void 0){const Z=G.normalized,Mt=G.itemSize,et=t.get(G);if(et===void 0)continue;const Y=et.buffer,ot=et.type,pt=et.bytesPerElement,vt=ot===s.INT||ot===s.UNSIGNED_INT||G.gpuType===sl;if(G.isInterleavedBufferAttribute){const ft=G.data,kt=ft.isInterleavedBuffer===!0?ft.stride:ft.itemSize,Se=G.offset;if(ft.isInstancedInterleavedBuffer||ft.isInstancedBufferAttribute){for(let Gt=0;Gt<H.locationSize;Gt++)p(H.location+Gt,ft.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=ft.meshPerAttribute*ft.count)}else for(let Gt=0;Gt<H.locationSize;Gt++)g(H.location+Gt);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let Gt=0;Gt<H.locationSize;Gt++)M(H.location+Gt,Mt/H.locationSize,ot,Z,kt*pt,(Se+Mt/H.locationSize*Gt)*pt,vt)}else{if(G.isInstancedBufferAttribute){for(let ft=0;ft<H.locationSize;ft++)p(H.location+ft,G.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let ft=0;ft<H.locationSize;ft++)g(H.location+ft);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let ft=0;ft<H.locationSize;ft++)M(H.location+ft,Mt/H.locationSize,ot,Z,Mt*pt,Mt/H.locationSize*ft*pt,vt)}}else if(z!==void 0){const Z=z[J];if(Z!==void 0)switch(Z.length){case 2:s.vertexAttrib2fv(H.location,Z);break;case 3:s.vertexAttrib3fv(H.location,Z);break;case 4:s.vertexAttrib4fv(H.location,Z);break;default:s.vertexAttrib1fv(H.location,Z)}}}}S()}function w(){I();for(const L in i){const N=i[L];for(const U in N){const D=N[U];for(const B in D){const W=D[B];for(const z in W)h(W[z].object),delete W[z];delete D[B]}}delete i[L]}}function _(L){if(i[L.id]===void 0)return;const N=i[L.id];for(const U in N){const D=N[U];for(const B in D){const W=D[B];for(const z in W)h(W[z].object),delete W[z];delete D[B]}}delete i[L.id]}function b(L){for(const N in i){const U=i[N];for(const D in U){const B=U[D];if(B[L.id]===void 0)continue;const W=B[L.id];for(const z in W)h(W[z].object),delete W[z];delete B[L.id]}}}function y(L){for(const N in i){const U=i[N],D=L.isInstancedMesh===!0?L.id:0,B=U[D];if(B!==void 0){for(const W in B){const z=B[W];for(const J in z)h(z[J].object),delete z[J];delete B[W]}delete U[D],Object.keys(U).length===0&&delete i[N]}}}function I(){P(),a=!0,r!==n&&(r=n,c(r.object))}function P(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:I,resetDefaultState:P,dispose:w,releaseStatesOfGeometry:_,releaseStatesOfObject:y,releaseStatesOfProgram:b,initAttributes:v,enableAttribute:g,disableUnusedAttributes:S}}function wm(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Tm(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const b=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(b){return!(b!==ji&&i.convert(b)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(b){const y=b===nn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(b!==Li&&b!==Vi&&!y&&i.convert(b)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(b){if(b==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(ae("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&ae("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&ae("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),S=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),_=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:x,maxSamples:w,samples:_}}function Am(s){const t=this;let e=null,i=0,n=!1,r=!1;const a=new Ki,o=new de,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||i!==0||n;return n=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const m=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,p=s.get(u);if(!n||m===null||m.length===0||r&&!g)r?h(null):c();else{const S=r?0:i,M=S*4;let x=p.clippingState||null;l.value=x,x=h(m,d,M,f);for(let w=0;w!==M;++w)x[w]=e[w];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,m){const v=u!==null?u.length:0;let g=null;if(v!==0){if(g=l.value,m!==!0||g===null){const p=f+v*4,S=d.matrixWorldInverse;o.getNormalMatrix(S),(g===null||g.length<p)&&(g=new Float32Array(p));for(let M=0,x=f;M!==v;++M,x+=4)a.copy(u[M]).applyMatrix4(S,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}class yl extends tn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Nh(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new Qi(5,5,5),r=new yi({name:"CubemapFromEquirect",uniforms:As(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xi,blending:xs});r.uniforms.tEquirect.value=e;const a=new dt(n,r),o=e.minFilter;return e.minFilter===vn&&(e.minFilter=oi),new Jo(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}}const mc=256,Cm=3,Em=20,Jh=256,$h=16,Pm=3,Rm=new C,Dm=new It;class fa{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Jo(1,10,null),this._boxMesh=new dt(new Qi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){const{size:a=256,position:o=Rm}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(Dm));const g=new Jo(i,n,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=bc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(mc,Eh(t))}_fromTexture(t,e){t.mapping===Ms||t.mapping===js?this._setSize(t.image.length===0?mc:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=gc(t,!1,!1),i=Math.log2(t)-Cm;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=gc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Ms||t.mapping===js?(this._cubemapMaterial===null&&(this._cubemapMaterial=bc()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=vc()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Lm(),this._integrationMaterial=Im());const e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/$h);for(let a=0;a<=i;a++){const o=fa.lodToRoughness(a,i);if(a>i-Pm)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(Jh*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=km());const i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}}function gc(s,t,e){return new yl(s,{minFilter:vn,generateMipmaps:t,type:nn,colorSpace:na,depthBuffer:e})}function lr(s,t,e){return new yi({name:s,uniforms:t,vertexShader:ge.cube_vert,fragmentShader:e,side:xi,blending:xs,depthTest:!1,depthWrite:!1})}function Lm(){return lr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Jh}u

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
	`)}function Im(){return lr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:$h}},`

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
	`)}function km(){return lr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Em}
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
	`)}function vc(){return lr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function bc(){return lr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Nm(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===wa||f===Ta)if(t.has(d)){const m=t.get(d).texture;return o(m,d.mapping)}else{const m=d.image;if(m&&m.height>0){const v=new yl(m.height);return v.fromEquirectangularTexture(s,d),t.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,m=f===wa||f===Ta,v=f===Ms||f===js;if(m||v){let g=e.get(d);const p=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return i===null&&(i=new fa(s)),g=m?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{const S=d.image;return m&&S&&S.height>0||v&&S&&l(S)?(i===null&&(i=new fa(s)),g=m?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===wa?d.mapping=Ms:f===Ta&&(d.mapping=js),d}function l(d){let f=0;const m=6;for(let v=0;v<m;v++)d[v]!==void 0&&f++;return f===m}function c(d){const f=d.target;f.removeEventListener("dispose",c);const m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function Um(s){const t={};function e(i){if(t[i]!==void 0)return t[i];const n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&Jr("WebGLRenderer: "+i+" extension not supported."),n}}}function Fm(s,t,e,i){const n={},r=new WeakMap,a=new FinalizationRegistry(m=>delete n[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(const g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete n[m.id],a.unregister(m);const v=r.get(m);v&&(t.remove(v),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,v){return n[v.id]!==void 0||(v.addEventListener("dispose",o),n[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function h(m){const v=m.attributes;for(const g in v)t.update(v[g],s.ARRAY_BUFFER)}function u(m){const v=m.index,g=m.attributes.position;let p=0;if(g===void 0)return;const S=v!==null?v.array.length:g.array.length/3-1,M=g.count>=65535?Lh:Dh,x=new M(Math.ceil(S/3)*6,1),w=x.array;if(v!==null){const b=v.array;p=v.version;for(let y=0,I=0;y<S;y+=3){const P=b[y+0],L=b[y+1],N=b[y+2];w[I++]=P,w[I++]=L,w[I++]=L,w[I++]=N,w[I++]=N,w[I++]=P}}else{p=g.version;for(let b=0,y=0;b<S;b+=3){const I=b+0,P=b+1,L=b+2;w[y++]=I,w[y++]=P,w[y++]=P,w[y++]=L,w[y++]=L,w[y++]=I}}x.version=p;const _=r.get(m);_&&t.remove(_),r.set(m,x)}function d(m){const v=r.get(m);if(v){const g=m.index;g!==null&&v.version<g.version&&u(m)}else u(m);return r.get(m)}function f(){for(const m in n){const v=n[m].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Om(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(i,d,r,u*a),e.update(d,i,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(i,d,r,u*a,f),e.update(d,i,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let v=0;for(let g=0;g<f;g++)v+=d[g];e.update(v,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Bm(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Te("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function zm(s,t,e){const i=new WeakMap,n=new He;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=i.get(o);if(d===void 0||d.count!==u){let I=function(){b.dispose(),i.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],S=o.morphAttributes.color||[];let M=0;f===!0&&(M=1),m===!0&&(M=2),v===!0&&(M=3);let x=o.attributes.position.count*M,w=1;x>t.maxTextureSize&&(w=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);const _=new Float32Array(x*w*4*u),b=new Ph(_,x,w,u);b.type=Vi,b.needsUpdate=!0;const y=M*4;for(let P=0;P<u;P++){const L=g[P],N=p[P],U=S[P],D=x*w*4*P;for(let B=0;B<L.count;B++){const W=B*y;f===!0&&(n.fromBufferAttribute(L,B),_[D+W+0]=n.x,_[D+W+1]=n.y,_[D+W+2]=n.z,_[D+W+3]=0),m===!0&&(n.fromBufferAttribute(N,B),_[D+W+4]=n.x,_[D+W+5]=n.y,_[D+W+6]=n.z,_[D+W+7]=0),v===!0&&(n.fromBufferAttribute(U,B),_[D+W+8]=n.x,_[D+W+9]=n.y,_[D+W+10]=n.z,_[D+W+11]=U.itemSize===4?n.w:1)}}d={count:u,texture:b,size:new mt(x,w)},i.set(o,d),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];const m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Gm(s,t,e,i,n){let r=new WeakMap;function a(c){const h=n.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const Wm={[ch]:"LINEAR_TONE_MAPPING",[hh]:"REINHARD_TONE_MAPPING",[uh]:"CINEON_TONE_MAPPING",[dh]:"ACES_FILMIC_TONE_MAPPING",[ph]:"AGX_TONE_MAPPING",[mh]:"NEUTRAL_TONE_MAPPING",[fh]:"CUSTOM_TONE_MAPPING"};function Hm(s,t,e,i,n,r){const a=new tn(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Ze;h.setAttribute("position",new ye([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ye([0,2,0,0,2,0],2));const u=new kf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new dt(h,u),f=new Ff(-1,1,1,-1,0,1);let m=null,v=null,g=!1,p,S=null,M=[],x=!1;this.setSize=function(w,_){a.setSize(w,_),o!==null&&o.setSize(w,_),l!==null&&l.setSize(w,_);for(let b=0;b<M.length;b++){const y=M[b];y.setSize&&y.setSize(w,_)}},this.setEffects=function(w){M=w,x=M.length>0&&M[0].isRenderPass===!0;const _=a.width,b=a.height;M.length>0&&o===null&&(o=new tn(_,b,{type:nn,depthBuffer:!1,stencilBuffer:!1}),l=new tn(_,b,{type:nn,depthBuffer:!1,stencilBuffer:!1}));const y=n===!0&&M.some(I=>I.needsDepthTexture===!0);y!==(a.depthTexture!==null)&&(y===!0&&c===null&&(c=new ws(_,b),r===!0&&(c.format=Dn,c.type=_s)),a.dispose(),a.depthTexture=y?c:null,a.resolveDepthBuffer=y,a.storeMultisampledDepthBuffer=y);for(let I=0;I<M.length;I++){const P=M[I];P.setSize&&P.setSize(_,b),y&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(w,_){if(g||w.toneMapping===xn&&M.length===0)return!1;if(S=_,_!==null){const b=_.width,y=_.height;(a.width!==b||a.height!==y)&&this.setSize(b,y)}return x===!1&&w.setRenderTarget(a),p=w.toneMapping,w.toneMapping=xn,!0},this.hasRenderPass=function(){return x},this.end=function(w,_){w.toneMapping=p,g=!0;let b=a,y=o;for(let I=0;I<M.length;I++){const P=M[I];P.enabled!==!1&&(P.render(w,y,b,_),P.needsSwap!==!1&&(b=y,y=y===o?l:o))}if(m!==w.outputColorSpace||v!==w.toneMapping){m=w.outputColorSpace,v=w.toneMapping,u.defines={},_e.getTransfer(m)===Ne&&(u.defines.SRGB_TRANSFER="");const I=Wm[v];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=b.texture,w.setRenderTarget(S),w.render(d,f),S=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const Qh=new ui,jh=new ws(1,1),tu=new Uh(1),eu=new Ph,iu=new Ld,nu=new Nh,xc=[],Sc=[],yc=new Float32Array(16),Mc=new Float32Array(9),_c=new Float32Array(4);function Cs(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let r=xc[n];if(r===void 0&&(r=new Float32Array(n),xc[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function ti(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function ei(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function va(s,t){let e=Sc[t];e===void 0&&(e=new Int32Array(t),Sc[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Vm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Ym(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ti(e,t))return;s.uniform2fv(this.addr,t),ei(e,t)}}function Xm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ti(e,t))return;s.uniform3fv(this.addr,t),ei(e,t)}}function qm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ti(e,t))return;s.uniform4fv(this.addr,t),ei(e,t)}}function Zm(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(ti(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),ei(e,t)}else{if(ti(e,i))return;_c.set(i),s.uniformMatrix2fv(this.addr,!1,_c),ei(e,i)}}function Km(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(ti(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),ei(e,t)}else{if(ti(e,i))return;Mc.set(i),s.uniformMatrix3fv(this.addr,!1,Mc),ei(e,i)}}function Jm(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(ti(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),ei(e,t)}else{if(ti(e,i))return;yc.set(i),s.uniformMatrix4fv(this.addr,!1,yc),ei(e,i)}}function $m(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Qm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ti(e,t))return;s.uniform2iv(this.addr,t),ei(e,t)}}function jm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ti(e,t))return;s.uniform3iv(this.addr,t),ei(e,t)}}function tg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ti(e,t))return;s.uniform4iv(this.addr,t),ei(e,t)}}function eg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function ig(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ti(e,t))return;s.uniform2uiv(this.addr,t),ei(e,t)}}function ng(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ti(e,t))return;s.uniform3uiv(this.addr,t),ei(e,t)}}function sg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ti(e,t))return;s.uniform4uiv(this.addr,t),ei(e,t)}}function ba(s){return s.version===0&&(s.compareFunction=Th,s.needsUpdate=!0),s}function rg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=ba(jh):r=Qh,e.setTexture2D(t||r,n)}function ag(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||iu,n)}function og(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=ba(tu):r=nu,e.setTextureCube(t||r,n)}function lg(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||eu,n)}function cg(s){switch(s){case 5126:return Vm;case 35664:return Ym;case 35665:return Xm;case 35666:return qm;case 35674:return Zm;case 35675:return Km;case 35676:return Jm;case 5124:case 35670:return $m;case 35667:case 35671:return Qm;case 35668:case 35672:return jm;case 35669:case 35673:return tg;case 5125:return eg;case 36294:return ig;case 36295:return ng;case 36296:return sg;case 35678:case 36198:case 36298:case 36306:case 35682:return rg;case 35679:case 36299:case 36307:return ag;case 35680:case 36300:case 36308:case 36293:return og;case 36289:case 36303:case 36311:case 36292:return lg}}function hg(s,t){s.uniform1fv(this.addr,t)}function ug(s,t){const e=Cs(t,this.size,2);s.uniform2fv(this.addr,e)}function dg(s,t){const e=Cs(t,this.size,3);s.uniform3fv(this.addr,e)}function fg(s,t){const e=Cs(t,this.size,4);s.uniform4fv(this.addr,e)}function pg(s,t){const e=Cs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function mg(s,t){const e=Cs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function gg(s,t){const e=Cs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function vg(s,t){s.uniform1iv(this.addr,t)}function bg(s,t){s.uniform2iv(this.addr,t)}function xg(s,t){s.uniform3iv(this.addr,t)}function Sg(s,t){s.uniform4iv(this.addr,t)}function yg(s,t){s.uniform1uiv(this.addr,t)}function Mg(s,t){s.uniform2uiv(this.addr,t)}function _g(s,t){s.uniform3uiv(this.addr,t)}function wg(s,t){s.uniform4uiv(this.addr,t)}function Tg(s,t,e){const i=this.cache,n=t.length,r=va(e,n);ti(i,r)||(s.uniform1iv(this.addr,r),ei(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=ba(jh):a=Qh;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function Ag(s,t,e){const i=this.cache,n=t.length,r=va(e,n);ti(i,r)||(s.uniform1iv(this.addr,r),ei(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||iu,r[a])}function Cg(s,t,e){const i=this.cache,n=t.length,r=va(e,n);ti(i,r)||(s.uniform1iv(this.addr,r),ei(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=ba(tu):a=nu;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function Eg(s,t,e){const i=this.cache,n=t.length,r=va(e,n);ti(i,r)||(s.uniform1iv(this.addr,r),ei(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||eu,r[a])}function Pg(s){switch(s){case 5126:return hg;case 35664:return ug;case 35665:return dg;case 35666:return fg;case 35674:return pg;case 35675:return mg;case 35676:return gg;case 5124:case 35670:return vg;case 35667:case 35671:return bg;case 35668:case 35672:return xg;case 35669:case 35673:return Sg;case 5125:return yg;case 36294:return Mg;case 36295:return _g;case 36296:return wg;case 35678:case 36198:case 36298:case 36306:case 35682:return Tg;case 35679:case 36299:case 36307:return Ag;case 35680:case 36300:case 36308:case 36293:return Cg;case 36289:case 36303:case 36311:case 36292:return Eg}}class Rg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=cg(e.type)}}class Dg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Pg(e.type)}}class Lg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.setValue(t,e[o.id],i)}}}const Qa=/(\w+)(\])?(\[|\.)?/g;function wc(s,t){s.seq.push(t),s.map[t.id]=t}function Ig(s,t,e){const i=s.name,n=i.length;for(Qa.lastIndex=0;;){const r=Qa.exec(i),a=Qa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){wc(e,c===void 0?new Rg(o,s,t):new Dg(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Lg(o),wc(e,u)),e=u}}}class Qr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ig(o,l,this)}const n=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){const r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,r=t.length;n!==r;++n){const a=t[n];a.id in e&&i.push(a)}return i}}function Tc(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const kg=37297;let Ng=0;function Ug(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Ac=new de;function Fg(s){_e._getMatrix(Ac,_e.workingColorSpace,s);const t=`mat3( ${Ac.elements.map(e=>e.toFixed(4))} )`;switch(_e.getTransfer(s)){case sa:return[t,"LinearTransferOETF"];case Ne:return[t,"sRGBTransferOETF"];default:return ae("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Cc(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Ug(s.getShaderSource(t),o)}else return r}function Og(s,t){const e=Fg(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Bg={[ch]:"Linear",[hh]:"Reinhard",[uh]:"Cineon",[dh]:"ACESFilmic",[ph]:"AgX",[mh]:"Neutral",[fh]:"Custom"};function zg(s,t){const e=Bg[t];return e===void 0?(ae("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const zr=new C;function Gg(){_e.getLuminanceCoefficients(zr);const s=zr.x.toFixed(4),t=zr.y.toFixed(4),e=zr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Wg(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ys).join(`
`)}function Hg(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Vg(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const r=s.getActiveAttrib(t,n),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Ys(s){return s!==""}function Ec(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Pc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Yg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qo(s){return s.replace(Yg,Xg)}function Xg(s,t){const e=ge[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Qo(e)}const qg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rc(s){return s.replace(qg,Zg)}function Zg(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Dc(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}const Kg={[Yr]:"SHADOWMAP_TYPE_PCF",[Ws]:"SHADOWMAP_TYPE_VSM"};function Jg(s){return Kg[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const $g={[js]:"ENVMAP_MODE_REFRACTION"};function Qg(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":$g[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const jg={[lh]:"ENVMAP_BLENDING_MULTIPLY",[Ku]:"ENVMAP_BLENDING_MIX",[Ju]:"ENVMAP_BLENDING_ADD"};function tv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":jg[s.combine]||"ENVMAP_BLENDING_NONE"}function ev(s,t,e,i){const n=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Jg(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Qg(e),u=tv(e),d=Wg(e),f=Hg(r),m=n.createProgram();let v,g,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ys).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ys).join(`
`),g.length>0&&(g+=`
`)):(v=[Dc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ys).join(`
`),g=[Dc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==xn?"#define TONE_MAPPING":"",e.toneMapping!==xn?ge.tonemapping_pars_fragment:"",e.toneMapping!==xn?zg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ge.colorspace_pars_fragment,Og("linearToOutputTexel",e.outputColorSpace),Gg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ys).join(`
`)),a=Qo(a),a=Ec(a,e),a=Pc(a,e),o=Qo(o),o=Ec(o,e),o=Pc(o,e),a=Rc(a),o=Rc(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",e.glslVersion===Il?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Il?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const S=p+v+a,M=p+g+o,x=Tc(n,n.VERTEX_SHADER,S),w=Tc(n,n.FRAGMENT_SHADER,M);n.attachShader(m,x),n.attachShader(m,w),e.index0AttributeName!==void 0?n.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(m,0,"position"),n.linkProgram(m);function _(P){if(s.debug.checkShaderErrors){const L=n.getProgramInfoLog(m)||"",N=n.getShaderInfoLog(x)||"",U=n.getShaderInfoLog(w)||"",D=L.trim(),B=N.trim(),W=U.trim();let z=!0,J=!0;if(n.getProgramParameter(m,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,m,x,w);else{const H=Cc(n,x,"vertex"),G=Cc(n,w,"fragment");Te("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(m,n.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+H+`
`+G)}else D!==""?ae("WebGLProgram: Program Info Log:",D):(B===""||W==="")&&(J=!1);J&&(P.diagnostics={runnable:z,programLog:D,vertexShader:{log:B,prefix:v},fragmentShader:{log:W,prefix:g}})}n.deleteShader(x),n.deleteShader(w),b=new Qr(n,m),y=Vg(n,m)}let b;this.getUniforms=function(){return b===void 0&&_(this),b};let y;this.getAttributes=function(){return y===void 0&&_(this),y};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(m,kg)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ng++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=x,this.fragmentShader=w,this}let iv=0;class nv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new sv(t),e.set(t,i)),i}}class sv{constructor(t){this.id=iv++,this.code=t,this.usedTimes=0}}function rv(s){return s===Vn||s===ea||s===ia}function av(s,t,e,i,n,r){const a=new ml,o=new nv,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(b){return l.add(b),b===0?"uv":`uv${b}`}function m(b,y,I,P,L,N){const U=P.fog,D=L.geometry,B=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?P.environment:null,W=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,z=t.get(b.envMap||B,W),J=d[b.type];let H=i.precision;b.precision!==null&&(H=i.getMaxPrecision(b.precision),H!==b.precision&&ae("WebGLProgram.getParameters:",b.precision,"not supported, using",H,"instead."));const G=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Z=G!==void 0?G.length:0;let Mt=0;D.morphAttributes.position!==void 0&&(Mt=1),D.morphAttributes.normal!==void 0&&(Mt=2),D.morphAttributes.color!==void 0&&(Mt=3);let et,Y,ot,pt;if(J){const lt=$i[J];et=lt.vertexShader,Y=lt.fragmentShader}else{et=b.vertexShader,Y=b.fragmentShader;const lt=o.getVertexShaderStage(b),te=o.getFragmentShaderStage(b);o.update(b,lt,te),ot=lt.id,pt=te.id}const vt=s.getRenderTarget(),ft=s.state.buffers.depth.getReversed(),kt=L.isInstancedMesh===!0,Se=L.isBatchedMesh===!0,Gt=!!b.map,ee=!!b.matcap,he=!!z,rt=he&&z.isPMREMTexture===!0,Tt=!!b.aoMap,St=!!b.lightMap,Ft=!!b.bumpMap&&b.wireframe===!1,Et=!!b.normalMap,Jt=!!b.displacementMap,Rt=!!b.emissiveMap,$t=!!b.metalnessMap,ce=!!b.roughnessMap,oe=b.anisotropy>0,F=b.clearcoat>0,Ae=b.diffuseRoughness>0,Yt=b.dispersion>0,Ce=b.retroreflectivity>0,_t=b.iridescence>0,Re=b.sheen>0,Xt=b.transmission>0,Qt=oe&&!!b.anisotropyMap,R=F&&!!b.clearcoatMap,T=F&&!!b.clearcoatNormalMap,V=F&&!!b.clearcoatRoughnessMap,ht=Ae&&!!b.diffuseRoughnessMap,st=_t&&!!b.iridescenceMap,wt=_t&&!!b.iridescenceThicknessMap,At=Re&&!!b.sheenColorMap,tt=Re&&!!b.sheenRoughnessMap,it=!!b.specularMap,Ct=!!b.specularColorMap,k=!!b.specularIntensityMap,j=Xt&&!!b.transmissionMap,$=Xt&&!!b.thicknessMap,ut=!!b.gradientMap,ct=!!b.alphaMap,bt=b.alphaTest>0,qt=!!b.alphaHash,ne=!!b.extensions;let K=xn;b.toneMapped&&(vt===null||vt.isXRRenderTarget===!0)&&(K=s.toneMapping);const yt=rt?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Bt={shaderID:J,shaderType:b.type,shaderName:b.name,vertexShader:et,fragmentShader:Y,defines:b.defines,customVertexShaderID:ot,customFragmentShaderID:pt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:H,batching:Se,batchingColor:Se&&L._colorsTexture!==null,instancing:kt,instancingColor:kt&&L.instanceColor!==null,instancingMorph:kt&&L.morphTexture!==null,outputColorSpace:vt===null?s.outputColorSpace:vt.isXRRenderTarget===!0?vt.texture.colorSpace:_e.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:Gt,matcap:ee,envMap:he,envMapMode:he&&z.mapping,envMapPMREM:rt,envMapMaxLod:rt?yt.length-1:null,envMapSize:rt?yt[0].width:null,aoMap:Tt,lightMap:St,bumpMap:Ft,normalMap:Et,displacementMap:Jt,emissiveMap:Rt,normalMapObjectSpace:Et&&b.normalMapType===ju,normalMapTangentSpace:Et&&b.normalMapType===Ll,packedNormalMap:Et&&b.normalMapType===Ll&&rv(b.normalMap.format),metalnessMap:$t,roughnessMap:ce,anisotropy:oe,anisotropyMap:Qt,clearcoat:F,clearcoatMap:R,clearcoatNormalMap:T,clearcoatRoughnessMap:V,diffuseRoughness:Ae,diffuseRoughnessMap:ht,dispersion:Yt,retroreflection:Ce,iridescence:_t,iridescenceMap:st,iridescenceThicknessMap:wt,sheen:Re,sheenColorMap:At,sheenRoughnessMap:tt,specularMap:it,specularColorMap:Ct,specularIntensityMap:k,transmission:Xt,transmissionMap:j,thicknessMap:$,gradientMap:ut,opaque:b.transparent===!1&&b.blending===Xs&&b.alphaToCoverage===!1,alphaMap:ct,alphaTest:bt,alphaHash:qt,combine:b.combine,mapUv:Gt&&f(b.map.channel),aoMapUv:Tt&&f(b.aoMap.channel),lightMapUv:St&&f(b.lightMap.channel),bumpMapUv:Ft&&f(b.bumpMap.channel),normalMapUv:Et&&f(b.normalMap.channel),displacementMapUv:Jt&&f(b.displacementMap.channel),emissiveMapUv:Rt&&f(b.emissiveMap.channel),metalnessMapUv:$t&&f(b.metalnessMap.channel),roughnessMapUv:ce&&f(b.roughnessMap.channel),anisotropyMapUv:Qt&&f(b.anisotropyMap.channel),clearcoatMapUv:R&&f(b.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&f(b.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ht&&f(b.diffuseRoughnessMap.channel),iridescenceMapUv:st&&f(b.iridescenceMap.channel),iridescenceThicknessMapUv:wt&&f(b.iridescenceThicknessMap.channel),sheenColorMapUv:At&&f(b.sheenColorMap.channel),sheenRoughnessMapUv:tt&&f(b.sheenRoughnessMap.channel),specularMapUv:it&&f(b.specularMap.channel),specularColorMapUv:Ct&&f(b.specularColorMap.channel),specularIntensityMapUv:k&&f(b.specularIntensityMap.channel),transmissionMapUv:j&&f(b.transmissionMap.channel),thicknessMapUv:$&&f(b.thicknessMap.channel),alphaMapUv:ct&&f(b.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Et||oe),vertexNormals:!!D.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!D.attributes.uv&&(Gt||ct),fog:!!U,useFog:b.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||D.attributes.normal===void 0&&Et===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ft,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:Mt,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numLightProbeGrids:N.filter(lt=>lt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:K,decodeVideoTexture:Gt&&b.map.isVideoTexture===!0&&_e.getTransfer(b.map.colorSpace)===Ne,decodeVideoTextureEmissive:Rt&&b.emissiveMap.isVideoTexture===!0&&_e.getTransfer(b.emissiveMap.colorSpace)===Ne,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Hi,flipSided:b.side===xi,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:ne&&b.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ne&&b.extensions.multiDraw===!0||Se)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Bt.vertexUv1s=l.has(1),Bt.vertexUv2s=l.has(2),Bt.vertexUv3s=l.has(3),l.clear(),Bt}function v(b){const y=[];if(b.shaderID?y.push(b.shaderID):(y.push(b.customVertexShaderID),y.push(b.customFragmentShaderID)),b.defines!==void 0)for(const I in b.defines)y.push(I),y.push(b.defines[I]);return b.isRawShaderMaterial===!1&&(g(y,b),p(y,b),y.push(s.outputColorSpace)),y.push(b.customProgramCacheKey),y.join()}function g(b,y){b.push(y.precision),b.push(y.outputColorSpace),b.push(y.envMapMode),b.push(y.envMapPMREM),b.push(y.envMapMaxLod),b.push(y.envMapSize),b.push(y.mapUv),b.push(y.alphaMapUv),b.push(y.lightMapUv),b.push(y.aoMapUv),b.push(y.bumpMapUv),b.push(y.normalMapUv),b.push(y.displacementMapUv),b.push(y.emissiveMapUv),b.push(y.metalnessMapUv),b.push(y.roughnessMapUv),b.push(y.anisotropyMapUv),b.push(y.clearcoatMapUv),b.push(y.clearcoatNormalMapUv),b.push(y.clearcoatRoughnessMapUv),b.push(y.diffuseRoughnessMapUv),b.push(y.iridescenceMapUv),b.push(y.iridescenceThicknessMapUv),b.push(y.sheenColorMapUv),b.push(y.sheenRoughnessMapUv),b.push(y.specularMapUv),b.push(y.specularColorMapUv),b.push(y.specularIntensityMapUv),b.push(y.transmissionMapUv),b.push(y.thicknessMapUv),b.push(y.combine),b.push(y.fogExp2),b.push(y.sizeAttenuation),b.push(y.morphTargetsCount),b.push(y.numSunLights),b.push(y.numDirLights),b.push(y.numPointLights),b.push(y.numSpotLights),b.push(y.numSpotLightMaps),b.push(y.numHemiLights),b.push(y.numRectAreaLights),b.push(y.numSunLightShadows),b.push(y.numDirLightShadows),b.push(y.numPointLightShadows),b.push(y.numSpotLightShadows),b.push(y.numSpotLightShadowsWithMaps),b.push(y.numLightProbes),b.push(y.numLightProbeGrids),b.push(y.shadowMapType),b.push(y.toneMapping),b.push(y.numClippingPlanes),b.push(y.numClipIntersection),b.push(y.depthPacking)}function p(b,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.retroreflection&&a.enable(24),y.diffuseRoughness&&a.enable(25),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),y.packedNormalMap&&a.enable(22),y.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),y.numLightProbeGrids>0&&a.enable(22),y.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function S(b){const y=d[b.type];let I;if(y){const P=$i[y];I=Df.clone(P.uniforms)}else I=b.uniforms;return I}function M(b,y){let I=h.get(y);return I!==void 0?++I.usedTimes:(I=new ev(s,y,b,n),c.push(I),h.set(y,I)),I}function x(b){if(--b.usedTimes===0){const y=c.indexOf(b);c[y]=c[c.length-1],c.pop(),h.delete(b.cacheKey),b.destroy()}}function w(b){o.remove(b)}function _(){o.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:S,acquireProgram:M,releaseProgram:x,releaseShaderCache:w,programs:c,dispose:_}}function ov(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function lv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Lc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Ic(){const s=[];let t=0;const e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,m,v,g,p){let S=s[t];return S===void 0?(S={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:g,group:p},s[t]=S):(S.id=d.id,S.object=d,S.geometry=f,S.material=m,S.materialVariant=a(d),S.groupOrder=v,S.renderOrder=d.renderOrder,S.z=g,S.group=p),t++,S}function l(d,f,m,v,g,p,S){S.reversedDepth===!0&&(g=-g);const M=o(d,f,m,v,g,p);m.transmission>0?i.push(M):m.transparent===!0?n.push(M):e.push(M)}function c(d,f,m,v,g,p){const S=o(d,f,m,v,g,p);m.transmission>0?i.unshift(S):m.transparent===!0?n.unshift(S):e.unshift(S)}function h(d,f){e.length>1&&e.sort(d||lv),i.length>1&&i.sort(f||Lc),n.length>1&&n.sort(f||Lc)}function u(){for(let d=t,f=s.length;d<f;d++){const m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function cv(){let s=new WeakMap;function t(i,n){const r=s.get(i);let a;return r===void 0?(a=new Ic,s.set(i,[a])):n>=r.length?(a=new Ic,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function hv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new C,color:new It};break;case"SpotLight":e={position:new C,direction:new C,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new C,halfWidth:new C,halfHeight:new C};break}return s[t.id]=e,e}}}function uv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let dv=0;function fv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function pv(s){const t=new hv,e=uv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new C);const n=new C,r=new we,a=new we;function o(c){let h=0,u=0,d=0;for(let N=0;N<9;N++)i.probe[N].set(0,0,0);let f=0,m=0,v=0,g=0,p=0,S=0,M=0,x=0,w=0,_=0,b=0,y=0,I=0,P=0;c.sort(fv);for(let N=0,U=c.length;N<U;N++){const D=c[N],B=D.color,W=D.intensity,z=D.distance;let J=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Vn?J=D.shadow.map.texture:J=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=B.r*W,u+=B.g*W,d+=B.b*W;else if(D.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(D.sh.coefficients[H],W);P++}else if(D.isSunLight){const H=t.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const G=D.shadow,Z=e.get(D);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[m]=Z,i.sunShadowMap[m]=J;const Mt=G.getViewportCount();for(let et=0;et<Mt;et++)i.sunShadowMatrix[v+et]=G.getMatrix(et),i.sunShadowCascade[v+et]=G._cascadeData[et];v+=Mt,m++}i.sun[f]=H,f++}else if(D.isDirectionalLight){const H=t.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const G=D.shadow,Z=e.get(D);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,i.directionalShadow[g]=Z,i.directionalShadowMap[g]=J,i.directionalShadowMatrix[g]=D.shadow.matrix,w++}i.directional[g]=H,g++}else if(D.isSpotLight){const H=t.get(D);H.position.setFromMatrixPosition(D.matrixWorld),H.color.copy(B).multiplyScalar(W),H.distance=z,H.coneCos=Math.cos(D.angle),H.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),H.decay=D.decay,i.spot[S]=H;const G=D.shadow;if(D.map&&(i.spotLightMap[y]=D.map,y++,G.updateMatrices(D),D.castShadow&&I++),i.spotLightMatrix[S]=G.matrix,D.castShadow){const Z=e.get(D);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,i.spotShadow[S]=Z,i.spotShadowMap[S]=J,b++}S++}else if(D.isRectAreaLight){const H=t.get(D);H.color.copy(B).multiplyScalar(W),H.halfWidth.set(D.width*.5,0,0),H.halfHeight.set(0,D.height*.5,0),i.rectArea[M]=H,M++}else if(D.isPointLight){const H=t.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),H.distance=D.distance,H.decay=D.decay,D.castShadow){const G=D.shadow,Z=e.get(D);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,Z.shadowCameraNear=G.camera.near,Z.shadowCameraFar=G.camera.far,i.pointShadow[p]=Z,i.pointShadowMap[p]=J,i.pointShadowMatrix[p]=D.shadow.matrix,_++}i.point[p]=H,p++}else if(D.isHemisphereLight){const H=t.get(D);H.skyColor.copy(D.color).multiplyScalar(W),H.groundColor.copy(D.groundColor).multiplyScalar(W),i.hemi[x]=H,x++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ut.LTC_FLOAT_1,i.rectAreaLTC2=Ut.LTC_FLOAT_2):(i.rectAreaLTC1=Ut.LTC_HALF_1,i.rectAreaLTC2=Ut.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;const L=i.hash;(L.sunLength!==f||L.directionalLength!==g||L.pointLength!==p||L.spotLength!==S||L.rectAreaLength!==M||L.hemiLength!==x||L.numSunShadows!==m||L.numDirectionalShadows!==w||L.numPointShadows!==_||L.numSpotShadows!==b||L.numSpotMaps!==y||L.numLightProbes!==P)&&(i.sun.length=f,i.directional.length=g,i.spot.length=S,i.rectArea.length=M,i.point.length=p,i.hemi.length=x,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=_,i.pointShadowMap.length=_,i.pointShadowMatrix.length=_,i.spotShadow.length=b,i.spotShadowMap.length=b,i.spotLightMatrix.length=b+y-I,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=P,L.sunLength=f,L.directionalLength=g,L.pointLength=p,L.spotLength=S,L.rectAreaLength=M,L.hemiLength=x,L.numSunShadows=m,L.numDirectionalShadows=w,L.numPointShadows=_,L.numSpotShadows=b,L.numSpotMaps=y,L.numLightProbes=P,i.version=dv++)}function l(c,h){let u=0,d=0,f=0,m=0,v=0,g=0;const p=h.matrixWorldInverse;for(let S=0,M=c.length;S<M;S++){const x=c[S];if(x.isSunLight){const w=i.sun[u];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(p),u++}else if(x.isDirectionalLight){const w=i.directional[d];w.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(p),d++}else if(x.isSpotLight){const w=i.spot[m];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(p),m++}else if(x.isRectAreaLight){const w=i.rectArea[v];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(p),a.identity(),r.copy(x.matrixWorld),r.premultiply(p),a.extractRotation(r),w.halfWidth.set(x.width*.5,0,0),w.halfHeight.set(0,x.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),v++}else if(x.isPointLight){const w=i.point[f];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(p),f++}else if(x.isHemisphereLight){const w=i.hemi[g];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:i}}function kc(s){const t=new pv(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function mv(s){let t=new WeakMap;function e(n,r=0){const a=t.get(n);let o;return a===void 0?(o=new kc(s),t.set(n,[o])):r>=a.length?(o=new kc(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const gv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vv=`uniform sampler2D shadow_pass;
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
}`,bv=[new C(1,0,0),new C(-1,0,0),new C(0,1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1)],xv=[new C(0,-1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1),new C(0,-1,0),new C(0,-1,0)],Nc=new we,Os=new C,ja=new C;function Sv(s,t,e){let i=new ha;const n=new mt,r=new mt,a=new He,o=new Nf,l=new Uf,c={},h=e.maxTextureSize,u={[Ln]:xi,[xi]:Ln,[Hi]:Hi},d=new yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:gv,fragmentShader:vv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const m=new Ze;m.setAttribute("position",new si(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new dt(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Yr;let p=this.type;this.render=function(_,b,y){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||_.length===0)return;this.type===Ru&&(ae("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Yr);const I=s.getRenderTarget(),P=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),N=s.state;N.setBlending(xs),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const U=p!==this.type;U&&b.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(B=>B.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,B=_.length;D<B;D++){const W=_[D],z=W.shadow;if(z===void 0){ae("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);const J=z.getFrameExtents();n.multiply(J),r.copy(z.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/J.x),n.x=r.x*J.x,z.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/J.y),n.y=r.y*J.y,z.mapSize.y=r.y));const H=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=H,z.map===null||U===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Ws){if(W.isPointLight){ae("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new tn(n.x,n.y,{format:Vn,type:nn,minFilter:oi,magFilter:oi,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new ws(n.x,n.y,Vi),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=In,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ai,z.map.depthTexture.magFilter=ai}else W.isPointLight?(z.map=new yl(n.x),z.map.depthTexture=new Uh(n.x,en)):(z.map=new tn(n.x,n.y),z.map.depthTexture=new ws(n.x,n.y,en)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=In,this.type===Yr?(z.map.depthTexture.compareFunction=H?wh:_h,z.map.depthTexture.minFilter=oi,z.map.depthTexture.magFilter=oi):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ai,z.map.depthTexture.magFilter=ai);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);const G=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,y);const Z=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:y.layers;for(let Mt=0;Mt<G;Mt++){const et=z.getCamera(Mt);if(W.isPointLight){const Y=z.camera,ot=z.matrix,pt=W.distance||Y.far;pt!==Y.far&&(Y.far=pt,Y.updateProjectionMatrix()),Os.setFromMatrixPosition(W.matrixWorld),Y.position.copy(Os),ja.copy(Y.position),ja.add(bv[Mt]),Y.up.copy(xv[Mt]),Y.lookAt(ja),Y.updateMatrixWorld(),ot.makeTranslation(-Os.x,-Os.y,-Os.z),Nc.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Nc,Y.coordinateSystem,Y.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,Mt),s.clear();else{Mt===0&&(s.setRenderTarget(z.map),s.clear());const Y=z.getViewport(Mt);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),N.viewport(a)}i=z.getFrustum(Mt),x(b,y,et,W,Z,this.type)}z.isPointLightShadow!==!0&&this.type===Ws&&S(z,y),z.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(I,P,L)};function S(_,b){const y=t.update(v);d.defines.VSM_SAMPLES!==_.blurSamples&&(d.defines.VSM_SAMPLES=_.blurSamples,f.defines.VSM_SAMPLES=_.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),_.mapPass===null?_.mapPass=new tn(n.x,n.y,{format:Vn,type:nn}):(_.mapPass.width!==_.map.width||_.mapPass.height!==_.map.height)&&_.mapPass.setSize(_.map.width,_.map.height),d.uniforms.shadow_pass.value=_.map.depthTexture,d.uniforms.resolution.value.set(_.map.width,_.map.height),d.uniforms.radius.value=_.radius,s.setRenderTarget(_.mapPass),s.clear(),s.renderBufferDirect(b,null,y,d,v,null),f.uniforms.shadow_pass.value=_.mapPass.texture,f.uniforms.resolution.value.set(_.map.width,_.map.height),f.uniforms.radius.value=_.radius,s.setRenderTarget(_.map),s.clear(),s.renderBufferDirect(b,null,y,f,v,null)}function M(_,b,y,I){let P=null;const L=y.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(L!==void 0)P=L;else if(P=y.isPointLight===!0?l:o,s.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0||b.alphaToCoverage===!0){const N=P.uuid,U=b.uuid;let D=c[N];D===void 0&&(D={},c[N]=D);let B=D[U];B===void 0&&(B=P.clone(),D[U]=B,b.addEventListener("dispose",w)),P=B}if(P.visible=b.visible,P.wireframe=b.wireframe,I===Ws?P.side=b.shadowSide!==null?b.shadowSide:b.side:P.side=b.shadowSide!==null?b.shadowSide:u[b.side],P.alphaMap=b.alphaMap,P.alphaTest=b.alphaToCoverage===!0?.5:b.alphaTest,P.map=b.map,P.clipShadows=b.clipShadows,P.clippingPlanes=b.clippingPlanes,P.clipIntersection=b.clipIntersection,P.displacementMap=b.displacementMap,P.displacementScale=b.displacementScale,P.displacementBias=b.displacementBias,P.wireframeLinewidth=b.wireframeLinewidth,P.linewidth=b.linewidth,y.isPointLight===!0&&P.isMeshDistanceMaterial===!0){const N=s.properties.get(P);N.light=y}return P}function x(_,b,y,I,P,L){if(_.visible===!1)return;if(_.layers.test(P)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&L===Ws)&&(!_.frustumCulled||_.intersectsFrustum(i))){_.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,_.matrixWorld);const D=t.update(_),B=_.material;if(Array.isArray(B)){const W=D.groups;for(let z=0,J=W.length;z<J;z++){const H=W[z],G=B[H.materialIndex];if(G&&G.visible){const Z=M(_,G,I,L);_.onBeforeShadow(s,_,b,y,D,Z,H),s.renderBufferDirect(y,null,D,Z,_,H),_.onAfterShadow(s,_,b,y,D,Z,H)}}}else if(B.visible){const W=M(_,B,I,L);_.onBeforeShadow(s,_,b,y,D,W,null),s.renderBufferDirect(y,null,D,W,_,null),_.onAfterShadow(s,_,b,y,D,W,null)}}const U=_.children;for(let D=0,B=U.length;D<B;D++)x(U[D],b,y,I,P,L)}function w(_){_.target.removeEventListener("dispose",w);for(const y in c){const I=c[y],P=_.target.uuid;P in I&&(I[P].dispose(),delete I[P])}}}function yv(s,t){function e(){let k=!1;const j=new He;let $=null;const ut=new He(0,0,0,0);return{setMask:function(ct){$!==ct&&!k&&(s.colorMask(ct,ct,ct,ct),$=ct)},setLocked:function(ct){k=ct},setClear:function(ct,bt,qt,ne,K){K===!0&&(ct*=ne,bt*=ne,qt*=ne),j.set(ct,bt,qt,ne),ut.equals(j)===!1&&(s.clearColor(ct,bt,qt,ne),ut.copy(j))},reset:function(){k=!1,$=null,ut.set(-1,0,0,0)}}}function i(){let k=!1,j=!1,$=null,ut=null,ct=null;return{setReversed:function(bt){if(j!==bt){const qt=t.get("EXT_clip_control");bt?qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.ZERO_TO_ONE_EXT):qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.NEGATIVE_ONE_TO_ONE_EXT),j=bt;const ne=ct;ct=null,this.setClear(ne)}},getReversed:function(){return j},setTest:function(bt){bt?ft(s.DEPTH_TEST):kt(s.DEPTH_TEST)},setMask:function(bt){$!==bt&&!k&&(s.depthMask(bt),$=bt)},setFunc:function(bt){if(j&&(bt=hd[bt]),ut!==bt){switch(bt){case co:s.depthFunc(s.NEVER);break;case ho:s.depthFunc(s.ALWAYS);break;case uo:s.depthFunc(s.LESS);break;case Qs:s.depthFunc(s.LEQUAL);break;case fo:s.depthFunc(s.EQUAL);break;case po:s.depthFunc(s.GEQUAL);break;case mo:s.depthFunc(s.GREATER);break;case go:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ut=bt}},setLocked:function(bt){k=bt},setClear:function(bt){ct!==bt&&(ct=bt,j&&(bt=1-bt),s.clearDepth(bt))},reset:function(){k=!1,$=null,ut=null,ct=null,j=!1}}}function n(){let k=!1,j=null,$=null,ut=null,ct=null,bt=null,qt=null,ne=null,K=null;return{setTest:function(yt){k||(yt?ft(s.STENCIL_TEST):kt(s.STENCIL_TEST))},setMask:function(yt){j!==yt&&!k&&(s.stencilMask(yt),j=yt)},setFunc:function(yt,Bt,lt){($!==yt||ut!==Bt||ct!==lt)&&(s.stencilFunc(yt,Bt,lt),$=yt,ut=Bt,ct=lt)},setOp:function(yt,Bt,lt){(bt!==yt||qt!==Bt||ne!==lt)&&(s.stencilOp(yt,Bt,lt),bt=yt,qt=Bt,ne=lt)},setLocked:function(yt){k=yt},setClear:function(yt){K!==yt&&(s.clearStencil(yt),K=yt)},reset:function(){k=!1,j=null,$=null,ut=null,ct=null,bt=null,qt=null,ne=null,K=null}}}const r=new e,a=new i,o=new n;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,m=[],v=null,g=!1,p=null,S=null,M=null,x=null,w=null,_=null,b=null,y=new It(0,0,0),I=0,P=!1,L=null,N=null,U=null,D=null,B=null;const W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,J=0;const H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(H)[1]),z=J>=1):H.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),z=J>=2);let G=null,Z={};const Mt=s.getParameter(s.SCISSOR_BOX),et=s.getParameter(s.VIEWPORT),Y=new He().fromArray(Mt),ot=new He().fromArray(et);function pt(k,j,$,ut){const ct=new Uint8Array(4),bt=s.createTexture();s.bindTexture(k,bt),s.texParameteri(k,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(k,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let qt=0;qt<$;qt++)k===s.TEXTURE_3D||k===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,ut,0,s.RGBA,s.UNSIGNED_BYTE,ct):s.texImage2D(j+qt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ct);return bt}const vt={};vt[s.TEXTURE_2D]=pt(s.TEXTURE_2D,s.TEXTURE_2D,1),vt[s.TEXTURE_CUBE_MAP]=pt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),vt[s.TEXTURE_2D_ARRAY]=pt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),vt[s.TEXTURE_3D]=pt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ft(s.DEPTH_TEST),a.setFunc(Qs),Ft(!1),Et(El),ft(s.CULL_FACE),Tt(xs);function ft(k){h[k]!==!0&&(s.enable(k),h[k]=!0)}function kt(k){h[k]!==!1&&(s.disable(k),h[k]=!1)}function Se(k,j){return d[k]!==j?(s.bindFramebuffer(k,j),d[k]=j,k===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=j),k===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=j),!0):!1}function Gt(k,j){let $=m,ut=!1;if(k){$=f.get(j),$===void 0&&($=[],f.set(j,$));const ct=k.textures;if($.length!==ct.length||$[0]!==s.COLOR_ATTACHMENT0){for(let bt=0,qt=ct.length;bt<qt;bt++)$[bt]=s.COLOR_ATTACHMENT0+bt;$.length=ct.length,ut=!0}}else $[0]!==s.BACK&&($[0]=s.BACK,ut=!0);ut&&s.drawBuffers($)}function ee(k){return v!==k?(s.useProgram(k),v=k,!0):!1}const he={[vs]:s.FUNC_ADD,[Lu]:s.FUNC_SUBTRACT,[Iu]:s.FUNC_REVERSE_SUBTRACT};he[ku]=s.MIN,he[Nu]=s.MAX;const rt={[Uu]:s.ZERO,[Fu]:s.ONE,[Ou]:s.SRC_COLOR,[ah]:s.SRC_ALPHA,[Vu]:s.SRC_ALPHA_SATURATE,[Wu]:s.DST_COLOR,[zu]:s.DST_ALPHA,[Bu]:s.ONE_MINUS_SRC_COLOR,[oh]:s.ONE_MINUS_SRC_ALPHA,[Hu]:s.ONE_MINUS_DST_COLOR,[Gu]:s.ONE_MINUS_DST_ALPHA,[Yu]:s.CONSTANT_COLOR,[Xu]:s.ONE_MINUS_CONSTANT_COLOR,[qu]:s.CONSTANT_ALPHA,[Zu]:s.ONE_MINUS_CONSTANT_ALPHA};function Tt(k,j,$,ut,ct,bt,qt,ne,K,yt){if(k===xs){g===!0&&(kt(s.BLEND),g=!1);return}if(g===!1&&(ft(s.BLEND),g=!0),k!==Du){if(k!==p||yt!==P){if((S!==vs||w!==vs)&&(s.blendEquation(s.FUNC_ADD),S=vs,w=vs),yt)switch(k){case Xs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pl:s.blendFunc(s.ONE,s.ONE);break;case Rl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Dl:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Te("WebGLState: Invalid blending: ",k);break}else switch(k){case Xs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pl:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Rl:Te("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Dl:Te("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Te("WebGLState: Invalid blending: ",k);break}M=null,x=null,_=null,b=null,y.set(0,0,0),I=0,p=k,P=yt}return}ct=ct||j,bt=bt||$,qt=qt||ut,(j!==S||ct!==w)&&(s.blendEquationSeparate(he[j],he[ct]),S=j,w=ct),($!==M||ut!==x||bt!==_||qt!==b)&&(s.blendFuncSeparate(rt[$],rt[ut],rt[bt],rt[qt]),M=$,x=ut,_=bt,b=qt),(ne.equals(y)===!1||K!==I)&&(s.blendColor(ne.r,ne.g,ne.b,K),y.copy(ne),I=K),p=k,P=!1}function St(k,j){k.side===Hi?kt(s.CULL_FACE):ft(s.CULL_FACE);let $=k.side===xi;j&&($=!$),Ft($),k.blending===Xs&&k.transparent===!1?Tt(xs):Tt(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);const ut=k.stencilWrite;o.setTest(ut),ut&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),Rt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?ft(s.SAMPLE_ALPHA_TO_COVERAGE):kt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ft(k){L!==k&&(k?s.frontFace(s.CW):s.frontFace(s.CCW),L=k)}function Et(k){k!==Eu?(ft(s.CULL_FACE),k!==N&&(k===El?s.cullFace(s.BACK):k===Pu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):kt(s.CULL_FACE),N=k}function Jt(k){k!==U&&(z&&s.lineWidth(k),U=k)}function Rt(k,j,$){k?(ft(s.POLYGON_OFFSET_FILL),(D!==j||B!==$)&&(D=j,B=$,a.getReversed()&&(j=-j,$=-$),s.polygonOffset(j,$))):kt(s.POLYGON_OFFSET_FILL)}function $t(k){k?ft(s.SCISSOR_TEST):kt(s.SCISSOR_TEST)}function ce(k){k===void 0&&(k=s.TEXTURE0+W-1),G!==k&&(s.activeTexture(k),G=k)}function oe(k,j,$){$===void 0&&(G===null?$=s.TEXTURE0+W-1:$=G);let ut=Z[$];ut===void 0&&(ut={type:void 0,texture:void 0},Z[$]=ut),(ut.type!==k||ut.texture!==j)&&(G!==$&&(s.activeTexture($),G=$),s.bindTexture(k,j||vt[k]),ut.type=k,ut.texture=j)}function F(){const k=Z[G];k!==void 0&&k.type!==void 0&&(s.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function Ae(){try{s.compressedTexImage2D(...arguments)}catch(k){Te("WebGLState:",k)}}function Yt(){try{s.compressedTexImage3D(...arguments)}catch(k){Te("WebGLState:",k)}}function Ce(){try{s.texSubImage2D(...arguments)}catch(k){Te("WebGLState:",k)}}function _t(){try{s.texSubImage3D(...arguments)}catch(k){Te("WebGLState:",k)}}function Re(){try{s.compressedTexSubImage2D(...arguments)}catch(k){Te("WebGLState:",k)}}function Xt(){try{s.compressedTexSubImage3D(...arguments)}catch(k){Te("WebGLState:",k)}}function Qt(){try{s.texStorage2D(...arguments)}catch(k){Te("WebGLState:",k)}}function R(){try{s.texStorage3D(...arguments)}catch(k){Te("WebGLState:",k)}}function T(){try{s.texImage2D(...arguments)}catch(k){Te("WebGLState:",k)}}function V(){try{s.texImage3D(...arguments)}catch(k){Te("WebGLState:",k)}}function ht(k){return u[k]!==void 0?u[k]:s.getParameter(k)}function st(k,j){u[k]!==j&&(s.pixelStorei(k,j),u[k]=j)}function wt(k){Y.equals(k)===!1&&(s.scissor(k.x,k.y,k.z,k.w),Y.copy(k))}function At(k){ot.equals(k)===!1&&(s.viewport(k.x,k.y,k.z,k.w),ot.copy(k))}function tt(k,j){let $=c.get(j);$===void 0&&($=new WeakMap,c.set(j,$));let ut=$.get(k);ut===void 0&&(ut=s.getUniformBlockIndex(j,k.name),s.uniformBlockBinding(j,ut,ut),$.set(k,ut))}function it(k,j,$){const ct=c.get(j).get(k);l[ct]!==$&&(s.bindBufferBase(s.UNIFORM_BUFFER,ct,$),l[ct]=$)}function Ct(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},G=null,Z={},d={},l={},f=new WeakMap,m=[],v=null,g=!1,p=null,S=null,M=null,x=null,w=null,_=null,b=null,y=new It(0,0,0),I=0,P=!1,L=null,N=null,U=null,D=null,B=null,Y.set(0,0,s.canvas.width,s.canvas.height),ot.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ft,disable:kt,bindFramebuffer:Se,drawBuffers:Gt,useProgram:ee,setBlending:Tt,setMaterial:St,setFlipSided:Ft,setCullFace:Et,setLineWidth:Jt,setPolygonOffset:Rt,setScissorTest:$t,activeTexture:ce,bindTexture:oe,unbindTexture:F,compressedTexImage2D:Ae,compressedTexImage3D:Yt,texImage2D:T,texImage3D:V,pixelStorei:st,getParameter:ht,updateUBOMapping:tt,uniformBlockBinding:it,texStorage2D:Qt,texStorage3D:R,texSubImage2D:Ce,texSubImage3D:_t,compressedTexSubImage2D:Re,compressedTexSubImage3D:Xt,scissor:wt,viewport:At,reset:Ct}}function Mv(s,t,e,i,n,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new mt,h=new WeakMap,u=new Set;let d;const f=new WeakMap,m=new Set,v=new FinalizationRegistry(R=>m.delete(R));let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,T){return g?new OffscreenCanvas(R,T):aa("canvas")}function S(R,T,V){let ht=1;const st=Qt(R);if((st.width>V||st.height>V)&&(ht=V/Math.max(st.width,st.height)),ht<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const wt=Math.floor(ht*st.width),At=Math.floor(ht*st.height);d===void 0&&(d=p(wt,At));const tt=T?p(wt,At):d;return tt.width=wt,tt.height=At,tt.getContext("2d").drawImage(R,0,0,wt,At),ae("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+wt+"x"+At+")."),tt}else return"data"in R&&ae("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),R;return R}function M(R){return R.generateMipmaps}function x(R){s.generateMipmap(R)}function w(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function _(R,T,V,ht,st,wt=!1){if(R!==null){if(s[R]!==void 0)return s[R];ae("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let At;ht&&(At=t.get("EXT_texture_norm16"),At||ae("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let tt=T;if(T===s.RED&&(V===s.FLOAT&&(tt=s.R32F),V===s.HALF_FLOAT&&(tt=s.R16F),V===s.UNSIGNED_BYTE&&(tt=s.R8),V===s.UNSIGNED_SHORT&&At&&(tt=At.R16_EXT),V===s.SHORT&&At&&(tt=At.R16_SNORM_EXT)),T===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(tt=s.R8UI),V===s.UNSIGNED_SHORT&&(tt=s.R16UI),V===s.UNSIGNED_INT&&(tt=s.R32UI),V===s.BYTE&&(tt=s.R8I),V===s.SHORT&&(tt=s.R16I),V===s.INT&&(tt=s.R32I)),T===s.RG&&(V===s.FLOAT&&(tt=s.RG32F),V===s.HALF_FLOAT&&(tt=s.RG16F),V===s.UNSIGNED_BYTE&&(tt=s.RG8),V===s.UNSIGNED_SHORT&&At&&(tt=At.RG16_EXT),V===s.SHORT&&At&&(tt=At.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&(tt=s.RG8UI),V===s.UNSIGNED_SHORT&&(tt=s.RG16UI),V===s.UNSIGNED_INT&&(tt=s.RG32UI),V===s.BYTE&&(tt=s.RG8I),V===s.SHORT&&(tt=s.RG16I),V===s.INT&&(tt=s.RG32I)),T===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&(tt=s.RGB8UI),V===s.UNSIGNED_SHORT&&(tt=s.RGB16UI),V===s.UNSIGNED_INT&&(tt=s.RGB32UI),V===s.BYTE&&(tt=s.RGB8I),V===s.SHORT&&(tt=s.RGB16I),V===s.INT&&(tt=s.RGB32I)),T===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&(tt=s.RGBA8UI),V===s.UNSIGNED_SHORT&&(tt=s.RGBA16UI),V===s.UNSIGNED_INT&&(tt=s.RGBA32UI),V===s.BYTE&&(tt=s.RGBA8I),V===s.SHORT&&(tt=s.RGBA16I),V===s.INT&&(tt=s.RGBA32I)),T===s.RGB&&(V===s.UNSIGNED_SHORT&&At&&(tt=At.RGB16_EXT),V===s.SHORT&&At&&(tt=At.RGB16_SNORM_EXT),V===s.UNSIGNED_INT_5_9_9_9_REV&&(tt=s.RGB9_E5),V===s.UNSIGNED_INT_10F_11F_11F_REV&&(tt=s.R11F_G11F_B10F)),T===s.RGBA){const it=wt?sa:_e.getTransfer(st);V===s.FLOAT&&(tt=s.RGBA32F),V===s.HALF_FLOAT&&(tt=s.RGBA16F),V===s.UNSIGNED_BYTE&&(tt=it===Ne?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT&&At&&(tt=At.RGBA16_EXT),V===s.SHORT&&At&&(tt=At.RGBA16_SNORM_EXT),V===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function b(R,T){let V;return R?T===null||T===en||T===_s?V=s.DEPTH24_STENCIL8:T===Vi?V=s.DEPTH32F_STENCIL8:T===er&&(V=s.DEPTH24_STENCIL8,ae("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===en||T===_s?V=s.DEPTH_COMPONENT24:T===Vi?V=s.DEPTH_COMPONENT32F:T===er&&(V=s.DEPTH_COMPONENT16),V}function y(R,T){return M(R)===!0||R.isFramebufferTexture&&R.minFilter!==ai&&R.minFilter!==oi?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function I(R){const T=new WeakRef(R);i.get(R).__ref=T,m.add(T),v.register(R,T,T)}function P(R){const T=i.get(R).__ref;T!==void 0&&(m.delete(T),v.unregister(T))}function L(R){U(R.target)}function N(R){D(R.target)}function U(R){R.removeEventListener("dispose",L),P(R),W(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function D(R){R.removeEventListener("dispose",N),P(R),J(R)}function B(){for(const R of m){const T=R.deref();T!==void 0&&(T.isRenderTarget===!0?D(T):U(T))}m.clear(),u.clear()}function W(R){const T=i.get(R);if(T.__webglInit===void 0)return;const V=R.source,ht=f.get(V);if(ht){const st=ht[T.__cacheKey];st.usedTimes--,st.usedTimes===0&&z(R),Object.keys(ht).length===0&&f.delete(V)}i.remove(R)}function z(R){const T=i.get(R);s.deleteTexture(T.__webglTexture);const V=R.source,ht=f.get(V);delete ht[T.__cacheKey],a.memory.textures--}function J(R){const T=i.get(R);T.__depthDisposeCallback&&T.__depthDisposeCallback();const V=R.depthTexture;if(V&&V.renderTarget===R&&U(V),R.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(T.__webglFramebuffer[st]))for(let wt=0;wt<T.__webglFramebuffer[st].length;wt++)s.deleteFramebuffer(T.__webglFramebuffer[st][wt]);else s.deleteFramebuffer(T.__webglFramebuffer[st]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[st])}else{if(Array.isArray(T.__webglFramebuffer))for(let st=0;st<T.__webglFramebuffer.length;st++)s.deleteFramebuffer(T.__webglFramebuffer[st]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let st=0;st<T.__webglColorRenderbuffer.length;st++)T.__webglColorRenderbuffer[st]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[st]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const ht=R.textures;for(let st=0,wt=ht.length;st<wt;st++){const At=i.get(ht[st]);At.__webglTexture&&(s.deleteTexture(At.__webglTexture),a.memory.textures--),i.remove(ht[st])}i.remove(R)}let H=0;function G(){H=0}function Z(){return H}function Mt(R){H=R}function et(){const R=H;return R>=n.maxTextures&&ae("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),H+=1,R}function Y(R){const T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.mipmapsAutoUpdate),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function ot(R,T){const V=i.get(R);if(R.isVideoTexture&&Re(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&V.__version!==R.version){const ht=R.image;if(ht===null)ae("WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)ae("WebGLRenderer: Texture marked for update but image is incomplete");else{St(V,R,T);return}}else R.isExternalTexture&&(V.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+T)}function pt(R,T){const V=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&V.__version!==R.version){St(V,R,T);return}else R.isExternalTexture&&(V.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+T)}function vt(R,T){const V=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&V.__version!==R.version){St(V,R,T);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+T)}function ft(R,T){const V=i.get(R);if(R.version>0&&V.__version!==R.version){Ft(V,R,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+T)}const kt={[tr]:s.REPEAT,[gn]:s.CLAMP_TO_EDGE,[vo]:s.MIRRORED_REPEAT},Se={[ai]:s.NEAREST,[$u]:s.NEAREST_MIPMAP_NEAREST,[dr]:s.NEAREST_MIPMAP_LINEAR,[oi]:s.LINEAR,[Aa]:s.LINEAR_MIPMAP_NEAREST,[vn]:s.LINEAR_MIPMAP_LINEAR},Gt={[ed]:s.NEVER,[Th]:s.ALWAYS,[id]:s.LESS,[_h]:s.LEQUAL,[nd]:s.EQUAL,[wh]:s.GEQUAL,[sd]:s.GREATER,[rd]:s.NOTEQUAL};function ee(R,T){if(T.type===Vi&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===oi||T.magFilter===Aa||T.magFilter===dr||T.magFilter===vn||T.minFilter===oi||T.minFilter===Aa||T.minFilter===dr||T.minFilter===vn)&&ae("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,kt[T.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,kt[T.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,kt[T.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,Se[T.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,Se[T.minFilter]),T.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Gt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===ai||T.minFilter!==dr&&T.minFilter!==vn||T.type===Vi&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function he(R,T){let V=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",L),I(T));const ht=T.source;let st=f.get(ht);st===void 0&&(st={},f.set(ht,st));const wt=Y(T);if(wt!==R.__cacheKey){st[wt]===void 0&&(st[wt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,V=!0),st[wt].usedTimes++;const At=st[R.__cacheKey];At!==void 0&&(st[R.__cacheKey].usedTimes--,At.usedTimes===0&&z(T)),R.__cacheKey=wt,R.__webglTexture=st[wt].texture}return V}function rt(R,T,V){return Math.floor(Math.floor(R/V)/T)}function Tt(R,T,V,ht){const wt=R.updateRanges;if(wt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,V,ht,T.data);else{wt.sort((k,j)=>k.start-j.start);let At=0;for(let k=1;k<wt.length;k++){const j=wt[At],$=wt[k],ut=j.start+j.count,ct=rt($.start,T.width,4),bt=rt(j.start,T.width,4);$.start<=ut+1&&ct===bt&&rt($.start+$.count-1,T.width,4)===ct?j.count=Math.max(j.count,$.start+$.count-j.start):(++At,wt[At]=$)}wt.length=At+1;const tt=e.getParameter(s.UNPACK_ROW_LENGTH),it=e.getParameter(s.UNPACK_SKIP_PIXELS),Ct=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let k=0,j=wt.length;k<j;k++){const $=wt[k],ut=Math.floor($.start/4),ct=Math.ceil($.count/4),bt=ut%T.width,qt=Math.floor(ut/T.width),ne=ct,K=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,bt),e.pixelStorei(s.UNPACK_SKIP_ROWS,qt),e.texSubImage2D(s.TEXTURE_2D,0,bt,qt,ne,K,V,ht,T.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,tt),e.pixelStorei(s.UNPACK_SKIP_PIXELS,it),e.pixelStorei(s.UNPACK_SKIP_ROWS,Ct)}}function St(R,T,V){let ht=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ht=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ht=s.TEXTURE_3D);const st=he(R,T),wt=T.source;e.bindTexture(ht,R.__webglTexture,s.TEXTURE0+V);const At=i.get(wt);if(wt.version!==At.__version||st===!0){if(e.activeTexture(s.TEXTURE0+V),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){const K=_e.getPrimaries(_e.workingColorSpace),yt=T.colorSpace===Rn?null:_e.getPrimaries(T.colorSpace),Bt=T.colorSpace===Rn||K===yt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let it=S(T.image,!1,n.maxTextureSize);it=Xt(T,it);const Ct=r.convert(T.format,T.colorSpace),k=r.convert(T.type);let j=_(T.internalFormat,Ct,k,T.normalized,T.colorSpace,T.isVideoTexture);ee(ht,T);let $;const ut=T.mipmaps,ct=T.isVideoTexture!==!0,bt=At.__version===void 0||st===!0,qt=wt.dataReady,ne=y(T,it);if(T.isDepthTexture)j=b(T.format===Dn,T.type),bt&&(ct?e.texStorage2D(s.TEXTURE_2D,1,j,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,j,it.width,it.height,0,Ct,k,null));else if(T.isDataTexture)if(ut.length>0){ct&&bt&&e.texStorage2D(s.TEXTURE_2D,ne,j,ut[0].width,ut[0].height);for(let K=0,yt=ut.length;K<yt;K++)$=ut[K],ct?qt&&e.texSubImage2D(s.TEXTURE_2D,K,0,0,$.width,$.height,Ct,k,$.data):e.texImage2D(s.TEXTURE_2D,K,j,$.width,$.height,0,Ct,k,$.data);T.generateMipmaps=!1}else ct?(bt&&e.texStorage2D(s.TEXTURE_2D,ne,j,it.width,it.height),qt&&Tt(T,it,Ct,k)):e.texImage2D(s.TEXTURE_2D,0,j,it.width,it.height,0,Ct,k,it.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){ct&&bt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ne,j,ut[0].width,ut[0].height,it.depth);for(let K=0,yt=ut.length;K<yt;K++)if($=ut[K],T.format!==ji)if(Ct!==null)if(ct){if(qt)if(T.layerUpdates.size>0){const Bt=pc($.width,$.height,T.format,T.type);for(const lt of T.layerUpdates){const te=$.data.subarray(lt*Bt/$.data.BYTES_PER_ELEMENT,(lt+1)*Bt/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,K,0,0,lt,$.width,$.height,1,Ct,te)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,K,0,0,0,$.width,$.height,it.depth,Ct,$.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,K,j,$.width,$.height,it.depth,0,$.data,0,0);else ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ct?qt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,K,0,0,0,$.width,$.height,it.depth,Ct,k,$.data):e.texImage3D(s.TEXTURE_2D_ARRAY,K,j,$.width,$.height,it.depth,0,Ct,k,$.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{ct&&bt&&e.texStorage2D(s.TEXTURE_2D,ne,j,ut[0].width,ut[0].height);for(let K=0,yt=ut.length;K<yt;K++)$=ut[K],T.format!==ji?Ct!==null?ct?qt&&e.compressedTexSubImage2D(s.TEXTURE_2D,K,0,0,$.width,$.height,Ct,$.data):e.compressedTexImage2D(s.TEXTURE_2D,K,j,$.width,$.height,0,$.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ct?qt&&e.texSubImage2D(s.TEXTURE_2D,K,0,0,$.width,$.height,Ct,k,$.data):e.texImage2D(s.TEXTURE_2D,K,j,$.width,$.height,0,Ct,k,$.data)}else if(T.isDataArrayTexture)if(ct){if(bt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ne,j,it.width,it.height,it.depth),qt)if(T.layerUpdates.size>0){const K=pc(it.width,it.height,T.format,T.type);for(const yt of T.layerUpdates){const Bt=it.data.subarray(yt*K/it.data.BYTES_PER_ELEMENT,(yt+1)*K/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,yt,it.width,it.height,1,Ct,k,Bt)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,Ct,k,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,j,it.width,it.height,it.depth,0,Ct,k,it.data);else if(T.isData3DTexture)ct?(bt&&e.texStorage3D(s.TEXTURE_3D,ne,j,it.width,it.height,it.depth),qt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,Ct,k,it.data)):e.texImage3D(s.TEXTURE_3D,0,j,it.width,it.height,it.depth,0,Ct,k,it.data);else if(T.isFramebufferTexture){if(bt)if(ct)e.texStorage2D(s.TEXTURE_2D,ne,j,it.width,it.height);else{let K=it.width,yt=it.height;for(let Bt=0;Bt<ne;Bt++)e.texImage2D(s.TEXTURE_2D,Bt,j,K,yt,0,Ct,k,null),K>>=1,yt>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in s){const K=s.canvas;if(K.hasAttribute("layoutsubtree")||K.setAttribute("layoutsubtree","true"),it.parentNode!==K){K.appendChild(it),u.add(T),K.onpaint=yt=>{const Bt=yt.changedElements;for(const lt of u)Bt.includes(lt.image)&&(lt.needsUpdate=!0)},K.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,it);else{const Bt=s.RGBA,lt=s.RGBA,te=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Bt,lt,te,it)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ut.length>0){if(ct&&bt){const K=Qt(ut[0]);e.texStorage2D(s.TEXTURE_2D,ne,j,K.width,K.height)}for(let K=0,yt=ut.length;K<yt;K++)$=ut[K],ct?qt&&e.texSubImage2D(s.TEXTURE_2D,K,0,0,Ct,k,$):e.texImage2D(s.TEXTURE_2D,K,j,Ct,k,$);T.generateMipmaps=!1}else if(ct){if(bt){const K=Qt(it);e.texStorage2D(s.TEXTURE_2D,ne,j,K.width,K.height)}qt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Ct,k,it)}else e.texImage2D(s.TEXTURE_2D,0,j,Ct,k,it);M(T)&&T.mipmapsAutoUpdate===!0&&x(ht),At.__version=wt.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Ft(R,T,V){if(T.image.length!==6)return;const ht=he(R,T),st=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+V);const wt=i.get(st);if(st.version!==wt.__version||ht===!0){e.activeTexture(s.TEXTURE0+V);const At=_e.getPrimaries(_e.workingColorSpace),tt=T.colorSpace===Rn?null:_e.getPrimaries(T.colorSpace),it=T.colorSpace===Rn||At===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);const Ct=T.isCompressedTexture||T.image[0].isCompressedTexture,k=T.image[0]&&T.image[0].isDataTexture,j=[];for(let lt=0;lt<6;lt++)!Ct&&!k?j[lt]=S(T.image[lt],!0,n.maxCubemapSize):j[lt]=k?T.image[lt].image:T.image[lt],j[lt]=Xt(T,j[lt]);const $=j[0],ut=r.convert(T.format,T.colorSpace),ct=r.convert(T.type);let bt=_(T.internalFormat,ut,ct,T.normalized,T.colorSpace);const qt=T.isVideoTexture!==!0,ne=wt.__version===void 0||ht===!0,K=st.dataReady;let yt=y(T,$);ee(s.TEXTURE_CUBE_MAP,T);let Bt;if(T.isDepthTexture){if(bt=b(T.format===Dn,T.type),ne)if(qt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,bt,$.width,$.height);else for(let lt=0;lt<6;lt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,bt,$.width,$.height,0,ut,ct,null)}else if(Ct){qt&&ne&&e.texStorage2D(s.TEXTURE_CUBE_MAP,yt,bt,$.width,$.height);for(let lt=0;lt<6;lt++){Bt=j[lt].mipmaps;for(let te=0;te<Bt.length;te++){const Ee=Bt[te];T.format!==ji?ut!==null?qt?K&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te,0,0,Ee.width,Ee.height,ut,Ee.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te,bt,Ee.width,Ee.height,0,Ee.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qt?K&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te,0,0,Ee.width,Ee.height,ut,ct,Ee.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te,bt,Ee.width,Ee.height,0,ut,ct,Ee.data)}}}else{if(Bt=T.mipmaps,qt&&ne){Bt.length>0&&yt++;const lt=Qt(j[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,yt,bt,lt.width,lt.height)}for(let lt=0;lt<6;lt++)if(k){qt?K&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,j[lt].width,j[lt].height,ut,ct,j[lt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,bt,j[lt].width,j[lt].height,0,ut,ct,j[lt].data);for(let te=0;te<Bt.length;te++){const Ie=Bt[te].image[lt].image;qt?K&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te+1,0,0,Ie.width,Ie.height,ut,ct,Ie.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te+1,bt,Ie.width,Ie.height,0,ut,ct,Ie.data)}}else{qt?K&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,ut,ct,j[lt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,bt,ut,ct,j[lt]);for(let te=0;te<Bt.length;te++){const Ee=Bt[te];qt?K&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te+1,0,0,ut,ct,Ee.image[lt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,te+1,bt,ut,ct,Ee.image[lt])}}}M(T)&&T.mipmapsAutoUpdate===!0&&x(s.TEXTURE_CUBE_MAP),wt.__version=st.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Et(R,T,V,ht,st,wt){const At=r.convert(V.format,V.colorSpace),tt=r.convert(V.type),it=_(V.internalFormat,At,tt,V.normalized,V.colorSpace),Ct=i.get(T),k=i.get(V);if(k.__renderTarget=T,!Ct.__hasExternalTextures){const j=Math.max(1,T.width>>wt),$=Math.max(1,T.height>>wt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,wt,it,j,$,T.depth,0,At,tt,null):e.texImage2D(st,wt,it,j,$,0,At,tt,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),_t(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ht,st,k.__webglTexture,0,Ce(T)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,ht,st,k.__webglTexture,wt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Jt(R,T,V){if(s.bindRenderbuffer(s.RENDERBUFFER,R),T.depthBuffer){const ht=T.depthTexture,st=ht&&ht.isDepthTexture?ht.type:null,wt=b(T.stencilBuffer,st),At=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;_t(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(T),wt,T.width,T.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(T),wt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,wt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,At,s.RENDERBUFFER,R)}else{const ht=T.textures;for(let st=0;st<ht.length;st++){const wt=ht[st],At=r.convert(wt.format,wt.colorSpace),tt=r.convert(wt.type),it=_(wt.internalFormat,At,tt,wt.normalized,wt.colorSpace);_t(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(T),it,T.width,T.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(T),it,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,it,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Rt(R,T,V){const ht=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const st=i.get(T.depthTexture);st.__renderTarget=T;const wt=ht?T.depthTexture.image[0]:T.depthTexture.image;(!st.__webglTexture||wt.width!==T.width||wt.height!==T.height)&&(wt.width=T.width,wt.height=T.height,T.depthTexture.needsUpdate=!0),ht?ft(T.depthTexture,0):ot(T.depthTexture,0);const At=st.__webglTexture,tt=Ce(T),it=ht?s.TEXTURE_CUBE_MAP_POSITIVE_X+V:s.TEXTURE_2D,Ct=T.depthTexture.format===Dn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===In)_t(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Ct,it,At,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,Ct,it,At,0);else if(T.depthTexture.format===Dn)_t(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Ct,it,At,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,Ct,it,At,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function $t(R){const T=i.get(R),V=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){const ht=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ht){const st=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ht.removeEventListener("dispose",st)};ht.addEventListener("dispose",st),T.__depthDisposeCallback=st}T.__boundDepthTexture=ht}if(R.depthTexture&&!T.__autoAllocateDepthBuffer)if(V)for(let ht=0;ht<6;ht++)Rt(T.__webglFramebuffer[ht],R,ht);else R.texture.mipmaps.length>0?Rt(T.__webglFramebuffer[0],R,0):Rt(T.__webglFramebuffer,R,0);else if(V){T.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[ht]),T.__webglDepthbuffer[ht]===void 0)T.__webglDepthbuffer[ht]=s.createRenderbuffer(),Jt(T.__webglDepthbuffer[ht],R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,wt=T.__webglDepthbuffer[ht];s.bindRenderbuffer(s.RENDERBUFFER,wt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,wt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),Jt(T.__webglDepthbuffer,R,!1);else{const st=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,wt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,wt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,wt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function ce(R,T,V){const ht=i.get(R);T!==void 0&&Et(ht.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&$t(R)}function oe(R){const T=R.texture,V=i.get(R),ht=i.get(T);R.addEventListener("dispose",N),I(R);const st=R.textures,wt=R.isWebGLCubeRenderTarget===!0,At=st.length>1;if(At||(ht.__webglTexture===void 0&&(ht.__webglTexture=s.createTexture()),ht.__version=T.version,a.memory.textures++),wt){V.__webglFramebuffer=[];for(let tt=0;tt<6;tt++)if(T.mipmaps.length>0){V.__webglFramebuffer[tt]=[];for(let it=0;it<T.mipmaps.length;it++)V.__webglFramebuffer[tt][it]=s.createFramebuffer()}else V.__webglFramebuffer[tt]=s.createFramebuffer()}else{if(T.mipmaps.length>0){V.__webglFramebuffer=[];for(let tt=0;tt<T.mipmaps.length;tt++)V.__webglFramebuffer[tt]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(At)for(let tt=0,it=st.length;tt<it;tt++){const Ct=i.get(st[tt]);Ct.__webglTexture===void 0&&(Ct.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&_t(R)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let tt=0;tt<st.length;tt++){const it=st[tt];V.__webglColorRenderbuffer[tt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[tt]);const Ct=r.convert(it.format,it.colorSpace),k=r.convert(it.type),j=_(it.internalFormat,Ct,k,it.normalized,it.colorSpace,R.isXRRenderTarget===!0),$=Ce(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,$,j,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+tt,s.RENDERBUFFER,V.__webglColorRenderbuffer[tt])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),Jt(V.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(wt){e.bindTexture(s.TEXTURE_CUBE_MAP,ht.__webglTexture),ee(s.TEXTURE_CUBE_MAP,T);for(let tt=0;tt<6;tt++)if(T.mipmaps.length>0)for(let it=0;it<T.mipmaps.length;it++)Et(V.__webglFramebuffer[tt][it],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,it);else Et(V.__webglFramebuffer[tt],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0);M(T)?x(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(At){for(let tt=0,it=st.length;tt<it;tt++){const Ct=st[tt],k=i.get(Ct);let j=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(j=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,k.__webglTexture),ee(j,Ct),Et(V.__webglFramebuffer,R,Ct,s.COLOR_ATTACHMENT0+tt,j,0),M(Ct)&&x(j)}e.unbindTexture()}else{let tt=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(tt=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(tt,ht.__webglTexture),ee(tt,T),T.mipmaps.length>0)for(let it=0;it<T.mipmaps.length;it++)Et(V.__webglFramebuffer[it],R,T,s.COLOR_ATTACHMENT0,tt,it);else Et(V.__webglFramebuffer,R,T,s.COLOR_ATTACHMENT0,tt,0);M(T)?x(tt):T.mipmaps.length>0&&s.texParameteri(tt,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&$t(R)}function F(R){const T=R.textures;for(let V=0,ht=T.length;V<ht;V++){const st=T[V];if(M(st)&&st.mipmapsAutoUpdate===!0){const wt=w(R),At=i.get(st).__webglTexture;e.bindTexture(wt,At),x(wt),e.unbindTexture()}}}const Ae=[];function Yt(R){if(R.samples>0){if(_t(R)===!1){const T=R.textures,V=R.width,ht=R.height;let st=s.COLOR_BUFFER_BIT;const wt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,At=i.get(R),tt=T.length>1;if(tt)for(let Ct=0;Ct<T.length;Ct++)e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ct,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ct,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Ct=0;Ct<T.length;Ct++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),tt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,At.__webglColorRenderbuffer[Ct]);const k=i.get(T[Ct]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,k,0)}s.blitFramebuffer(0,0,V,ht,0,0,V,ht,st,s.NEAREST),l===!0&&(Ae.length=0,Ae.push(s.COLOR_ATTACHMENT0+Ct),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Ae.push(wt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ae))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),tt)for(let Ct=0;Ct<T.length;Ct++){e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ct,s.RENDERBUFFER,At.__webglColorRenderbuffer[Ct]);const k=i.get(T[Ct]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ct,s.TEXTURE_2D,k,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const T=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Ce(R){return Math.min(n.maxSamples,R.samples)}function _t(R){const T=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Re(R){const T=a.render.frame;h.get(R)!==T&&(h.set(R,T),R.update())}function Xt(R,T){const V=R.colorSpace,ht=R.format,st=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||V!==na&&V!==Rn&&(_e.getTransfer(V)===Ne?(ht!==ji||st!==Li)&&ae("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Te("WebGLTextures: Unsupported texture color space:",V)),T}function Qt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=et,this.resetTextureUnits=G,this.getTextureUnits=Z,this.setTextureUnits=Mt,this.setTexture2D=ot,this.setTexture2DArray=pt,this.setTexture3D=vt,this.setTextureCube=ft,this.rebindTextures=ce,this.setupRenderTarget=oe,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=Yt,this.setupDepthRenderbuffer=$t,this.setupFrameBufferTexture=Et,this.useMultisampledRTT=_t,this.dispose=B}function _v(s,t){function e(i,n=Rn){let r;const a=_e.getTransfer(n);if(i===Li)return s.UNSIGNED_BYTE;if(i===rl)return s.UNSIGNED_SHORT_4_4_4_4;if(i===al)return s.UNSIGNED_SHORT_5_5_5_1;if(i===xh)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Sh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===vh)return s.BYTE;if(i===bh)return s.SHORT;if(i===er)return s.UNSIGNED_SHORT;if(i===sl)return s.INT;if(i===en)return s.UNSIGNED_INT;if(i===Vi)return s.FLOAT;if(i===nn)return s.HALF_FLOAT;if(i===yh)return s.ALPHA;if(i===Mh)return s.RGB;if(i===ji)return s.RGBA;if(i===In)return s.DEPTH_COMPONENT;if(i===Dn)return s.DEPTH_STENCIL;if(i===ol)return s.RED;if(i===ll)return s.RED_INTEGER;if(i===Vn)return s.RG;if(i===cl)return s.RG_INTEGER;if(i===hl)return s.RGBA_INTEGER;if(i===Xr||i===qr||i===Zr||i===Kr)if(a===Ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Xr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Xr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===qr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Zr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Kr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===bo||i===xo||i===So||i===yo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===bo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===xo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===So)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===yo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Mo||i===_o||i===wo||i===To||i===Ao||i===ea||i===Co)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Mo||i===_o)return a===Ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===wo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===To)return r.COMPRESSED_R11_EAC;if(i===Ao)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ea)return r.COMPRESSED_RG11_EAC;if(i===Co)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Eo||i===Po||i===Ro||i===Do||i===Lo||i===Io||i===ko||i===No||i===Uo||i===Fo||i===Oo||i===Bo||i===zo||i===Go)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Eo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Po)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ro)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Do)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Lo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Io)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ko)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===No)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Uo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Fo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Oo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Bo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===zo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Go)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Wo||i===Ho||i===Vo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Wo)return a===Ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ho)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Vo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Yo||i===Xo||i===ia||i===qo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Yo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ia)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===qo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===_s?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const wv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Tv=`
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

}`;class Av{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new Fh(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new yi({vertexShader:wv,fragmentShader:Tv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new dt(new Ge(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Cv extends Xn{constructor(t,e){super();const i=this;let n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null;const v=typeof XRWebGLBinding<"u",g=new Av,p={},S=e.getContextAttributes();let M=null,x=null;const w=[],_=[],b=new mt;let y=null,I=null;const P=new Wi;P.viewport=new He;const L=new Wi;L.viewport=new He;const N=[P,L],U=new Of;let D=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ot=w[Y];return ot===void 0&&(ot=new Ia,w[Y]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(Y){let ot=w[Y];return ot===void 0&&(ot=new Ia,w[Y]=ot),ot.getGripSpace()},this.getHand=function(Y){let ot=w[Y];return ot===void 0&&(ot=new Ia,w[Y]=ot),ot.getHandSpace()};function W(Y){const ot=_.indexOf(Y.inputSource);if(ot===-1)return;const pt=w[ot];pt!==void 0&&(pt.update(Y.inputSource,Y.frame,c||a),pt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){n.removeEventListener("select",W),n.removeEventListener("selectstart",W),n.removeEventListener("selectend",W),n.removeEventListener("squeeze",W),n.removeEventListener("squeezestart",W),n.removeEventListener("squeezeend",W),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",J);for(let Y=0;Y<w.length;Y++){const ot=_[Y];ot!==null&&(_[Y]=null,w[Y].disconnect(ot))}D=null,B=null,g.reset();for(const Y in p)delete p[Y];if(t.setRenderTarget(M),f=null,d=null,u=null,n=null,x=null,et.stop(),i.isPresenting=!1,t.setPixelRatio(y),t.setSize(b.width,b.height,!1),I!==null){const Y=I.camera;Y.fov=I.fov,Y.zoom=I.zoom,Y.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&ae("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&ae("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function(Y){if(n=Y,n!==null){if(M=t.getRenderTarget(),n.addEventListener("select",W),n.addEventListener("selectstart",W),n.addEventListener("selectend",W),n.addEventListener("squeeze",W),n.addEventListener("squeezestart",W),n.addEventListener("squeezeend",W),n.addEventListener("end",z),n.addEventListener("inputsourceschange",J),S.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(b),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let pt=null,vt=null,ft=null;S.depth&&(ft=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,pt=S.stencil?Dn:In,vt=S.stencil?_s:en);const kt={colorFormat:e.RGBA8,depthFormat:ft,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(kt),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),x=new tn(d.textureWidth,d.textureHeight,{format:ji,type:Li,depthTexture:new ws(d.textureWidth,d.textureHeight,vt,void 0,void 0,void 0,void 0,void 0,void 0,pt),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const pt={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,e,pt),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new tn(f.framebufferWidth,f.framebufferHeight,{format:ji,type:Li,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),et.setContext(n),et.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function J(Y){for(let ot=0;ot<Y.removed.length;ot++){const pt=Y.removed[ot],vt=_.indexOf(pt);vt>=0&&(_[vt]=null,w[vt].disconnect(pt))}for(let ot=0;ot<Y.added.length;ot++){const pt=Y.added[ot];let vt=_.indexOf(pt);if(vt===-1){for(let kt=0;kt<w.length;kt++)if(kt>=_.length){_.push(pt),vt=kt;break}else if(_[kt]===null){_[kt]=pt,vt=kt;break}if(vt===-1)break}const ft=w[vt];ft&&ft.connect(pt)}}function H(Y,ot){ot===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ot.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(n===null)return;let ot=Y.near,pt=Y.far;g.texture!==null&&(g.depthNear>0&&(ot=g.depthNear),g.depthFar>0&&(pt=g.depthFar)),U.near=L.near=P.near=ot,U.far=L.far=P.far=pt,(D!==U.near||B!==U.far)&&(n.updateRenderState({depthNear:U.near,depthFar:U.far}),D=U.near,B=U.far),U.layers.mask=Y.layers.mask|6,P.layers.mask=U.layers.mask&-5,L.layers.mask=U.layers.mask&-3;const vt=Y.parent,ft=U.cameras;H(U,vt);for(let kt=0;kt<ft.length;kt++)H(ft[kt],vt);U.projectionMatrix.copy(P.projectionMatrix),U.projectionMatrixInverse.copy(P.projectionMatrixInverse),I===null&&Y.isPerspectiveCamera&&(I={camera:Y,fov:Y.fov,zoom:Y.zoom}),G(Y,U,vt)};function G(Y,ot,pt){pt===null?Y.matrix.copy(ot.matrixWorld):(Y.matrix.copy(pt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ot.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ot.projectionMatrix),Y.projectionMatrixInverse.copy(ot.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ir*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(U)},this.getCameraTexture=function(Y){return p[Y]};let Z=null;function Mt(Y,ot){if(h=ot.getViewerPose(c||a),m=ot,h!==null){const pt=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let vt=!1;pt.length!==U.cameras.length&&(U.cameras.length=0,vt=!0);for(let Gt=0;Gt<pt.length;Gt++){const ee=pt[Gt];let he=null;if(f!==null)he=f.getViewport(ee);else{const Tt=u.getViewSubImage(d,ee);he=Tt.viewport,Gt===0&&(t.setRenderTargetTextures(x,Tt.colorTexture,Tt.depthStencilTexture),t.setRenderTarget(x))}let rt=N[Gt];rt===void 0&&(rt=new Wi,rt.layers.enable(Gt),rt.viewport=new He,N[Gt]=rt),rt.matrix.fromArray(ee.transform.matrix),rt.matrix.decompose(rt.position,rt.quaternion,rt.scale),rt.projectionMatrix.fromArray(ee.projectionMatrix),rt.projectionMatrixInverse.copy(rt.projectionMatrix).invert(),rt.viewport.set(he.x,he.y,he.width,he.height),Gt===0&&(U.matrix.copy(rt.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),vt===!0&&U.cameras.push(rt)}const ft=n.enabledFeatures;if(ft&&ft.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&v){u=i.getBinding();const Gt=u.getDepthInformation(pt[0]);Gt&&Gt.isValid&&Gt.texture&&g.init(Gt,n.renderState)}if(ft&&ft.includes("camera-access")&&v){t.state.unbindTexture(),u=i.getBinding();for(let Gt=0;Gt<pt.length;Gt++){const ee=pt[Gt].camera;if(ee){let he=p[ee];he||(he=new Fh,p[ee]=he);const rt=u.getCameraImage(ee);he.sourceTexture=rt}}}}for(let pt=0;pt<w.length;pt++){const vt=_[pt],ft=w[pt];vt!==null&&ft!==void 0&&ft.update(vt,ot,c||a)}Z&&Z(Y,ot),ot.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ot}),m=null}const et=new Zh;et.setAnimationLoop(Mt),this.setAnimationLoop=function(Y){Z=Y},this.dispose=function(){}}}const Ev=new we,su=new de;su.set(-1,0,0,0,1,0,0,0,1);function Pv(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,Xh(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function n(g,p,S,M,x){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,S,M):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===xi&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===xi&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const S=t.get(p),M=S.envMap,x=S.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(Ev.makeRotationFromEuler(x)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(su),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,S,M){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*S,g.scale.value=M*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,S){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===xi&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){const S=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Rv(s,t,e,i){let n={},r={};function a(S,M){const x=M.program;i.uniformBlockBinding(S,x,n[S.id])}function o(S,M){let x=n[S.id];x===void 0&&(m(S),x=l(S),n[S.id]=x,S.addEventListener("dispose",g));const w=M.program;i.updateUBOMapping(S,w);const _=t.render.frame;r[S.id]!==_&&(c(S),r[S.id]=_)}function l(S){const M=s.createBuffer(),x=S.__size,w=S.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,x,w),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(S){const M=n[S.id],x=S.uniforms,w=S.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let _=0,b=x.length;_<b;_++){const y=x[_];if(Array.isArray(y))for(let I=0,P=y.length;I<P;I++)h(y[I],_,I,w);else h(y,_,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(S,M,x,w){if(d(S,M,x,w)===!0){const _=S.__offset,b=S.value;if(Array.isArray(b)){let y=0;for(let I=0;I<b.length;I++){const P=b[I],L=v(P,!0);u(P,S.__data,y),y+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else u(b,S.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,_,S.__data)}}function u(S,M,x){typeof S=="number"||typeof S=="boolean"?M[x]=S:S.isMatrix3?(M[x]=S.elements[0],M[x+1]=S.elements[1],M[x+2]=S.elements[2],M[x+3]=0,M[x+4]=S.elements[3],M[x+5]=S.elements[4],M[x+6]=S.elements[5],M[x+7]=0,M[x+8]=S.elements[6],M[x+9]=S.elements[7],M[x+10]=S.elements[8],M[x+11]=0):ArrayBuffer.isView(S)?M.set(S.subarray(0,M.length-x),x):S.toArray(M,x)}function d(S,M,x,w){const _=S.value,b=M+"_"+x;if(Array.isArray(_)){w[b]===void 0&&(w[b]=[]);const y=w[b];let I=!1;for(let P=0;P<_.length;P++)f(_[P],y,P)===!0&&(I=!0);return I}return f(_,w,b)}function f(S,M,x){if(M[x]===void 0)return typeof S=="number"||typeof S=="boolean"?M[x]=S:ArrayBuffer.isView(S)?M[x]=S.slice():M[x]=S.clone(),!0;{const w=M[x];if(typeof S=="number"||typeof S=="boolean"){if(w!==S)return M[x]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(w.equals(S)===!1)return w.copy(S),!0}}return!1}function m(S){const M=S.uniforms;let x=0;const w=16;for(let b=0,y=M.length;b<y;b++){const I=Array.isArray(M[b])?M[b]:[M[b]];for(let P=0,L=I.length;P<L;P++){const N=I[P],U=Array.isArray(N.value)?N.value:[N.value],D=Array.isArray(M[b])||Array.isArray(N.value);let B=x;for(let z=0,J=U.length;z<J;z++){const H=U[z],G=v(H,D),Z=x%w,Mt=Z%G.boundary,et=Z+Mt;x+=Mt,et!==0&&w-et<G.storage&&(x+=w-et),z===0&&(B=x),x+=G.storage}const W=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new W((x-B)/Float32Array.BYTES_PER_ELEMENT),N.__offset=B}}const _=x%w;return _>0&&(x+=w-_),S.__size=x,S.__cache={},this}function v(S,M){const x={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(x.boundary=4,x.storage=4):S.isVector2?(x.boundary=8,x.storage=8):S.isVector3||S.isColor?(x.boundary=16,x.storage=12):S.isVector4?(x.boundary=16,x.storage=16):S.isMatrix3?(x.boundary=16,x.storage=48):S.isMatrix4?(x.boundary=16,x.storage=64):S.isTexture?ae("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(x.boundary=16,x.storage=S.byteLength):ae("WebGLRenderer: Unsupported uniform value type.",S),M===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function g(S){const M=S.target;M.removeEventListener("dispose",g),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function p(){for(const S in n)s.deleteBuffer(n[S]);n={},r={}}return{bind:a,update:o,dispose:p}}const Dv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let qi=null;function Lv(){return qi===null&&(qi=new kh(Dv,16,16,Vn,nn),qi.name="DFG_LUT",qi.minFilter=oi,qi.magFilter=oi,qi.wrapS=gn,qi.wrapT=gn,qi.generateMipmaps=!1,qi.needsUpdate=!0),qi}class Iv{constructor(t={}){const{canvas:e=ld(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Li}=t;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;const v=f,g=new Set([hl,cl,ll]),p=new Set([Li,en,er,_s,rl,al]),S=new Uint32Array(4),M=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[]};let w=null,_=null;const b=[],y=[];let I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const P=this;let L=!1,N=null,U=null,D=null,B=null;this._outputColorSpace=Le;let W=0,z=0,J=null,H=-1,G=null;const Z=new He,Mt=new He;let et=null;const Y=new It(0);let ot=0,pt=e.width,vt=e.height,ft=1,kt=null,Se=null;const Gt=new He(0,0,pt,vt),ee=new He(0,0,pt,vt);let he=!1;const rt=new ha,Tt=new vl;let St=!1,Ft=!1;const Et=new we,Jt=new C,Rt=new He,$t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ce=!1;function oe(){return J===null?ft:1}let F=i;function Ae(A,O){return e.getContext(A,O)}let Yt,Ce,_t,Re,Xt,Qt,R,T,V,ht,st,wt,At,tt,it,Ct,k,j,$,ut,ct,bt,qt;try{const A={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${nl}`),e.addEventListener("webglcontextlost",yt,!1),e.addEventListener("webglcontextrestored",Bt,!1),e.addEventListener("webglcontextcreationerror",lt,!1),F===null){const O="webgl2";if(F=Ae(O,A),F===null)throw Ae(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ne()}catch(A){throw e.removeEventListener("webglcontextlost",yt,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",lt,!1),Te("WebGLRenderer: "+A.message),A}function ne(){Yt=new Um(F),Yt.init(),ct=new _v(F,Yt),Ce=new Tm(F,Yt,t,ct),_t=new yv(F,Yt),Ce.reversedDepthBuffer&&d&&_t.buffers.depth.setReversed(!0),U=F.createFramebuffer(),D=F.createFramebuffer(),B=F.createFramebuffer(),Re=new Bm(F),Xt=new ov,Qt=new Mv(F,Yt,_t,Xt,Ce,ct,Re),R=new Nm(P),T=new Gf(F),bt=new _m(F,T),V=new Fm(F,T,Re,bt),ht=new Gm(F,V,T,bt,Re),j=new zm(F,Ce,Qt),it=new Am(Xt),st=new av(P,R,Yt,Ce,bt,it),wt=new Pv(P,Xt),At=new cv,tt=new mv(Yt),k=new Mm(P,R,_t,ht,m,l),Ct=new Sv(P,ht,Ce),qt=new Rv(F,Re,Ce,_t),$=new wm(F,Yt,Re),ut=new Om(F,Yt,Re),Re.programs=st.programs,P.capabilities=Ce,P.extensions=Yt,P.properties=Xt,P.renderLists=At,P.shadowMap=Ct,P.state=_t,P.info=Re}v!==Li&&(I=new Hm(v,e.width,e.height,o,n,r));const K=new Cv(P,F);this.xr=K,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const A=Yt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Yt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ft},this.setPixelRatio=function(A){A!==void 0&&(ft=A,this.setSize(pt,vt,!1))},this.getSize=function(A){return A.set(pt,vt)},this.setSize=function(A,O,Q=!0){if(K.isPresenting){ae("WebGLRenderer: Can't change size while VR device is presenting.");return}pt=A,vt=O,e.width=Math.floor(A*ft),e.height=Math.floor(O*ft),Q===!0&&(e.style.width=A+"px",e.style.height=O+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(pt*ft,vt*ft).floor()},this.setDrawingBufferSize=function(A,O,Q){pt=A,vt=O,ft=Q,e.width=Math.floor(A*Q),e.height=Math.floor(O*Q),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(v===Li){Te("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){ae("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(Z)},this.getViewport=function(A){return A.copy(Gt)},this.setViewport=function(A,O,Q,X){A.isVector4?Gt.set(A.x,A.y,A.z,A.w):Gt.set(A,O,Q,X),_t.viewport(Z.copy(Gt).multiplyScalar(oe()).round())},this.getScissor=function(A){return A.copy(ee)},this.setScissor=function(A,O,Q,X){A.isVector4?ee.set(A.x,A.y,A.z,A.w):ee.set(A,O,Q,X),_t.scissor(Mt.copy(ee).multiplyScalar(oe()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(A){_t.setScissorTest(he=A)},this.setOpaqueSort=function(A){kt=A},this.setTransparentSort=function(A){Se=A},this.getClearColor=function(A){return A.copy(k.getClearColor())},this.setClearColor=function(){k.setClearColor(...arguments)},this.getClearAlpha=function(){return k.getClearAlpha()},this.setClearAlpha=function(){k.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,Q=!0){let X=0;if(A){let q=!1;if(J!==null){const Dt=J.texture.format;q=g.has(Dt)}if(q){const Dt=J.texture.type,Wt=p.has(Dt),Pt=k.getClearColor(),Nt=k.getClearAlpha(),Vt=Pt.r,Kt=Pt.g,fe=Pt.b;Wt?(S[0]=Vt,S[1]=Kt,S[2]=fe,S[3]=Nt,F.clearBufferuiv(F.COLOR,0,S)):(M[0]=Vt,M[1]=Kt,M[2]=fe,M[3]=Nt,F.clearBufferiv(F.COLOR,0,M))}else X|=F.COLOR_BUFFER_BIT}O&&(X|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(X|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&F.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),N=A},this.dispose=function(){e.removeEventListener("webglcontextlost",yt,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",lt,!1),k.dispose(),At.dispose(),tt.dispose(),Qt.dispose(),Xt.dispose(),R.dispose(),ht.dispose(),V.dispose(),bt.dispose(),qt.dispose(),st.dispose(),K.dispose(),K.removeEventListener("sessionstart",Ei),K.removeEventListener("sessionend",kn),Pi.stop()};function yt(A){A.preventDefault(),oa("WebGLRenderer: Context Lost."),L=!0}function Bt(){oa("WebGLRenderer: Context Restored."),L=!1;const A=Re.autoReset,O=Ct.enabled,Q=Ct.autoUpdate,X=Ct.needsUpdate,q=Ct.type;ne(),Re.autoReset=A,Ct.enabled=O,Ct.autoUpdate=Q,Ct.needsUpdate=X,Ct.type=q}function lt(A){Te("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function te(A){const O=A.target;O.removeEventListener("dispose",te),Ee(O)}function Ee(A){Ie(A),Xt.remove(A)}function Ie(A){const O=Xt.get(A).programs;O!==void 0&&(O.forEach(function(Q){st.releaseProgram(Q)}),A.isShaderMaterial&&st.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,Q,X,q,Dt){O===null&&(O=$t);const Wt=q.isMesh&&q.matrixWorld.determinantAffine()<0,Pt=cr(A,O,Q,X,q);_t.setMaterial(X,Wt);let Nt=Q.index,Vt=1;if(X.wireframe===!0){if(Nt=V.getWireframeAttribute(Q),Nt===void 0)return;Vt=2}const Kt=Q.drawRange,fe=Q.attributes.position;let Ht=Kt.start*Vt,be=(Kt.start+Kt.count)*Vt;Dt!==null&&(Ht=Math.max(Ht,Dt.start*Vt),be=Math.min(be,(Dt.start+Dt.count)*Vt)),Nt!==null?(Ht=Math.max(Ht,0),be=Math.min(be,Nt.count)):fe!=null&&(Ht=Math.max(Ht,0),be=Math.min(be,fe.count));const qe=be-Ht;if(qe<0||qe===1/0)return;bt.setup(q,X,Pt,Q,Nt);let ke,se=$;if(Nt!==null&&(ke=T.get(Nt),se=ut,se.setIndex(ke)),q.isMesh)X.wireframe===!0?(_t.setLineWidth(X.wireframeLinewidth*oe()),se.setMode(F.LINES)):se.setMode(F.TRIANGLES);else if(q.isLine){let Qe=X.linewidth;Qe===void 0&&(Qe=1),_t.setLineWidth(Qe*oe()),q.isLineSegments?se.setMode(F.LINES):q.isLineLoop?se.setMode(F.LINE_LOOP):se.setMode(F.LINE_STRIP)}else q.isPoints?se.setMode(F.POINTS):q.isSprite&&se.setMode(F.TRIANGLES);if(q.isBatchedMesh)if(Yt.get("WEBGL_multi_draw"))se.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const Qe=q._multiDrawStarts,Lt=q._multiDrawCounts,E=q._multiDrawCount,nt=Nt?T.get(Nt).bytesPerElement:1,xt=Xt.get(X).currentProgram.getUniforms();for(let zt=0;zt<E;zt++)xt.setValue(F,"_gl_DrawID",zt),se.render(Qe[zt]/nt,Lt[zt])}else if(q.isInstancedMesh)se.renderInstances(Ht,qe,q.count);else if(Q.isInstancedBufferGeometry){const Qe=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Lt=Math.min(Q.instanceCount,Qe);se.renderInstances(Ht,qe,Lt)}else se.render(Ht,qe)};function li(A,O,Q,X){N!==null&&A.isNodeMaterial&&N.setObject(X,A),St===!0&&it.setState(A,Q,!1),A.transparent===!0&&A.side===Hi&&A.forceSinglePass===!1?(A.side=xi,A.needsUpdate=!0,di(A,O,X),A.side=Ln,A.needsUpdate=!0,di(A,O,X),A.side=Hi):di(A,O,X)}this.compile=function(A,O,Q=null){Q===null&&(Q=A),N!==null&&N.renderStart(A,O,Q),_=tt.get(Q),_.init(O),y.push(_),Q.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(_.pushLight(q),q.castShadow&&_.pushShadow(q))}),A!==Q&&A.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(_.pushLight(q),q.castShadow&&_.pushShadow(q))}),_.setupLights(),N!==null&&N.updateLights(_.state.lightsArray),Ft=this.localClippingEnabled,St=it.init(this.clippingPlanes,Ft),St===!0&&it.setGlobalState(this.clippingPlanes,O),N!==null&&Ct.render(_.state.shadowsArray,Q,O);const X=new Set;return A.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const Dt=q.material;if(Dt)if(Array.isArray(Dt))for(let Wt=0;Wt<Dt.length;Wt++){const Pt=Dt[Wt];li(Pt,Q,O,q),X.add(Pt)}else li(Dt,Q,O,q),X.add(Dt)}),_=y.pop(),N!==null&&N.renderEnd(),X},this.compileAsync=function(A,O,Q=null){const X=this.compile(A,O,Q);return new Promise(q=>{function Dt(){if(X.forEach(function(Wt){const Nt=Xt.get(Wt).currentProgram;(Nt===void 0||Nt.isReady())&&X.delete(Wt)}),X.size===0){q(A);return}setTimeout(Dt,10)}Yt.get("KHR_parallel_shader_compile")!==null?Dt():setTimeout(Dt,10)})};let Mi=null;function rn(A){Mi&&Mi(A)}function Ei(){Pi.stop()}function kn(){Pi.start()}const Pi=new Zh;Pi.setAnimationLoop(rn),typeof self<"u"&&Pi.setContext(self),this.setAnimationLoop=function(A){Mi=A,K.setAnimationLoop(A),A===null?Pi.stop():Pi.start()},K.addEventListener("sessionstart",Ei),K.addEventListener("sessionend",kn),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){Te("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;N!==null&&N.renderStart(A,O);const Q=K.enabled===!0&&K.isPresenting===!0,X=I!==null&&(J===null||Q)&&I.begin(P,J);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),K.enabled===!0&&K.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(K.cameraAutoUpdate===!0&&K.updateCamera(O),O=K.getCamera()),A.isScene===!0&&A.onBeforeRender(P,A,O,J),_=tt.get(A,y.length),_.init(O),_.state.textureUnits=Qt.getTextureUnits(),y.push(_),Et.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Tt.setFromArrayCamera(O):rt.setFromProjectionMatrix(Et,Yi,O.reversedDepth),Ft=this.localClippingEnabled,St=it.init(this.clippingPlanes,Ft),w=At.get(A,b.length),w.init(),b.push(w),this.info.render.frame++,K.enabled===!0&&K.isPresenting===!0){const Wt=P.xr.getDepthSensingMesh();Wt!==null&&mi(Wt,O,-1/0,P.sortObjects)}mi(A,O,0,P.sortObjects),w.finish(),N!==null&&N.updateLights(_.state.lightsArray),P.sortObjects===!0&&w.sort(kt,Se),ce=K.enabled===!1||K.isPresenting===!1||K.hasDepthSensing()===!1,ce&&k.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),St===!0&&it.beginShadows();const q=_.state.shadowsArray;if(Ct.render(q,A,O),St===!0&&it.endShadows(),(X&&I.hasRenderPass())===!1){const Wt=w.opaque,Pt=w.transmissive;if(_.setupLights(),O.isArrayCamera){const Nt=O.cameras;if(Pt.length>0)for(let Vt=0,Kt=Nt.length;Vt<Kt;Vt++){const fe=Nt[Vt];Nn(Wt,Pt,A,fe)}ce&&k.render(A);for(let Vt=0,Kt=Nt.length;Vt<Kt;Vt++){const fe=Nt[Vt];_i(w,A,fe,fe.viewport)}}else Pt.length>0&&Nn(Wt,Pt,A,O),ce&&k.render(A),_i(w,A,O)}J!==null&&z===0&&(Qt.updateMultisampleRenderTarget(J),Qt.updateRenderTargetMipmap(J)),X&&I.end(P),A.isScene===!0&&A.onAfterRender(P,A,O),bt.resetDefaultState(),H=-1,G=null,y.pop(),y.length>0?(_=y[y.length-1],Qt.setTextureUnits(_.state.textureUnits),St===!0&&it.setGlobalState(P.clippingPlanes,_.state.camera)):_=null,b.pop(),b.length>0?w=b[b.length-1]:w=null,N!==null&&N.renderEnd()};function mi(A,O,Q,X){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)Q=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)_.pushLight(A),A.castShadow&&_.pushShadow(A);else if(A.isSprite){const Wt=O.isArrayCamera?Tt:rt;if(!A.frustumCulled||A.intersectsFrustum(Wt)){X&&Rt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Et);const Pt=ht.update(A),Nt=A.material;Nt.visible&&w.push(A,Pt,Nt,Q,Rt.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){const Wt=O.isArrayCamera?Tt:rt;if(!A.frustumCulled||A.intersectsFrustum(Wt)){const Pt=ht.update(A),Nt=A.material;if(X&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Rt.copy(A.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),Rt.copy(Pt.boundingSphere.center)),Rt.applyMatrix4(A.matrixWorld).applyMatrix4(Et)),Array.isArray(Nt)){const Vt=Pt.groups;for(let Kt=0,fe=Vt.length;Kt<fe;Kt++){const Ht=Vt[Kt],be=Nt[Ht.materialIndex];be&&be.visible&&w.push(A,Pt,be,Q,Rt.z,Ht,O)}}else Nt.visible&&w.push(A,Pt,Nt,Q,Rt.z,null,O)}}}const Dt=A.children;for(let Wt=0,Pt=Dt.length;Wt<Pt;Wt++)mi(Dt[Wt],O,Q,X)}function _i(A,O,Q,X){const{opaque:q,transmissive:Dt,transparent:Wt}=A;_.setupLightsView(Q),St===!0&&it.setGlobalState(P.clippingPlanes,Q),X&&_t.viewport(Z.copy(X)),q.length>0&&an(q,O,Q),Dt.length>0&&an(Dt,O,Q),Wt.length>0&&an(Wt,O,Q),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function Nn(A,O,Q,X){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[X.id]===void 0){const Ht=Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[X.id]=new tn(1,1,{generateMipmaps:!0,type:Ht?nn:Li,minFilter:vn,samples:Math.max(4,Ce.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:_e.workingColorSpace})}const Dt=_.state.transmissionRenderTarget[X.id],Wt=X.viewport||Z;Dt.setSize(Wt.z*P.transmissionResolutionScale,Wt.w*P.transmissionResolutionScale);const Pt=P.getRenderTarget(),Nt=P.getActiveCubeFace(),Vt=P.getActiveMipmapLevel();P.setRenderTarget(Dt),P.getClearColor(Y),ot=P.getClearAlpha(),ot<1&&P.setClearColor(16777215,.5),P.clear(),ce&&k.render(Q);const Kt=P.toneMapping;P.toneMapping=xn;const fe=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),_.setupLightsView(X),St===!0&&it.setGlobalState(P.clippingPlanes,X),an(A,Q,X),Qt.updateMultisampleRenderTarget(Dt),Qt.updateRenderTargetMipmap(Dt),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Ht=!1;for(let be=0,qe=O.length;be<qe;be++){const ke=O[be],{object:se,geometry:Qe,material:Lt,group:E}=ke;if(Lt.side===Hi&&se.layers.test(X.layers)){const nt=Lt.side;Lt.side=xi,Lt.needsUpdate=!0,Un(se,Q,X,Qe,Lt,E),Lt.side=nt,Lt.needsUpdate=!0,Ht=!0}}Ht===!0&&(Qt.updateMultisampleRenderTarget(Dt),Qt.updateRenderTargetMipmap(Dt))}P.setRenderTarget(Pt,Nt,Vt),P.setClearColor(Y,ot),fe!==void 0&&(X.viewport=fe),P.toneMapping=Kt}function an(A,O,Q){const X=O.isScene===!0?O.overrideMaterial:null;for(let q=0,Dt=A.length;q<Dt;q++){const Wt=A[q],{object:Pt,geometry:Nt,group:Vt}=Wt;let Kt=Wt.material;Kt.allowOverride===!0&&X!==null&&(Kt=X),Pt.layers.test(Q.layers)&&Un(Pt,O,Q,Nt,Kt,Vt)}}function Un(A,O,Q,X,q,Dt){N!==null&&q.isNodeMaterial&&N.setObject(A,q),A.onBeforeRender(P,O,Q,X,q,Dt),A.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),q.onBeforeRender(P,O,Q,X,A,Dt),q.transparent===!0&&q.side===Hi&&q.forceSinglePass===!1?(q.side=xi,q.needsUpdate=!0,P.renderBufferDirect(Q,O,X,q,A,Dt),q.side=Ln,q.needsUpdate=!0,P.renderBufferDirect(Q,O,X,q,A,Dt),q.side=Hi):P.renderBufferDirect(Q,O,X,q,A,Dt),A.onAfterRender(P,O,Q,X,q,Dt)}function on(A){let O=0;for(const Q of A)Q.texture!==null&&O++;return O}function di(A,O,Q){O.isScene!==!0&&(O=$t);const X=Xt.get(A),q=_.state.lights,Dt=_.state.shadowsArray,Wt=q.state.version,Pt=st.getParameters(A,q.state,Dt,O,Q,_.state.lightProbeGridArray),Nt=st.getProgramCacheKey(Pt);let Vt=X.programs;X.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,X.fog=O.fog;const Kt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;X.envMap=R.get(A.envMap||X.environment,Kt),X.envMapRotation=X.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Vt===void 0&&(A.addEventListener("dispose",te),Vt=new Map,X.programs=Vt,X.programVariants=new Map);let fe=Vt.get(Nt);if(fe!==void 0){if(X.currentProgram===fe&&X.lightsStateVersion===Wt)return Es(A,Pt),fe}else Pt.uniforms=st.getUniforms(A),N!==null&&A.isNodeMaterial&&N.build(A,Q,Pt),A.onBeforeCompile(Pt,P),fe=st.acquireProgram(Pt,Nt),Vt.set(Nt,fe),X.uniforms=Pt.uniforms;const Ht=X.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ht.clippingPlanes=it.uniform),Es(A,Pt),X.needsLights=hr(A),X.lightsStateVersion=Wt,X.needsLights&&(Ht.ambientLightColor.value=q.state.ambient,Ht.lightProbe.value=q.state.probe,Ht.sunLights.value=q.state.sun,Ht.sunLightShadows.value=q.state.sunShadow,Ht.directionalLights.value=q.state.directional,Ht.directionalLightShadows.value=q.state.directionalShadow,Ht.spotLights.value=q.state.spot,Ht.spotLightShadows.value=q.state.spotShadow,Ht.rectAreaLights.value=q.state.rectArea,Ht.ltc_1.value=q.state.rectAreaLTC1,Ht.ltc_2.value=q.state.rectAreaLTC2,Ht.pointLights.value=q.state.point,Ht.pointLightShadows.value=q.state.pointShadow,Ht.hemisphereLights.value=q.state.hemi,Ht.sunShadowMatrix.value=q.state.sunShadowMatrix,Ht.sunShadowCascade.value=q.state.sunShadowCascade,Ht.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ht.spotLightMatrix.value=q.state.spotLightMatrix,Ht.spotLightMap.value=q.state.spotLightMap,Ht.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=on(_.state.lightProbeGridArray),X.currentProgram=fe,X.uniformsList=null,fe}function ln(A,O,Q,X,q){const Dt=Xt.get(A),Wt=Dt.currentProgram.id+","+X+","+q;let Pt=Dt.programVariants.get(Wt);return Pt===void 0?(Pt=di(A,O,Q),Dt.programVariants.set(Wt,Pt)):(Dt.currentProgram=Pt,Dt.uniformsList=null,Dt.outputColorSpace=X,Dt.toneMapping=q),Pt}function Fi(A){if(A.uniformsList===null){const O=A.currentProgram.getUniforms();A.uniformsList=Qr.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function Es(A,O){const Q=Xt.get(A);Q.outputColorSpace=O.outputColorSpace,Q.batching=O.batching,Q.batchingColor=O.batchingColor,Q.instancing=O.instancing,Q.instancingColor=O.instancingColor,Q.instancingMorph=O.instancingMorph,Q.skinning=O.skinning,Q.morphTargets=O.morphTargets,Q.morphNormals=O.morphNormals,Q.morphColors=O.morphColors,Q.morphTargetsCount=O.morphTargetsCount,Q.numClippingPlanes=O.numClippingPlanes,Q.numIntersection=O.numClipIntersection,Q.vertexAlphas=O.vertexAlphas,Q.vertexTangents=O.vertexTangents,Q.toneMapping=O.toneMapping}function cr(A,O,Q,X,q){O.isScene!==!0&&(O=$t),Qt.resetTextureUnits();const Dt=O.fog,Wt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?O.environment:null,Pt=J===null?P.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:_e.workingColorSpace,Nt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Vt=R.get(X.envMap||Wt,Nt),Kt=X.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,fe=!!Q.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ht=!!Q.morphAttributes.position,be=!!Q.morphAttributes.normal,qe=!!Q.morphAttributes.color;let ke=xn;X.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(ke=P.toneMapping);const se=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Qe=se!==void 0?se.length:0,Lt=Xt.get(X),E=_.state.lights;if(St===!0&&(Ft===!0||A!==G)){const xe=A===G&&X.id===H;it.setState(X,A,xe)}let nt=!1,xt=!1;X.version===Lt.__version?Lt.needsLights&&Lt.lightsStateVersion!==E.state.version||q.isBatchedMesh&&Lt.batching===!1||!q.isBatchedMesh&&Lt.batching===!0||q.isBatchedMesh&&Lt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Lt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Lt.instancing===!1||!q.isInstancedMesh&&Lt.instancing===!0||q.isSkinnedMesh&&Lt.skinning===!1||!q.isSkinnedMesh&&Lt.skinning===!0||q.isInstancedMesh&&Lt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Lt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Lt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Lt.instancingMorph===!1&&q.morphTexture!==null||Lt.envMap!==Vt||X.fog===!0&&Lt.fog!==Dt||Lt.numClippingPlanes!==void 0&&(Lt.numClippingPlanes!==it.numPlanes||Lt.numIntersection!==it.numIntersection)||Lt.vertexAlphas!==Kt||Lt.vertexTangents!==fe||Lt.morphTargets!==Ht||Lt.morphNormals!==be||Lt.morphColors!==qe||Lt.morphTargetsCount!==Qe||Lt.numLightProbeGrids!==on(_.state.lightProbeGridArray)?nt=!0:(Lt.outputColorSpace!==Pt||Lt.toneMapping!==ke)&&(xt=!0):(nt=!0,Lt.__version=X.version);let zt=Lt.currentProgram;(nt===!0||xt===!0)&&(zt=xt===!0?ln(X,O,q,Pt,ke):di(X,O,q),N&&X.isNodeMaterial&&N.onUpdateProgram(X,zt,Lt));let re=!1,pe=!1,ue=!1;const jt=zt.getUniforms(),De=Lt.uniforms;if(_t.useProgram(zt.program)&&(re=!0,pe=!0,ue=!0),X.id!==H&&(H=X.id,pe=!0),re||G!==A){_t.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),jt.setValue(F,"projectionMatrix",A.projectionMatrix),jt.setValue(F,"viewMatrix",A.matrixWorldInverse);const Ue=jt.map.cameraPosition;Ue!==void 0&&Ue.setValue(F,Jt.setFromMatrixPosition(A.matrixWorld)),Ce.logarithmicDepthBuffer&&jt.setValue(F,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&jt.setValue(F,"isOrthographic",A.isOrthographicCamera===!0),G!==A&&(G=A,pe=!0,ue=!0)}if(Lt.needsLights&&(E.state.sunShadowMap.length>0&&jt.setValue(F,"sunShadowMap",E.state.sunShadowMap,Qt),E.state.directionalShadowMap.length>0&&jt.setValue(F,"directionalShadowMap",E.state.directionalShadowMap,Qt),E.state.spotShadowMap.length>0&&jt.setValue(F,"spotShadowMap",E.state.spotShadowMap,Qt),E.state.pointShadowMap.length>0&&jt.setValue(F,"pointShadowMap",E.state.pointShadowMap,Qt)),q.isSkinnedMesh){jt.setOptional(F,q,"bindMatrix"),jt.setOptional(F,q,"bindMatrixInverse");const xe=q.skeleton;xe&&(xe.boneTexture===null&&xe.computeBoneTexture(),jt.setValue(F,"boneTexture",xe.boneTexture,Qt))}q.isBatchedMesh&&(jt.setOptional(F,q,"batchingTexture"),jt.setValue(F,"batchingTexture",q._matricesTexture,Qt),jt.setOptional(F,q,"batchingIdTexture"),jt.setValue(F,"batchingIdTexture",q._indirectTexture,Qt),jt.setOptional(F,q,"batchingColorTexture"),q._colorsTexture!==null&&jt.setValue(F,"batchingColorTexture",q._colorsTexture,Qt));const Be=Q.morphAttributes;if((Be.position!==void 0||Be.normal!==void 0||Be.color!==void 0)&&j.update(q,Q,zt),(pe||Lt.receiveShadow!==q.receiveShadow)&&(Lt.receiveShadow=q.receiveShadow,jt.setValue(F,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&O.environment!==null&&(De.envMapIntensity.value=O.environmentIntensity),De.dfgLUT!==void 0&&(De.dfgLUT.value=Lv()),pe){if(jt.setValue(F,"toneMappingExposure",P.toneMappingExposure),Lt.needsLights&&xa(De,ue),Dt&&X.fog===!0&&wt.refreshFogUniforms(De,Dt),wt.refreshMaterialUniforms(De,X,ft,vt,_.state.transmissionRenderTarget[A.id]),Lt.needsLights&&Lt.numLightProbeGrids>0){const xe=x;let Ue=0;for(const je of _.state.lightProbeGridArray)je.texture!==null&&(xe.textures[Ue]=je.texture,xe.min[Ue]=je.boundingBox.min,xe.max[Ue]=je.boundingBox.max,xe.resolution[Ue]=je.resolution,Ue++);for(const je in xe)xe[je].length=Ue;De.probesSH.value=xe.textures,De.probesMin.value=xe.min,De.probesMax.value=xe.max,De.probesResolution.value=xe.resolution}Qr.upload(F,Fi(Lt),De,Qt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Qr.upload(F,Fi(Lt),De,Qt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&jt.setValue(F,"center",q.center),jt.setValue(F,"modelViewMatrix",q.modelViewMatrix),jt.setValue(F,"normalMatrix",q.normalMatrix),jt.setValue(F,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){const xe=X.uniformsGroups;for(let Ue=0,je=xe.length;Ue<je;Ue++){const cn=xe[Ue];qt.update(cn,zt),qt.bind(cn,zt)}}return zt}function xa(A,O){A.ambientLightColor.needsUpdate=O,A.lightProbe.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function hr(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(A,O,Q){const X=Xt.get(A);X.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Xt.get(A.texture).__webglTexture=O,Xt.get(A.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:Q,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){const Q=Xt.get(A);Q.__webglFramebuffer=O,Q.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,Q=0){J=A,W=O,z=Q;let X=null,q=!1,Dt=!1;if(A){const Pt=Xt.get(A);if(Pt.__useDefaultFramebuffer!==void 0){_t.bindFramebuffer(F.FRAMEBUFFER,Pt.__webglFramebuffer),Z.copy(A.viewport),Mt.copy(A.scissor),et=A.scissorTest,_t.viewport(Z),_t.scissor(Mt),_t.setScissorTest(et),H=-1;return}else if(Pt.__webglFramebuffer===void 0)Qt.setupRenderTarget(A);else if(Pt.__hasExternalTextures)Qt.rebindTextures(A,Xt.get(A.texture).__webglTexture,Xt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Kt=A.depthTexture;if(Pt.__boundDepthTexture!==Kt){if(Kt!==null&&Xt.has(Kt)&&(A.width!==Kt.image.width||A.height!==Kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(A)}}const Nt=A.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(Dt=!0);const Vt=Xt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Vt[O])?X=Vt[O][Q]:X=Vt[O],q=!0):A.samples>0&&Qt.useMultisampledRTT(A)===!1?X=Xt.get(A).__webglMultisampledFramebuffer:Array.isArray(Vt)?X=Vt[Q]:X=Vt,Z.copy(A.viewport),Mt.copy(A.scissor),et=A.scissorTest}else Z.copy(Gt).multiplyScalar(ft).floor(),Mt.copy(ee).multiplyScalar(ft).floor(),et=he;if(Q!==0&&(X=U),_t.bindFramebuffer(F.FRAMEBUFFER,X)&&_t.drawBuffers(A,X),_t.viewport(Z),_t.scissor(Mt),_t.setScissorTest(et),q){const Pt=Xt.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+O,Pt.__webglTexture,Q)}else if(Dt){const Pt=O;for(let Nt=0;Nt<A.textures.length;Nt++){const Vt=Xt.get(A.textures[Nt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Nt,Vt.__webglTexture,Q,Pt)}}else if(A!==null&&Q!==0){const Pt=Xt.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Pt.__webglTexture,Q)}H=-1};function ur(A){const O=Xt.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=Ce.textureFormatReadable(A.format),O.__typeReadable=Ce.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,Q,X,q,Dt,Wt,Pt=0){if(!(A&&A.isWebGLRenderTarget)){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Nt=Xt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Wt!==void 0&&(Nt=Nt[Wt],Array.isArray(Nt)&&(Nt=Nt[0])),Nt){_t.bindFramebuffer(F.FRAMEBUFFER,Nt);try{const Vt=A.textures[Pt],Kt=Vt.format,fe=Vt.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+Pt);const Ht=ur(Vt);if(Ht.__formatReadable===!1){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ht.__typeReadable===!1){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-X&&Q>=0&&Q<=A.height-q&&F.readPixels(O,Q,X,q,ct.convert(Kt),ct.convert(fe),Dt)}finally{const Vt=J!==null?Xt.get(J).__webglFramebuffer:null;_t.bindFramebuffer(F.FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(A,O,Q,X,q,Dt,Wt,Pt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Nt=Xt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Wt!==void 0&&(Nt=Nt[Wt],Array.isArray(Nt)&&(Nt=Nt[0])),Nt)if(O>=0&&O<=A.width-X&&Q>=0&&Q<=A.height-q){_t.bindFramebuffer(F.FRAMEBUFFER,Nt);const Vt=A.textures[Pt],Kt=Vt.format,fe=Vt.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+Pt);const Ht=ur(Vt);if(Ht.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ht.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const be=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,be),F.bufferData(F.PIXEL_PACK_BUFFER,Dt.byteLength,F.STREAM_READ),F.readPixels(O,Q,X,q,ct.convert(Kt),ct.convert(fe),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);const qe=J!==null?Xt.get(J).__webglFramebuffer:null;_t.bindFramebuffer(F.FRAMEBUFFER,qe);const ke=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await cd(F,ke,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,be),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,Dt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(be),F.deleteSync(ke),Dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,Q=0){const X=Math.pow(2,-Q),q=Math.floor(A.image.width*X),Dt=Math.floor(A.image.height*X),Wt=O!==null?O.x:0,Pt=O!==null?O.y:0;Qt.setTexture2D(A,0),F.copyTexSubImage2D(F.TEXTURE_2D,Q,0,0,Wt,Pt,q,Dt),_t.unbindTexture()},this.copyTextureToTexture=function(A,O,Q=null,X=null,q=0,Dt=0){let Wt,Pt,Nt,Vt,Kt,fe,Ht,be,qe;const ke=A.isCompressedTexture?A.mipmaps[Dt]:A.image;if(Q!==null)Wt=Q.max.x-Q.min.x,Pt=Q.max.y-Q.min.y,Nt=Q.isBox3?Q.max.z-Q.min.z:1,Vt=Q.min.x,Kt=Q.min.y,fe=Q.isBox3?Q.min.z:0;else{const jt=Math.pow(2,-q);Wt=Math.floor(ke.width*jt),Pt=Math.floor(ke.height*jt),A.isDataArrayTexture?Nt=ke.depth:A.isData3DTexture?Nt=Math.floor(ke.depth*jt):Nt=1,Vt=0,Kt=0,fe=0}X!==null?(Ht=X.x,be=X.y,qe=X.z):(Ht=0,be=0,qe=0);const se=ct.convert(O.format),Qe=ct.convert(O.type);let Lt;O.isData3DTexture?(Qt.setTexture3D(O,0),Lt=F.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Qt.setTexture2DArray(O,0),Lt=F.TEXTURE_2D_ARRAY):(Qt.setTexture2D(O,0),Lt=F.TEXTURE_2D),_t.activeTexture(F.TEXTURE0),_t.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,O.flipY),_t.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),_t.pixelStorei(F.UNPACK_ALIGNMENT,O.unpackAlignment);const E=_t.getParameter(F.UNPACK_ROW_LENGTH),nt=_t.getParameter(F.UNPACK_IMAGE_HEIGHT),xt=_t.getParameter(F.UNPACK_SKIP_PIXELS),zt=_t.getParameter(F.UNPACK_SKIP_ROWS),re=_t.getParameter(F.UNPACK_SKIP_IMAGES);_t.pixelStorei(F.UNPACK_ROW_LENGTH,ke.width),_t.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ke.height),_t.pixelStorei(F.UNPACK_SKIP_PIXELS,Vt),_t.pixelStorei(F.UNPACK_SKIP_ROWS,Kt),_t.pixelStorei(F.UNPACK_SKIP_IMAGES,fe);const pe=A.isDataArrayTexture||A.isData3DTexture,ue=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){const jt=Xt.get(A),De=Xt.get(O),Be=Xt.get(jt.__renderTarget),xe=Xt.get(De.__renderTarget);_t.bindFramebuffer(F.READ_FRAMEBUFFER,Be.__webglFramebuffer),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,xe.__webglFramebuffer);for(let Ue=0;Ue<Nt;Ue++)pe&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Xt.get(A).__webglTexture,q,fe+Ue),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Xt.get(O).__webglTexture,Dt,qe+Ue)),F.blitFramebuffer(Vt,Kt,Vt+Wt,Kt+Pt,Ht,be,Ht+Wt,be+Pt,F.DEPTH_BUFFER_BIT,F.NEAREST);_t.bindFramebuffer(F.READ_FRAMEBUFFER,null),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(q!==0||A.isRenderTargetTexture||Xt.has(A)){const jt=Xt.get(A),De=Xt.get(O);_t.bindFramebuffer(F.READ_FRAMEBUFFER,D),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let Be=0;Be<Nt;Be++)pe?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,jt.__webglTexture,q,fe+Be):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,jt.__webglTexture,q),ue?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,De.__webglTexture,Dt,qe+Be):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,De.__webglTexture,Dt),q!==0?F.blitFramebuffer(Vt,Kt,Vt+Wt,Kt+Pt,Ht,be,Ht+Wt,be+Pt,F.COLOR_BUFFER_BIT,F.NEAREST):ue?F.copyTexSubImage3D(Lt,Dt,Ht,be,qe+Be,Vt,Kt,Wt,Pt):F.copyTexSubImage2D(Lt,Dt,Ht,be,Vt,Kt,Wt,Pt);_t.bindFramebuffer(F.READ_FRAMEBUFFER,null),_t.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else ue?A.isDataTexture||A.isData3DTexture?F.texSubImage3D(Lt,Dt,Ht,be,qe,Wt,Pt,Nt,se,Qe,ke.data):O.isCompressedArrayTexture?F.compressedTexSubImage3D(Lt,Dt,Ht,be,qe,Wt,Pt,Nt,se,ke.data):F.texSubImage3D(Lt,Dt,Ht,be,qe,Wt,Pt,Nt,se,Qe,ke):A.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,Dt,Ht,be,Wt,Pt,se,Qe,ke.data):A.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,Dt,Ht,be,ke.width,ke.height,se,ke.data):F.texSubImage2D(F.TEXTURE_2D,Dt,Ht,be,Wt,Pt,se,Qe,ke);_t.pixelStorei(F.UNPACK_ROW_LENGTH,E),_t.pixelStorei(F.UNPACK_IMAGE_HEIGHT,nt),_t.pixelStorei(F.UNPACK_SKIP_PIXELS,xt),_t.pixelStorei(F.UNPACK_SKIP_ROWS,zt),_t.pixelStorei(F.UNPACK_SKIP_IMAGES,re),Dt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&F.generateMipmap(Lt),_t.unbindTexture()},this.initRenderTarget=function(A){Xt.get(A).__webglFramebuffer===void 0&&Qt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Qt.setTextureCube(A,0):A.isData3DTexture?Qt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Qt.setTexture2DArray(A,0):Qt.setTexture2D(A,0),_t.unbindTexture()},this.resetState=function(){W=0,z=0,J=null,_t.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Yi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=_e._getDrawingBufferColorSpace(t),e.unpackColorSpace=_e._getUnpackColorSpace()}}function kv(s,t,e){return Math.max(t,Math.min(e,s))}function jo(s){const t=(s?.faceShape||"round").toLowerCase(),e=t==="square"||t==="wide"||t==="fox"||t==="oval"?t:"round",i=(s?.earShape||"cat").toLowerCase(),n=i==="round"||i==="tall"||i==="small"||i==="wide"||i==="folded"||i==="floppy"?i:"cat",r=(s?.pupilShape||"oval").toLowerCase(),a=r==="round"||r==="slit"||r==="dot"||r==="star"?r:"oval",o=(s?.noseShape||"cat").toLowerCase(),l=o==="round"||o==="wide"||o==="small"||o==="none"?o:"cat",c=(s?.mouthShape||"w").toLowerCase(),h=c==="smile"||c==="flat"||c==="open"||c==="blep"||c==="none"?c:"w",u=(s?.eyebrowStyle||"none").toLowerCase(),d=u==="soft"||u==="thick"||u==="angry"||u==="worried"?u:"none",f=(g,p,S,M)=>typeof g=="number"&&Number.isFinite(g)?kv(g,p,S):M,m=e==="square"?1.14:e==="wide"?1.12:e==="fox"?.98:e==="oval"?.93:1,v=e==="square"?.88:e==="wide"?.36:0;return{faceShape:e,headWidth:f(s?.headWidth,.78,1.32,m),jawSquareness:f(s?.jawSquareness,0,1,v),earShape:n,earScale:f(s?.earScale,.55,1.55,1),earSpacing:f(s?.earSpacing,.7,1.35,1),earTilt:f(s?.earTilt,-.45,.65,0),eyeSquint:f(s?.eyeSquint,0,.75,0),eyeScale:f(s?.eyeScale,.55,1.45,1),eyeAspect:f(s?.eyeAspect,.6,1.4,1),eyeSpacing:f(s?.eyeSpacing,.72,1.35,1),eyeOffsetY:f(s?.eyeOffsetY,-1,1,0),eyeTilt:f(s?.eyeTilt,-.5,.5,0),pupilShape:a,pupilScale:f(s?.pupilScale,.4,1.45,1),noseShape:l,noseScale:f(s?.noseScale,.5,1.8,1),noseOffsetY:f(s?.noseOffsetY,-1,1,0),mouthShape:h,mouthScale:f(s?.mouthScale,.55,1.7,1),mouthOffsetY:f(s?.mouthOffsetY,-1,1,0),whiskerLength:f(s?.whiskerLength,0,1.6,1),eyebrowStyle:d,blushAlways:!!s?.blushAlways,blushScale:f(s?.blushScale,.5,1.6,1),bodyChubbiness:f(s?.bodyChubbiness,.8,1.25,1)}}function Nv(s){const t=s.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!t)return .5;let e=t[1];e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const i=parseInt(e.slice(0,2),16)/255,n=parseInt(e.slice(2,4),16)/255,r=parseInt(e.slice(4,6),16)/255;return .299*i+.587*n+.114*r}function Uc(s){return Nv(s)>.48}function Uv(s){const t=s.furColor||"#f2a452",e=!Uc(t),i=s.pattern||"solid",n=e?null:"#524840",r=s.outlineColor!==void 0?s.outlineColor||null:n,a=s.pawColor||(i==="tuxedo"?"#faf9f5":t),o=s.armColor||t,l=Uc(a);return{id:s.id,name:s.name||s.id,isDarkBase:e,furColor:t,furSecondaryColor:s.furSecondaryColor||t,outlineColor:r,legLineColor:s.legLineColor||(e?"rgba(214, 218, 224, 0.62)":"rgba(82, 72, 64, 0.62)"),pattern:i,maskColor:s.maskColor||(i==="siamese"?"#4a382c":i==="bicolor"?"#9e8e7f":null),foreheadBridgeColor:s.foreheadBridgeColor||null,flankColor:s.flankColor||null,bellyBibColor:s.bellyBibColor||(i==="tuxedo"?"#faf9f5":null),stripeColor:s.stripeColor||(i==="tabby"?"#9e5318":null),calicoPatchColor:s.calicoPatchColor||(i==="calico"?"#3a3533":null),earOuterColor:s.earOuterColor||s.maskColor||t,earTipColor:s.earTipColor||null,earInnerColor:s.earInnerColor||(e?null:"#efc4c8"),earTuftColor:s.earTuftColor||null,tailColor:s.tailColor||s.earOuterColor||s.maskColor||t,tailTipColor:s.tailTipColor||s.earTipColor||s.tailColor||t,tailFluffy:!!s.tailFluffy,tailStripes:!!(s.tailStripes||i==="tabby"),eyeColorTop:s.eyeColorTop||"#5a94d6",eyeColorBottom:s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",rightEyeColorTop:s.rightEyeColorTop||s.eyeColorTop||"#5a94d6",rightEyeColorBottom:s.rightEyeColorBottom||s.rightEyeColorTop||s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",pupilColor:s.pupilColor||"#10141e",eyeCatchlight:s.eyeCatchlight??!e,eyeRimColor:s.eyeRimColor||(e?null:"rgba(42, 46, 58, 0.78)"),squintColor:s.squintColor||(e?s.eyeColorTop||"#d4f044":"#2c2928"),squintGlowColor:s.squintGlowColor||null,noseColor:s.noseColor!==void 0?s.noseColor||null:e?null:"#ee8e9e",mouthColor:s.mouthColor||(e?null:"rgba(72, 68, 76, 0.78)"),blushColor:s.blushColor||(e?null:"#f492a6"),whiskerColor:s.whiskerColor||(e?"rgba(210, 214, 220, 0.56)":"rgba(84, 76, 70, 0.56)"),eyebrowColor:s.eyebrowColor||(e?"#e8e2d4":r||"#4a3d35"),armColor:o,pawColor:a,pawOutlineColor:s.pawOutlineColor!==void 0?s.pawOutlineColor||null:l?r||"#524840":null,armCreaseColor:s.armCreaseColor!==void 0?s.armCreaseColor||null:l?null:"rgba(216, 218, 222, 0.62)",accentColor:s.accentColor||"#d2f244",accentSideColor:s.accentSideColor||"#8cb014",contour:jo(s),spots:Array.isArray(s.spots)?s.spots:[]}}const Fv=[{id:"black",name:"小黑猫",emoji:"🐈‍⬛",builtin:!0,furColor:"#141314",eyeColorTop:"#d4f044",accentColor:"#d2f244",accentSideColor:"#8cb014"},{id:"ragdoll",name:"布偶猫",emoji:"🐱",builtin:!0,furColor:"#fbf9f3",eyeColorTop:"#2c5594",accentColor:"#7ac7ff",accentSideColor:"#4690d8"},{id:"dafeiyu",name:"大肥鱼",emoji:"🐳",builtin:!0,furColor:"#2957a4",eyeColorTop:"#2563eb",accentColor:"#5cc8ff",accentSideColor:"#2563eb"}],Ov=["enter","space","bs","esc"],Bv=.76,zv=22050,Gv=28082,Wv=57802,Hv=224,ru={cueSeconds:Bv,sourceRate:zv,leftCenter:Gv,rightCenter:Wv,crossfadeSamples:Hv},Vv="/PetAsset/Asset?name=purr",Yv="/PetAsset/Asset?name=tail_poke_yowl",Xv="/PetAsset/Asset?name=handover_yowl",Fc=["k0","k1","k2","k3","k4","k5","k6","k7"],Oc=["up0","up1","up2","up3"],qv=["k0","k1","k2","k3","k4","k5","k6","k7","up0","up1","up2","up3","space0","space1","space_up","enter","enter_up","backspace","mouse_down0","mouse_up0","mouse_down1"],Zv=Object.assign({});function Kv(s){return Zv[`./assets/audio/typing/${s}.mp3`]}class vi{ctx=null;enabled=!0;idlePurrEnabled=!1;typingSoundEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;yowlBuffer=null;shortYowlBuffer=null;yowlDecodePromise=null;yowlDecodeFailedCtx=null;yowlSource=null;yowlGain=null;yowlRequest=0;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;typingBuffers=null;typingDecodePromise=null;typingDecodeFailedCtx=null;typingDecodeRetryAfterMs=0;keyDownIndex=0;keyUpIndex=0;spaceIndex=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const n=e.currentTime;Number.isFinite(n)?t.gain.setTargetAtTime(i,n,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1,i=this.isEffectivelyMuted();this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()?(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopHandoverYowl()):i&&this.typingSoundEnabled&&!this.typingBuffers&&!this.typingDecodePromise&&this.prewarmTypingBuffers()}setMuted(t){const e=!!t,i=this.isEffectivelyMuted();this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()?(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopHandoverYowl()):i&&this.typingSoundEnabled&&!this.typingBuffers&&!this.typingDecodePromise&&this.prewarmTypingBuffers()}setEnabled(t){this.enabled=t,t||(this.currentPurrTone!=="knead"&&this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopHandoverYowl())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="knead"&&this.currentIntensity>.01&&this.setPurrIntensity(0,"knead")}setTypingSoundEnabled(t){const e=!!t;if(this.typingSoundEnabled===e){e&&!this.typingBuffers&&!this.typingDecodePromise&&this.prewarmTypingBuffers();return}this.typingSoundEnabled=e,e?this.prewarmTypingBuffers():(this.typingBuffers=null,this.typingDecodePromise=null,this.typingDecodeFailedCtx=null)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.typingDecodeFailedCtx=null,this.typingDecodeRetryAfterMs=0,this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled&&!this.idlePurrEnabled&&!this.typingSoundEnabled||(this.typingDecodeFailedCtx=null,this.typingDecodeRetryAfterMs=0,this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.yowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const n=t.currentTime;if(!Number.isFinite(n))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=n,!1;const r=e-this.lastHealthRealMs,a=n-this.lastHealthCtxTime;if(r>=700){if(a<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=n}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=this.typingSoundEnabled?9e4:3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource||this.yowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopHandoverYowl(),this.yowlBuffer=null,this.shortYowlBuffer=null,this.yowlDecodePromise=null,this.yowlDecodeFailedCtx=null,this.graphReady=!1,this.typingBuffers=null,this.typingDecodePromise=null,this.typingDecodeFailedCtx=null,this.typingDecodeRetryAfterMs=0,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=(t==="knead"?this.idlePurrEnabled:this.enabled)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}this.typingSoundEnabled&&!this.isEffectivelyMuted()&&this.prewarmTypingBuffers()}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled&&!this.idlePurrEnabled&&!this.typingSoundEnabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const n=i.state;(n==="closed"||n==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,n=e.getChannelData(0),r=Math.min(Math.floor(i*.12),Math.floor(n.length*.08)),a=Math.max(1024,n.length-r*2),o=Math.min(Math.floor(i*.55),Math.floor(a*.22)),l=Math.max(512,a-o),c=t.createBuffer(1,l,i),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=n[r+u];for(let u=0;u<o;u++){const d=u/o*Math.PI*.5,f=h[u],m=n[r+l+u];h[u]=f*Math.sin(d)+m*Math.cos(d)}return c}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,n=i*2,r=Math.max(2048,Math.floor(e*n)),a=new Float32Array(r);let o=0,l=0,c=0,h=0,u=0,d=0,f=0;for(let w=0;w<r;w++){const b=w/e%i/i;let y=.05,I=!1;b<.46?y=Math.pow(Math.sin(b/.46*Math.PI),.65)*.86:b>=.52&&b<.95&&(I=!0,y=Math.pow(Math.sin((b-.52)/.43*Math.PI),.58)),f=f*.9992+(Math.random()*2-1)*.045,o+=((I?27.6:25.2)+f*1.4)/e,o>=1&&(o-=1);let P=0;o<.38?P=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(P=Math.cos(.5*Math.PI*((o-.38)/.16)));const L=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,N=(Math.random()*2-1)*(.07+.14*P)*(I?1.15:.85),U=((P-.28)*1.15+L+N)*y;l+=(U-l)*.065,c+=(l-c)*.11,h+=(U-h)*.24;const D=c*1.55+(h-c)*.48;u=.996*(u+D-d),d=D,a[w]=u}const m=Math.min(Math.floor(e*.35),Math.floor(r*.2)),v=r-m,g=t.createBuffer(1,v,e),p=g.getChannelData(0);let S=0;for(let w=0;w<v;w++){let _=a[w];if(w<m){const b=w/m*Math.PI*.5;_=_*Math.sin(b)+a[v+w]*Math.cos(b)}p[w]=_,S+=_*_}const x=.14/Math.sqrt(S/v+1e-12);for(let w=0;w<v;w++)p[w]=Math.max(-.92,Math.min(.92,p[w]*x));return g}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await vi.fetchAudioArrayBuffer(Vv),r=await vi.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.purrBuffer=vi.buildSeamlessPurrBuffer(e,r),(this.currentPurrTone==="knead"?this.idlePurrEnabled:this.enabled)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=vi.buildGlottalFallbackBuffer(t)),n=t.createBufferSource();n.buffer=i,n.loop=!0;const r=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;n.playbackRate.value=r,n.connect(this.purrFilter);const a=e&&i.duration>.25?Math.random()*(i.duration-.15):0;n.start(0,a),this.purrSource=n}applyPurrParams(t,e,i,n){if(!this.purrGain)return;const r=t.currentTime;if(!Number.isFinite(r))return;const a=i==="chin"?.54:i==="knead"?.28:.44,o=e>.01?e*a:1e-4;if(this.purrGain.gain.setTargetAtTime(o,r,n),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:3400;this.purrFilter.frequency.setTargetAtTime(l,r,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,r,.12)}}ensurePurrGraph(){if(!this.enabled&&!this.idlePurrEnabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}getTypingContext(){if(!this.typingSoundEnabled||this.isEffectivelyMuted())return null;const t=this.ensureAudioContext();return!t||!Number.isFinite(t.currentTime)?null:t}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}static trimLeadingSilence(t,e,i=.06){const n=e.sampleRate,r=e.getChannelData(0),a=Math.min(r.length-64,Math.floor(n*i));let o=0;for(;o<a&&Math.abs(r[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||r.length-o<64)return e;const l=r.length-o,c=t.createBuffer(1,l,n);return c.getChannelData(0).set(r.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,n)=>{try{const r=t.decodeAudioData(e,a=>i(a),a=>n(a??new Error("decodeAudioData failed")));r&&typeof r.then=="function"&&r.then(i,n)}catch(r){n(r)}})}prewarmTypingBuffers(){if(!this.typingSoundEnabled)return;const t=this.ensureAudioContext();if(!t)return;const e=typeof performance<"u"?performance.now():Date.now();if(this.typingBuffers||this.typingDecodePromise||this.typingDecodeFailedCtx===t&&e<this.typingDecodeRetryAfterMs)return;const i=t,n=(async()=>{const r=new Map;await Promise.all(qv.map(async a=>{if(!(this.ctx!==i||!this.typingSoundEnabled))try{const o=Kv(a);if(!o)return;const l=await vi.fetchAudioArrayBuffer(o),c=await vi.decodeAudioBuffer(i,l);this.ctx===i&&this.typingSoundEnabled&&r.set(a,vi.trimLeadingSilence(i,c))}catch{}})),this.ctx===i&&this.typingSoundEnabled&&(r.size>0?(this.typingBuffers=r,this.typingDecodeFailedCtx=null,this.typingDecodeRetryAfterMs=0):(typeof document>"u"||!document.hidden)&&(this.typingDecodeFailedCtx=i,this.typingDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3))})().catch(()=>{}).finally(()=>{this.typingDecodePromise===n&&(this.typingDecodePromise=null)});this.typingDecodePromise=n}randRange(t,e){return t+Math.random()*(e-t)}playTypingSlot(t,e,i,n){if(this.typingSoundEnabled)try{const r=this.getTypingContext();if(!r)return;if(!this.typingBuffers){this.prewarmTypingBuffers();return}const a=this.typingBuffers.get(t);if(!a)return;const o=r.createBufferSource();o.buffer=a,o.playbackRate.value=i;const l=r.createGain();l.gain.value=e;let c=null;const h=Number.isFinite(n)?Math.max(-.38,Math.min(.38,n)):0;if(Math.abs(h)>.001&&typeof r.createStereoPanner=="function")try{c=r.createStereoPanner(),c.pan.value=h}catch{c=null}const u=this.getMasterOutput(r);o.connect(l),c?(l.connect(c),c.connect(u)):l.connect(u),o.onended=()=>{try{o.disconnect(),l.disconnect(),c?.disconnect()}catch{}},o.start()}catch{}}playKeyDown(t,e=0){if(!(!this.typingSoundEnabled||this.isEffectivelyMuted()))try{let i;t===32?i=this.spaceIndex++%2===0?"space0":"space1":t===13||t===269?i="enter":t===8?i="backspace":i=Fc[this.keyDownIndex++%Fc.length];const n=.58*this.randRange(.93,1.05),r=this.randRange(.985,1.015);this.playTypingSlot(i,n,r,e)}catch{}}playKeyUp(t,e=0){if(!(!this.typingSoundEnabled||this.isEffectivelyMuted()))try{let i;t===32?i="space_up":t===13||t===269?i="enter_up":i=Oc[this.keyUpIndex++%Oc.length];const n=.52*this.randRange(.93,1.05),r=this.randRange(.985,1.015);this.playTypingSlot(i,n,r,e)}catch{}}playMouseDown(t){if(!(!this.typingSoundEnabled||this.isEffectivelyMuted()))try{const e=t==="right"||t==="middle",i=e?"mouse_down1":"mouse_down0",n=e?this.randRange(.96,.99):this.randRange(.985,1.015),r=.44*this.randRange(.94,1.04);this.playTypingSlot(i,r,n,.24)}catch{}}playMouseUp(t){if(!(!this.typingSoundEnabled||this.isEffectivelyMuted()))try{const e=this.randRange(.985,1.015),i=.48*this.randRange(.94,1.04);this.playTypingSlot("mouse_up0",i,e,.24)}catch{}}setPurrIntensity(t,e="normal"){const n=(e==="knead"?this.idlePurrEnabled:this.enabled)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(n<=.01&&!this.graphReady||Math.abs(n-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const r=this.currentIntensity<=.01;if(this.currentIntensity=n,this.currentPurrTone=e,!(n>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){n>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{n>.01?(this.startPurrLoopIfNeeded(this.ctx,r),this.applyPurrParams(this.ctx,n,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=t.createOscillator(),n=t.createGain();i.type="sine",i.frequency.setValueAtTime(520,e),i.frequency.exponentialRampToValueAtTime(780,e+.045),i.frequency.exponentialRampToValueAtTime(420,e+.11),n.gain.setValueAtTime(1e-4,e),n.gain.linearRampToValueAtTime(.075,e+.014),n.gain.exponentialRampToValueAtTime(1e-4,e+.12);const r=this.getMasterOutput(t);i.connect(n),n.connect(r),i.start(e),i.stop(e+.14),i.onended=()=>{try{i.disconnect(),n.disconnect()}catch{}};const a=e+.3,o=Math.max(1,Math.floor(t.sampleRate*.14)),l=t.createBuffer(1,o,t.sampleRate),c=l.getChannelData(0);for(let f=0;f<o;f++)c[f]=(Math.random()*2-1)*Math.exp(-f/(o*.45));const h=t.createBufferSource();h.buffer=l;const u=t.createBiquadFilter();u.type="bandpass",u.frequency.setValueAtTime(2400,a),u.frequency.exponentialRampToValueAtTime(1100,a+.11),u.Q.value=1.4;const d=t.createGain();d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(.085,a+.015),d.gain.exponentialRampToValueAtTime(1e-4,a+.12),h.connect(u),u.connect(d),d.connect(r),h.start(a),h.stop(a+.14),h.onended=()=>{try{h.disconnect(),u.disconnect(),d.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,n=(async()=>{try{const r=await vi.fetchAudioArrayBuffer(Yv),a=await vi.decodeAudioBuffer(i,r);if(this.ctx!==i)return;this.tailYowlBuffer=vi.trimLeadingSilence(i,a,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===n&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=n}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const n=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const r=t.currentTime+.008,a=t.createBufferSource();a.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.48,r+.015),o.gain.setValueAtTime(.48,r+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,r+e.duration),a.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=a,this.tailYowlGain=o,a.onended=()=>{this.tailYowlSource===a&&(this.tailYowlSource=null,this.tailYowlGain=null);try{a.disconnect(),o.disconnect()}catch{}},a.start(r),i?.()};if(t.state==="suspended")try{const r=t.resume();if(r&&typeof r.then=="function"){r.then(n).catch(()=>{});return}}catch{}n()}playTailFlick(t=!1,e){const i=this.getReadyContext();if(i)try{if(t){if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(i,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==i||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(i);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===i&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(i,this.tailYowlBuffer,e)});return}}}else this.prewarmTailPokeYowlBuffer(i);const n=i.currentTime+.006,r=i.createOscillator(),a=i.createGain();r.type=t?"triangle":"sine",r.frequency.setValueAtTime(t?340:460,n),r.frequency.exponentialRampToValueAtTime(t?210:690,n+.085),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(t?.09:.06,n+.012),a.gain.exponentialRampToValueAtTime(1e-4,n+.105),r.connect(a),a.connect(this.getMasterOutput(i)),r.start(n),r.stop(n+.12),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playSoftLand(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.005,i=t.createOscillator(),n=t.createGain();i.type="sine",i.frequency.setValueAtTime(165,e),i.frequency.exponentialRampToValueAtTime(88,e+.095),n.gain.setValueAtTime(1e-4,e),n.gain.linearRampToValueAtTime(.08,e+.012),n.gain.exponentialRampToValueAtTime(1e-4,e+.11),i.connect(n),n.connect(this.getMasterOutput(t)),i.start(e),i.stop(e+.125),i.onended=()=>{try{i.disconnect(),n.disconnect()}catch{}}}catch{}}playDizzy(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(610,e),n.frequency.exponentialRampToValueAtTime(410,e+.16),n.frequency.exponentialRampToValueAtTime(490,e+.28),n.frequency.exponentialRampToValueAtTime(320,e+i),r.type="sine",r.frequency.setValueAtTime(12.5,e),a.gain.setValueAtTime(34,e),a.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(a),a.connect(n.frequency),n.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),r.start(e),n.stop(e+i+.02),r.stop(e+i+.02),n.onended=()=>{try{r.disconnect(),a.disconnect(),n.disconnect(),o.disconnect()}catch{}}}catch{}}playAgentNotice(t){const e=this.getReadyContext();if(!e)return;const i=t==="done"?[{freq:587.33,delay:0,dur:.16,gain:.085},{freq:880,delay:.095,dur:.24,gain:.095}]:t==="waiting"?[{freq:659.25,delay:0,dur:.22,gain:.075}]:[{freq:311.13,delay:0,dur:.14,gain:.075},{freq:246.94,delay:.11,dur:.2,gain:.075}];try{const n=this.getMasterOutput(e),r=e.currentTime+.01;for(const a of i){const o=e.createOscillator(),l=e.createGain();o.type=t==="error"?"triangle":"sine",o.frequency.setValueAtTime(a.freq,r+a.delay),l.gain.setValueAtTime(1e-4,r+a.delay),l.gain.linearRampToValueAtTime(a.gain,r+a.delay+.018),l.gain.exponentialRampToValueAtTime(1e-4,r+a.delay+a.dur),o.connect(l),l.connect(n),o.start(r+a.delay),o.stop(r+a.delay+a.dur+.02),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}}}}catch{}}playTreatLick(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.006,n=.072,r=Math.max(256,Math.floor(t.sampleRate*n)),a=t.createBuffer(1,r,t.sampleRate),o=a.getChannelData(0);for(let m=0;m<r;m++){const v=m/r,g=Math.sin(v*Math.PI);o[m]=(Math.random()*2-1)*g}const l=t.createBufferSource();l.buffer=a;const c=t.createBiquadFilter();c.type="bandpass";const h=.9+Math.random()*.22;c.frequency.setValueAtTime(1650*h,i),c.frequency.exponentialRampToValueAtTime(980*h,i+n),c.Q.setValueAtTime(2.6,i);const u=t.createGain();u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(.062,i+.018),u.gain.exponentialRampToValueAtTime(1e-4,i+n),l.connect(c),c.connect(u),u.connect(e),l.start(i),l.stop(i+n+.01),l.onended=()=>{try{l.disconnect(),c.disconnect(),u.disconnect()}catch{}};const d=t.createOscillator(),f=t.createGain();d.type="sine",d.frequency.setValueAtTime(340*h,i+.01),d.frequency.exponentialRampToValueAtTime(640*h,i+.055),f.gain.setValueAtTime(1e-4,i+.01),f.gain.linearRampToValueAtTime(.044,i+.024),f.gain.exponentialRampToValueAtTime(1e-4,i+.068),d.connect(f),f.connect(e),d.start(i+.01),d.stop(i+.075),d.onended=()=>{try{d.disconnect(),f.disconnect()}catch{}}}catch{}}playTreatSwat(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.008,n=t.createOscillator(),r=t.createBiquadFilter(),a=t.createGain();n.type="triangle",n.frequency.setValueAtTime(520,i),n.frequency.exponentialRampToValueAtTime(790,i+.065),n.frequency.exponentialRampToValueAtTime(460,i+.14),r.type="lowpass",r.frequency.setValueAtTime(1900,i),a.gain.setValueAtTime(1e-4,i),a.gain.linearRampToValueAtTime(.068,i+.022),a.gain.exponentialRampToValueAtTime(1e-4,i+.155),n.connect(r),r.connect(a),a.connect(e),n.start(i),n.stop(i+.17),n.onended=()=>{try{n.disconnect(),r.disconnect(),a.disconnect()}catch{}}}catch{}}playTreatFinish(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createBiquadFilter(),l=t.createGain();n.type="triangle",n.frequency.setValueAtTime(520,i),n.frequency.exponentialRampToValueAtTime(780,i+.14),n.frequency.exponentialRampToValueAtTime(660,i+.3),r.type="sine",r.frequency.setValueAtTime(28,i),a.gain.setValueAtTime(22,i),r.connect(a),a.connect(n.frequency),o.type="lowpass",o.frequency.setValueAtTime(2100,i),l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(.072,i+.035),l.gain.exponentialRampToValueAtTime(1e-4,i+.32),n.connect(o),o.connect(l),l.connect(e),n.start(i),r.start(i),n.stop(i+.34),r.stop(i+.34),n.onended=()=>{try{n.disconnect(),r.disconnect(),a.disconnect(),o.disconnect(),l.disconnect()}catch{}};const c=[{freq:523.25,delay:.12,dur:.18,gain:.055},{freq:659.25,delay:.19,dur:.2,gain:.062},{freq:783.99,delay:.26,dur:.28,gain:.068}];for(const h of c){const u=t.createOscillator(),d=t.createGain();u.type="sine",u.frequency.setValueAtTime(h.freq,i+h.delay),d.gain.setValueAtTime(1e-4,i+h.delay),d.gain.linearRampToValueAtTime(h.gain,i+h.delay+.016),d.gain.exponentialRampToValueAtTime(1e-4,i+h.delay+h.dur),u.connect(d),d.connect(e),u.start(i+h.delay),u.stop(i+h.delay+h.dur+.02),u.onended=()=>{try{u.disconnect(),d.disconnect()}catch{}}}}catch{}}scheduleHandoverCall(t,e,i,n,r,a){const o=this.getMasterOutput(t),l=typeof t.createStereoPanner=="function"?(()=>{const d=t.createStereoPanner();return d.pan.setValueAtTime(Math.max(-.55,Math.min(.55,a)),i),d.connect(o),d})():o,c=()=>{if(l!==o)try{l.disconnect()}catch{}};if(e==="other"){const d=t.createOscillator(),f=t.createOscillator(),m=t.createGain(),v=t.createGain();d.type="sine",d.frequency.setValueAtTime(490*n,i),d.frequency.exponentialRampToValueAtTime(860*n,i+.12),d.frequency.exponentialRampToValueAtTime(560*n,i+.28),f.frequency.setValueAtTime(19,i),m.gain.setValueAtTime(28,i),f.connect(m),m.connect(d.frequency),v.gain.setValueAtTime(1e-4,i),v.gain.linearRampToValueAtTime(r*.9,i+.024),v.gain.exponentialRampToValueAtTime(1e-4,i+.3),d.connect(v),v.connect(l),d.start(i),f.start(i),d.stop(i+.32),f.stop(i+.32),d.onended=()=>{try{d.disconnect(),f.disconnect(),m.disconnect(),v.disconnect()}catch{}c()};return}const h=(d,f,m,v,g,p,S,M,x,w,_=!1)=>{const b=t.createOscillator(),y=t.createOscillator(),I=t.createOscillator(),P=t.createGain(),L=t.createBiquadFilter(),N=t.createBiquadFilter(),U=t.createGain(),D=t.createGain(),B=t.createBiquadFilter(),W=t.createGain();b.type="sawtooth",y.type="triangle";const z=m*n,J=v*n,H=g*n;b.frequency.setValueAtTime(z,d),b.frequency.exponentialRampToValueAtTime(J,d+f*(_?.18:.38)),b.frequency.exponentialRampToValueAtTime(H,d+f),y.frequency.setValueAtTime(z*.5,d),y.frequency.exponentialRampToValueAtTime(J*.5,d+f*(_?.18:.38)),y.frequency.exponentialRampToValueAtTime(H*.5,d+f),I.type="sine",I.frequency.setValueAtTime(_?22:27,d),P.gain.setValueAtTime((_?14:18)*n,d),I.connect(P),P.connect(b.frequency),L.type="bandpass",L.Q.value=_?4.2:3.6,L.frequency.setValueAtTime(p*n,d),L.frequency.exponentialRampToValueAtTime(S*n,d+f*(_?.55:.78)),N.type="bandpass",N.Q.value=_?4.8:4.2,N.frequency.setValueAtTime(M*n,d),N.frequency.exponentialRampToValueAtTime(x*n,d+f*(_?.55:.78)),U.gain.value=1.05,D.gain.value=.62,B.type="lowpass",B.frequency.setValueAtTime(2200,d),B.Q.value=.8;const G=t.createGain();G.gain.value=.24,W.gain.setValueAtTime(1e-4,d),W.gain.linearRampToValueAtTime(w,d+Math.min(.035,f*.22)),W.gain.setValueAtTime(w*.9,d+f*.72),W.gain.exponentialRampToValueAtTime(1e-4,d+f),b.connect(L),b.connect(N),y.connect(G),G.connect(L),L.connect(U),N.connect(D),U.connect(B),D.connect(B),B.connect(W),W.connect(l),b.start(d),y.start(d),I.start(d),b.stop(d+f+.03),y.stop(d+f+.03),I.stop(d+f+.03),b.onended=()=>{try{b.disconnect(),y.disconnect(),G.disconnect(),I.disconnect(),P.disconnect(),L.disconnect(),N.disconnect(),U.disconnect(),D.disconnect(),B.disconnect(),W.disconnect()}catch{}_&&c()}},u=[[0,.22,275,345,250],[.23,.22,285,365,255],[.46,.23,295,375,260],[.7,.24,305,385,265]];for(const[d,f,m,v,g]of u)h(i+d,f,m,v,g,820,370,1480,740,r,!1);h(i+.98,.82,330,355,215,560,340,1120,680,r*1.12,!0)}prewarmHandoverYowl(){const t=this.getReadyContext();t&&this.prewarmHandoverYowlBuffer(t)}prewarmHandoverYowlBuffer(t){if(this.yowlBuffer||this.yowlDecodePromise||this.yowlDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await vi.fetchAudioArrayBuffer(Xv),r=await vi.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.yowlBuffer=r}catch{this.ctx===e&&(this.yowlDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.yowlDecodePromise===i&&(this.yowlDecodePromise=null)});this.yowlDecodePromise=i}stopHandoverYowl(){this.yowlRequest++;const t=this.yowlSource,e=this.yowlGain;if(this.yowlSource=null,this.yowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}shortYowl(t,e){if(this.shortYowlBuffer)return this.shortYowlBuffer;const{sourceRate:i,leftCenter:n,rightCenter:r,crossfadeSamples:a}=ru,o=e.sampleRate/i,l=Math.round((n-a/2)*o),c=Math.round((r-a/2)*o),h=Math.round(a*o),u=t.createBuffer(e.numberOfChannels,e.length-(c-l),e.sampleRate);for(let d=0;d<e.numberOfChannels;d++){const f=e.getChannelData(d),m=u.getChannelData(d);m.set(f.subarray(0,l));for(let v=0;v<h;v++){const g=(1-Math.cos(Math.PI*v/(h-1)))/2;m[l+v]=f[l+v]*(1-g)+f[c+v]*g}m.set(f.subarray(c+h),l+h)}return this.shortYowlBuffer=u,u}playDecodedYowlBuffer(t,e,i){const n=i?this.shortYowl(t,e):e,r=.03,a=t.currentTime,o=t.createBufferSource();o.buffer=n;const l=t.createGain();l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(.46,a+.006),l.gain.setValueAtTime(.46,a+Math.max(.05,n.duration-r-.14)),l.gain.linearRampToValueAtTime(1e-4,a+n.duration-r),o.connect(l),l.connect(this.getMasterOutput(t)),this.yowlSource=o,this.yowlGain=l,o.onended=()=>{this.yowlSource===o&&(this.yowlSource=null,this.yowlGain=null);try{o.disconnect(),l.disconnect()}catch{}},o.start(a,r)}playHandoverSquabble(t="cat",e="cat",i="full"){const n=this.getReadyContext();if(!n)return;this.stopHandoverYowl();const r=this.yowlRequest;try{if(t==="cat"||e==="cat"){if(this.yowlBuffer){this.playDecodedYowlBuffer(n,this.yowlBuffer,i==="short");return}if(this.yowlDecodeFailedCtx!==n){this.prewarmHandoverYowlBuffer(n);const o=this.yowlDecodePromise;if(o){o.then(()=>{this.yowlRequest===r&&this.enabled&&!this.isEffectivelyMuted()&&this.ctx===n&&this.yowlBuffer&&this.playDecodedYowlBuffer(n,this.yowlBuffer,i==="short")});return}}}const a=n.currentTime+.015;this.scheduleHandoverCall(n,e,a,.94,.088,-.24),this.scheduleHandoverCall(n,t,a+.11,1.07,.092,.24)}catch{}}}const Jv=.96,Bs=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],to=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function $v(s){if(s<0||s>=Jv)return{open:0,width:1};const t=s/.04,e=Math.min(Bs.length-1,Math.floor(t)),i=Math.min(Bs.length-1,e+1),n=t-e;return{open:Bs[e]+(Bs[i]-Bs[e])*n,width:to[e]+(to[i]-to[e])*n}}const We=new vi,Qv=["black","siamese","ragdoll","orange-tabby","calico","tuxedo"],jv=.72,Bc=5;function zc(s){return s?.builtin===!0&&Qv.some(t=>t===s.id)}const t1=8.1,e1=24.5*Math.PI/180,Hn=2*t1*Math.tan(11*Math.PI/180)/768;function i1(s,t,e){return e.set((502.57-512)*Hn,-176*Hn,0).applyQuaternion(t).add(s)}function n1(s){const i=document.createElement("canvas");i.width=Math.ceil(1536*s),i.height=Math.ceil(592*s);const n=i.getContext("2d");if(!n)throw new Error("Canvas 2D unavailable");const r=i.width/1536,a=i.height/592;n.setTransform(r,0,0,a,0,0);const o=new ri(i);o.colorSpace=Le,o.generateMipmaps=!1,o.minFilter=oi;const l=new dt(new Ge(1536*Hn,592*Hn),new Ot({map:o,transparent:!0,depthWrite:!1,toneMapped:!1}));return l.position.set((1536/2-502.57)*Hn,(560-592/2)*Hn,0),{plane:l,ctx:n,clear(){n.clearRect(0,0,1536,592)},refresh(){o.needsUpdate=!0},dispose(){o.dispose(),l.geometry.dispose(),l.material.dispose(),i.width=i.height=1}}}class s1{mesh=new me;state="pending";requestedAt=performance.now();cats;actorScene;startedAt;startOffset=0;drawnTime=0;lastFrame=-1;disposed=!1;constructor(t,e,i,n,r,a){this.mesh.visible=!1,this.mesh.rotation.x=-e1,i1(t,this.mesh.quaternion,this.mesh.position),this.prepare(e,i,n,r,a)}async prepare(t,e,i,n,r){try{const{prepareActorScene:a}=await du(async()=>{const{prepareActorScene:h}=await import("./scene-Br1-Ly6C.js").then(u=>u.a);return{prepareActorScene:h}},__vite__mapDeps([0,1,2]),import.meta.url);if(this.disposed||this.state!=="pending")return;const o=await a(t,e,r);if(this.disposed||this.state!=="pending"){o.dispose();return}let l=!1;if(n){const h=await n(this);if(!h)throw o.dispose(),new Error("Stage unavailable");l=h===!0}if(this.disposed||this.state!=="pending"){o.dispose();return}this.startOffset=l?0:.36;const c=Ad.clamp(Hn*i(),.5,1);this.cats=n1(c),this.mesh.add(this.cats.plane),this.actorScene=o}catch{this.disposed||(this.state="failed")}}get currentTime(){return this.drawnTime}poll(t=50){if(this.disposed||this.state==="failed"||this.state==="ended")return this.state;if(!this.actorScene||!this.cats)return performance.now()-this.requestedAt>8e3&&(this.state="failed"),this.state;const e=performance.now();this.startedAt??=e;const i=this.startOffset+(e-this.startedAt)/1e3;if(i>=Bc)return this.state="ended",this.drawnTime=Bc,this.state;const n=t<=30?30:50,r=Math.floor(i*n);return r!==this.lastFrame&&(this.lastFrame=r,this.drawnTime=r/n,this.cats.clear(),this.actorScene.paintCats(this.cats.ctx,this.drawnTime),this.cats.refresh()),this.state="playing",this.state}dispose(){this.disposed=!0,this.mesh.removeFromParent(),this.mesh.clear(),this.cats?.dispose(),this.cats=void 0,this.actorScene?.dispose(),this.actorScene=void 0}}let Gc=0;class r1{constructor(t,e,i){this.host=t,this.canvas=e,this.onGeometry=i}active=null;get geometry(){return this.active?.geometry??null}owns(t){return this.active?.id===t&&!this.active.closing}async begin(){const t=this.geometry,e=this.canvas.getBoundingClientRect(),i=t?.baseWidth??e.width,n=t?.baseHeight??e.height,r=Gc=Math.max(Date.now()*1e3,Gc+1),a=this.active={id:r,closing:!1,geometry:{baseWidth:i,baseHeight:n,width:i,height:n,offsetX:0,offsetY:0}};this.onGeometry(a.geometry);try{const o=await this.host.begin(r);if(!this.owns(r))return!1;if(!o||![o.baseWidth,o.baseHeight,o.width,o.height].every(l=>Number.isFinite(l)&&l>0)||!Number.isFinite(o.offsetX)||!Number.isFinite(o.offsetY))throw new Error("Invalid stage geometry");a.geometry=o,this.onGeometry(o);for(let l=0;l<30&&this.owns(r);l++){const c=this.canvas.getBoundingClientRect();if(Math.abs(c.width-o.width)<=1&&Math.abs(c.height-o.height)<=1)return!0;await new Promise(h=>window.setTimeout(h,16))}}catch{}return this.owns(r)&&await this.end(),!1}async end(){const t=this.active;if(!(!t||t.closing)){t.closing=!0;try{await this.host.end(t.id);for(let e=0;e<30&&this.active===t;e++){const i=this.canvas.getBoundingClientRect(),n=t.geometry;if(Math.abs(i.width-n.baseWidth)<=1||Math.abs(i.width-n.width)>1||Math.abs(i.height-n.height)>1)break;await new Promise(r=>window.setTimeout(r,16))}}catch{}finally{this.active===t&&(this.active=null,this.onGeometry(null))}}}}const pa={tuna:{id:"tuna",name:"金枪鱼猫条",shortName:"金枪鱼",labelEn:"MAGURO",icon:"🐟",pouchBase:"#f5efe4",tubePrimary:"#bf4c54",tubeDark:"#872f37",tubeLight:"#e39ca0",stripeColor:"#d4b072",pureeColor:"#dbb592",pureeSpeck:"#be916c",pureeHighlight:"#f4dfc9"},chicken:{id:"chicken",name:"鲜鸡肉猫条",shortName:"鲜鸡肉",labelEn:"SASAMI",icon:"🍗",pouchBase:"#f7f2e7",tubePrimary:"#cc853b",tubeDark:"#91571e",tubeLight:"#e9c08e",stripeColor:"#d8b97c",pureeColor:"#e6cca6",pureeSpeck:"#c8aa7f",pureeHighlight:"#faf0db"},salmon:{id:"salmon",name:"三文鱼猫条",shortName:"三文鱼",labelEn:"SALMON",icon:"🍣",pouchBase:"#f6efe9",tubePrimary:"#cf776e",tubeDark:"#974a42",tubeLight:"#ebbcb6",stripeColor:"#dbb884",pureeColor:"#e4b79a",pureeSpeck:"#c79374",pureeHighlight:"#f9e4d4"},bonito:{id:"bonito",name:"海盐鲣鱼猫条",shortName:"海盐鲣鱼",labelEn:"KATSUO",icon:"🌊",pouchBase:"#f1f2ee",tubePrimary:"#4d7c9e",tubeDark:"#2f5370",tubeLight:"#97bad4",stripeColor:"#c9b385",pureeColor:"#d8bc9a",pureeSpeck:"#b89874",pureeHighlight:"#f2e4d1"}},Pn=16,a1=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function Oe(s,t){if(!s)return{hex:t};const e=s.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const n=Math.min(255,parseInt(i[1],10)),r=Math.min(255,parseInt(i[2],10)),a=Math.min(255,parseInt(i[3],10)),o=`#${n.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function o1(s,t){const e=t==="3d",i=s.accentColor||"#d4f044",n=s.accentSideColor||"#92ba12",a=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(s.builtin!==!1)switch(s.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#d7f346",eyeBottom:"#bde62c",pupil:"#0c0d0f",lid:"#d4f044",squintLine:"#d4f044",eyeCatchlight:!1,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:a,accentSide:n};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:a,accentSide:n};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:a,accentSide:n};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:a,accentSide:n}}{const o=s.pattern||"solid",l=Oe(s.furColor,"#f2a452").hex,c=new It(l),h=.299*c.r+.587*c.g+.114*c.b<.16,u=Oe(s.whiskerColor,h?"#d8dce4":"#7f7268"),d=s.blushColor?Oe(s.blushColor,"#f4889e").hex:null;return{id:s.id||"custom",fur:l,light:Oe(s.bellyBibColor,"#faf8f2").hex,dark:Oe(s.stripeColor||s.furSecondaryColor||l,"#664422").hex,patchA:Oe(s.maskColor,"#ea9445").hex,patchB:Oe(s.calicoPatchColor,"#2e2927").hex,point:Oe(s.maskColor||s.earOuterColor,"#5a4436").hex,earOuter:s.earOuterColor&&s.earOuterColor.toLowerCase()!==l.toLowerCase()?Oe(s.earOuterColor,l).hex:null,earTip:s.earTipColor&&s.earTipColor.toLowerCase()!==(s.earOuterColor||l).toLowerCase()?Oe(s.earTipColor,l).hex:null,tailBase:s.tailColor&&s.tailColor.toLowerCase()!==l.toLowerCase()?Oe(s.tailColor,l).hex:null,tailTip:s.tailTipColor&&s.tailTipColor.toLowerCase()!==l.toLowerCase()?Oe(s.tailTipColor,l).hex:null,tailStripes:s.tailStripes||o==="tabby"?1:0,armColor:s.armColor&&s.armColor.toLowerCase()!==l.toLowerCase()?Oe(s.armColor,l).hex:null,blush:d,inner:Oe(s.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:s.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:s.earInnerColor?.9:0,shade:e?.86:0,paw:Oe(s.pawColor||l,"#faf8f2").hex,pawTuckLine:h?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:u.hex,whiskerOpacity:u.opacity??.6,nose:s.noseColor?Oe(s.noseColor,"#ee8e9e").hex:h?null:"#ee8e9e",mouth:s.mouthColor?Oe(s.mouthColor,"#5e5550").hex:h?null:"#5e5550",eyebrow:Oe(s.eyebrowColor,h?"#e8e2d4":s.outlineColor||"#4a3d35").hex,eyeTop:Oe(s.eyeColorTop,"#4a88d8").hex,eyeBottom:Oe(s.eyeColorBottom||s.eyeColorTop,"#a3d2f2").hex,rightEyeTop:s.rightEyeColorTop?Oe(s.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:s.rightEyeColorBottom||s.rightEyeColorTop?Oe(s.rightEyeColorBottom||s.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:Oe(s.pupilColor,"#10141c").hex,lid:Oe(s.squintColor,"#282c36").hex,squintLine:Oe(s.squintColor,"#282c36").hex,eyeCatchlight:s.eyeCatchlight!==!1,isDarkFur:h,lightContour:h?null:Oe(s.outlineColor,"#6b5e54").hex,accent:i,accentRight:a,accentSide:n}}}class l1{uniforms;constructor(){this.uniforms={uFur:{value:new It("#141315")},uLight:{value:new It("#f7f5ee")},uDark:{value:new It("#141315")},uPatchA:{value:new It("#141315")},uPatchB:{value:new It("#141315")},uPoint:{value:new It("#141315")},uInner:{value:new It("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uPawColor:{value:new It("#151417")},uEarOuter:{value:new It("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new It("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new It("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new It("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new It("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:Pn},()=>new He)},uSpotCol:{value:Array.from({length:Pn},()=>new He)},uSpotMeta:{value:Array.from({length:Pn},()=>new He)},uBend:{value:new He(0,0,0,0)},uHeadRot:{value:new C(-.04,0,0)}}}setBodyDeform(t,e,i,n,r,a,o){this.uniforms.uBend.value.set(t,e,i,n),this.uniforms.uHeadRot.value.set(r,a,o)}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const n=`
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
            vec3 rel = vec3(pDef.x, pDef.y - HEAD_CY, pDef.z);
            rel = rot * rel;
            pDef = vec3(rel.x, rel.y + HEAD_CY, rel.z);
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
          ${a1}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,r=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform int uSpotCount;
      uniform vec4 uSpotPos[${Pn}];
      uniform vec4 uSpotCol[${Pn}];
      uniform vec4 uSpotMeta[${Pn}];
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

          // 2) Seamless chest bib & lower torso markings (skip atan() entirely on solid breeds!)
          float bib = 0.0;
          if (uBib > 0.01 || uTuxedo > 0.01 || uStripes > 0.01 || uCalico > 0.01 || (uPoints > 0.5 && uTuxedo > 0.5)) {
            float ang = abs(atan(p.x, p.z));
            if (uBib > 0.01 || uTuxedo > 0.01 || uCalico > 0.01) {
              float bibW = mix(0.46, 0.74, smoothstep(0.45, 1.35, p.y));
              bib = (1.0 - smoothstep(bibW * 0.88, bibW, ang)) * (1.0 - smoothstep(1.30, 1.48, p.y));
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
            for (int si = 0; si < ${Pn}; si++) {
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

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `;return new yi({uniforms:this.uniforms,vertexShader:n,fragmentShader:r,defines:i})}applyPalette(t,e=[]){const i=(c,h)=>{this.uniforms[c].value.set(h)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const n=Array.isArray(e)?e.slice(0,Pn):[],r=this.uniforms.uSpotPos.value,a=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new It;this.uniforms.uSpotCount.value=n.length;for(let c=0;c<n.length;c++){const h=n[c],u=h.part==="head"?0:h.part==="body"?1:h.part==="leftArm"?2:3;u===0?r[c].set(h.x,-h.y,Math.max(.06,h.rx/55),Math.max(.06,h.ry/45)):u===1?r[c].set(h.x,-h.y,Math.max(.06,h.rx/65),Math.max(.06,h.ry/65)):r[c].set(Math.max(.08,Math.min(.92,h.x)),h.y||0,Math.max(.06,h.rx/95),Math.max(.06,h.ry/30));try{l.set(h.color||"#3c3634")}catch{l.set("#3c3634")}a[c].set(l.r,l.g,l.b,h.opacity??.85),o[c].set(u,-(h.rotation||0),0,0)}}}const au={black:{top:"#27282c",side:"#141519",ink:"#f1f1f3",plate:"#35363b",shell:"#a5a8b0",base:"#737781",bezel:"#b2b5bd"},white:{top:"#f7f7f5",side:"#c2c5c8",ink:"#2b3036",plate:"#9a9ea4",shell:"#d5d8da",base:"#a7adb1",bezel:"#e0e2e3"}},Wc="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",eo="M3 9h4l5-4v14l-5-4H3Z",Hc={f1:Wc,f2:Wc,f3:"M2 4h12v8H2ZM16 5h6v6h-6ZM8 14h13v7H8Z",f4:"M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm-1 5 6 6",f5:"M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM6 11v1a6 6 0 0 0 12 0v-1m-6 7v4m-4 0h8",f6:"M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z",f7:"M11 6 3 12l8 6Zm10 0-8 6 8 6Z",f8:"M4 5v14l9-7ZM16 5v14m4-14v14",f9:"M3 6v12l8-6Zm10 0v12l8-6Z",f10:eo+"M16 9l6 6m0-6-6 6",f11:eo+"M16 9q3 3 0 6",f12:eo+"M15 9q3 3 0 6m3-9q6 6 0 12",fn:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-10 10 0 20 10-10 0-20Z"},Vc=new Map,Yc={control:"⌃",option:"⌥",command:"⌘"},Xc={grave:"~",1:"!",2:"@",3:"#",4:"$",5:"%",6:"^",7:"&",8:"*",9:"(",0:")",minus:"_",equal:"+",lb:"{",rb:"}",bslash:"|",semi:":",quote:'"',comma:"<",dot:">",slash:"?"};function c1(s,t,e,i,n,r="#f1f1f3"){s.save(),n&&s.rotate(Math.PI),s.strokeStyle=s.fillStyle=r,s.lineCap=s.lineJoin="round",s.textAlign="center",s.textBaseline="middle";const a=Math.min(e/t.uWidth,i/(t.rowSpan??1)),o=(l,c,h)=>{s.font=`500 ${c}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,s.fillText(l,0,h,e*.89)};if(t.id==="touchid")s.lineWidth=a*.055,s.strokeStyle="#696a70",s.beginPath(),s.arc(0,0,a*.32,0,Math.PI*2),s.stroke();else if(Hc[t.id]){const l=a*(t.id==="f1"?.37:.48);let c=Vc.get(t.id);c||(c=new Path2D(Hc[t.id]),Vc.set(t.id,c)),s.save(),s.translate(-l/2,-i*.16-l/2),s.scale(l/24,l/24),s.lineWidth=1.9,s.stroke(c),s.restore(),o(t.label,a*.24,i*.29)}else if(Yc[t.label]||Xc[t.id])o(Yc[t.label]||Xc[t.id],a*.39,-i*.19),o(t.label,a*(t.label.length>1?.23:.34),i*.26);else if(t.label){const l=t.rowSpan===.5?i*.78:a*(t.label.length>1?.32:.54);o(t.label,l,0)}s.restore()}const h1=114.9/160;function u1(s,t){return(t-s)/2}const us=.9,qc=220,d1=800,Zc=450,f1=900,p1=4e3,Kc=1400;function zs(s,t,e){return s<t?t:s>e?e:s}function io(s){if(s.length===0)return;if(s.length===1)return s[0];let t=0,e=0;for(let i=0;i<s.length;i++)t+=s[i].x,e+=s[i].y;return{id:s[0].id,x:t/s.length,y:e/s.length}}function m1(s,t){s.beginPath(),s.arc(0,0,t*.77,0,Math.PI*2),s.lineWidth=t*.39,s.strokeStyle="#fff",s.stroke(),s.lineWidth=t*.22,s.strokeStyle="#1555bd",s.stroke(),s.beginPath(),s.arc(0,0,t*.24,0,Math.PI*2),s.fillStyle="#103878",s.fill(),s.lineWidth=t*.12,s.strokeStyle="#fff",s.stroke()}class g1{enabled=!1;points=[];clickPoint;clickedAt=-1/0;lastNativePoint;lastNativeAt=-1/0;fallbackPoint;fallbackAt=-1/0;wheelOffsetY=0;lastWheelAt=-1/0;setEnabled(t){this.enabled!==t&&(this.enabled=t,this.points=[],this.clickedAt=-1/0,this.clickPoint=void 0,this.lastNativePoint=void 0,this.lastNativeAt=-1/0,this.fallbackPoint=void 0,this.fallbackAt=-1/0,this.wheelOffsetY=0,this.lastWheelAt=-1/0)}setContacts(t,e=performance.now()){this.points=t;const i=io(t);i&&(this.lastNativePoint=i,this.lastNativeAt=e,this.wheelOffsetY=0)}onPointerMove(t,e,i=performance.now()){this.enabled&&(this.fallbackPoint={id:-1,x:zs(t,.06,.94),y:zs(e,.06,.94)},this.fallbackAt=i,this.wheelOffsetY=0)}onScroll(t,e=performance.now()){if(!this.enabled||!Number.isFinite(t)||t===0||this.points.length>0||e-this.lastNativeAt<Zc)return;const i=Math.max(0,e-this.lastWheelAt),n=i<Kc?this.wheelOffsetY*Math.exp(-i/260):0,r=Math.tanh(t/24)*.14;this.wheelOffsetY=zs(n+r,-.36,.36),this.lastWheelAt=e,this.fallbackPoint||(this.fallbackPoint={id:-1,x:.5,y:.5})}press(t,e=performance.now()){this.clickPoint=t??io(this.points)??this.getTarget(e),this.clickedAt=e}get pressed(){return performance.now()-this.clickedAt<qc}clickMark(t=performance.now()){const e=(t-this.clickedAt)/d1;if(!(!this.enabled||!this.clickPoint||e<0||e>=1))return{point:this.clickPoint,scale:1+.32*e,opacity:Math.min(1,(1-e)*3)}}getTarget(t=performance.now()){const e=io(this.points);if(e)return e;if(t-this.clickedAt<qc&&this.clickPoint&&this.clickedAt>=this.lastNativeAt)return this.clickPoint;const i=t-this.lastNativeAt;if(this.lastNativePoint&&i<Zc)return this.lastNativePoint;const n=t-this.lastWheelAt,r=n<Kc,a=t-this.fallbackAt<p1;if(this.fallbackPoint&&(a||r)){const o=r?this.wheelOffsetY*Math.exp(-Math.max(0,n)/260):0;return{id:-1,x:zs(this.fallbackPoint.x,.06,.94),y:zs(this.fallbackPoint.y+o,.08,.92)}}if(this.lastNativePoint&&i<f1)return this.lastNativePoint}get target(){return this.getTarget()}}function no(s,t,e,i){return{x:((s?.x??.5)-.5)*e*1,y:((s?.y??.5)-.5)*i*1}}const v1=319,Gr=s=>[...s].map(t=>[t.toLowerCase(),t,t.charCodeAt(0)]),b1={command:"⌘",option:"⌥",control:"⌃","caps lock":"⇪"};function ds(s,t){let e=0;return t.map(([i,n,r,a=1])=>{const o={id:i,label:n,bubble:b1[n]??(n||"Space"),row:s,uStart:e,uWidth:a,vkCodes:Array.isArray(r)?r:[r]};return e+=a,o})}const x1=Array.from({length:12},(s,t)=>{const e=[177,179,176,173,174,175],i=[112+t];return i.push(t<6?320+t:e[t-6]),[`f${t+1}`,`F${t+1}`,i,13.5/13]}),S1={id:"macbook",totalUnits:15,totalRows:6,keys:[...ds(0,[["esc","esc",27,1.5],...x1,["touchid","Touch ID",[],13.5/13]]),...ds(1,[["grave","`",192],...Gr("1234567890"),["minus","-",189],["equal","=",187],["bs","⌫",8,2]]),...ds(2,[["tab","tab",9,1.5],...Gr("QWERTYUIOP"),["lb","[",219],["rb","]",221],["bslash","\\",220,1.5]]),...ds(3,[["caps","caps lock",20,1.75],...Gr("ASDFGHJKL"),["semi",";",186],["quote","'",222],["enter","↩︎",[13,269],2.25]]),...ds(4,[["lshift","⇧",[160,16],2.25],...Gr("ZXCVBNM"),["comma",",",188],["dot",".",190],["slash","/",191],["rshift","⇧",161,2.75]]),...ds(5,[["fn","fn",v1],["lctrl","control",[162,17,163]],["loption","option",[164,18]],["lcommand","command",91,1.25],["space","",32,5.5],["rcommand","command",92,1.25],["roption","option",165],["left","←",37]]),{id:"up",label:"↑",bubble:"↑",row:5,rowSpan:.5,uStart:13,uWidth:1,vkCodes:[38]},{id:"down",label:"↓",bubble:"↓",row:5,rowY:5.5,rowSpan:.5,uStart:13,uWidth:1,vkCodes:[40]},{id:"right",label:"→",bubble:"→",row:5,uStart:14,uWidth:1,vkCodes:[39]}]},Ml=269,_l=typeof navigator<"u"&&/Mac/i.test(navigator.platform||navigator.userAgent),y1=[{id:"lctrl",label:"Ctrl",bubble:"Ctrl",row:4,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17]},{id:"lwin",label:"Win",bubble:"Win",row:4,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[91,92]},{id:"lalt",label:"Alt",bubble:"Alt",row:4,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"space",label:"␣",bubble:"␣",row:4,uStart:3.75,uWidth:6.25,vkCodes:[32]},{id:"ralt",label:"Alt",bubble:"Alt",row:4,uStart:10,uWidth:1,accent:"mod",vkCodes:[165,163]}],M1=[{id:"lctrl",label:"⌃",bubble:"⌃",row:4,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17,163]},{id:"lalt",label:"⌥",bubble:"⌥",row:4,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"lwin",label:"⌘",bubble:"⌘",row:4,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[91]},{id:"space",label:"␣",bubble:"␣",row:4,uStart:3.75,uWidth:5.25,vkCodes:[32]},{id:"rwin",label:"⌘",bubble:"⌘",row:4,uStart:9,uWidth:1,accent:"mod",vkCodes:[92]},{id:"ralt",label:"⌥",bubble:"⌥",row:4,uStart:10,uWidth:1,accent:"mod",vkCodes:[165]}],tl=[{id:"esc",label:"ESC",bubble:"Esc",row:0,uStart:0,uWidth:1,accent:"mod",vkCodes:[27,192]},{id:"1",label:"1",bubble:"1",row:0,uStart:1,uWidth:1,vkCodes:[49,97,112]},{id:"2",label:"2",bubble:"2",row:0,uStart:2,uWidth:1,vkCodes:[50,98,113]},{id:"3",label:"3",bubble:"3",row:0,uStart:3,uWidth:1,vkCodes:[51,99,114]},{id:"4",label:"4",bubble:"4",row:0,uStart:4,uWidth:1,vkCodes:[52,100,115]},{id:"5",label:"5",bubble:"5",row:0,uStart:5,uWidth:1,vkCodes:[53,101,116]},{id:"6",label:"6",bubble:"6",row:0,uStart:6,uWidth:1,vkCodes:[54,102,117]},{id:"7",label:"7",bubble:"7",row:0,uStart:7,uWidth:1,vkCodes:[55,103,118]},{id:"8",label:"8",bubble:"8",row:0,uStart:8,uWidth:1,vkCodes:[56,104,119]},{id:"9",label:"9",bubble:"9",row:0,uStart:9,uWidth:1,vkCodes:[57,105,120]},{id:"0",label:"0",bubble:"0",row:0,uStart:10,uWidth:1,vkCodes:[48,96,121]},{id:"minus",label:"-",bubble:"-",row:0,uStart:11,uWidth:1,vkCodes:[189,109,122]},{id:"equal",label:"=",bubble:"=",row:0,uStart:12,uWidth:1,vkCodes:[187,107,123]},{id:"bs",label:"⌫",bubble:"⌫",row:0,uStart:13,uWidth:2,accent:"mod",vkCodes:[8,46]},{id:"tab",label:"↹",bubble:"Tab",row:1,uStart:0,uWidth:1.5,accent:"mod",vkCodes:[9]},{id:"q",label:"Q",bubble:"Q",row:1,uStart:1.5,uWidth:1,vkCodes:[81]},{id:"w",label:"W",bubble:"W",row:1,uStart:2.5,uWidth:1,accent:"orange",vkCodes:[87]},{id:"e",label:"E",bubble:"E",row:1,uStart:3.5,uWidth:1,vkCodes:[69]},{id:"r",label:"R",bubble:"R",row:1,uStart:4.5,uWidth:1,vkCodes:[82]},{id:"t",label:"T",bubble:"T",row:1,uStart:5.5,uWidth:1,vkCodes:[84]},{id:"y",label:"Y",bubble:"Y",row:1,uStart:6.5,uWidth:1,vkCodes:[89]},{id:"u",label:"U",bubble:"U",row:1,uStart:7.5,uWidth:1,vkCodes:[85]},{id:"i",label:"I",bubble:"I",row:1,uStart:8.5,uWidth:1,vkCodes:[73]},{id:"o",label:"O",bubble:"O",row:1,uStart:9.5,uWidth:1,vkCodes:[79]},{id:"p",label:"P",bubble:"P",row:1,uStart:10.5,uWidth:1,vkCodes:[80]},{id:"lb",label:"[",bubble:"[",row:1,uStart:11.5,uWidth:1,vkCodes:[219]},{id:"rb",label:"]",bubble:"]",row:1,uStart:12.5,uWidth:1,vkCodes:[221]},{id:"bslash",label:"\\",bubble:"\\",row:1,uStart:13.5,uWidth:1.5,accent:"mod",vkCodes:[220,45,36]},{id:"caps",label:"⇪",bubble:"Caps",row:2,uStart:0,uWidth:1.75,accent:"mod",vkCodes:[20]},{id:"a",label:"A",bubble:"A",row:2,uStart:1.75,uWidth:1,accent:"orange",vkCodes:[65]},{id:"s",label:"S",bubble:"S",row:2,uStart:2.75,uWidth:1,accent:"orange",vkCodes:[83]},{id:"d",label:"D",bubble:"D",row:2,uStart:3.75,uWidth:1,accent:"orange",vkCodes:[68]},{id:"f",label:"F",bubble:"F",row:2,uStart:4.75,uWidth:1,vkCodes:[70]},{id:"g",label:"G",bubble:"G",row:2,uStart:5.75,uWidth:1,vkCodes:[71]},{id:"h",label:"H",bubble:"H",row:2,uStart:6.75,uWidth:1,vkCodes:[72]},{id:"j",label:"J",bubble:"J",row:2,uStart:7.75,uWidth:1,vkCodes:[74]},{id:"k",label:"K",bubble:"K",row:2,uStart:8.75,uWidth:1,vkCodes:[75]},{id:"l",label:"L",bubble:"L",row:2,uStart:9.75,uWidth:1,vkCodes:[76]},{id:"semi",label:";",bubble:";",row:2,uStart:10.75,uWidth:1,vkCodes:[186]},{id:"quote",label:"'",bubble:"'",row:2,uStart:11.75,uWidth:1,vkCodes:[222]},{id:"enter",label:"↵",bubble:"↵",row:2,uStart:12.75,uWidth:2.25,accent:"orange",vkCodes:[13,Ml]},{id:"lshift",label:"⇧",bubble:"⇧",row:3,uStart:0,uWidth:2.25,accent:"mod",vkCodes:[160,16]},{id:"z",label:"Z",bubble:"Z",row:3,uStart:2.25,uWidth:1,vkCodes:[90]},{id:"x",label:"X",bubble:"X",row:3,uStart:3.25,uWidth:1,vkCodes:[88]},{id:"c",label:"C",bubble:"C",row:3,uStart:4.25,uWidth:1,vkCodes:[67]},{id:"v",label:"V",bubble:"V",row:3,uStart:5.25,uWidth:1,vkCodes:[86]},{id:"b",label:"B",bubble:"B",row:3,uStart:6.25,uWidth:1,vkCodes:[66]},{id:"n",label:"N",bubble:"N",row:3,uStart:7.25,uWidth:1,vkCodes:[78]},{id:"m",label:"M",bubble:"M",row:3,uStart:8.25,uWidth:1,vkCodes:[77]},{id:"comma",label:",",bubble:",",row:3,uStart:9.25,uWidth:1,vkCodes:[188]},{id:"dot",label:".",bubble:".",row:3,uStart:10.25,uWidth:1,vkCodes:[190,110]},{id:"slash",label:"/",bubble:"/",row:3,uStart:11.25,uWidth:1,vkCodes:[191,111]},{id:"rshift",label:"⇧",bubble:"⇧",row:3,uStart:12.25,uWidth:2.75,accent:"mod",vkCodes:[161]},..._l?M1:y1,{id:"left",label:"←",bubble:"←",row:4,uStart:11,uWidth:1,accent:"mod",vkCodes:[37,35]},{id:"down",label:"↓",bubble:"↓",row:4,uStart:12,uWidth:1,accent:"mod",vkCodes:[40,34]},{id:"up",label:"↑",bubble:"↑",row:4,uStart:13,uWidth:1,accent:"mod",vkCodes:[38,33]},{id:"right",label:"→",bubble:"→",row:4,uStart:14,uWidth:1,accent:"mod",vkCodes:[39]}],Ai=15.35,Ke=18.7,_1=[{id:"lctrl",label:"Ctrl",bubble:"Ctrl",row:5,rowY:5.25,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17]},{id:"lwin",label:"Win",bubble:"Win",row:5,rowY:5.25,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[91]},{id:"lalt",label:"Alt",bubble:"Alt",row:5,rowY:5.25,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"space",label:"␣",bubble:"␣",row:5,rowY:5.25,uStart:3.75,uWidth:6.25,vkCodes:[32]},{id:"ralt",label:"Alt",bubble:"Alt",row:5,rowY:5.25,uStart:10,uWidth:1.25,accent:"mod",vkCodes:[165]},{id:"rwin",label:"Win",bubble:"Win",row:5,rowY:5.25,uStart:11.25,uWidth:1.25,accent:"mod",vkCodes:[92]},{id:"menu",label:"▤",bubble:"Menu",row:5,rowY:5.25,uStart:12.5,uWidth:1.25,accent:"mod",vkCodes:[93]},{id:"rctrl",label:"Ctrl",bubble:"Ctrl",row:5,rowY:5.25,uStart:13.75,uWidth:1.25,accent:"mod",vkCodes:[163]}],w1=[{id:"lctrl",label:"⌃",bubble:"⌃",row:5,rowY:5.25,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17]},{id:"lalt",label:"⌥",bubble:"⌥",row:5,rowY:5.25,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"lwin",label:"⌘",bubble:"⌘",row:5,rowY:5.25,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[91]},{id:"space",label:"␣",bubble:"␣",row:5,rowY:5.25,uStart:3.75,uWidth:6.25,vkCodes:[32]},{id:"rwin",label:"⌘",bubble:"⌘",row:5,rowY:5.25,uStart:10,uWidth:1.25,accent:"mod",vkCodes:[92]},{id:"ralt",label:"⌥",bubble:"⌥",row:5,rowY:5.25,uStart:11.25,uWidth:1.25,accent:"mod",vkCodes:[165]},{id:"menu",label:"▤",bubble:"Menu",row:5,rowY:5.25,uStart:12.5,uWidth:1.25,accent:"mod",vkCodes:[93]},{id:"rctrl",label:"⌃",bubble:"⌃",row:5,rowY:5.25,uStart:13.75,uWidth:1.25,accent:"mod",vkCodes:[163]}],T1=[{id:"esc",label:"Esc",bubble:"Esc",row:0,rowY:0,uStart:0,uWidth:1,accent:"mod",vkCodes:[27]},{id:"f1",label:"F1",bubble:"F1",row:0,rowY:0,uStart:2,uWidth:1,vkCodes:[112]},{id:"f2",label:"F2",bubble:"F2",row:0,rowY:0,uStart:3,uWidth:1,vkCodes:[113]},{id:"f3",label:"F3",bubble:"F3",row:0,rowY:0,uStart:4,uWidth:1,vkCodes:[114]},{id:"f4",label:"F4",bubble:"F4",row:0,rowY:0,uStart:5,uWidth:1,vkCodes:[115]},{id:"f5",label:"F5",bubble:"F5",row:0,rowY:0,uStart:6.5,uWidth:1,accent:"mod",vkCodes:[116]},{id:"f6",label:"F6",bubble:"F6",row:0,rowY:0,uStart:7.5,uWidth:1,accent:"mod",vkCodes:[117]},{id:"f7",label:"F7",bubble:"F7",row:0,rowY:0,uStart:8.5,uWidth:1,accent:"mod",vkCodes:[118]},{id:"f8",label:"F8",bubble:"F8",row:0,rowY:0,uStart:9.5,uWidth:1,accent:"mod",vkCodes:[119]},{id:"f9",label:"F9",bubble:"F9",row:0,rowY:0,uStart:11,uWidth:1,vkCodes:[120]},{id:"f10",label:"F10",bubble:"F10",row:0,rowY:0,uStart:12,uWidth:1,vkCodes:[121]},{id:"f11",label:"F11",bubble:"F11",row:0,rowY:0,uStart:13,uWidth:1,vkCodes:[122]},{id:"f12",label:"F12",bubble:"F12",row:0,rowY:0,uStart:14,uWidth:1,vkCodes:[123]},{id:"prt",label:"Prt",bubble:"PrtSc",row:0,rowY:0,uStart:Ai,uWidth:1,accent:"mod",vkCodes:[44]},{id:"scr",label:"Scr",bubble:"ScrLk",row:0,rowY:0,uStart:Ai+1,uWidth:1,accent:"mod",vkCodes:[145]},{id:"pau",label:"Pau",bubble:"Pause",row:0,rowY:0,uStart:Ai+2,uWidth:1,accent:"mod",vkCodes:[19]},{id:"m_mute",label:"M1",bubble:"Mute",row:0,rowY:0,uStart:Ke,uWidth:1,accent:"mod",vkCodes:[173]},{id:"m_vdown",label:"M2",bubble:"Vol-",row:0,rowY:0,uStart:Ke+1,uWidth:1,accent:"mod",vkCodes:[174]},{id:"m_vup",label:"M3",bubble:"Vol+",row:0,rowY:0,uStart:Ke+2,uWidth:1,accent:"mod",vkCodes:[175]},{id:"m_calc",label:"M4",bubble:"Calc",row:0,rowY:0,uStart:Ke+3,uWidth:1,accent:"mod",vkCodes:[183,179]},{id:"grave",label:"`",bubble:"`",row:1,rowY:1.25,uStart:0,uWidth:1,vkCodes:[192]},{id:"1",label:"1",bubble:"1",row:1,rowY:1.25,uStart:1,uWidth:1,vkCodes:[49]},{id:"2",label:"2",bubble:"2",row:1,rowY:1.25,uStart:2,uWidth:1,vkCodes:[50]},{id:"3",label:"3",bubble:"3",row:1,rowY:1.25,uStart:3,uWidth:1,vkCodes:[51]},{id:"4",label:"4",bubble:"4",row:1,rowY:1.25,uStart:4,uWidth:1,vkCodes:[52]},{id:"5",label:"5",bubble:"5",row:1,rowY:1.25,uStart:5,uWidth:1,vkCodes:[53]},{id:"6",label:"6",bubble:"6",row:1,rowY:1.25,uStart:6,uWidth:1,vkCodes:[54]},{id:"7",label:"7",bubble:"7",row:1,rowY:1.25,uStart:7,uWidth:1,vkCodes:[55]},{id:"8",label:"8",bubble:"8",row:1,rowY:1.25,uStart:8,uWidth:1,vkCodes:[56]},{id:"9",label:"9",bubble:"9",row:1,rowY:1.25,uStart:9,uWidth:1,vkCodes:[57]},{id:"0",label:"0",bubble:"0",row:1,rowY:1.25,uStart:10,uWidth:1,vkCodes:[48]},{id:"minus",label:"-",bubble:"-",row:1,rowY:1.25,uStart:11,uWidth:1,vkCodes:[189]},{id:"equal",label:"=",bubble:"=",row:1,rowY:1.25,uStart:12,uWidth:1,vkCodes:[187]},{id:"bs",label:"⌫",bubble:"⌫",row:1,rowY:1.25,uStart:13,uWidth:2,accent:"mod",vkCodes:[8]},{id:"ins",label:"Ins",bubble:"Ins",row:1,rowY:1.25,uStart:Ai,uWidth:1,accent:"mod",vkCodes:[45]},{id:"home",label:"Hm",bubble:"Home",row:1,rowY:1.25,uStart:Ai+1,uWidth:1,accent:"mod",vkCodes:[36]},{id:"pgup",label:"PU",bubble:"PgUp",row:1,rowY:1.25,uStart:Ai+2,uWidth:1,accent:"mod",vkCodes:[33]},{id:"numlk",label:"Num",bubble:"Num",row:1,rowY:1.25,uStart:Ke,uWidth:1,accent:"mod",vkCodes:[144]},{id:"np_div",label:"/",bubble:"Num/",row:1,rowY:1.25,uStart:Ke+1,uWidth:1,accent:"mod",vkCodes:[111]},{id:"np_mul",label:"*",bubble:"Num*",row:1,rowY:1.25,uStart:Ke+2,uWidth:1,accent:"mod",vkCodes:[106]},{id:"np_sub",label:"-",bubble:"Num-",row:1,rowY:1.25,uStart:Ke+3,uWidth:1,accent:"mod",vkCodes:[109]},{id:"tab",label:"↹",bubble:"Tab",row:2,rowY:2.25,uStart:0,uWidth:1.5,accent:"mod",vkCodes:[9]},{id:"q",label:"Q",bubble:"Q",row:2,rowY:2.25,uStart:1.5,uWidth:1,vkCodes:[81]},{id:"w",label:"W",bubble:"W",row:2,rowY:2.25,uStart:2.5,uWidth:1,accent:"orange",vkCodes:[87]},{id:"e",label:"E",bubble:"E",row:2,rowY:2.25,uStart:3.5,uWidth:1,vkCodes:[69]},{id:"r",label:"R",bubble:"R",row:2,rowY:2.25,uStart:4.5,uWidth:1,vkCodes:[82]},{id:"t",label:"T",bubble:"T",row:2,rowY:2.25,uStart:5.5,uWidth:1,vkCodes:[84]},{id:"y",label:"Y",bubble:"Y",row:2,rowY:2.25,uStart:6.5,uWidth:1,vkCodes:[89]},{id:"u",label:"U",bubble:"U",row:2,rowY:2.25,uStart:7.5,uWidth:1,vkCodes:[85]},{id:"i",label:"I",bubble:"I",row:2,rowY:2.25,uStart:8.5,uWidth:1,vkCodes:[73]},{id:"o",label:"O",bubble:"O",row:2,rowY:2.25,uStart:9.5,uWidth:1,vkCodes:[79]},{id:"p",label:"P",bubble:"P",row:2,rowY:2.25,uStart:10.5,uWidth:1,vkCodes:[80]},{id:"lb",label:"[",bubble:"[",row:2,rowY:2.25,uStart:11.5,uWidth:1,vkCodes:[219]},{id:"rb",label:"]",bubble:"]",row:2,rowY:2.25,uStart:12.5,uWidth:1,vkCodes:[221]},{id:"bslash",label:"\\",bubble:"\\",row:2,rowY:2.25,uStart:13.5,uWidth:1.5,accent:"mod",vkCodes:[220]},{id:"del",label:"Del",bubble:"Del",row:2,rowY:2.25,uStart:Ai,uWidth:1,accent:"mod",vkCodes:[46]},{id:"end",label:"End",bubble:"End",row:2,rowY:2.25,uStart:Ai+1,uWidth:1,accent:"mod",vkCodes:[35]},{id:"pgdn",label:"PD",bubble:"PgDn",row:2,rowY:2.25,uStart:Ai+2,uWidth:1,accent:"mod",vkCodes:[34]},{id:"np_7",label:"7",bubble:"Num7",row:2,rowY:2.25,uStart:Ke,uWidth:1,vkCodes:[103]},{id:"np_8",label:"8",bubble:"Num8",row:2,rowY:2.25,uStart:Ke+1,uWidth:1,vkCodes:[104]},{id:"np_9",label:"9",bubble:"Num9",row:2,rowY:2.25,uStart:Ke+2,uWidth:1,vkCodes:[105]},{id:"np_add",label:"+",bubble:"Num+",row:2,rowY:2.25,rowSpan:2,uStart:Ke+3,uWidth:1,accent:"mod",vkCodes:[107]},{id:"caps",label:"⇪",bubble:"Caps",row:3,rowY:3.25,uStart:0,uWidth:1.75,accent:"mod",vkCodes:[20]},{id:"a",label:"A",bubble:"A",row:3,rowY:3.25,uStart:1.75,uWidth:1,accent:"orange",vkCodes:[65]},{id:"s",label:"S",bubble:"S",row:3,rowY:3.25,uStart:2.75,uWidth:1,accent:"orange",vkCodes:[83]},{id:"d",label:"D",bubble:"D",row:3,rowY:3.25,uStart:3.75,uWidth:1,accent:"orange",vkCodes:[68]},{id:"f",label:"F",bubble:"F",row:3,rowY:3.25,uStart:4.75,uWidth:1,vkCodes:[70]},{id:"g",label:"G",bubble:"G",row:3,rowY:3.25,uStart:5.75,uWidth:1,vkCodes:[71]},{id:"h",label:"H",bubble:"H",row:3,rowY:3.25,uStart:6.75,uWidth:1,vkCodes:[72]},{id:"j",label:"J",bubble:"J",row:3,rowY:3.25,uStart:7.75,uWidth:1,vkCodes:[74]},{id:"k",label:"K",bubble:"K",row:3,rowY:3.25,uStart:8.75,uWidth:1,vkCodes:[75]},{id:"l",label:"L",bubble:"L",row:3,rowY:3.25,uStart:9.75,uWidth:1,vkCodes:[76]},{id:"semi",label:";",bubble:";",row:3,rowY:3.25,uStart:10.75,uWidth:1,vkCodes:[186]},{id:"quote",label:"'",bubble:"'",row:3,rowY:3.25,uStart:11.75,uWidth:1,vkCodes:[222]},{id:"enter",label:"↵",bubble:"↵",row:3,rowY:3.25,uStart:12.75,uWidth:2.25,accent:"orange",vkCodes:[13]},{id:"np_4",label:"4",bubble:"Num4",row:3,rowY:3.25,uStart:Ke,uWidth:1,vkCodes:[100]},{id:"np_5",label:"5",bubble:"Num5",row:3,rowY:3.25,uStart:Ke+1,uWidth:1,vkCodes:[101]},{id:"np_6",label:"6",bubble:"Num6",row:3,rowY:3.25,uStart:Ke+2,uWidth:1,vkCodes:[102]},{id:"lshift",label:"⇧",bubble:"⇧",row:4,rowY:4.25,uStart:0,uWidth:2.25,accent:"mod",vkCodes:[160,16]},{id:"z",label:"Z",bubble:"Z",row:4,rowY:4.25,uStart:2.25,uWidth:1,vkCodes:[90]},{id:"x",label:"X",bubble:"X",row:4,rowY:4.25,uStart:3.25,uWidth:1,vkCodes:[88]},{id:"c",label:"C",bubble:"C",row:4,rowY:4.25,uStart:4.25,uWidth:1,vkCodes:[67]},{id:"v",label:"V",bubble:"V",row:4,rowY:4.25,uStart:5.25,uWidth:1,vkCodes:[86]},{id:"b",label:"B",bubble:"B",row:4,rowY:4.25,uStart:6.25,uWidth:1,vkCodes:[66]},{id:"n",label:"N",bubble:"N",row:4,rowY:4.25,uStart:7.25,uWidth:1,vkCodes:[78]},{id:"m",label:"M",bubble:"M",row:4,rowY:4.25,uStart:8.25,uWidth:1,vkCodes:[77]},{id:"comma",label:",",bubble:",",row:4,rowY:4.25,uStart:9.25,uWidth:1,vkCodes:[188]},{id:"dot",label:".",bubble:".",row:4,rowY:4.25,uStart:10.25,uWidth:1,vkCodes:[190]},{id:"slash",label:"/",bubble:"/",row:4,rowY:4.25,uStart:11.25,uWidth:1,vkCodes:[191]},{id:"rshift",label:"⇧",bubble:"⇧",row:4,rowY:4.25,uStart:12.25,uWidth:2.75,accent:"mod",vkCodes:[161]},{id:"up",label:"↑",bubble:"↑",row:4,rowY:4.25,uStart:Ai+1,uWidth:1,accent:"mod",vkCodes:[38]},{id:"np_1",label:"1",bubble:"Num1",row:4,rowY:4.25,uStart:Ke,uWidth:1,vkCodes:[97]},{id:"np_2",label:"2",bubble:"Num2",row:4,rowY:4.25,uStart:Ke+1,uWidth:1,vkCodes:[98]},{id:"np_3",label:"3",bubble:"Num3",row:4,rowY:4.25,uStart:Ke+2,uWidth:1,vkCodes:[99]},{id:"np_ent",label:"↵",bubble:"Num↵",row:4,rowY:4.25,rowSpan:2,uStart:Ke+3,uWidth:1,accent:"mod",vkCodes:[Ml]},..._l?w1:_1,{id:"left",label:"←",bubble:"←",row:5,rowY:5.25,uStart:Ai,uWidth:1,accent:"mod",vkCodes:[37]},{id:"down",label:"↓",bubble:"↓",row:5,rowY:5.25,uStart:Ai+1,uWidth:1,accent:"mod",vkCodes:[40]},{id:"right",label:"→",bubble:"→",row:5,rowY:5.25,uStart:Ai+2,uWidth:1,accent:"mod",vkCodes:[39]},{id:"np_0",label:"0",bubble:"Num0",row:5,rowY:5.25,uStart:Ke,uWidth:2,vkCodes:[96]},{id:"np_dot",label:".",bubble:"Num.",row:5,rowY:5.25,uStart:Ke+2,uWidth:1,vkCodes:[110]}],Je=15.5,A1=[{id:"lctrl",label:"Ctrl",bubble:"Ctrl",row:5,rowY:5.25,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17]},{id:"lwin",label:"Win",bubble:"Win",row:5,rowY:5.25,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[91]},{id:"lalt",label:"Alt",bubble:"Alt",row:5,rowY:5.25,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"space",label:"␣",bubble:"␣",row:5,rowY:5.25,uStart:3.75,uWidth:6.25,vkCodes:[32]},{id:"ralt",label:"Alt",bubble:"Alt",row:5,rowY:5.25,uStart:10,uWidth:1,accent:"mod",vkCodes:[165]},{id:"fn",label:"Fn",bubble:"Fn",row:5,rowY:5.25,uStart:11,uWidth:1,accent:"mod",vkCodes:[92,93]},{id:"rctrl",label:"Ctrl",bubble:"Ctrl",row:5,rowY:5.25,uStart:12,uWidth:1,accent:"mod",vkCodes:[163]}],C1=[{id:"lctrl",label:"⌃",bubble:"⌃",row:5,rowY:5.25,uStart:0,uWidth:1.25,accent:"mod",vkCodes:[162,17]},{id:"lalt",label:"⌥",bubble:"⌥",row:5,rowY:5.25,uStart:1.25,uWidth:1.25,accent:"mod",vkCodes:[164,18]},{id:"lwin",label:"⌘",bubble:"⌘",row:5,rowY:5.25,uStart:2.5,uWidth:1.25,accent:"mod",vkCodes:[91]},{id:"space",label:"␣",bubble:"␣",row:5,rowY:5.25,uStart:3.75,uWidth:6.25,vkCodes:[32]},{id:"rwin",label:"⌘",bubble:"⌘",row:5,rowY:5.25,uStart:10,uWidth:1,accent:"mod",vkCodes:[92,93]},{id:"ralt",label:"⌥",bubble:"⌥",row:5,rowY:5.25,uStart:11,uWidth:1,accent:"mod",vkCodes:[165]},{id:"rctrl",label:"⌃",bubble:"⌃",row:5,rowY:5.25,uStart:12,uWidth:1,accent:"mod",vkCodes:[163]}],E1=[{id:"esc",label:"Esc",bubble:"Esc",row:0,rowY:0,uStart:0,uWidth:1,accent:"mod",vkCodes:[27]},{id:"f1",label:"F1",bubble:"F1",row:0,rowY:0,uStart:2,uWidth:1,vkCodes:[112]},{id:"f2",label:"F2",bubble:"F2",row:0,rowY:0,uStart:3,uWidth:1,vkCodes:[113]},{id:"f3",label:"F3",bubble:"F3",row:0,rowY:0,uStart:4,uWidth:1,vkCodes:[114]},{id:"f4",label:"F4",bubble:"F4",row:0,rowY:0,uStart:5,uWidth:1,vkCodes:[115]},{id:"f5",label:"F5",bubble:"F5",row:0,rowY:0,uStart:6.5,uWidth:1,accent:"mod",vkCodes:[116]},{id:"f6",label:"F6",bubble:"F6",row:0,rowY:0,uStart:7.5,uWidth:1,accent:"mod",vkCodes:[117]},{id:"f7",label:"F7",bubble:"F7",row:0,rowY:0,uStart:8.5,uWidth:1,accent:"mod",vkCodes:[118]},{id:"f8",label:"F8",bubble:"F8",row:0,rowY:0,uStart:9.5,uWidth:1,accent:"mod",vkCodes:[119]},{id:"f9",label:"F9",bubble:"F9",row:0,rowY:0,uStart:11,uWidth:1,vkCodes:[120]},{id:"f10",label:"F10",bubble:"F10",row:0,rowY:0,uStart:12,uWidth:1,vkCodes:[121]},{id:"f11",label:"F11",bubble:"F11",row:0,rowY:0,uStart:13,uWidth:1,vkCodes:[122]},{id:"f12",label:"F12",bubble:"F12",row:0,rowY:0,uStart:14,uWidth:1,vkCodes:[123]},{id:"ins",label:"Ins",bubble:"Ins",row:0,rowY:0,uStart:Je,uWidth:1,accent:"mod",vkCodes:[45]},{id:"del",label:"Del",bubble:"Del",row:0,rowY:0,uStart:Je+1,uWidth:1,accent:"mod",vkCodes:[46]},{id:"pgup",label:"PU",bubble:"PgUp",row:0,rowY:0,uStart:Je+2,uWidth:1,accent:"mod",vkCodes:[33]},{id:"pgdn",label:"PD",bubble:"PgDn",row:0,rowY:0,uStart:Je+3,uWidth:1,accent:"mod",vkCodes:[34]},{id:"grave",label:"`",bubble:"`",row:1,rowY:1.25,uStart:0,uWidth:1,vkCodes:[192]},{id:"1",label:"1",bubble:"1",row:1,rowY:1.25,uStart:1,uWidth:1,vkCodes:[49]},{id:"2",label:"2",bubble:"2",row:1,rowY:1.25,uStart:2,uWidth:1,vkCodes:[50]},{id:"3",label:"3",bubble:"3",row:1,rowY:1.25,uStart:3,uWidth:1,vkCodes:[51]},{id:"4",label:"4",bubble:"4",row:1,rowY:1.25,uStart:4,uWidth:1,vkCodes:[52]},{id:"5",label:"5",bubble:"5",row:1,rowY:1.25,uStart:5,uWidth:1,vkCodes:[53]},{id:"6",label:"6",bubble:"6",row:1,rowY:1.25,uStart:6,uWidth:1,vkCodes:[54]},{id:"7",label:"7",bubble:"7",row:1,rowY:1.25,uStart:7,uWidth:1,vkCodes:[55]},{id:"8",label:"8",bubble:"8",row:1,rowY:1.25,uStart:8,uWidth:1,vkCodes:[56]},{id:"9",label:"9",bubble:"9",row:1,rowY:1.25,uStart:9,uWidth:1,vkCodes:[57]},{id:"0",label:"0",bubble:"0",row:1,rowY:1.25,uStart:10,uWidth:1,vkCodes:[48]},{id:"minus",label:"-",bubble:"-",row:1,rowY:1.25,uStart:11,uWidth:1,vkCodes:[189]},{id:"equal",label:"=",bubble:"=",row:1,rowY:1.25,uStart:12,uWidth:1,vkCodes:[187]},{id:"bs",label:"⌫",bubble:"⌫",row:1,rowY:1.25,uStart:13,uWidth:2,accent:"mod",vkCodes:[8]},{id:"numlk",label:"Num",bubble:"Num",row:1,rowY:1.25,uStart:Je,uWidth:1,accent:"mod",vkCodes:[144]},{id:"np_div",label:"/",bubble:"Num/",row:1,rowY:1.25,uStart:Je+1,uWidth:1,accent:"mod",vkCodes:[111]},{id:"np_mul",label:"*",bubble:"Num*",row:1,rowY:1.25,uStart:Je+2,uWidth:1,accent:"mod",vkCodes:[106]},{id:"np_sub",label:"-",bubble:"Num-",row:1,rowY:1.25,uStart:Je+3,uWidth:1,accent:"mod",vkCodes:[109]},{id:"tab",label:"↹",bubble:"Tab",row:2,rowY:2.25,uStart:0,uWidth:1.5,accent:"mod",vkCodes:[9]},{id:"q",label:"Q",bubble:"Q",row:2,rowY:2.25,uStart:1.5,uWidth:1,vkCodes:[81]},{id:"w",label:"W",bubble:"W",row:2,rowY:2.25,uStart:2.5,uWidth:1,accent:"orange",vkCodes:[87]},{id:"e",label:"E",bubble:"E",row:2,rowY:2.25,uStart:3.5,uWidth:1,vkCodes:[69]},{id:"r",label:"R",bubble:"R",row:2,rowY:2.25,uStart:4.5,uWidth:1,vkCodes:[82]},{id:"t",label:"T",bubble:"T",row:2,rowY:2.25,uStart:5.5,uWidth:1,vkCodes:[84]},{id:"y",label:"Y",bubble:"Y",row:2,rowY:2.25,uStart:6.5,uWidth:1,vkCodes:[89]},{id:"u",label:"U",bubble:"U",row:2,rowY:2.25,uStart:7.5,uWidth:1,vkCodes:[85]},{id:"i",label:"I",bubble:"I",row:2,rowY:2.25,uStart:8.5,uWidth:1,vkCodes:[73]},{id:"o",label:"O",bubble:"O",row:2,rowY:2.25,uStart:9.5,uWidth:1,vkCodes:[79]},{id:"p",label:"P",bubble:"P",row:2,rowY:2.25,uStart:10.5,uWidth:1,vkCodes:[80]},{id:"lb",label:"[",bubble:"[",row:2,rowY:2.25,uStart:11.5,uWidth:1,vkCodes:[219]},{id:"rb",label:"]",bubble:"]",row:2,rowY:2.25,uStart:12.5,uWidth:1,vkCodes:[221]},{id:"bslash",label:"\\",bubble:"\\",row:2,rowY:2.25,uStart:13.5,uWidth:1.5,accent:"mod",vkCodes:[220]},{id:"np_7",label:"7",bubble:"Num7",row:2,rowY:2.25,uStart:Je,uWidth:1,vkCodes:[103,36]},{id:"np_8",label:"8",bubble:"Num8",row:2,rowY:2.25,uStart:Je+1,uWidth:1,vkCodes:[104]},{id:"np_9",label:"9",bubble:"Num9",row:2,rowY:2.25,uStart:Je+2,uWidth:1,vkCodes:[105]},{id:"np_add",label:"+",bubble:"Num+",row:2,rowY:2.25,rowSpan:2,uStart:Je+3,uWidth:1,accent:"mod",vkCodes:[107]},{id:"caps",label:"⇪",bubble:"Caps",row:3,rowY:3.25,uStart:0,uWidth:1.75,accent:"mod",vkCodes:[20]},{id:"a",label:"A",bubble:"A",row:3,rowY:3.25,uStart:1.75,uWidth:1,accent:"orange",vkCodes:[65]},{id:"s",label:"S",bubble:"S",row:3,rowY:3.25,uStart:2.75,uWidth:1,accent:"orange",vkCodes:[83]},{id:"d",label:"D",bubble:"D",row:3,rowY:3.25,uStart:3.75,uWidth:1,accent:"orange",vkCodes:[68]},{id:"f",label:"F",bubble:"F",row:3,rowY:3.25,uStart:4.75,uWidth:1,vkCodes:[70]},{id:"g",label:"G",bubble:"G",row:3,rowY:3.25,uStart:5.75,uWidth:1,vkCodes:[71]},{id:"h",label:"H",bubble:"H",row:3,rowY:3.25,uStart:6.75,uWidth:1,vkCodes:[72]},{id:"j",label:"J",bubble:"J",row:3,rowY:3.25,uStart:7.75,uWidth:1,vkCodes:[74]},{id:"k",label:"K",bubble:"K",row:3,rowY:3.25,uStart:8.75,uWidth:1,vkCodes:[75]},{id:"l",label:"L",bubble:"L",row:3,rowY:3.25,uStart:9.75,uWidth:1,vkCodes:[76]},{id:"semi",label:";",bubble:";",row:3,rowY:3.25,uStart:10.75,uWidth:1,vkCodes:[186]},{id:"quote",label:"'",bubble:"'",row:3,rowY:3.25,uStart:11.75,uWidth:1,vkCodes:[222]},{id:"enter",label:"↵",bubble:"↵",row:3,rowY:3.25,uStart:12.75,uWidth:2.25,accent:"orange",vkCodes:[13]},{id:"np_4",label:"4",bubble:"Num4",row:3,rowY:3.25,uStart:Je,uWidth:1,vkCodes:[100]},{id:"np_5",label:"5",bubble:"Num5",row:3,rowY:3.25,uStart:Je+1,uWidth:1,vkCodes:[101]},{id:"np_6",label:"6",bubble:"Num6",row:3,rowY:3.25,uStart:Je+2,uWidth:1,vkCodes:[102]},{id:"lshift",label:"⇧",bubble:"⇧",row:4,rowY:4.25,uStart:0,uWidth:2.25,accent:"mod",vkCodes:[160,16]},{id:"z",label:"Z",bubble:"Z",row:4,rowY:4.25,uStart:2.25,uWidth:1,vkCodes:[90]},{id:"x",label:"X",bubble:"X",row:4,rowY:4.25,uStart:3.25,uWidth:1,vkCodes:[88]},{id:"c",label:"C",bubble:"C",row:4,rowY:4.25,uStart:4.25,uWidth:1,vkCodes:[67]},{id:"v",label:"V",bubble:"V",row:4,rowY:4.25,uStart:5.25,uWidth:1,vkCodes:[86]},{id:"b",label:"B",bubble:"B",row:4,rowY:4.25,uStart:6.25,uWidth:1,vkCodes:[66]},{id:"n",label:"N",bubble:"N",row:4,rowY:4.25,uStart:7.25,uWidth:1,vkCodes:[78]},{id:"m",label:"M",bubble:"M",row:4,rowY:4.25,uStart:8.25,uWidth:1,vkCodes:[77]},{id:"comma",label:",",bubble:",",row:4,rowY:4.25,uStart:9.25,uWidth:1,vkCodes:[188]},{id:"dot",label:".",bubble:".",row:4,rowY:4.25,uStart:10.25,uWidth:1,vkCodes:[190]},{id:"slash",label:"/",bubble:"/",row:4,rowY:4.25,uStart:11.25,uWidth:1,vkCodes:[191]},{id:"rshift",label:"⇧",bubble:"⇧",row:4,rowY:4.25,uStart:12.25,uWidth:1.75,accent:"mod",vkCodes:[161]},{id:"up",label:"↑",bubble:"↑",row:4,rowY:4.25,uStart:14.25,uWidth:1,accent:"mod",vkCodes:[38]},{id:"np_1",label:"1",bubble:"Num1",row:4,rowY:4.25,uStart:Je,uWidth:1,vkCodes:[97,35]},{id:"np_2",label:"2",bubble:"Num2",row:4,rowY:4.25,uStart:Je+1,uWidth:1,vkCodes:[98]},{id:"np_3",label:"3",bubble:"Num3",row:4,rowY:4.25,uStart:Je+2,uWidth:1,vkCodes:[99]},{id:"np_ent",label:"↵",bubble:"Num↵",row:4,rowY:4.25,rowSpan:2,uStart:Je+3,uWidth:1,accent:"mod",vkCodes:[Ml]},..._l?C1:A1,{id:"left",label:"←",bubble:"←",row:5,rowY:5.25,uStart:13.25,uWidth:1,accent:"mod",vkCodes:[37]},{id:"down",label:"↓",bubble:"↓",row:5,rowY:5.25,uStart:14.25,uWidth:1,accent:"mod",vkCodes:[40]},{id:"right",label:"→",bubble:"→",row:5,rowY:5.25,uStart:15.25,uWidth:1,accent:"mod",vkCodes:[39]},{id:"np_0",label:"0",bubble:"Num0",row:5,rowY:5.25,uStart:Je+1,uWidth:1,vkCodes:[96]},{id:"np_dot",label:".",bubble:"Num.",row:5,rowY:5.25,uStart:Je+2,uWidth:1,vkCodes:[110]}],el={65:{id:"65",totalUnits:15,totalRows:5,keys:tl},98:{id:"98",totalUnits:19.5,totalRows:6.25,keys:E1},108:{id:"108",totalUnits:22.7,totalRows:6.25,keys:T1},macbook:S1},ou={65:new Map,98:new Map,108:new Map,macbook:new Map};for(const s of["65","98","108","macbook"])for(const t of el[s].keys)for(const e of t.vkCodes)ou[s].set(e,t);function P1(s){return el[s]??el[65]}function R1(s,t="65"){const e=ou[t].get(s);if(e)return e;if(t==="65"&&s>=112&&s<=135){const i=Math.min(12,Math.max(1,s-111));return tl[i]??tl[0]}return null}const Me={A:1,B:2,X:4,Y:8,LB:16,RB:32,UP:64,DOWN:128,LEFT:256,RIGHT:512,START:1024,BACK:2048};class Ye{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*r,this.x+=this.v*r;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class il{x;v=new C;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*r,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*r,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*r,this.x.x+=this.v.x*r,this.x.y+=this.v.y*r,this.x.z+=this.v.z*r;return this.x}}const Zt=(s,t)=>1-Math.exp(-s*t),at=(s,t,e)=>Math.max(t,Math.min(e,s)),gt=(s,t,e)=>s+(t-s)*e,le=(s,t,e)=>{const i=at((e-s)/(t-s),0,1);return i*i*(3-2*i)};function Di(s){let t=0,e=0,i=!1;const n=s.map(({geo:f,matrix:m,color:v})=>{const g=f.clone();m&&g.applyMatrix4(m),g.attributes.normal||g.computeVertexNormals(),v!==void 0&&(i=!0);const p=g.attributes.position,S=g.getIndex();return t+=p.count,e+=S?S.count:p.count,{g,color:v}}),r=new Float32Array(t*3),a=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new It;let h=0,u=0;for(const{g:f,color:m}of n){const v=f.attributes.position,g=f.attributes.normal,p=v.count;for(let M=0;M<p;M++){const x=(h+M)*3;r[x]=v.getX(M),r[x+1]=v.getY(M),r[x+2]=v.getZ(M),a[x]=g.getX(M),a[x+1]=g.getY(M),a[x+2]=g.getZ(M)}if(o){c.set(m??"#ffffff");for(let M=0;M<p;M++){const x=(h+M)*3;o[x]=c.r,o[x+1]=c.g,o[x+2]=c.b}}const S=f.getIndex();if(S)for(let M=0;M<S.count;M++)l[u++]=S.getX(M)+h;else for(let M=0;M<p;M++)l[u++]=h+M;h+=p,f.dispose()}const d=new Ze;return d.setAttribute("position",new si(r,3)),d.setAttribute("normal",new si(a,3)),o&&d.setAttribute("color",new si(o,3)),d.setIndex(new si(l,1)),d}class mn{mesh;n;m;pts;cosTable;sinTable;T=new C;N=new C;B=new C;tmp=new C;constructor(t,e,i,n=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const r=new Ze,a=(t+1)*e;r.setAttribute("position",new si(new Float32Array(a*3),3)),r.setAttribute("normal",new si(new Float32Array(a*3),3)),r.setAttribute("along",new si(Float32Array.from({length:a},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const h=l*e+c,u=l*e+(c+1)%e,d=h+e,f=u+e;o.push(h,u,d,u,f,d)}r.setIndex(o),this.mesh=new dt(r,i),this.mesh.renderOrder=n,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new C)}update(t,e,i=0){const{n,m:r,pts:a,cosTable:o,sinTable:l,T:c,N:h,B:u,tmp:d}=this;for(let g=0;g<=n;g++)t(g/n,a[g]);const f=this.mesh.geometry.attributes.position.array,m=this.mesh.geometry.attributes.normal.array,v=typeof i=="function";for(let g=0;g<=n;g++){c.subVectors(a[Math.min(n,g+1)],a[Math.max(0,g-1)]).normalize(),g===0?(d.set(0,1,0),Math.abs(c.dot(d))>.9&&d.set(1,0,0),h.crossVectors(c,d).normalize()):(u.crossVectors(h,c),h.crossVectors(c,u).normalize()),u.crossVectors(c,h).normalize();const p=g/n,S=v?i(p):i,M=Math.max(8e-4,e(p)+S),x=a[g].x,w=a[g].y,_=a[g].z,b=h.x,y=h.y,I=h.z,P=u.x,L=u.y,N=u.z;for(let U=0;U<r;U++){const D=o[U],B=l[U],W=D*M,z=B*M,J=(g*r+U)*3;f[J]=x+b*W+P*z,f[J+1]=w+y*W+L*z,f[J+2]=_+I*W+N*z,m[J]=b*D+P*B,m[J+1]=y*D+L*B,m[J+2]=I*D+N*B}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}const bs=new Map,Ui=new Map;function D1(s,t,e,i){const n=`${s}|${e?1:0}|${i?1:0}`,r=bs.get(n);if(r)return r;for(const[y,I]of bs)y!==n&&(I.tex.dispose(),bs.delete(y));const a=[],o=new Set;for(const y of t){const I=y.accent==="orange"?"orange":y.accent==="mod"?"mod":"base",P=y.id==="space"?"":y.id==="esc"?"Esc":y.label,L=s==="macbook"?y.id:`${P}|${I}`;o.has(L)||(o.add(L),a.push({key:L,label:P,accent:I,spec:y}))}const l=a.filter(y=>y.accent!=="orange"),c=a.filter(y=>y.accent==="orange"),h=s==="macbook"?128:96,u=l.length<=56?8:12,d=Math.ceil(l.length/u),f=Math.ceil(c.length/u),m=Math.max(1,d+f),v=u*h,g=m*h,p=document.createElement("canvas");p.width=v,p.height=g;const S=p.getContext("2d");S.fillStyle="#f9f8f3",S.fillRect(0,0,v,g);const M=new Map,x=7.5,w=(y,I,P)=>{const L=I*h,N=P*h;S.fillStyle=y.accent==="orange"?"#f59b2e":y.accent==="mod"?"#e6e4db":"#f9f8f3",S.fillRect(L,N,h,h);const U=S.createLinearGradient(0,N+x,0,N+h-x);if(U.addColorStop(0,"rgba(255,255,255,0.28)"),U.addColorStop(1,"rgba(0,0,0,0.08)"),S.fillStyle=U,S.fillRect(L,N,h,h),s==="macbook"){const J=au[i?"white":"black"];S.fillStyle=J.top,S.fillRect(L,N,h,h),S.save(),S.translate(L+h/2,N+h/2);const H=h-x*2,G=y.spec.uWidth/(y.spec.rowSpan??1);S.scale(1/G,1),c1(S,y.spec,H*G,H,e,J.ink),S.restore()}else if(y.label){S.save(),S.translate(L+h*.5,N+h*.5),e&&S.rotate(Math.PI);const J=y.label.length,H=J>=4?22:J===3?26:J===2?32:39;S.font=`700 ${H}px "Segoe UI", system-ui, sans-serif`,S.fillStyle=y.accent==="orange"?"#ffffff":"#2b2d34",S.textAlign="center",S.textBaseline="middle",S.fillText(y.label,0,1.5),S.restore()}const D=(L+x)/v,B=(h-x*2)/v,W=1-(N+h-x)/g,z=(h-x*2)/g;M.set(y.key,[D,W,B,z])};for(let y=0;y<l.length;y++)w(l[y],y%u,Math.floor(y/u));if(c.length>0){S.fillStyle="#f59b2e",S.fillRect(0,d*h,v,f*h);for(let y=0;y<c.length;y++)w(c[y],y%u,d+Math.floor(y/u))}const _=new ri(p);_.generateMipmaps=s==="macbook",_.minFilter=_.generateMipmaps?vn:oi,_.generateMipmaps&&(_.anisotropy=4),_.magFilter=oi,_.colorSpace=Le,_.needsUpdate=!0;const b={tex:_,rects:M};return bs.set(n,b),b}function L1(){const s=new bi,t=.12;s.moveTo(-.5+t,-.5),s.lineTo(.5-t,-.5),s.quadraticCurveTo(.5,-.5,.5,-.5+t),s.lineTo(.5,.5-t),s.quadraticCurveTo(.5,.5,.5-t,.5),s.lineTo(-.5+t,.5),s.quadraticCurveTo(-.5,.5,-.5,.5-t),s.lineTo(-.5,-.5+t),s.quadraticCurveTo(-.5,-.5,-.5+t,-.5);const e=new Mn(s,{depth:1,bevelEnabled:!1,curveSegments:4}),i=e.groups[1];e.setDrawRange(i.start,i.count),e.rotateX(-Math.PI/2);const n=new Ji(s,4),r=n.attributes.uv;for(let a=0;a<r.count;a++)r.setXY(a,r.getX(a)+.5,r.getY(a)+.5);return n.rotateX(-Math.PI/2),n.translate(0,1,0),{side:e,top:n}}function I1(){for(const s of bs.values())s.tex.dispose();bs.clear();for(const s of Ui.values())s.dispose();Ui.clear()}function k1(){const s=Ui.get("shadow:desk");if(s)return s;const t=document.createElement("canvas");t.width=256,t.height=256;const e=t.getContext("2d"),i=e.createRadialGradient(128,128,22,128,128,122);i.addColorStop(0,"rgba(0, 0, 0, 0.44)"),i.addColorStop(.55,"rgba(0, 0, 0, 0.20)"),i.addColorStop(1,"rgba(0, 0, 0, 0)"),e.fillStyle=i,e.fillRect(0,0,256,256);const n=new ri(t);return n.colorSpace=Le,Ui.set("shadow:desk",n),n}function N1(){const s=Ui.get("privacy:shield");if(s)return s;const t=document.createElement("canvas");t.width=512,t.height=160;const e=t.getContext("2d");e.fillStyle="rgba(15, 20, 32, 0.88)",e.fillRect(0,0,512,160),e.strokeStyle="rgba(244, 114, 182, 0.65)",e.lineWidth=6,e.strokeRect(6,6,500,148),e.font='bold 34px "Segoe UI", "PingFang SC", sans-serif',e.fillStyle="#fbcfe8",e.textAlign="center",e.textBaseline="middle",e.fillText("🔒 密码防偷窥 · 已隐藏按键",256,80);const i=new ri(t);return i.colorSpace=Le,Ui.set("privacy:shield",i),i}function Wr(s,t){const e=`mouse:${s}:1`,i=Ui.get(e);if(i)return i;const n=document.createElement("canvas");n.width=64,n.height=64;const r=n.getContext("2d");r.save(),r.translate(32,32),r.rotate(Math.PI),r.font='800 36px "Segoe UI", system-ui, sans-serif',r.fillStyle="rgba(42, 46, 56, 0.56)",r.textAlign="center",r.textBaseline="middle",r.fillText(s,0,2),r.restore();const a=new ri(n);return a.colorSpace=Le,Ui.set(e,a),a}function Gi(s,t,e,i,n){const r=new bi,a=-s/2,o=-t/2;r.moveTo(a+i,o),r.lineTo(a+s-i,o),r.quadraticCurveTo(a+s,o,a+s,o+i),r.lineTo(a+s,o+t-i),r.quadraticCurveTo(a+s,o+t,a+s-i,o+t),r.lineTo(a+i,o+t),r.quadraticCurveTo(a,o+t,a,o+t-i),r.lineTo(a,o+i),r.quadraticCurveTo(a,o,a+i,o);const l=new Mn(r,{depth:e,bevelEnabled:!1,curveSegments:6});return l.rotateX(Math.PI/2),l.translate(0,n+e,0),l}function Jc(s=1,t=1){const e=r=>r*s,i=r=>r*t,n=new bi;return n.moveTo(0,i(-.295)),n.bezierCurveTo(e(.16),i(-.295),e(.28),i(-.335),e(.42),i(-.305)),n.bezierCurveTo(e(.55),i(-.275),e(.61),i(-.14),e(.64),i(.04)),n.bezierCurveTo(e(.675),i(.22),e(.66),i(.41),e(.535),i(.45)),n.bezierCurveTo(e(.43),i(.48),e(.35),i(.39),e(.295),i(.255)),n.bezierCurveTo(e(.24),i(.165),e(.145),i(.155),0,i(.155)),n.bezierCurveTo(e(-.145),i(.155),e(-.24),i(.165),e(-.295),i(.255)),n.bezierCurveTo(e(-.35),i(.39),e(-.43),i(.48),e(-.535),i(.45)),n.bezierCurveTo(e(-.66),i(.41),e(-.675),i(.22),e(-.64),i(.04)),n.bezierCurveTo(e(-.61),i(-.14),e(-.55),i(-.275),e(-.42),i(-.305)),n.bezierCurveTo(e(-.28),i(-.335),e(-.16),i(-.295),0,i(-.295)),n}function U1(s,t,e){const i=`gp:btn:${s}`,n=Ui.get(i);if(n)return n;const r=document.createElement("canvas");r.width=64,r.height=64;const a=r.getContext("2d");a.fillStyle=t,a.fillRect(0,0,64,64);const o=a.createRadialGradient(24,20,4,32,32,34);o.addColorStop(0,"rgba(255,255,255,0.34)"),o.addColorStop(1,"rgba(0,0,0,0.12)"),a.fillStyle=o,a.fillRect(0,0,64,64),a.font='900 38px "Segoe UI", system-ui, sans-serif',a.fillStyle=e,a.textAlign="center",a.textBaseline="middle",a.fillText(s,32,34);const l=new ri(r);return l.colorSpace=Le,Ui.set(i,l),l}function $c(s,t,e,i,n,r){const a=Math.min(r,i/2,n/2);s.beginPath(),s.moveTo(t+a,e),s.arcTo(t+i,e,t+i,e+n,a),s.arcTo(t+i,e+n,t,e+n,a),s.arcTo(t,e+n,t,e,a),s.arcTo(t,e,t+i,e,a),s.closePath()}function F1(s){const t=new bi,e=n=>s*n;s>0?(t.moveTo(e(.145),-.296),t.bezierCurveTo(e(.24),-.324,e(.36),-.326,e(.475),-.285),t.quadraticCurveTo(e(.505),-.272,e(.495),-.242),t.bezierCurveTo(e(.37),-.268,e(.24),-.266,e(.15),-.252),t.quadraticCurveTo(e(.125),-.256,e(.145),-.296)):(t.moveTo(e(.145),-.296),t.quadraticCurveTo(e(.125),-.256,e(.15),-.252),t.bezierCurveTo(e(.24),-.266,e(.37),-.268,e(.495),-.242),t.quadraticCurveTo(e(.505),-.272,e(.475),-.285),t.bezierCurveTo(e(.36),-.326,e(.24),-.324,e(.145),-.296));const i=new Mn(t,{depth:.044,bevelEnabled:!0,bevelThickness:.011,bevelSize:.01,bevelSegments:3,curveSegments:14});return i.rotateX(Math.PI/2),i}function O1(s){const t=new bi,e=n=>s*n;s>0?(t.moveTo(e(.225),-.295),t.bezierCurveTo(e(.28),-.312,e(.39),-.31,e(.445),-.282),t.bezierCurveTo(e(.455),-.352,e(.425),-.415,e(.335),-.418),t.bezierCurveTo(e(.25),-.415,e(.215),-.358,e(.225),-.295)):(t.moveTo(e(.225),-.295),t.bezierCurveTo(e(.215),-.358,e(.25),-.415,e(.335),-.418),t.bezierCurveTo(e(.425),-.415,e(.455),-.352,e(.445),-.282),t.bezierCurveTo(e(.39),-.31,e(.28),-.312,e(.225),-.295));const i=new Mn(t,{depth:.056,bevelEnabled:!0,bevelThickness:.012,bevelSize:.01,bevelSegments:3,curveSegments:14});return i.rotateX(Math.PI/2),i.translate(0,0,.31),i}function Qc(s,t){const e=`gp:shpill:${s}`,i=Ui.get(e);if(i)return i;const n=document.createElement("canvas");n.width=160,n.height=76;const r=n.getContext("2d");r.clearRect(0,0,160,76);const a=t?"#ff6b2b":"#22d3ee",o=t?"#7c2d12":"#0c4a6e",l=t?"#ffedd5":"#e0f2fe",c=t?"#ffffff":"#082f49";$c(r,8,8,144,60,26),r.fillStyle=o,r.fill(),$c(r,13,13,134,50,22),r.fillStyle=a,r.fill();const h=r.createLinearGradient(0,13,0,63);h.addColorStop(0,"rgba(255,255,255,0.34)"),h.addColorStop(.55,"rgba(255,255,255,0.0)"),h.addColorStop(1,"rgba(0,0,0,0.16)"),r.fillStyle=h,r.fill(),r.lineWidth=2.5,r.strokeStyle=l,r.stroke(),r.font='900 36px "Segoe UI", system-ui, sans-serif',r.fillStyle=c,r.textAlign="center",r.textBaseline="middle",r.fillText(s,80,t?35:39);const u=new ri(n);return u.colorSpace=Le,Ui.set(e,u),u}function B1(s){return new yi({uniforms:{uAtlas:{value:s}},vertexShader:`
      attribute vec4 aUvRect;
      attribute vec3 aTint;
      varying vec2 vAtlasUv;
      varying vec3 vTint;
      void main() {
        vAtlasUv = aUvRect.xy + uv * aUvRect.zw;
        vTint = aTint;
        vec4 mvPosition = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform sampler2D uAtlas;
      varying vec2 vAtlasUv;
      varying vec3 vTint;
      void main() {
        vec4 texel = texture2D(uAtlas, vAtlasUv);
        gl_FragColor = vec4(texel.rgb * vTint, 1.0);
        #include <colorspace_fragment>
      }
    `})}class z1{boardGroup=new me;mouseGroup=new me;deskGroup=new me;capSideGeo;capTopBaseGeo;capSideMat=new Ot({color:"#ffffff"});chassisMat=new Ot({vertexColors:!0});kbShadowMat;shadowTex=k1();sideColorBase=new It("#dad7cd");sideColorMod=new It("#c4c0b4");sideColorOrange=new It("#c4741a");whiteColor=new It("#ffffff");keys=new Map;keysByIndex=[];activeKeys=new Set;sideInstanced=null;topInstanced=null;topTintAttr=null;topTintArray=null;boardDisposables=[];layoutId="65";orientation="cat";whiteKeyboard=!1;macSideColor=new It;pad=new g1;padGroup=new me;padWidth=.75;padDepth=this.padWidth*h1;padHome=new C;clickMarker;padDots=new $r(new ze(.023,.023,.003,24),new Ot({color:"#217982"}),16);dotMatrix=new we;hitColor=new It("#d4f044");rightBtnColor=new It("#ff7b3b");boardH=.115;capH=.056;boardWidth=2.4;tmpPos=new C;tmpScale=new C;tmpQuat=new ki;tmpMat=new we;tmpCol=new It;hitInvMat=new we;hitLocalRay=new gl;hitPlane=new Ki(new C(0,1,0),0);hitPt=new C;mouseShape=new me;mouseBodyMat;leftBtnMat;rightBtnMat;wheelMat;mouseLabelLMat;mouseLabelRMat;mouseHome=new C(-1.32,.015,1.04);mouseOffset=new C;mouseTarget=new C;mouseFollow=new il(new C,5.5,.78);leftPress=0;rightPress=0;wheelGlow=0;lastDeskHopY=Number.NaN;tabletActive=!1;tabletGroup=new me;tabletHome=new C(-1.26,.015,1.04);stylusGroup=new me;tabletLedMat;stylusRingMat;tabletPadCanvas;tabletPadCtx;tabletPadTex;tabletPadDirty=!0;tabletClock=0;tabletWasDrawing=!1;tabletIdleBlend=0;tabletPenTarget=new C(.055,0,0);tabletPenPos=new C(.055,0,0);tabletPenFollow=new il(new C(.055,0,0),7.2,.8);tabletStrokes=[];tabletPadCenterX=.055;tabletPadW=.4;tabletPadD=.36;tabletThickness=.032;gamepadActive=!1;gamepadGroup=new me;gamepadBody=new me;gamepadRig=new me;gamepadHome=new C(0,.015,1.08);gpLeftStick=new me;gpRightStick=new me;gpLeftStickCapMat=new Ot({color:"#4d566b"});gpRightStickCapMat=new Ot({color:"#4d566b"});gpHomeLedMat=new Ot({color:"#d4f044"});gpShoulderL;gpShoulderR;gpDpadMeshes;gpFaceBtns=[];gpBackBtn;gpStartBtn;gpTarget={lx:0,ly:0,rx:0,ry:0,lt:0,rt:0,buttons:0};gpSmLx=0;gpSmLy=0;gpSmRx=0;gpSmRy=0;gpSmLt=0;gpSmRt=0;gpBtnAnim=new Float32Array(12);gpClock=0;gpBounce=0;gpTapL=0;gpTapR=0;gpPrevButtons=0;gpPrevLtActive=!1;gpPrevRtActive=!1;gpBaseDark=new It("#282d3a");gpBumperDark=new It("#343c4e");gpBumperActive=new It("#22d3ee");gpTriggerDark=new It("#202634");gpTriggerActive=new It("#ff6b2b");gpStickRimIdle=new It("#4d566b");privacyPlate=null;privacyMat;constructor(t){this.capSideGeo=new ze(Math.SQRT1_2*.8,Math.SQRT1_2,1,4,1,!0),this.capSideGeo.rotateY(Math.PI/4),this.capSideGeo.translate(0,.5,0),this.capTopBaseGeo=new Ge(.8,.8),this.capTopBaseGeo.rotateX(-Math.PI/2),this.capTopBaseGeo.translate(0,1,0),this.kbShadowMat=new Ot({map:this.shadowTex,transparent:!0,depthWrite:!1,opacity:.72}),this.privacyMat=new Ot({map:N1(),transparent:!0,opacity:0,depthTest:!1}),this.boardGroup.position.set(.24,.015,1.08),this.boardGroup.rotation.set(.06,-.042,0),this.deskGroup.add(this.boardGroup),this.mouseGroup.position.copy(this.mouseHome),this.mouseShape.rotation.y=-.1,this.mouseGroup.add(this.mouseShape);const e=.165,i=.098,n=.228,r=new ni(1,28,16,0,Math.PI*2,0,Math.PI/2),a=r.attributes.position,o=[],l=new It("#f7f7f2"),c=new It("#cbc8be"),h=new It;for(let K=0;K<a.count;K++){const yt=a.getX(K),Bt=a.getY(K),lt=a.getZ(K);a.setXYZ(K,yt*(1-.07*lt),Bt*(1-.12*lt),lt),h.copy(c).lerp(l,le(.08,.76,Bt)),o.push(h.r,h.g,h.b)}r.setAttribute("color",new ye(o,3));const u=new dt(new Ge(e*3.1,n*2.8),new Ot({map:this.shadowTex,transparent:!0,depthWrite:!1,opacity:.78}));u.rotation.x=-Math.PI/2,u.position.set(0,.002,.012);const d=new dt(new ze(e*.96,e*.92,.018,24),new Ot({color:"#b7b5ac"}));d.scale.set(1,1,n/e),d.position.y=.008,this.mouseBodyMat=new Ot({vertexColors:!0,color:"#ffffff"});const f=new dt(r,this.mouseBodyMat);f.scale.set(e,i,n),f.position.y=.012;const m=(K,yt)=>.012+i*(1-.12*yt/n)*Math.sqrt(Math.max(0,1-(K/(e*(1-.07*yt/n)))**2-(yt/n)**2)),v=new Ot({color:"#8e9099",depthTest:!0}),g=new mn(12,4,v,6);g.update((K,yt)=>{const Bt=gt(-.01,n*.95,K);yt.set(0,m(0,Bt)+.003,Bt)},()=>.0038);const p=new mn(14,4,v,6);p.update((K,yt)=>{const Bt=gt(-e*.94,e*.94,K),lt=-.01+.012*Math.cos(Math.PI*(K-.5));yt.set(Bt,m(Bt,lt)+.003,lt)},()=>.0036);const S=Di([{geo:g.mesh.geometry},{geo:p.mesh.geometry}]);g.mesh.geometry.dispose(),p.mesh.geometry.dispose();const M=new dt(S,v);M.renderOrder=6,this.wheelMat=new Ot({color:"#555966",depthTest:!0});const x=new dt(new ni(1,14,8),this.wheelMat);x.scale.set(.016,.013,.036),x.position.set(0,m(0,n*.44)+.005,n*.44),x.renderOrder=7;const w=K=>{const yt=new Ge(1,1,8,8),Bt=yt.attributes.position;for(let lt=0;lt<Bt.count;lt++){const te=Bt.getX(lt)+.5,Ie=(1-(Bt.getY(lt)+.5))*(Math.PI*.46),li=.08+te*.85,Mi=K*Math.max(.01,Math.cos(Ie)*li*e*.92),rn=Math.max(.004,Math.sin(Ie)*li*n*.92);Bt.setXYZ(lt,Mi,m(Mi,rn)+.004,rn)}return yt.computeVertexNormals(),yt};this.leftBtnMat=new Ot({color:"#d4f044",transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,side:Hi});const _=new dt(w(1),this.leftBtnMat);_.renderOrder=5,_.visible=!1,this.rightBtnMat=new Ot({color:"#ff7b3b",transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,side:Hi});const b=new dt(w(-1),this.rightBtnMat);b.renderOrder=5,b.visible=!1,this.mouseLabelLMat=new Ot({map:Wr("L"),transparent:!0,depthTest:!0,depthWrite:!1}),this.mouseLabelRMat=new Ot({map:Wr("R"),transparent:!0,depthTest:!0,depthWrite:!1});const y=new Ge(.068,.068);y.rotateX(-Math.PI/2);const I=new dt(y,this.mouseLabelLMat);I.position.set(e*.42,m(e*.42,n*.48)+.009,n*.48),I.renderOrder=8;const P=new dt(y,this.mouseLabelRMat);P.position.set(-e*.42,m(-e*.42,n*.48)+.009,n*.48),P.renderOrder=8,this.mouseShape.add(u,d,f,_,b,M,x,I,P),this.mouseShape.userData.leftBtn=_,this.mouseShape.userData.rightBtn=b;const L=this.padWidth,N=this.padDepth,U=Gi(L,N,.036,.055,0),D=U.getAttribute("position");for(let K=0;K<D.count;K++)D.getY(K)<.001&&D.setY(K,.017*(D.getZ(K)/N+.5));const B=Gi(L-.012,N-.012,.006,.051,.036),W=B.getAttribute("position"),z=new Float32Array(W.count*3),J=new It("#fdfdfb"),H=new It("#e5e9ec"),G=new It;for(let K=0;K<W.count;K++){const yt=.5+.28*(W.getZ(K)/N)+.55*(W.getX(K)/L);G.copy(J).lerp(H,yt).toArray(z,K*3)}B.setAttribute("color",new si(z,3));const Z=document.createElement("canvas");Z.width=Z.height=96;const Mt=Z.getContext("2d");Mt.translate(48,48),m1(Mt,46);const et=new ri(Z);et.colorSpace=Le,this.clickMarker=new dt(new Ge(1,1),new Ot({map:et,transparent:!0,depthTest:!1,depthWrite:!1})),this.clickMarker.rotation.x=-Math.PI/2,this.clickMarker.visible=!1,this.clickMarker.renderOrder=150,this.padGroup.add(new dt(U,new Ot({color:"#aeb5bb"})),new dt(B,new Ot({vertexColors:!0})),this.padDots,this.clickMarker),this.padDots.count=0,this.padDots.frustumCulled=!1,this.padGroup.visible=!1,this.mouseGroup.add(this.padGroup),this.deskGroup.add(this.mouseGroup),this.tabletGroup.position.copy(this.tabletHome),this.tabletGroup.rotation.set(.055,.04,0),this.tabletGroup.visible=!1;const Y=.56,ot=.44,pt=this.tabletThickness,vt=new dt(new Ge(Y*1.32,ot*1.36),new Ot({map:this.shadowTex,transparent:!0,depthWrite:!1,opacity:.72}));vt.rotation.x=-Math.PI/2,vt.position.set(0,.002,.015);const ft=Gi(Y,ot,pt*.82,.036,0),kt=Gi(Y-.012,ot-.012,pt*.24,.03,pt*.76),Se=Gi(this.tabletPadW,this.tabletPadD,.005,.016,pt-.002);Se.translate(this.tabletPadCenterX,0,0);const Gt=[{geo:ft,color:"#1b1d24"},{geo:kt,color:"#292d38"},{geo:Se,color:"#353a48"}],ee=[-.105,-.032,.041,.114];for(const K of ee){const yt=Gi(.062,.05,.008,.01,pt);yt.translate(-.214,0,K),Gt.push({geo:yt,color:"#4d5466"})}const he=Di(Gt);for(const K of Gt)K.geo.dispose();const rt=new dt(he,new Ot({vertexColors:!0}));this.tabletLedMat=new Ot({color:"#4a5264"});const Tt=new dt(new Qi(.036,.006,.012),this.tabletLedMat);Tt.position.set(-.214,pt+.004,-.174),this.tabletPadCanvas=document.createElement("canvas"),this.tabletPadCanvas.width=256,this.tabletPadCanvas.height=224,this.tabletPadCtx=this.tabletPadCanvas.getContext("2d"),this.tabletPadTex=new ri(this.tabletPadCanvas),this.tabletPadTex.colorSpace=Le,this.redrawTabletPadCanvas();const St=new Ge(this.tabletPadW-.016,this.tabletPadD-.016);St.rotateX(-Math.PI/2);const Ft=new dt(St,new Ot({map:this.tabletPadTex,transparent:!0,depthWrite:!1,depthTest:!0}));Ft.position.set(this.tabletPadCenterX,pt+.0055,0),Ft.renderOrder=6;const Et=new dt(new ze(.004,.0015,.018,10),new Ot({color:"#f3f5f8"}));Et.position.y=.009;const Jt=new dt(new ze(.019,.004,.068,14),new Ot({color:"#171920"}));Jt.position.y=.052,this.stylusRingMat=new Ot({color:"#d4f044"});const Rt=new dt(new ze(.0205,.0195,.018,14),this.stylusRingMat);Rt.position.y=.095;const $t=new dt(new ze(.022,.0205,.115,14),new Ot({color:"#1f232c"}));$t.position.y=.162;const ce=new dt(new Qi(.009,.064,.013),new Ot({color:"#6b7388"}));ce.position.set(.019,.168,.004);const oe=new dt(new ze(.022,.023,.255,14),new Ot({color:"#586075"}));oe.position.y=.346;const F=new dt(new ni(.022,14,10),new Ot({color:"#a5b0c7"}));F.position.y=.474,this.stylusGroup.add(Et,Jt,Rt,$t,ce,oe,F),this.stylusGroup.position.set(this.tabletPadCenterX,pt+.024,0),this.stylusGroup.rotation.set(.22,0,-.34),this.tabletGroup.add(vt,rt,Tt,Ft,this.stylusGroup),this.deskGroup.add(this.tabletGroup),this.gamepadGroup.position.copy(this.gamepadHome),this.gamepadGroup.visible=!1;const Ae=new dt(new Ge(2.24,1.52),new Ot({map:this.shadowTex,transparent:!0,depthWrite:!1,opacity:.72}));Ae.rotation.x=-Math.PI/2,Ae.position.set(0,.002,.04),this.gamepadGroup.add(Ae),this.gamepadBody.position.set(0,.015,0),this.gamepadBody.rotation.set(.12,0,0),this.gamepadBody.scale.setScalar(1.3),this.gamepadRig.rotation.y=Math.PI,this.gamepadBody.add(this.gamepadRig),this.gamepadGroup.add(this.gamepadBody);const Yt=.145,Ce=new Mn(Jc(1,1),{depth:.092,bevelEnabled:!0,bevelThickness:.022,bevelSize:.02,bevelSegments:3,curveSegments:16});Ce.rotateX(Math.PI/2),Ce.translate(0,.118,0);const _t=new Mn(Jc(.94,.94),{depth:.022,bevelEnabled:!0,bevelThickness:.012,bevelSize:.011,bevelSegments:2,curveSegments:16});_t.rotateX(Math.PI/2),_t.translate(0,Yt-.012,0);const Re=new ua(.056,.22,6,12);Re.rotateX(Math.PI/2),Re.rotateY(-.24),Re.scale(.85,.55,1),Re.translate(-.555,Yt-.032,.22);const Xt=new ua(.056,.22,6,12);Xt.rotateX(Math.PI/2),Xt.rotateY(.24),Xt.scale(.85,.55,1),Xt.translate(.555,Yt-.032,.22);const Qt=new ze(.114,.104,.012,22);Qt.translate(-.335,Yt-.002,-.045);const R=new ze(.114,.104,.012,22);R.translate(.165,Yt-.002,.105);const T=new Ni(.116,.01,8,22);T.rotateX(Math.PI/2),T.translate(-.335,Yt+.004,-.045);const V=new Ni(.116,.01,8,22);V.rotateX(Math.PI/2),V.translate(.165,Yt+.004,.105);const ht=new ze(.112,.112,.006,22);ht.translate(-.165,Yt+.001,.105);const st=new Qi(.056,.026,.056);st.translate(-.165,Yt+.014,.105);const wt=new ze(.044,.048,.01,18);wt.translate(0,Yt+.005,-.095);const At=[{geo:Ce,color:"#222631"},{geo:_t,color:"#f3f2eb"},{geo:Re,color:"#2d3240"},{geo:Xt,color:"#2d3240"},{geo:Qt,color:"#1b1f29"},{geo:R,color:"#1b1f29"},{geo:T,color:"#9ba5b8"},{geo:V,color:"#9ba5b8"},{geo:ht,color:"#dad8cf"},{geo:st,color:"#242936"},{geo:wt,color:"#252a36"}],tt=[{bit:Me.A,letter:"A",dx:0,dz:.094,bg:"#22c55e",fg:"#ffffff"},{bit:Me.B,letter:"B",dx:.094,dz:0,bg:"#ef4444",fg:"#ffffff"},{bit:Me.X,letter:"X",dx:-.094,dz:0,bg:"#3b82f6",fg:"#ffffff"},{bit:Me.Y,letter:"Y",dx:0,dz:-.094,bg:"#facc15",fg:"#1e222d"}];for(const K of tt){const yt=new ze(.048,.05,.008,18);yt.translate(.335+K.dx,Yt+.003,-.045+K.dz),At.push({geo:yt,color:"#252a36"})}const it=Di(At);for(const K of At)K.geo.dispose();const Ct=new dt(it,new Ot({vertexColors:!0}));this.gamepadRig.add(Ct);const k=new dt(new ze(.032,.034,.012,18),this.gpHomeLedMat);k.position.set(0,Yt+.009,-.095),this.gamepadRig.add(k);const j=K=>{const yt=new Ot({color:"#282d3a"}),Bt=Gi(.056,.024,.016,.01,0),lt=new dt(Bt,yt),te=Yt+.002;return lt.position.set(K,te,-.088),this.gamepadRig.add(lt),{mesh:lt,mat:yt,baseY:te}};this.gpBackBtn=j(-.112),this.gpStartBtn=j(.112);const $=new dt(new Qi(.11,.022,.018),new Ot({color:"#141822"}));$.position.set(0,Yt-.044,-.312),this.gamepadRig.add($);const ut=(K,yt,Bt)=>{const lt=new Ot({color:"#343c4e"}),te=new me;te.position.set(0,Yt+.002,-.018),te.add(new dt(F1(K),lt));const Ee=new Ot({color:"#58657f"}),Ie=new dt(new Qi(.24,.008,.012),Ee);Ie.position.set(K*.315,-.016,-.314),Ie.rotation.y=-K*.08,te.add(Ie);const li=new Ot({color:"#202634"}),Mi=new me;Mi.position.set(0,Yt-.05,-.315);const rn=new dt(O1(K),li);rn.rotation.x=.24,Mi.add(rn);const Ei=new me;Ei.position.set(K*.335,Yt+.052,-.455),Ei.rotation.set(.42,0,0),Ei.visible=!1;const kn=new Ge(.28,.132);kn.rotateY(Math.PI);const Pi=new Ot({map:Qc(yt,!1),transparent:!0,opacity:0,depthTest:!1,depthWrite:!1}),mi=new dt(kn,Pi);mi.renderOrder=32,Ei.add(mi);const _i=new me;_i.position.set(K*.335,Yt+.015,-.495),_i.rotation.set(.42,0,0),_i.visible=!1;const Nn=new Ge(.3,.144);Nn.rotateY(Math.PI);const an=new Ot({map:Qc(Bt,!0),transparent:!0,opacity:0,depthTest:!1,depthWrite:!1}),Un=new dt(Nn,an);Un.renderOrder=33,_i.add(Un);const on=new Ge(.2,.019);on.rotateY(Math.PI);const di=new dt(on,new Ot({color:"#431407",transparent:!0,opacity:.8,depthTest:!1,depthWrite:!1}));di.position.set(0,-.044,-.002),di.renderOrder=34,_i.add(di);const ln=new Ge(.192,.013);ln.rotateY(Math.PI);const Fi=new dt(ln,new Ot({color:"#fef08a",transparent:!0,opacity:.96,depthTest:!1,depthWrite:!1}));return Fi.position.set(0,-.044,-.003),Fi.renderOrder=35,_i.add(Fi),this.gamepadRig.add(te,Mi,Ei,_i),{side:K,bumperGroup:te,bumperMat:lt,bumperAccentMat:Ee,triggerPivot:Mi,triggerMat:li,bBadgeGroup:Ei,bBadgeMat:Pi,tBadgeGroup:_i,tBadgeMat:an,tGaugeFill:Fi}};this.gpShoulderL=ut(-1,"LB","LT"),this.gpShoulderR=ut(1,"RB","RT");const ct=(K,yt,Bt,lt)=>{K.position.set(Bt,Yt-.008,lt);const te=new dt(new ze(.026,.032,.066,14),new Ot({color:"#1b1f29"}));te.position.y=.034;const Ee=new dt(new ze(.088,.072,.03,20),new Ot({color:"#2b3140"}));Ee.position.y=.072;const Ie=new dt(new Ni(.079,.013,8,22),yt);Ie.rotation.x=Math.PI/2,Ie.position.y=.086;const li=new dt(new ze(.064,.064,.006,18),new Ot({color:"#212633"}));li.position.y=.085,K.add(te,Ee,Ie,li),this.gamepadRig.add(K)};ct(this.gpLeftStick,this.gpLeftStickCapMat,-.335,-.045),ct(this.gpRightStick,this.gpRightStickCapMat,.165,.105);const bt=(K,yt,Bt,lt)=>{const te=new Ot({color:"#282d3a"}),Ee=Gi(Bt,lt,.028,.01,0),Ie=new dt(Ee,te),li=Yt+.002;return Ie.position.set(-.165+K,li,.105+yt),this.gamepadRig.add(Ie),{mesh:Ie,mat:te,baseY:li}};this.gpDpadMeshes={up:bt(0,-.055,.056,.064),down:bt(0,.055,.056,.064),left:bt(-.055,0,.064,.056),right:bt(.055,0,.064,.056)};const qt=new ze(.041,.043,.032,18),ne=new ys(.039,18);ne.rotateX(-Math.PI/2);for(const K of tt){const yt=new me,Bt=Yt+.018;yt.position.set(.335+K.dx,Bt,-.045+K.dz);const lt=new Ot({color:K.bg}),te=new Ot({map:U1(K.letter,K.bg,K.fg),color:"#ffffff"}),Ee=new dt(qt.clone(),lt),Ie=new dt(ne.clone(),te);Ie.position.y=.0165,yt.add(Ee,Ie),this.gamepadRig.add(yt),this.gpFaceBtns.push({bit:K.bit,group:yt,sideMat:lt,topMat:te,baseColor:new It(K.bg),baseY:Bt})}qt.dispose(),ne.dispose(),this.deskGroup.add(this.gamepadGroup),t.add(this.deskGroup),this.rebuildBoard("65","cat")}syncDeskVisibility(){this.boardGroup.visible=!this.gamepadActive,this.mouseGroup.visible=!this.gamepadActive&&!this.tabletActive,this.tabletGroup.visible=!this.gamepadActive&&this.tabletActive,this.gamepadGroup.visible=this.gamepadActive}setGamepadActive(t){const e=!!t;this.gamepadActive!==e&&(this.gamepadActive=e,e||(this.gpTarget={lx:0,ly:0,rx:0,ry:0,lt:0,rt:0,buttons:0}),this.syncDeskVisibility())}setGamepadHome(t,e){this.gamepadHome.set(t,.015,e),this.gamepadGroup.position.copy(this.gamepadHome)}isGamepadActive(){return this.gamepadActive}setGamepadState(t){const e=(Number(t.buttons)||0)&65535,i=e&~this.gpPrevButtons;this.gpPrevButtons=e;const n=at(Number(t.lt)||0,0,1),r=at(Number(t.rt)||0,0,1),a=n>.18,o=r>.18,l=a&&!this.gpPrevLtActive,c=o&&!this.gpPrevRtActive;this.gpPrevLtActive=a,this.gpPrevRtActive=o,((i&(Me.A|Me.B|Me.X|Me.Y|Me.RB))!==0||c)&&(this.gpTapL=1,this.gpBounce=Math.min(1,this.gpBounce+.55)),((i&(Me.UP|Me.DOWN|Me.LEFT|Me.RIGHT|Me.LB))!==0||l)&&(this.gpTapR=1,this.gpBounce=Math.min(1,this.gpBounce+.55)),this.gpTarget.lx=at(Number(t.lx)||0,-1,1),this.gpTarget.ly=at(Number(t.ly)||0,-1,1),this.gpTarget.rx=at(Number(t.rx)||0,-1,1),this.gpTarget.ry=at(Number(t.ry)||0,-1,1),this.gpTarget.lt=n,this.gpTarget.rt=r,this.gpTarget.buttons=e}gamepadLimbTargets(t,e,i){this.deskGroup.updateMatrixWorld(!1),this.gamepadGroup.updateMatrixWorld(!1),this.gamepadBody.updateMatrixWorld(!1),this.gamepadRig.updateMatrixWorld(!1),this.gpLeftStick.updateMatrixWorld(!1),this.gpRightStick.updateMatrixWorld(!1);const n=.145,r=this.gpTarget.buttons,a=Math.hypot(this.gpSmLx,this.gpSmLy)>.05,o=Math.hypot(this.gpSmRx,this.gpSmRy)>.05,c=(r&(Me.UP|Me.DOWN|Me.LEFT|Me.RIGHT))!==0,u=(r&(Me.A|Me.B|Me.X|Me.Y))!==0,d=(r&Me.LB)!==0,f=(r&Me.RB)!==0,m=this.gpSmLt>.08,v=this.gpSmRt>.08,g=r&(Me.START|Me.BACK),p=y=>{let I=0,P=0,L=0;return r&Me.UP&&(P-=.058,L++),r&Me.DOWN&&(P+=.058,L++),r&Me.LEFT&&(I-=.058,L++),r&Me.RIGHT&&(I+=.058,L++),L>0&&(I/=L,P/=L),y.set(-.165+I,n+.044,.105+P)},S=y=>{let I=0,P=0,L=0;return r&Me.A&&(P+=.094,L++),r&Me.B&&(I+=.094,L++),r&Me.X&&(I-=.094,L++),r&Me.Y&&(P-=.094,L++),L>0&&(I/=L,P/=L),y.set(.335+I,n+.048,-.045+P)};let M=!1,x=!1;if(a)e.set(0,.112,0).applyMatrix4(this.gpLeftStick.matrixWorld),M=!0,x=!0;else if(c){const y=Math.sin(this.gpTapR*Math.PI)*.085;p(e),e.y+=y,e.applyMatrix4(this.gamepadRig.matrixWorld),M=!0,x=!0}else if(d||m){const y=Math.sin(this.gpTapR*Math.PI)*.06,I=m&&!d;e.set(-.335,n+(I?-.01:.025)+y,I?-.37:-.308).applyMatrix4(this.gamepadRig.matrixWorld),M=!0}else e.set(-.36,n+.095,.06).applyMatrix4(this.gamepadRig.matrixWorld);let w=!1,_=!1;if(u){const y=Math.sin(this.gpTapL*Math.PI)*.095;S(t),t.y+=y,t.applyMatrix4(this.gamepadRig.matrixWorld),w=!0,_=!0}else if(o)t.set(0,.112,0).applyMatrix4(this.gpRightStick.matrixWorld),w=!0,_=!0;else if(f||v){const y=Math.sin(this.gpTapL*Math.PI)*.06,I=v&&!f;t.set(.335,n+(I?-.01:.025)+y,I?-.37:-.308).applyMatrix4(this.gamepadRig.matrixWorld),w=!0}else t.set(.36,n+.075,.06).applyMatrix4(this.gamepadRig.matrixWorld);let b=!1;if((m||d)&&(x||_))i.set(-.335,n+(m?-.012:.025),m?-.382:-.312).applyMatrix4(this.gamepadRig.matrixWorld),b=!0;else if((v||f)&&_)i.set(.335,n+(v?-.012:.025),v?-.382:-.312).applyMatrix4(this.gamepadRig.matrixWorld),b=!0;else if(c&&a)p(i).applyMatrix4(this.gamepadRig.matrixWorld),b=!0;else if(o&&u)i.set(0,.112,0).applyMatrix4(this.gpRightStick.matrixWorld),b=!0;else if(g!==0){const y=(g&Me.START)!==0?.112:-.112;i.set(y,n+.026,-.088).applyMatrix4(this.gamepadRig.matrixWorld),b=!0}return{tailActive:b,leftPressed:w,rightPressed:M}}setTabletActive(t){const e=!!t;this.tabletActive!==e&&(this.tabletActive=e,this.syncDeskVisibility(),e?(this.tabletPadDirty=!0,this.redrawTabletPadCanvas()):(this.tabletStrokes.length=0,this.tabletWasDrawing=!1,this.tabletPadDirty=!0))}isTabletActive(){return this.tabletActive}redrawTabletPadCanvas(){const t=this.tabletPadCanvas,e=this.tabletPadCtx,i=t.width,n=t.height;e.clearRect(0,0,i,n),e.strokeStyle="rgba(218, 226, 245, 0.34)",e.lineWidth=3.2,e.lineCap="round";const r=12,a=14,o=[[r,r,1,1],[i-r,r,-1,1],[r,n-r,1,-1],[i-r,n-r,-1,-1]];for(const[l,c,h,u]of o)e.beginPath(),e.moveTo(l+h*a,c),e.lineTo(l,c),e.lineTo(l,c+u*a),e.stroke();if(this.tabletStrokes.length>1){const l=`#${this.hitColor.getHexString()}`;e.lineCap="round",e.lineJoin="round";for(let c=1;c<this.tabletStrokes.length;c++){const h=this.tabletStrokes[c-1],u=this.tabletStrokes[c];if(u.breakLine)continue;const d=this.tabletClock-u.t,f=Math.max(0,1-d/1.35);if(f<=.01)continue;const m=h.u*i,v=h.v*n,g=u.u*i,p=u.v*n;e.globalAlpha=f*.42,e.strokeStyle=l,e.lineWidth=9.5,e.beginPath(),e.moveTo(m,v),e.lineTo(g,p),e.stroke(),e.globalAlpha=f*.96,e.strokeStyle=l,e.lineWidth=4.2,e.beginPath(),e.moveTo(m,v),e.lineTo(g,p),e.stroke()}e.globalAlpha=1}this.tabletPadTex.needsUpdate=!0,this.tabletPadDirty=!1}setAccentColors(t,e){this.hitColor.set(t),this.rightBtnColor.set(e),this.leftBtnMat.color.set(t),this.rightBtnMat.color.set(e),this.stylusRingMat.color.set(t),this.tabletPadDirty=!0}setStyle(t){const e=t==="3d";this.mouseBodyMat.vertexColors=e,this.mouseBodyMat.color.set(e?"#ffffff":"#f4f4f0"),this.mouseBodyMat.needsUpdate=!0}setTrackpad(t){this.pad.setEnabled(t),this.padGroup.visible=t,this.mouseShape.visible=!t,t||(this.padDots.count=0)}setContacts(t){if(this.pad.enabled){this.pad.setContacts(t),this.padDots.count=Math.min(16,t.length);for(let e=0;e<this.padDots.count;e++){const i=no(t[e],!1,this.padWidth*us,this.padDepth*us);this.padDots.setMatrixAt(e,this.dotMatrix.makeTranslation(i.x,.044,i.y))}this.padDots.instanceMatrix.needsUpdate=!0}}rebuildBoard(t,e,i=!1){if(i=i&&t==="macbook",this.sideInstanced&&this.layoutId===t&&this.orientation===e&&this.whiteKeyboard===i)return;this.whiteKeyboard=i;const n=au[i?"white":"black"];for(this.macSideColor.set(i?n.side:"#18191c"),this.layoutId=t,this.orientation=e,this.keys.clear(),this.keysByIndex.length=0,this.activeKeys.clear();this.boardGroup.children.length>0;)this.boardGroup.remove(this.boardGroup.children[0]);for(const W of this.boardDisposables)W.dispose();this.boardDisposables.length=0;const r=P1(t),a=t==="macbook",o=e==="cat";this.padGroup.quaternion.copy(this.boardGroup.quaternion),o&&this.padGroup.rotateY(Math.PI),this.mouseShape.rotation.y=-.1,this.mouseLabelLMat.map=Wr("L"),this.mouseLabelRMat.map=Wr("R"),this.mouseLabelLMat.needsUpdate=!0,this.mouseLabelRMat.needsUpdate=!0;const l=t==="108"?.122:t==="98"?.134:.15,c=l*(a?.92:.87),h=r.totalUnits*l+.14,u=r.totalRows*l+.14;this.boardWidth=h,this.boardH=a?.042:.112,this.capH=a?.016:t==="108"?.048:t==="98"?.052:.056,this.boardGroup.position.set(.24,.015,1.08),this.padHome.set(-(h+this.padWidth)/2-.052,0,u1(u,this.padDepth)).applyQuaternion(this.boardGroup.quaternion).add(this.boardGroup.position),this.mouseHome.set(t==="108"?-1.46:t==="98"?-1.32:-1.16,.015,.96),this.tabletHome.set(t==="108"?-1.56:t==="98"?-1.42:-1.26,.015,1.03),this.tabletGroup.position.copy(this.tabletHome);const d=new Ge(h*1.18,u*1.38),f=new dt(d,this.kbShadowMat);f.rotation.x=-Math.PI/2,f.position.set(0,.002,.025),this.boardDisposables.push(d);const m=Gi(h,u,this.boardH,.068,0),v=Gi(h-.014,u-.014,.014,.06,this.boardH-.008),g=Gi(h-.062,u-.062,.008,.044,this.boardH+.004),p=Di([{geo:m,color:a?n.base:"#202229"},{geo:v,color:a?n.bezel:"#2c2f38"},{geo:g,color:a?n.plate:"#181a20"}]);if(a){const W=p.attributes.position,z=p.attributes.color;for(let J=0;J<z.count;J++){const H=.94+.2*W.getX(J)/h-.15*W.getZ(J)/u;z.setXYZ(J,z.getX(J)*H,z.getY(J)*H,z.getZ(J)*H)}}m.dispose(),v.dispose(),g.dispose();const S=new dt(p,this.chassisMat);this.boardDisposables.push(p),this.boardGroup.add(f,S);const M=r.keys.length,x=D1(t,r.keys,o,i),w=a?L1():null;w&&this.boardDisposables.push(w.side);const _=new $r(w?.side??this.capSideGeo,this.capSideMat,M);_.frustumCulled=!1;const b=w?.top??this.capTopBaseGeo.clone(),y=new Float32Array(M*4),I=new Float32Array(M*3),P=new ca(y,4),L=new ca(I,3);L.setUsage(ad),b.setAttribute("aUvRect",P),b.setAttribute("aTint",L);const N=B1(x.tex),U=new $r(b,N,M);U.frustumCulled=!1,this.boardDisposables.push(_,U,b,N);const D=this.boardH+.008;for(let W=0;W<M;W++){const z=r.keys[W],J=z.rowY??z.row,H=z.rowSpan??1,G=z.uStart+z.uWidth*.5,Z=J+H*.5,Mt=o?r.totalUnits-G:G,et=o?r.totalRows-Z:Z,Y=(Mt-r.totalUnits*.5)*l,ot=(et-r.totalRows*.5)*l,pt=Math.max(.06,z.uWidth*l-(l-c)),vt=this.capH,ft=Math.max(.06,H*l-(l-c));this.tmpPos.set(Y,D,ot),this.tmpScale.set(pt,vt,ft),this.tmpMat.compose(this.tmpPos,this.tmpQuat,this.tmpScale),_.setMatrixAt(W,this.tmpMat),U.setMatrixAt(W,this.tmpMat);const kt=z.accent==="orange"?"orange":z.accent==="mod"?"mod":"base";_.setColorAt(W,a?this.macSideColor:kt==="orange"?this.sideColorOrange:kt==="mod"?this.sideColorMod:this.sideColorBase);const Se=z.id==="space"?"":z.id==="esc"?"Esc":z.label,Gt=x.rects.get(a?z.id:`${Se}|${kt}`)??[0,0,.1,.1];y[W*4]=Gt[0],y[W*4+1]=Gt[1],y[W*4+2]=Gt[2],y[W*4+3]=Gt[3],I[W*3]=1,I[W*3+1]=1,I[W*3+2]=1;const ee={spec:z,index:W,x:Y,z:ot,scaleX:pt,scaleY:vt,scaleZ:ft,down:!1,depth:0,glow:0};this.keys.set(z.id,ee),this.keysByIndex.push(ee)}_.instanceMatrix.needsUpdate=!0,_.instanceColor&&(_.instanceColor.needsUpdate=!0),U.instanceMatrix.needsUpdate=!0,this.sideInstanced=_,this.topInstanced=U,this.topTintAttr=L,this.topTintArray=I,this.boardGroup.add(_,U);const B=new Ge(h-.08,u-.08);this.boardDisposables.push(B),this.privacyPlate=new dt(B,this.privacyMat),this.privacyPlate.rotation.x=-Math.PI/2,this.privacyPlate.position.set(0,this.boardH+this.capH+.025,0),this.privacyPlate.renderOrder=30,this.privacyPlate.visible=!1,this.boardGroup.add(this.privacyPlate),this.deskGroup.updateMatrixWorld(!1),this.boardGroup.updateMatrixWorld(!1)}getLayoutId(){return this.layoutId}getOrientation(){return this.orientation}getBoardWidth(){return this.boardWidth}resolveKey(t){const e=R1(t,this.layoutId);return e&&this.keys.get(e.id)||null}getKeyById(t){return this.keys.get(t)||null}hitTestKey(t){if(this.gamepadActive||!this.boardGroup.visible||!this.topInstanced||!this.sideInstanced||this.keysByIndex.length===0||this.privacyPlate?.visible&&this.privacyMat.opacity>.15)return null;this.deskGroup.updateMatrixWorld(!1),this.boardGroup.updateMatrixWorld(!0);const e=t.intersectObjects([this.topInstanced,this.sideInstanced],!1);for(let l=0;l<e.length;l++){const c=e[l].instanceId;if(typeof c=="number"){const h=this.keysByIndex[c];if(h&&h.spec.vkCodes.length>0)return h.spec}}if(this.hitInvMat.copy(this.boardGroup.matrixWorld).invert(),this.hitLocalRay.copy(t.ray).applyMatrix4(this.hitInvMat),this.hitPlane.constant=-(this.boardH+.008+this.capH*.65),!this.hitLocalRay.intersectPlane(this.hitPlane,this.hitPt))return null;const i=this.hitPt.x,n=this.hitPt.z,r=.016;let a=null,o=1/0;for(let l=0;l<this.keysByIndex.length;l++){const c=this.keysByIndex[l];if(c.spec.vkCodes.length===0)continue;const h=c.scaleX*.5+r,u=c.scaleZ*.5+r;if(Math.abs(i-c.x)<=h&&Math.abs(n-c.z)<=u){const d=(i-c.x)**2+(n-c.z)**2;d<o&&(o=d,a=c)}}return a?a.spec:null}setKeyDown(t,e){const i=this.keys.get(t);i&&(i.down!==e?(i.down=e,this.activeKeys.add(i)):e&&this.activeKeys.add(i))}releaseAllKeys(){for(const t of this.keys.values())t.down&&(t.down=!1,this.activeKeys.add(t))}keyTopWorld(t,e=new C){const i=this.keys.get(t);return this.deskGroup.updateMatrixWorld(!1),this.boardGroup.updateMatrixWorld(!1),i?e.set(i.x,this.boardH+.008+this.capH-i.depth,i.z).applyMatrix4(this.boardGroup.matrixWorld):e.set(.24,this.boardH+this.capH,1.08)}isRightEdgeTailKey(t){const e=this.keys.get(t);return e?e.x>=this.boardWidth*.22:!1}setMouseNormalized(t,e){const i=at(t,0,1),n=at(e,0,1);this.pad.enabled&&this.pad.onPointerMove(i,n),this.mouseTarget.set((i-.5)*.22,0,(n-.5)*.14);const r=(this.tabletPadW-.06)*.5,a=(this.tabletPadD-.06)*.5;this.tabletPenTarget.set(this.tabletPadCenterX+(i-.5)*2*r,0,(n-.5)*2*a)}pulseScrollWheel(t=0){this.wheelGlow=1,this.pad.enabled&&t!==0&&this.pad.onScroll(t)}mouseTopWorld(t=new C){if(this.deskGroup.updateMatrixWorld(!1),this.tabletActive)return this.tabletGroup.updateMatrixWorld(!1),this.stylusGroup.updateMatrixWorld(!1),t.set(0,.165,0).applyMatrix4(this.stylusGroup.matrixWorld);if(this.mouseGroup.updateMatrixWorld(!1),this.pad.enabled){const e=no(this.pad.target,!1,this.padWidth*us,this.padDepth*us);return this.padGroup.updateWorldMatrix(!0,!1),t.set(e.x,this.pad.pressed?.047:.067,e.y).applyMatrix4(this.padGroup.matrixWorld)}return this.mouseShape.updateMatrixWorld(!1),t.set(0,.115,-.05).applyMatrix4(this.mouseShape.matrixWorld)}update(t,e,i,n,r,a=!0){if(n!==this.lastDeskHopY&&(this.deskGroup.position.y=n,this.lastDeskHopY=n),this.activeKeys.size>0&&this.sideInstanced&&this.topInstanced&&this.topTintAttr&&this.topTintArray){let h=!1,u=!1;const d=this.boardH+.008,f=Zt(62,t),m=Zt(24,t),v=Zt(44,t),g=Zt(6.5,t);for(const p of this.activeKeys){const S=p.down?Math.min(.032,this.capH*.7):0;p.depth+=(S-p.depth)*(p.down?f:m),p.glow+=((p.down?1:0)-p.glow)*(p.down?v:g),!p.down&&p.depth<25e-5&&p.glow<.002&&(p.depth=0,p.glow=0,this.activeKeys.delete(p)),this.tmpPos.set(p.x,d-p.depth,p.z),this.tmpScale.set(p.scaleX,p.scaleY,p.scaleZ),this.tmpMat.compose(this.tmpPos,this.tmpQuat,this.tmpScale),this.sideInstanced.setMatrixAt(p.index,this.tmpMat),this.topInstanced.setMatrixAt(p.index,this.tmpMat),h=!0,this.tmpCol.copy(this.whiteColor).lerp(this.hitColor,p.glow*.9);const x=p.index*3;this.topTintArray[x]=this.tmpCol.r,this.topTintArray[x+1]=this.tmpCol.g,this.topTintArray[x+2]=this.tmpCol.b,u=!0}h&&(this.sideInstanced.instanceMatrix.needsUpdate=!0,this.topInstanced.instanceMatrix.needsUpdate=!0),u&&(this.topTintAttr.needsUpdate=!0)}if(this.privacyPlate&&(this.privacyPlate.visible=r>.02,this.privacyMat.opacity=r),this.mouseTarget.multiplyScalar(1-Zt(1.6,t)),this.mouseOffset.copy(this.mouseFollow.step(this.mouseTarget,t)),this.mouseGroup.position.copy(this.mouseHome),this.pad.enabled){this.mouseGroup.position.copy(this.padHome);const h=this.pad.clickMark();if(this.clickMarker.visible=!!h&&r<.02,h&&this.clickMarker.visible){const u=no(h.point,!1,this.padWidth*us,this.padDepth*us);this.clickMarker.position.set(u.x,.049,u.y),this.clickMarker.scale.setScalar(.15*h.scale),this.clickMarker.material.opacity=h.opacity}this.padGroup.position.y=e||i||this.pad.pressed?-.012:0}else this.mouseGroup.position.add(this.mouseOffset);this.leftPress+=((e?1:0)-this.leftPress)*Zt(32,t),this.rightPress+=((i?1:0)-this.rightPress)*Zt(32,t),this.leftPress<.002&&!e&&(this.leftPress=0),this.rightPress<.002&&!i&&(this.rightPress=0),this.wheelGlow=Math.max(0,this.wheelGlow-t*3.8);const o=this.mouseShape.userData.leftBtn,l=this.mouseShape.userData.rightBtn;this.leftBtnMat.opacity=.88*this.leftPress,this.rightBtnMat.opacity=.88*this.rightPress,o&&(o.visible=this.leftPress>.005),l&&(l.visible=this.rightPress>.005),this.wheelMat.color.set("#555966").lerp(this.hitColor,this.wheelGlow);const c=Math.max(this.leftPress,this.rightPress);if(this.mouseShape.scale.set(1+.03*c,1-.1*c,1),this.tabletActive){this.tabletClock+=t;const h=a?0:1;this.tabletIdleBlend+=(h-this.tabletIdleBlend)*Zt(a?16:6.5,t);const u=this.tabletIdleBlend;a||(this.tabletPenTarget.x+=(this.tabletPadCenterX-this.tabletPenTarget.x)*Zt(1.4,t),this.tabletPenTarget.z+=(.02-this.tabletPenTarget.z)*Zt(1.4,t)),this.tabletPenPos.copy(this.tabletPenFollow.step(this.tabletPenTarget,t));const d=this.tabletThickness+gt(.024,.005,this.leftPress),f=this.tabletThickness+.022;this.stylusGroup.position.set(this.tabletPenPos.x,gt(d,f,u),this.tabletPenPos.z);const m=at(this.tabletPenFollow.v.z*.08,-.14,.14)*(1-u),v=at(-this.tabletPenFollow.v.x*.08,-.16,.16)*(1-u);this.stylusGroup.rotation.set(gt(.22+this.leftPress*.07+m,.12,u),gt(0,.48,u),gt(-.34-this.leftPress*.08+v,-1.32,u)),this.tabletLedMat.color.set("#4a5264").lerp(this.hitColor,Math.max(this.leftPress,this.rightPress*.6));const g=e&&a&&r<.2;if(g){const p=this.tabletPadW-.016,S=this.tabletPadD-.016,M=at((this.tabletPenPos.x-this.tabletPadCenterX)/p+.5,.04,.96),x=at(this.tabletPenPos.z/S+.5,.04,.96),w=this.tabletStrokes.length>0?this.tabletStrokes[this.tabletStrokes.length-1]:null;(!w||!this.tabletWasDrawing||Math.hypot(M-w.u,x-w.v)>=.012)&&(this.tabletStrokes.push({u:M,v:x,t:this.tabletClock,breakLine:!this.tabletWasDrawing}),this.tabletStrokes.length>72&&this.tabletStrokes.shift(),this.tabletPadDirty=!0)}if(this.tabletWasDrawing=g,this.tabletStrokes.length>0){let p=0;for(;p<this.tabletStrokes.length&&this.tabletClock-this.tabletStrokes[p].t>1.38;)p+=1;p>0&&this.tabletStrokes.splice(0,p),this.tabletPadDirty=!0}this.tabletPadDirty&&this.redrawTabletPadCanvas()}if(this.gamepadActive){this.gpClock+=t;const h=Zt(32,t);this.gpSmLx+=(this.gpTarget.lx-this.gpSmLx)*h,this.gpSmLy+=(this.gpTarget.ly-this.gpSmLy)*h,this.gpSmRx+=(this.gpTarget.rx-this.gpSmRx)*h,this.gpSmRy+=(this.gpTarget.ry-this.gpSmRy)*h,this.gpSmLt+=(this.gpTarget.lt-this.gpSmLt)*h,this.gpSmRt+=(this.gpTarget.rt-this.gpSmRt)*h;const u=Zt(48,t),d=Zt(20,t);let f=0;for(let w=0;w<12;w++){const _=(this.gpTarget.buttons&1<<w)!==0?1:0,b=this.gpBtnAnim[w],y=b+(_-b)*(_?u:d);this.gpBtnAnim[w]=!_&&y<.002?0:y,this.gpBtnAnim[w]>f&&(f=this.gpBtnAnim[w])}this.gpLeftStick.rotation.set(-this.gpSmLy*.48,0,-this.gpSmLx*.48),this.gpRightStick.rotation.set(-this.gpSmRy*.48,0,-this.gpSmRx*.48);const m=at(Math.hypot(this.gpSmLx,this.gpSmLy),0,1),v=at(Math.hypot(this.gpSmRx,this.gpSmRy),0,1);this.gpLeftStickCapMat.color.copy(this.gpStickRimIdle).lerp(this.hitColor,m*.85),this.gpRightStickCapMat.color.copy(this.gpStickRimIdle).lerp(this.hitColor,v*.85);const g=(w,_)=>{w.mesh.position.y=w.baseY-_*.015,w.mat.color.copy(this.gpBaseDark).lerp(this.hitColor,_*.92)};g(this.gpDpadMeshes.up,this.gpBtnAnim[6]),g(this.gpDpadMeshes.down,this.gpBtnAnim[7]),g(this.gpDpadMeshes.left,this.gpBtnAnim[8]),g(this.gpDpadMeshes.right,this.gpBtnAnim[9]);for(let w=0;w<this.gpFaceBtns.length;w++){const _=this.gpFaceBtns[w],b=this.gpBtnAnim[w];_.group.position.y=_.baseY-b*.022,_.sideMat.color.copy(_.baseColor).lerp(this.whiteColor,b*.55),_.topMat.color.copy(this.whiteColor).lerp(this.hitColor,b*.35)}this.gpBackBtn.mesh.position.y=this.gpBackBtn.baseY-this.gpBtnAnim[11]*.01,this.gpBackBtn.mat.color.copy(this.gpBaseDark).lerp(this.hitColor,this.gpBtnAnim[11]*.9),this.gpStartBtn.mesh.position.y=this.gpStartBtn.baseY-this.gpBtnAnim[10]*.01,this.gpStartBtn.mat.color.copy(this.gpBaseDark).lerp(this.hitColor,this.gpBtnAnim[10]*.9);const p=.145,S=(w,_,b)=>{w.bumperGroup.position.set(0,p+.002-_*.012,-.018+_*.028),w.bumperMat.color.copy(this.gpBumperDark).lerp(this.gpBumperActive,_*.96),w.bumperAccentMat.color.set(_>.1?"#e0f2fe":"#58657f"),w.triggerPivot.position.set(0,p-.05-b*.008,-.315+b*.032),w.triggerPivot.rotation.x=b*.42,w.triggerMat.color.copy(this.gpTriggerDark).lerp(this.gpTriggerActive,b*.98);const y=_>.08&&b>.08,I=_>.06;if(w.bBadgeGroup.visible=I,I){const L=le(.06,.28,_);w.bBadgeMat.opacity=L,w.bBadgeGroup.scale.setScalar(.84+.2*L),w.bBadgeGroup.position.set(w.side*.335,p+(y?.105:.052)+L*.022,-.455)}const P=b>.06;if(w.tBadgeGroup.visible=P,P){const L=le(.06,.28,b);w.tBadgeMat.opacity=L,w.tBadgeGroup.scale.setScalar(.84+.2*L),w.tBadgeGroup.position.set(w.side*.335,p+(y?-.036:.015)-L*.014,-.495);const N=at(b,.08,1),U=.192;w.tGaugeFill.scale.set(N,1,1),w.tGaugeFill.position.x=U*(1-N)*.5}};S(this.gpShoulderL,this.gpBtnAnim[4],this.gpSmLt),S(this.gpShoulderR,this.gpBtnAnim[5],this.gpSmRt);const M=.72+.16*Math.sin(this.gpClock*3.4)+f*.28;this.gpHomeLedMat.color.copy(this.hitColor).multiplyScalar(at(M,.55,1)),this.gpBounce=Math.max(0,this.gpBounce-t*5.2),this.gpTapL=Math.max(0,this.gpTapL-t*8.5),this.gpTapR=Math.max(0,this.gpTapR-t*8.5);const x=this.gpBounce*.055;this.gamepadBody.position.set(0,.015-x*.14,0),this.gamepadBody.scale.set(1.3*(1+x*.25),1.3*(1-x),1.3*(1+x*.2)),this.gamepadBody.rotation.set(.14,0,0)}}dispose(){this.clickMarker.material.map?.dispose(),this.deskGroup.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)n.dispose();else i&&i.dispose()});for(const t of this.boardDisposables)t.dispose();this.boardDisposables.length=0,this.capSideGeo.dispose(),this.capTopBaseGeo.dispose(),this.capSideMat.dispose(),this.chassisMat.dispose(),this.tabletPadTex.dispose(),this.kbShadowMat.dispose(),I1()}}const G1={enabled:!1,name:"Kuro",material:"silver",strap:"red",withBell:!0,size:"standard",fontStyle:"rounded",showPawIcon:!1},ma={gold:{id:"gold",label:"香槟雾金",baseTop:"#fae8b2",baseMid:"#e4c574",baseBottom:"#c6a24b",rimColor:"#b38e36",rimHighlight:"#fff6d6",borderColor:"rgba(104, 72, 18, 0.40)",textColor:"#120a02",textOutlineColor:"rgba(255, 248, 224, 0.68)",pawColor:"rgba(54, 32, 6, 0.74)",ringColor:"#dfb14a",isDarkFace:!1,specStrength:.36,rimStrength:.28,specPower:34,grainKind:"brushed"},silver:{id:"silver",label:"拉丝钛钢银",baseTop:"#f8fbff",baseMid:"#dce4ef",baseBottom:"#bcc6d6",rimColor:"#919db0",rimHighlight:"#ffffff",borderColor:"rgba(38, 48, 64, 0.42)",textColor:"#090d14",textOutlineColor:"rgba(255, 255, 255, 0.84)",pawColor:"rgba(24, 34, 50, 0.72)",ringColor:"#cfd8e4",isDarkFace:!1,specStrength:.36,rimStrength:.28,specPower:36,grainKind:"brushed"},rose:{id:"rose",label:"雾面玫瑰金",baseTop:"#f4d8d2",baseMid:"#ddb2a9",baseBottom:"#bd8d83",rimColor:"#a8776d",rimHighlight:"#fff0ec",borderColor:"rgba(98, 52, 44, 0.38)",textColor:"#180907",textOutlineColor:"rgba(255, 242, 238, 0.68)",pawColor:"rgba(66, 30, 24, 0.74)",ringColor:"#d9a499",isDarkFace:!1,specStrength:.36,rimStrength:.28,specPower:36,grainKind:"brushed"},cobalt:{id:"cobalt",label:"电镀宝石蓝",baseTop:"#3e6ee8",baseMid:"#2349ba",baseBottom:"#15318a",rimColor:"#2950bd",rimHighlight:"#9ec0ff",borderColor:"rgba(220, 234, 255, 0.48)",textColor:"#ffffff",textOutlineColor:"rgba(8, 20, 64, 0.85)",pawColor:"rgba(232, 242, 255, 0.88)",ringColor:"#cfd8e4",isDarkFace:!0,specStrength:.4,rimStrength:.3,specPower:42,grainKind:"brushed"},obsidian:{id:"obsidian",label:"战术黑钛",baseTop:"#2c313b",baseMid:"#1b1f27",baseBottom:"#101319",rimColor:"#565f70",rimHighlight:"#c6d0e0",borderColor:"rgba(218, 226, 240, 0.56)",textColor:"#f5f8ff",textOutlineColor:"rgba(0, 0, 0, 0.90)",pawColor:"rgba(226, 234, 248, 0.84)",ringColor:"#8d98ab",isDarkFace:!0,specStrength:.34,rimStrength:.26,specPower:42,grainKind:"brushed"},cream:{id:"cream",label:"奶油滴胶",baseTop:"#ffffff",baseMid:"#fcf7ec",baseBottom:"#f2e8d4",rimColor:"#d8af54",rimHighlight:"#fff6d8",borderColor:"rgba(196, 152, 62, 0.68)",textColor:"#120e0b",textOutlineColor:"rgba(255, 255, 255, 0.88)",pawColor:"rgba(180, 114, 46, 0.85)",ringColor:"#dfb44c",isDarkFace:!1,specStrength:.36,rimStrength:.24,specPower:52,grainKind:"enamel"},crimson:{id:"crimson",label:"朱砂烤漆",baseTop:"#d63e32",baseMid:"#b5251c",baseBottom:"#881611",rimColor:"#e5bc5c",rimHighlight:"#ffeeb8",borderColor:"rgba(252, 222, 146, 0.76)",textColor:"#fff8e2",textOutlineColor:"rgba(64, 8, 6, 0.85)",pawColor:"rgba(255, 234, 172, 0.88)",ringColor:"#e2b858",isDarkFace:!0,specStrength:.38,rimStrength:.26,specPower:54,grainKind:"enamel"}},W1={red:{id:"red",label:"朱砂红",color:"#c9382e",edgeColor:"#8d1f18"},blue:{id:"blue",label:"雾霾蓝",color:"#477cc0",edgeColor:"#2b548a"},caramel:{id:"caramel",label:"焦糖小皮",color:"#b56a35",edgeColor:"#7a421b"},pink:{id:"pink",label:"樱花粉",color:"#e47c99",edgeColor:"#b5506d"},green:{id:"green",label:"松叶绿",color:"#458f5f",edgeColor:"#2a613d"},black:{id:"black",label:"曜石黑",color:"#242730",edgeColor:"#0f1116"},steelchain:{id:"steelchain",label:"银色钢珠链",color:"#cfd8e4",edgeColor:"#7c8799",isChain:!0,chainColor:"#cfd8e4",chainHighlight:"#ffffff"},chain:{id:"chain",label:"细金珠链",color:"#e2b855",edgeColor:"#a87f24",isChain:!0,chainColor:"#e4bd5c",chainHighlight:"#fff6d4"}},H1={compact:.86,standard:1,large:1.18};function V1(s){const t=(s||"").trim().replace(/\s+/g," ");return Array.from(t).slice(0,8).join("")}function Y1(s){switch(s){case"pixel":return'"Consolas", "JetBrains Mono", "Courier New", "Microsoft YaHei UI", monospace';case"serif":return'"Noto Serif SC", "Songti SC", "SimSun", Georgia, serif';case"hand":return'"YouYuan", "PingFang SC", "KaiTi", "Microsoft YaHei UI", sans-serif';case"rounded":default:return'"PingFang SC", "Microsoft YaHei UI", "Hiragino Sans GB", "Segoe UI", system-ui, sans-serif'}}function lu(s,t,e,i,n){s.save(),s.fillStyle=n,s.beginPath(),s.ellipse(t,e+i*.28,i*.62,i*.46,0,0,Math.PI*2),s.fill();const r=[[-.64,-.22,.24,.3,-.35],[-.22,-.52,.24,.32,-.1],[.22,-.52,.24,.32,.1],[.64,-.22,.24,.3,.35]];for(const[a,o,l,c,h]of r)s.beginPath(),s.ellipse(t+a*i,e+o*i,l*i,c*i,h,0,Math.PI*2),s.fill();s.restore()}function cu(s,t,e,i){const n=s.createLinearGradient(0,0,t*.32,e);if(n.addColorStop(0,i.baseTop),n.addColorStop(.5,i.baseMid),n.addColorStop(1,i.baseBottom),s.fillStyle=n,s.fillRect(0,0,t,e),i.grainKind==="brushed"){s.save();for(let a=4;a<e;a+=5)s.fillStyle=a%10===0?"rgba(255,255,255,0.045)":"rgba(20,24,32,0.025)",s.fillRect(0,a,t,1.5);const r=s.createLinearGradient(0,0,t,e);r.addColorStop(0,"rgba(255,255,255,0.14)"),r.addColorStop(.5,"rgba(255,255,255,0.0)"),r.addColorStop(1,"rgba(0,0,0,0.06)"),s.fillStyle=r,s.fillRect(0,0,t,e),s.restore()}else{const r=s.createLinearGradient(0,0,0,e);r.addColorStop(0,"rgba(255, 255, 255, 0.22)"),r.addColorStop(.28,"rgba(255, 255, 255, 0.02)"),r.addColorStop(.82,"rgba(0, 0, 0, 0.02)"),r.addColorStop(1,"rgba(0, 0, 0, 0.12)"),s.fillStyle=r,s.fillRect(0,0,t,e)}}function X1(s,t,e,i,n,r,a,o,l,c=700){const h=Y1(o),u=t,d=Math.min(c,800),f=2;let m=r;for(s.textAlign="center",s.textBaseline="middle";m>a&&(s.font=`${d} ${m}px ${h}`,!(s.measureText(u).width<=n));)m=Math.max(a,m-f);s.font=`${d} ${m}px ${h}`,s.lineJoin="round",s.lineCap="round",s.strokeStyle=l.textOutlineColor,s.lineWidth=m*.068,s.strokeText(u,e,i+m*.018,n);const v=o==="serif"||o==="hand"?.032:.012;return v>0&&(s.strokeStyle=l.textColor,s.lineWidth=m*v,s.strokeText(u,e,i,n)),s.fillStyle=l.textColor,s.fillText(u,e,i,n),m}function q1(s){const t=ma[s.material],e=V1(s.name)||"Kuro",i=512,n=288,r=document.createElement("canvas");r.width=i,r.height=n;const a=r.getContext("2d");return cu(a,i,n,t),a.save(),a.strokeStyle=t.borderColor,a.lineWidth=6,a.beginPath(),a.ellipse(i*.405,n*.51,i*.345,n*.415,0,0,Math.PI*2),a.stroke(),a.fillStyle=t.textColor,a.beginPath(),a.arc(i*.115,n*.47,9.5,0,Math.PI*2),a.fill(),a.fillStyle=t.textOutlineColor,a.beginPath(),a.arc(i*.111,n*.455,3,0,Math.PI*2),a.fill(),a.strokeStyle=t.borderColor,a.lineWidth=5,a.lineCap="round",a.beginPath(),a.moveTo(i*.79,n*.5),a.lineTo(i*.92,n*.34),a.moveTo(i*.8,n*.5),a.lineTo(i*.93,n*.5),a.moveTo(i*.79,n*.5),a.lineTo(i*.92,n*.66),a.stroke(),s.showPawIcon&&lu(a,i*.44,n*.225,17,t.pawColor),X1(a,e,i*.44,s.showPawIcon?n*.58:n*.525,i*.59,142,58,s.fontStyle,t,900),a.restore(),r}function Z1(s){const t=ma[s],e=256,i=144,n=document.createElement("canvas");n.width=e,n.height=i;const r=n.getContext("2d");return cu(r,e,i,t),lu(r,e*.42,i*.5,20,t.pawColor),n}const Gs=.82;function K1(){const s=new bi,t=.44,e=t*(288/512),i=t/.54,n=e/.304;return s.moveTo(-.268*i,0),s.bezierCurveTo(-.265*i,.112*n,-.155*i,.15*n,-.045*i,.15*n),s.bezierCurveTo(.055*i,.15*n,.12*i,.088*n,.15*i,.038*n),s.bezierCurveTo(.185*i,.082*n,.232*i,.125*n,.265*i,.118*n),s.bezierCurveTo(.275*i,.095*n,.245*i,.036*n,.214*i,0),s.bezierCurveTo(.245*i,-.036*n,.275*i,-.095*n,.265*i,-.118*n),s.bezierCurveTo(.232*i,-.125*n,.185*i,-.082*n,.15*i,-.038*n),s.bezierCurveTo(.12*i,-.088*n,.055*i,-.15*n,-.045*i,-.15*n),s.bezierCurveTo(-.155*i,-.15*n,-.265*i,-.112*n,-.268*i,0),s.closePath(),{shape:s,minX:-t/2,maxX:t/2,minY:-e/2,maxY:e/2,hangTopY:.146*n}}function J1(s,t,e,i,n){const r=s.attributes.position,a=s.attributes.uv,o=Math.max(1e-5,e-t),l=Math.max(1e-5,n-i);for(let c=0;c<r.count;c++){const h=r.getX(c),u=r.getY(c);a.setXY(c,(h-t)/o,(u-i)/l)}a.needsUpdate=!0}function fs(s,t,e,i,n=32){return new yi({uniforms:{uBase:{value:new It(s)},uRim:{value:new It(t)},uSpec:{value:e},uSpecPow:{value:n},uRimAmt:{value:i},uIs3D:{value:1}},vertexShader:`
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
      uniform float uSpecPow;
      uniform float uRimAmt;
      uniform float uIs3D;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec3 col = uBase;
        if (uIs3D > 0.5) {
          vec3 N = normalize(vNormalV);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.32, 0.74, 0.58));
          float ndl = dot(N, L);
          float wrap = clamp(ndl * 0.48 + 0.62, 0.28, 1.16);
          col = uBase * mix(0.64, 1.14, wrap);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), uSpecPow) * uSpec;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4) * uRimAmt;
          col += vec3(spec) + uRim * fres;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `})}function jc(s,t,e,i,n=34,r=!1){return new yi({uniforms:{uMap:{value:s},uRim:{value:new It(t)},uSpec:{value:e},uSpecPow:{value:n},uRimAmt:{value:i},uDarkFace:{value:r?1:0},uGlint:{value:-1.2},uHover:{value:0},uIs3D:{value:1}},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform sampler2D uMap;
      uniform vec3 uRim;
      uniform float uSpec;
      uniform float uSpecPow;
      uniform float uRimAmt;
      uniform float uDarkFace;
      uniform float uGlint;
      uniform float uHover;
      uniform float uIs3D;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vec3 baseCol = texture2D(uMap, vUv, -0.75).rgb;
        float lum = dot(baseCol, vec3(0.299, 0.587, 0.114));
        float plateMask = uDarkFace < 0.5 ? smoothstep(0.16, 0.44, lum) : (1.0 - smoothstep(0.55, 0.82, lum));
        vec3 col = baseCol;
        if (uIs3D > 0.5) {
          vec3 N = normalize(vNormalV);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.32, 0.74, 0.58));
          float ndl = dot(N, L);
          float wrap = clamp(ndl * 0.28 + 0.78, 0.68, 1.08);
          col = baseCol * mix(1.0, mix(0.88, 1.08, wrap), plateMask);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), uSpecPow) * uSpec * 0.42 * plateMask;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8) * uRimAmt * 0.36 * plateMask;
          col += vec3(spec) + uRim * fres;
        }
        float diag = vUv.x * 0.85 + vUv.y * 0.45;
        float band = exp(-pow((diag - uGlint) * 7.2, 2.0));
        col += vec3(1.0, 0.96, 0.84) * band * 0.42 * plateMask;
        col += vec3(0.04, 0.036, 0.025) * uHover * plateMask;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `})}class $1{collarTagRoot=new me;hitMeshes=[];config={...G1};is3D=!0;collarR;strapGroup=new me;strapMat=null;strapDisposables=[];pendantAnchor=new me;pendantPivot=new me;plaqueHolder=new me;sideBellPivot=new me;plaqueFaceMat=null;plaqueRimMat=null;plaqueDisposables=[];sideBellDisposables=[];sSwingZ=new Ye(0,2.45,.34);sSwingX=new Ye(0,3.2,.42);sBellZ=new Ye(0,2.95,.3);prevBendX=0;prevBendZ=0;glintPos=-1.4;glintActive=!1;hoverAmt=0;hoveredNow=!1;lastBuildKey="";lastStrapKey="";constructor(t){this.collarR=t,this.collarTagRoot.add(this.strapGroup),this.pendantAnchor.add(this.pendantPivot),this.pendantPivot.add(this.plaqueHolder),this.pendantAnchor.add(this.sideBellPivot),this.collarTagRoot.add(this.pendantAnchor),this.collarTagRoot.visible=!1}getConfig(){return this.config}isCollarTagActive(){return this.config.enabled}setRenderStyle3D(t){this.is3D=t;const e=t?1:0;this.strapMat&&(this.strapMat.uniforms.uIs3D.value=e),this.plaqueFaceMat&&(this.plaqueFaceMat.uniforms.uIs3D.value=e),this.plaqueRimMat&&(this.plaqueRimMat.uniforms.uIs3D.value=e)}setConfig(t){const e=this.config.name,i=this.config.enabled;if(this.config={...this.config,...t},this.collarTagRoot.visible=this.config.enabled,!this.config.enabled){this.hitMeshes.length=0;return}const n=`${this.config.strap}|${this.config.material}`;n!==this.lastStrapKey&&(this.lastStrapKey=n,this.rebuildStrap());const r=[this.config.name,this.config.material,this.config.withBell?1:0,this.config.size,this.config.fontStyle,this.config.showPawIcon?1:0].join("|");r!==this.lastBuildKey&&(this.lastBuildKey=r,this.rebuildMeshes()),(this.config.name!==e||!i&&this.config.enabled)&&(this.triggerGlint(),this.kickTag(.55))}triggerGlint(){this.glintPos=-.55,this.glintActive=!0}kickTag(t=1){const e=Math.random()<.5?-1:1;this.sSwingZ.kick(e*3.2*t),this.sSwingX.kick(2.4*t),this.sBellZ.kick(-e*4.2*t)}onTypingImpulse(t){this.config.enabled&&(this.sSwingZ.kick(t*.68),this.sSwingX.kick(.48),this.sBellZ.kick(t*1.1))}setHovered(t){t&&!this.hoveredNow&&(this.triggerGlint(),this.sSwingZ.kick(1.25)),this.hoveredNow=t}clearGroup(t,e){for(;t.children.length>0;)t.remove(t.children[0]);for(const i of e)i.dispose();e.length=0}rebuildStrap(){this.clearGroup(this.strapGroup,this.strapDisposables);const t=W1[this.config.strap],e=ma[this.config.material];if(t.isChain){const i=fs(t.chainColor||e.ringColor,t.chainHighlight||e.rimHighlight,.46,.34,44);i.uniforms.uIs3D.value=this.is3D?1:0,this.strapMat=i,this.strapDisposables.push(i);const n=new ni(.0165,10,8);this.strapDisposables.push(n);const r=46,a=new $r(n,i,r),o=new we,l=new ki,c=new C,h=new C(1.12,.96,.96);for(let u=0;u<r;u++){const d=u/r*Math.PI*2,f=this.collarR+.015;c.set(Math.sin(d)*f,.016*(1-Math.cos(d))-.008,Math.cos(d)*f*Gs),l.setFromAxisAngle(new C(0,1,0),d),o.compose(c,l,h),a.setMatrixAt(u,o)}a.instanceMatrix.needsUpdate=!0,a.renderOrder=4,this.strapGroup.add(a)}else{const i=fs(t.color,"#e6edf8",.16,.2,22);i.uniforms.uIs3D.value=this.is3D?1:0,this.strapMat=i,this.strapDisposables.push(i);const n=[],r=48;for(let d=0;d<r;d++){const f=d/r*Math.PI*2,m=this.collarR+.015;n.push(new C(Math.sin(f)*m,.016*(1-Math.cos(f))-.008,Math.cos(f)*m*Gs))}const a=new Zi(n,!0,"catmullrom",.5),o=new Wn(a,64,.024,12,!0);o.scale(1,1.08,1),this.strapDisposables.push(o);const l=new dt(o,i);l.renderOrder=4,this.strapGroup.add(l);const c=new Ni(.028,.007,10,18),h=fs(e.ringColor,e.rimHighlight,.42,.32,38);h.uniforms.uIs3D.value=this.is3D?1:0,this.strapDisposables.push(c,h);const u=new dt(c,h);u.position.set(0,-.012,(this.collarR+.022)*Gs),u.rotation.y=Math.PI/2,u.renderOrder=5,this.strapGroup.add(u)}}rebuildMeshes(){this.hitMeshes.length=0,this.clearGroup(this.plaqueHolder,this.plaqueDisposables),this.clearGroup(this.sideBellPivot,this.sideBellDisposables),this.plaqueFaceMat=null,this.plaqueRimMat=null;const t=ma[this.config.material],e=H1[this.config.size],i=K1(),n=.02,r=.008,a=.006,o=new Mn(i.shape,{depth:n,bevelEnabled:!0,bevelThickness:r,bevelSize:a,bevelSegments:4,curveSegments:28});o.translate(0,0,-n/2);const l=fs(t.rimColor,t.rimHighlight,t.specStrength,t.rimStrength,t.specPower);l.uniforms.uIs3D.value=this.is3D?1:0,this.plaqueRimMat=l;const c=new dt(o,l);c.renderOrder=7;const h=q1(this.config),u=new ri(h);u.colorSpace=Le,u.anisotropy=8,u.needsUpdate=!0;const d=new Ji(i.shape,28);J1(d,i.minX,i.maxX,i.minY,i.maxY);const f=jc(u,t.rimHighlight,t.specStrength,t.rimStrength,t.specPower,t.isDarkFace);f.uniforms.uIs3D.value=this.is3D?1:0,this.plaqueFaceMat=f;const m=new dt(d,f);m.position.z=n/2+r+.0018,m.renderOrder=8;const v=Z1(this.config.material),g=new ri(v);g.colorSpace=Le,g.needsUpdate=!0;const p=jc(g,t.rimHighlight,t.specStrength,t.rimStrength,t.specPower,t.isDarkFace);p.uniforms.uIs3D.value=this.is3D?1:0;const S=new dt(d,p);S.rotation.y=Math.PI,S.position.z=-.0198,S.renderOrder=8;const M=fs(t.ringColor,t.rimHighlight,.46,.34,42);M.uniforms.uIs3D.value=this.is3D?1:0;const x=new Ni(.024,.007,10,18),w=new dt(x,M);w.position.set(0,i.hangTopY+.014,0),w.renderOrder=7;const _=new me;if(_.add(c,m,S,w),_.position.set(0,-(i.hangTopY+.032),0),_.scale.setScalar(e),this.plaqueHolder.add(_),this.hitMeshes.push(c,m),this.plaqueDisposables.push(o,l,u,d,f,g,p,M,x),this.config.withBell){const y=new ni(.042,18,14),I=fs("#e8b842","#fff4cc",.44,.32,38);I.uniforms.uIs3D.value=this.is3D?1:0;const P=new dt(y,I);P.renderOrder=7;const L=new Ge(.04,.008),N=new Ot({color:"#2b1e08"}),U=new dt(L,N);U.position.set(0,-.013,.042+.0015),U.rotation.x=-.32,U.renderOrder=8;const D=new Ni(.013,.0045,8,14),B=new dt(D,l);B.position.y=.042+.006,B.renderOrder=7;const W=new me;W.position.set(0,-.056,0),W.add(P,U,B),this.sideBellPivot.add(W),this.sideBellDisposables.push(y,I,L,N,D)}}update(t){const e=at(t.dt,.001,.05);this.glintActive&&(this.glintPos+=e*2.15,this.glintPos>1.85&&(this.glintActive=!1,this.glintPos=-1.4));const i=this.hoveredNow?1:0;this.hoverAmt+=(i-this.hoverAmt)*(1-Math.exp(-12*e)),this.plaqueFaceMat&&(this.plaqueFaceMat.uniforms.uGlint.value=this.glintPos,this.plaqueFaceMat.uniforms.uHover.value=this.hoverAmt);const n=this.config.enabled&&!t.isDafeiyu;if(this.collarTagRoot.visible=n,!n)return;const r=t.collarRadiusAtY/Math.max(.05,this.collarR)*t.bodyChubbiness;this.strapGroup.scale.set(r,1,r),this.collarTagRoot.position.set(t.bendX*t.spineWeight,t.collarY*(1-t.squash*t.sinkWeight),t.bendZ*t.spineWeight);const a=at(Math.atan(t.bendZ*t.spineSlope)*.45,-.18,.18),o=at(-Math.atan(t.bendX*t.spineSlope)*.45,-.18,.18);this.collarTagRoot.rotation.set(a,0,o);const l=(this.collarR+.042)*r,c=Math.max(0,t.bellySwell)*.075+t.sleepAmt*.05;this.pendantAnchor.position.set(0,-.012,l*Gs+.018+c),this.pendantAnchor.rotation.set(-a,0,-o);const h=at((t.bendX-this.prevBendX)/e,-3,3),u=at((t.bendZ-this.prevBendZ)/e,-3,3);this.prevBendX=t.bendX,this.prevBendZ=t.bendZ;const d=at(-h*.09+t.scruffSwing*t.scruffAmt*.34,-.45,.45),f=at(-u*.07+t.scruffAmt*.12,-.22,.25),m=this.sSwingZ.step(d,e),v=this.sSwingX.step(f,e),g=this.sBellZ.step(d*1.15,e),p=-.34-t.sleepAmt*.12-Math.max(0,t.bellySwell)*.24;if(this.pendantPivot.rotation.set(p+v,0,m),this.plaqueHolder.scale.setScalar(1+this.hoverAmt*.07),this.config.withBell){const M=(this.collarR+.038)*r;this.sideBellPivot.position.set(Math.sin(.3)*M-this.pendantAnchor.position.x,.004,Math.cos(.3)*M*Gs-this.pendantAnchor.position.z+.01),this.sideBellPivot.rotation.set(-.18+v*.8,0,g+.12)}}dispose(){this.clearGroup(this.strapGroup,this.strapDisposables),this.clearGroup(this.plaqueHolder,this.plaqueDisposables),this.clearGroup(this.sideBellPivot,this.sideBellDisposables),this.hitMeshes.length=0}}const th={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},jr=.175,ta=.16,ps=.82,Hr=1.98,ms=1.56;function eh(s){const t=new ni(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new si(new Float32Array(e).fill(s),1)),t}function so(s,t){const e=t.order??0,i=new mn(t.segments,t.radial,t.fill,e);s.add(i.mesh);const n=[],r=[];t.capStart!==!1&&r.push(0),t.capEnd!==!1&&r.push(1);for(let o=0;o<r.length;o++){const l=new dt(r[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,s.add(l),n.push(l)}const a=new C;return{fill:i,caps:n,update(o,l){i.update(o,l),r.forEach((c,h)=>{o(c,a);const u=Math.max(.002,l(c));n[h].position.copy(a),n[h].scale.setScalar(u)})}}}function Vr(s,t){return s.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},s}const Ci=new Map,Q1=48;function j1(){for(const s of Ci.values())s.tex.dispose();Ci.clear()}function tb(s){const t=`pop:${s}`,e=Ci.get(t);if(e)return e;if(Ci.size>=Q1){for(const[d,f]of Ci)if(d.startsWith("pop:")){f.tex.dispose(),Ci.delete(d);break}}const i=110,n='700 48px "Segoe UI", system-ui, sans-serif',r=document.createElement("canvas").getContext("2d");r.font=n;const a=Math.max(114,Math.ceil(r.measureText(s).width)+52),o=document.createElement("canvas");o.width=a,o.height=i;const l=o.getContext("2d"),c=24;l.fillStyle="#fbfaf3",l.strokeStyle="#24262e",l.lineWidth=6,l.beginPath(),l.moveTo(c+4,5),l.lineTo(a-c-4,5),l.quadraticCurveTo(a-4,5,a-4,c+5),l.lineTo(a-4,i-c-5),l.quadraticCurveTo(a-4,i-5,a-c-4,i-5),l.lineTo(c+4,i-5),l.quadraticCurveTo(4,i-5,4,i-c-5),l.lineTo(4,c+5),l.quadraticCurveTo(4,5,c+4,5),l.closePath(),l.fill(),l.stroke(),l.fillStyle="#181a20",l.font=n,l.textAlign="center",l.textBaseline="middle",l.fillText(s,a/2,i/2+2);const h=new ri(o);h.colorSpace=Le;const u={tex:h,aspect:a/i};return Ci.set(t,u),u}function ro(s){const t=`fx:${s}`,e=Ci.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const n=i.getContext("2d");if(s==="z")n.font='800 84px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("Z",64,68),n.fillStyle="#f8f8f2",n.fillText("Z",64,68);else if(s==="anger"){n.lineCap="round";const a=()=>{for(const[o,l,c,h]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])n.beginPath(),n.arc(o,l,31,c,h),n.stroke()};n.strokeStyle="#14151a",n.lineWidth=28,a(),n.stroke(),n.strokeStyle="#e5483d",n.lineWidth=14,a(),n.stroke()}else if(s==="bang"){n.beginPath();for(let a=0;a<20;a++){const o=a/20*Math.PI*2,l=a%2?26:58;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fbfaf3",n.fill(),n.strokeStyle="#1d1d1b",n.lineWidth=7,n.stroke()}else if(s==="heart")n.beginPath(),n.moveTo(64,108),n.bezierCurveTo(6,62,16,12,64,42),n.bezierCurveTo(112,12,122,62,64,108),n.closePath(),n.fillStyle="#ffcb52",n.fill(),n.strokeStyle="#241f1c",n.lineWidth=9,n.lineJoin="round",n.stroke();else if(s==="sparkle"){n.beginPath();for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=a%2===0?54:15;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fff5b8",n.fill(),n.strokeStyle="#332e22",n.lineWidth=6,n.lineJoin="round",n.stroke()}else if(s==="sneeze")n.beginPath(),n.arc(64,64,38,0,Math.PI*2),n.fillStyle="#e7f5ff",n.fill(),n.strokeStyle="#fbfaf3",n.lineWidth=10,n.stroke();else if(s==="sweat")n.beginPath(),n.moveTo(64,14),n.bezierCurveTo(92,54,102,76,94,96),n.bezierCurveTo(86,114,42,114,34,96),n.bezierCurveTo(26,76,36,54,64,14),n.closePath(),n.fillStyle="#58c8ff",n.fill(),n.strokeStyle="#182433",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.ellipse(52,74,8,16,-.22,0,Math.PI*2),n.fillStyle="rgba(255,255,255,0.85)",n.fill();else if(s==="dizzyStar"){n.beginPath();for(let a=0;a<10;a++){const o=a/10*Math.PI*2-Math.PI/2,l=a%2===0?52:23,c=64+Math.cos(o)*l,h=64+Math.sin(o)*l;a===0?n.moveTo(c,h):n.lineTo(c,h)}n.closePath(),n.fillStyle="#ffe14d",n.fill(),n.strokeStyle="#251d14",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.arc(54,52,9,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.78)",n.fill()}else s==="clash"?(n.beginPath(),n.moveTo(74,10),n.lineTo(36,62),n.lineTo(62,62),n.lineTo(48,118),n.lineTo(94,56),n.lineTo(68,56),n.closePath(),n.fillStyle="#ffd63b",n.fill(),n.strokeStyle="#201812",n.lineWidth=10,n.lineJoin="round",n.stroke()):(n.beginPath(),n.arc(64,64,44,0,Math.PI*2),n.fillStyle="#f4f1e6",n.fill(),n.strokeStyle="#b9b4a4",n.lineWidth=8,n.stroke());const r=new ri(i);return r.colorSpace=Le,Ci.set(t,{tex:r,aspect:1}),r}function eb(){const s="shadow:cat",t=Ci.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),n=i.createRadialGradient(128,128,28,128,128,122);n.addColorStop(0,"rgba(0, 0, 0, 0.50)"),n.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),n.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=n,i.fillRect(0,0,256,256);const r=new ri(e);return r.colorSpace=Le,Ci.set(s,{tex:r,aspect:1}),r}function ib(){const s="blush:soft",t=Ci.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),n=i.createRadialGradient(32,32,4,32,32,30);n.addColorStop(0,"rgba(255, 255, 255, 1)"),n.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),n.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=n,i.fillRect(0,0,64,64);const r=new ri(e);return r.colorSpace=Le,Ci.set(s,{tex:r,aspect:1}),r}function nb(s){return new yi({uniforms:{uSide:{value:s},uScale:{value:new mt(.156/jr,.136/ta)},uTilt:{value:s*-.09},uEyeTop:{value:new It("#d7f346")},uEyeBottom:{value:new It("#bde62c")},uPupilCol:{value:new It("#0c0d0f")},uLashCol:{value:new It("#0b0c10")},uPupilCenter:{value:new mt(0,0)},uPupilRad:{value:new mt(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:Ln,vertexShader:`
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
    `})}function gs(s,t=.22,e=.24,i="#8ea2c4"){return new yi({uniforms:{uBase:{value:new It(s)},uRim:{value:new It(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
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
    `})}function ao(s,t=.2,e=.16,i="#ffffff",n=30){return new yi({uniforms:{uMap:{value:s},uRim:{value:new It(i)},uSpec:{value:t},uSpecPow:{value:n},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform sampler2D uMap;
      uniform vec3 uRim;
      uniform float uSpec;
      uniform float uSpecPow;
      uniform float uRimAmt;
      uniform float uIs3D;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vec3 baseCol = texture2D(uMap, vUv).rgb;
        vec3 col = baseCol;
        if (uIs3D > 0.5) {
          vec3 N = normalize(vNormalV);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(-0.32, 0.74, 0.58));
          float ndl = dot(N, L);
          float wrap = clamp(ndl * 0.44 + 0.64, 0.34, 1.12);
          col = baseCol * mix(0.70, 1.12, wrap);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), uSpecPow) * uSpec;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6) * uRimAmt;
          col += vec3(spec) + uRim * fres;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `})}function sb(s){const t=pa[s],e=512,i=512,n=document.createElement("canvas");n.width=e,n.height=i;const r=n.getContext("2d");r.fillStyle=t.pouchBase,r.fillRect(0,0,e,i);const a=r.createLinearGradient(0,0,0,265);a.addColorStop(0,t.tubeDark),a.addColorStop(.32,t.tubePrimary),a.addColorStop(.92,t.tubePrimary),a.addColorStop(1,t.tubeLight),r.fillStyle=a,r.fillRect(0,0,e,252);const o=r.createLinearGradient(0,444,0,512);o.addColorStop(0,t.pouchBase),o.addColorStop(.38,t.tubeLight),o.addColorStop(1,t.tubePrimary),r.fillStyle=o,r.fillRect(0,444,e,68),r.fillStyle=t.stripeColor,r.fillRect(0,250,e,9),r.fillStyle="rgba(255, 250, 236, 0.75)",r.fillRect(0,259,e,3),r.fillStyle=t.stripeColor,r.fillRect(0,441,e,6);const l=r.createLinearGradient(0,0,e,0);l.addColorStop(0,"rgba(255,255,255,0)"),l.addColorStop(.36,"rgba(255,255,255,0.16)"),l.addColorStop(.45,"rgba(255,255,255,0.03)"),l.addColorStop(.62,"rgba(0,0,0,0.06)"),l.addColorStop(1,"rgba(255,255,255,0)"),r.fillStyle=l,r.fillRect(0,0,e,i),(u=>{r.save(),r.translate(u,348),r.rotate(-Math.PI*.5),r.fillStyle=t.tubePrimary,r.beginPath(),r.roundRect(-64,-26,128,36,18),r.fill(),r.fillStyle="#fffaf2",r.font='800 22px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',r.textAlign="center",r.textBaseline="middle",r.fillText(t.shortName,0,-7),r.fillStyle=t.tubeDark,r.font='700 13px "Segoe UI", system-ui, sans-serif',r.fillText(t.labelEn,0,24),r.restore(),r.save(),r.translate(u,138),r.rotate(-Math.PI*.5),r.fillStyle="rgba(255, 248, 236, 0.86)",r.beginPath(),r.ellipse(-6,0,26,14,0,0,Math.PI*2),r.fill(),r.beginPath(),r.moveTo(16,0),r.lineTo(32,-13),r.lineTo(29,0),r.lineTo(32,13),r.closePath(),r.fill(),r.fillStyle=t.tubeDark,r.beginPath(),r.arc(-18,-3,2.8,0,Math.PI*2),r.fill(),r.restore()})(e*.5);for(const u of[e*.25,e*.75])r.fillStyle="rgba(232, 227, 218, 0.72)",r.fillRect(u-10,0,20,i),r.fillStyle="rgba(130, 122, 114, 0.22)",r.fillRect(u-11,0,2,i),r.fillRect(u+9,0,2,i);const h=new ri(n);return h.colorSpace=Le,h.anisotropy=4,h.needsUpdate=!0,h}function rb(s){const t=pa[s],e=128,i=document.createElement("canvas");i.width=e,i.height=e;const n=i.getContext("2d");n.fillStyle=t.pureeColor,n.fillRect(0,0,e,e);let r=s.charCodeAt(0)*137+19;const a=()=>(r=r*16807%2147483647,(r-1)/2147483646);for(let l=0;l<64;l++)n.fillStyle=l%3===0?t.pureeHighlight:t.pureeSpeck,n.globalAlpha=.14+a()*.16,n.beginPath(),n.ellipse(a()*e,a()*e,2+a()*5,1.5+a()*3,a()*Math.PI,0,Math.PI*2),n.fill();n.globalAlpha=1;const o=new ri(i);return o.colorSpace=Le,o.needsUpdate=!0,o}function ab(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d");e.fillStyle="#cfd5dd",e.fillRect(0,0,128,128);for(let n=0;n<128;n+=6)e.fillStyle="rgba(255,255,255,0.42)",e.fillRect(0,n,128,2),e.fillStyle="rgba(72,82,96,0.22)",e.fillRect(0,n+3,128,2);const i=new ri(t);return i.colorSpace=Le,i.wrapS=tr,i.wrapT=tr,i.needsUpdate=!0,i}class ob{showKeyBubbles=!0;privacyMode=!1;canvas;renderer;scene=new zd;camera;desk;furSystem=new l1;catRoot=new me;homePos=new C(.02,0,-.02);capGeoStart=eh(0);capGeoEnd=eh(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=jo(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=jr;eyePatchRy=ta;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;blepMesh;eyebrowMat=new Ot({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new Ot({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new me;yowlGroup=new me;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new me;headsetGroup=new me;headsetShaderMats=[];headsetLedMat=new Ot({color:"#d4f53d"});headsetMicLedMat=new Ot({color:"#52f7d4"});sHeadset=new Ye(0,5.4,.7);headsetOn=!1;collarGroup=new me;collarMat;bellGroup=new me;collarY=1.32;collarR;nameTag3d;ears=[];eyes=[];faceGroup=new me;pawMat;toeMat=new Ot({color:"#343640",depthTest:!0});lidArcMat=new Ot({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new Ot({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new Ot({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new Ot({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new Ot({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new Ot({color:"#f4889e",map:ib(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new Ot({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new C(.56,.24,-.14),new C(.84,.16,-.18),new C(1.1,.24,-.2),new C(1.26,.42,-.18),new C(1.36,.56,-.16),new C(1.48,.62,-.14)];tailSleepPts=[new C(.56,.12,-.14),new C(.96,.1,.02),new C(1.14,.1,.3),new C(1.04,.1,.58),new C(.82,.1,.72),new C(.56,.1,.76)];tailThumpPts=[new C(.56,.24,-.14),new C(.84,.12,-.12),new C(1.08,.06,-.02),new C(1.26,.05,.1),new C(1.42,.05,.18),new C(1.56,.06,.22)];tailStretchPts=[new C(.54,.28,-.16),new C(.76,.56,-.24),new C(.92,.92,-.28),new C(.98,1.24,-.26),new C(.9,1.46,-.2),new C(.76,1.54,-.14)];tailScruffPts=[new C(.5,.14,-.16),new C(.68,-.06,-.18),new C(.78,-.26,-.16),new C(.82,-.44,-.12),new C(.76,-.56,-.06),new C(.66,-.62,0)];tailRecoilPts=[new C(.52,.16,-.12),new C(.68,.12,.04),new C(.72,.1,.22),new C(.62,.1,.36),new C(.46,.1,.42),new C(.32,.1,.42)];angerSprite;dizzyStars=[];popups=[];fxList=[];petMeshes=[];raycaster=new Bf;sShift=new Ye(0,1.85,.72);sHunch=new Ye(0,1.75,.78);sSquash=new Ye(0,2.3,.54);sYaw=new Ye(0,2.8,.72);sPitch=new Ye(-.04,2.6,.7);sRoll=new Ye(0,2.4,.62);sGazeX=new Ye(0,9.2,.94);sGazeY=new Ye(0,9.2,.94);sEars=new Ye(0,5.2,.36);sCross=new Ye(0,1.8,.88);sCurious=new Ye(0,3.6,.74);sDeskHop=new Ye(0,9.2,.34);sScruff=new Ye(0,5,.72);sScruffSwing=new Ye(0,2.9,.24);sTailRecoil=new Ye(0,7.6,.42);sPeek=new Ye(0,4.4,.72);sPeekHover=new Ye(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new Ye(0,4.2,.86);sOrbitEl=new Ye(24.5,4.2,.86);camAnchor=new C(.06,.82,.36);currentSkin=null;privacyTypingAt=-1/0;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;renderScale=1;tailKeyMode="smart";tailKeyIdSet=new Set(Ov);bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;muzzleMesh=null;muzzleAmt=0;paws;tailTap={keyId:null,t0:-100,dur:.17,from:0,down:!1,landAt:-100,reach:0,hover:.12,tip:new C};rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastKey=-100;lastMouse=-100;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;leftMouseDown=!1;rightMouseDown=!1;cursorNdc=new mt(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new C;tmpV2=new C;tmpV3=new C;tmpVec2=new mt;tmpTailAttached=new C;tmpTailLoose=new C;tmpTailScratch=new C;tmpTailPath=[new C,new C,new C,new C];tmpPawLocal=new C;tmpPawQuatBase=new ki;tmpPawQuatPriv=new ki;tmpPawEuler=new yn;tmpArmOff=new C;tmpFxPos=new C;tmpMat4=new we;tmpPeekC1=new C;tmpPeekC2=new C;tmpGpL=new C;tmpGpR=new C;tmpGpTail=new C;gpTailTipSmooth=new C;gpTailReach=0;gpTailHasPos=!1;lastGamepadInput=-100;gpLastButtons=0;gpLastLtActive=!1;gpLastRtActive=!1;gpStickX=0;gpStickY=0;gpInputLive=!1;fpsCap=0;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;onTreatUpdate=null;treatGroup=new me;treatBodyMesh;treatNozzleMesh;treatRolledMesh;treatPureeMesh;treatBodyMat;treatPureeMat;treatPouchTexCache=new Map;treatPureeTexCache=new Map;treatActive=!1;treatFlavor="tuna";treatPhase="idle";treatAmount=1;treatFedCount=0;treatAutoDemo=!1;treatAutoStartMs=0;treatSqueezing=!1;treatHasPointer=!1;treatPointerClientX=0;treatPointerClientY=0;treatNearTime=0;treatSwatUntil=-100;treatSwatSide=1;treatAfterglowUntil=-100;treatLickAmt=0;treatHugAmt=0;treatBlissAmt=0;treatImpatientAmt=0;treatPopScale=0;treatLickPhase=0;treatPawBouncePhase=0;treatSniffPhase=0;treatLastLickCycle=0;treatNextHeartAt=0;treatLastEmitMs=0;treatPos=new C(.65,1.32,.56);treatGoalPos=new C(.65,1.32,.56);treatMouthWorld=new C(0,1.36,.25);treatDirVec=new C(.86,-.42,.24).normalize();treatGripL=new C;treatGripR=new C;treatPlane=new Ki(new C(0,0,1),-.56);treatHit=new C;treatNdc=new mt;treatQuat=new ki;treatXAxis=new C(1,0,0);desktopStage;viewportSize=new mt;film=null;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,!this.embedded&&e?.stageHost&&(this.desktopStage=new r1(e.stageHost,t,()=>{this.disposed||this.resize()})),this.renderer=new Iv({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=Le,this.camera=new Wi(22,1.35,.1,100),this.desk=new z1(this.scene),this.desk.setGamepadHome(this.homePos.x,this.homePos.z+.98),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.scene.add(this.catRoot),this.catShadow=new dt(new Ge(2.15,1.75),new Ot({map:eb(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new Zi([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,Hr]].map(([f,m])=>new C(f,m,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const n=i.getSpacedPoints(48).map(f=>new mt(Math.max(0,f.x),f.y));n[0].x=0,n[n.length-1].x=0,this.bodyGeo=new $s(n,56);const r=this.bodyGeo.attributes.position;for(let f=0;f<r.count;f++)r.setZ(f,r.getZ(f)*ps);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new dt(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const a=this.makePlushPawGeo();for(const f of[-1,1]){const m=new dt(a,this.pawMat);m.scale.set(.185,.11,.165);const v=f*.56,g=.065,p=.34;m.position.set(v,g,p),m.rotation.y=f*.24,this.catRoot.add(m),this.hindPaws.push({mesh:m,baseX:v,baseY:g,baseZ:p})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=Vr(new Ot({color:"#d9483b"}),o);const l=Vr(new Ot({color:"#edb938"}),o);so(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((f,m)=>{const v=gt(-1.35,1.35,f);m.set(Math.sin(v)*(this.collarR+.012),.012*(1-Math.cos(v)),Math.cos(v)*(this.collarR+.012)*ps)},f=>.032*(.28+.72*le(0,.22,Math.min(f,1-f))));{const m=new dt(new ni(.068,20,14),l),v=x=>Vr(new Ot({color:x,depthTest:!1}),o+.01),g=new dt(new Ge(.068,.012),v("#1d1d1b"));g.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),g.rotation.x=-.33;const p=new dt(new ys(.014,12),v("#fff6d8"));p.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),p.rotation.set(-.35,-.35,0);const S=new dt(new Ni(.019,.006,8,16),Vr(new Ot({color:"#1d1d1b"}),o));S.position.y=.068+.009;const M=new me;M.position.y=-.084,M.add(m,g,p,S),this.bellGroup.add(M),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*ps)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.nameTag3d=new $1(this.collarR),this.catRoot.add(this.nameTag3d.collarTagRoot),this.headMount.position.set(0,ms,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const f of[-1,1]){const m=new me;m.position.set(f*.295,.255,-.015),m.rotation.set(-.06,0,-f*.06),m.scale.set(1,1.04,1);const v=new dt(this.earGeo,this.furSystem.createMaterial("EAR",f));v.scale.set(1,1,.56),m.add(v),this.headMount.add(m),this.ears.push({group:m,mesh:v,s:f,tilt:.06}),this.petMeshes.push(v)}for(const f of[-1,1]){const m=f*.232,v=.105,g=this.makeCurvedFacePatchGeo(m,v,jr,ta,.024,20),p=nb(f),S=new dt(g,p);S.renderOrder=10;const M=new mn(18,6,this.lidArcMat,14);M.update((y,I)=>{const P=m+gt(-.132,.132,y),L=v-.042*Math.sin(y*Math.PI);I.set(P,L,this.surfaceZ(P,L)+.028)},y=>.012+.005*Math.sin(y*Math.PI)),M.mesh.visible=!1;const x=new mn(18,6,this.squintMat,14);x.update((y,I)=>{const P=m+gt(-.132,.132,y),L=v-.012*Math.sin(y*Math.PI)-f*(y-.5)*.016;I.set(P,L,this.surfaceZ(P,L)+.028)},y=>.011+.004*Math.sin(y*Math.PI)),x.mesh.visible=!1;const w=new mn(18,6,this.lidArcMat,14);w.update((y,I)=>{const P=m+gt(-.128,.128,y),L=v-.014+.05*Math.sin(y*Math.PI);I.set(P,L,this.surfaceZ(P,L)+.028)},y=>.012+.005*Math.sin(y*Math.PI)),w.mesh.visible=!1;const _=this.makeCurvedFacePatchGeo(m+f*.06,v-.155,.1,.056,.016,8),b=new dt(_,this.blushMat);b.renderOrder=9,b.visible=!1,this.headMount.add(b,S,M.mesh,x.mesh,w.mesh),this.eyes.push({s:f,mesh:S,mat:p,closedArc:M.mesh,closedArcTube:M,squintSlit:x.mesh,squintSlitTube:x,happyArc:w.mesh,happyArcTube:w,blush:b})}this.whiskerMesh=new dt(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new dt(new Ze,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new dt(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new mn(24,4,this.mouthMat,12),this.updateMouthTube("w",1,-.042,0);const m=new bi;m.moveTo(-.024,0),m.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),m.closePath(),this.blepMesh=new dt(new Ji(m,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const v=-.092,g=Math.max(this.surfaceZ(0,v),this.surfaceZ(0,v-.06))+.03,p=new bi;p.moveTo(0,-.008),p.quadraticCurveTo(.036,.005,.068,-.014),p.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),p.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),p.quadraticCurveTo(-.036,.005,0,-.008);const S=new dt(new Ji(p,18),new Ot({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));S.renderOrder=15;const M=new bi;M.moveTo(-.046,-.064),M.quadraticCurveTo(0,-.045,.046,-.064),M.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const x=new dt(new Ji(M,14),new Ot({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));x.position.set(0,0,.004),x.renderOrder=16,this.yawnGroup.add(S,x),this.yawnGroup.position.set(0,v,g),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const w=new bi;w.moveTo(0,-.009),w.quadraticCurveTo(.032,.004,.062,-.014),w.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),w.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),w.quadraticCurveTo(-.032,.004,0,-.009);const _=new dt(new Ji(w,18),new Ot({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));_.renderOrder=16;const b=new bi;b.moveTo(-.039,-.056),b.quadraticCurveTo(0,-.04,.039,-.056),b.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const y=new dt(new Ji(b,14),new Ot({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));y.position.set(0,0,.004),y.renderOrder=17,this.yowlGroup.add(_,y),this.yowlGroup.position.set(0,v,g+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new dt(new ys(.04,16),new Ot({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new Zi(this.tailRestPts.map(f=>f.clone()),!1,"catmullrom",.5),this.tailLimb=so(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const h=new Ge(.024,.28);h.rotateX(-Math.PI/2);const u=Di([{geo:h,matrix:new we().makeTranslation(-.28,.68,.7)},{geo:h,matrix:new we().makeTranslation(.28,.68,.7)}]);h.dispose();for(const f of[-1,1]){const m=so(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",f),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),v=new dt(a,this.pawMat);v.renderOrder=20;const g=new dt(u,this.toeMat);g.renderOrder=21,v.add(g);const p=new dt;p.visible=!1,this.scene.add(v),this.arms.push({s:f,limb:m,paw:v,tuckArc:p,shoulderLocal:new C(f*.54,.78,.22),shoulder:new C,c1:new C,c2:new C,hand:new C})}const d=f=>{const m=new C(f*.28,.34,.62);return{side:f,pos:m,from:m.clone(),last:m.clone(),spring:new il(m,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:d(-1),R:d(1)},this.angerSprite=new Mr(new Hs({map:ro("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let f=0;f<3;f++){const m=new Mr(new Hs({map:ro("dizzyStar"),depthTest:!1,transparent:!0}));m.renderOrder=46,m.visible=!1,this.scene.add(m),this.dizzyStars.push(m)}this.buildTreatProp(),this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=gs("#242934",.28,.28,"#8da4c9"),e=gs("#384050",.12,.16,"#7f8da6"),i=gs("#a2afc4",.58,.34,"#e6f0ff"),n=gs("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,n);const r=[],a=[],o=[],l=[],c=[],h=(N,U,D)=>{const B=new we,W=new ki().setFromEuler(new yn(U[0],U[1],U[2]));return B.compose(new C(...N),W,new C(...D)),B},u=new Zi([new C(-.675,.09,-.015),new C(-.635,.33,-.068),new C(-.36,.495,-.106),new C(0,.535,-.114),new C(.36,.495,-.106),new C(.635,.33,-.068),new C(.675,.09,-.015)],!1,"centripetal"),d=new Wn(u,28,.046,10,!1),f=d.attributes.position;for(let N=0;N<f.count;N++){const U=f.getZ(N),D=f.getY(N),B=le(.18,.52,D);f.setZ(N,U-B*.012)}d.computeVertexNormals(),r.push({geo:d}),c.push(d);const m=[];for(let N=0;N<=12;N++){const U=gt(.24,.76,N/12),D=u.getPoint(U);m.push(new C(D.x*.96,D.y-.036,D.z+.012))}const v=new Wn(new Zi(m,!1,"centripetal"),16,.032,8,!1);a.push({geo:v}),c.push(v);for(const N of[-1,1]){const U=[u.getPoint(N<0?.02:.98),u.getPoint(N<0?.09:.91),u.getPoint(N<0?.16:.84)],D=new Wn(new Zi(U),8,.052,8,!1);o.push({geo:D}),c.push(D)}const g=new Ni(.145,.058,12,20);g.rotateY(Math.PI/2);const p=new ni(.185,16,12),S=new Ni(.155,.022,10,20);S.rotateY(Math.PI/2);const M=new Ni(.112,.015,8,22);M.rotateY(Math.PI/2);const x=new ze(.068,.078,.032,14);x.rotateZ(Math.PI/2);const w=new ni(.024,10,8),_=new ze(.036,.042,.09,10);c.push(g,p,S,M,x,w,_);for(const N of[-1,1]){const U=h([N*.652,.045,.012],[0,N*.08,-N*.1],[1,1,1]),D=(B,W,z,J,H)=>{B.push({geo:W,matrix:U.clone().multiply(h(z,J,H))})};D(a,g,[0,0,0],[0,0,0],[.95,1.18,.94]),D(r,p,[N*.048,0,0],[0,0,0],[.56,1.12,.9]),D(o,S,[N*.068,0,0],[0,0,0],[.85,1.12,.91]),D(o,x,[N*.132,0,0],[0,0,0],[1,1.08,.92]),D(l,M,[N*.138,0,0],[0,0,0],[1,1.1,.92]),D(l,w,[N*.15,0,0],[0,0,0],[.45,1,1]),D(o,_,[N*.032,.195,-.025],[0,0,N*.16],[1,1,1])}const b=new Zi([new C(-.64,-.065,.075),new C(-.585,-.148,.31),new C(-.415,-.168,.495),new C(-.235,-.132,.562)]),y=new dt(new Wn(b,16,.017,8,!1),n);this.headsetGroup.add(y);const I=new ni(.032,10,8);o.push({geo:I,matrix:h([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(I);const P=new ni(.044,12,10);a.push({geo:P,matrix:h([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(P),this.headsetGroup.add(new dt(Di(r),t),new dt(Di(a),e),new dt(Di(o),i),new dt(Di(l),this.headsetLedMat));for(const N of c)N.dispose();const L=new dt(new ni(.014,8,6),this.headsetMicLedMat);L.position.set(-.172,-.118,.588),this.headsetGroup.add(L),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new ni(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const n=e.getX(i),r=e.getY(i),a=e.getZ(i);e.setXYZ(i,n*(1+.1*a),r<0?r*.48:r,a)}return t.computeVertexNormals(),t}radiusAtY(t){const e=at(t,0,Hr),i=this.outlineSamplePts;for(let n=0;n<i.length-1;n++){const r=i[n],a=i[n+1];if(e>=r.y&&e<=a.y||e<=r.y&&e>=a.y){const o=a.y-r.y,l=Math.abs(o)>1e-6?at((e-r.y)/o,0,1):0;return gt(r.x,a.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),n=new bi;return t==="round"?n.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(n.moveTo(-.06*i,.014*i),n.quadraticCurveTo(0,.028*i,.06*i,.014*i),n.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),n.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?n.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(n.moveTo(-.04*i,.011*i),n.quadraticCurveTo(0,.023*i,.04*i,.011*i),n.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),n.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),n.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new Ji(n,10)}updateMouthTube(t,e,i,n){const r=Math.max(.5,Math.min(1.8,e)),a=i-.032-n*.048,o=.064*r,l=.005*Math.max(.8,Math.sqrt(r));if(t==="smile")this.mouthTube.update((c,h)=>{const u=gt(-o*1.05,o*1.05,c),d=a+.006-.034*r*Math.sin(c*Math.PI);h.set(u,d,this.surfaceZ(u,d)+.024)},()=>l);else if(t==="flat")this.mouthTube.update((c,h)=>{const u=gt(-o*.95,o*.95,c),d=a-.008+.004*Math.sin(c*Math.PI);h.set(u,d,this.surfaceZ(u,d)+.024)},()=>l);else if(t==="open"){const c=.03*r,h=.034*r,u=a-.018*r;this.mouthTube.update((d,f)=>{const m=d*Math.PI*2,v=Math.cos(m)*c,g=u+Math.sin(m)*h;f.set(v,g,this.surfaceZ(v,g)+.024)},()=>l*1.05)}else this.mouthTube.update((c,h)=>{const u=gt(-o,o,c),d=a-.02*r*Math.sin(Math.abs(u)/Math.max(.01,o)*Math.PI);h.set(u,d,this.surfaceZ(u,d)+.024)},()=>l)}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new Ze;const e=[],i=t.eyeScale,n=t.eyeAspect,a=.105-t.eyeOffsetY*.085+.136*i*n+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const h=c*.232*t.eyeSpacing,u=new mn(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?u.update((d,f)=>{const m=h+c*gt(-.04,.026,d)*i,v=a+.01*Math.sin(d*Math.PI)+c*(d-.5)*.012;f.set(m,v,this.surfaceZ(m,v)+.028)},d=>(.014+.015*Math.sin(d*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?u.update((d,f)=>{const m=h+c*gt(-o,o,d),v=a+gt(-.028,.032,d);f.set(m,v,this.surfaceZ(m,v)+.028)},d=>.011+.005*Math.sin(d*Math.PI)):t.eyebrowStyle==="worried"?u.update((d,f)=>{const m=h+c*gt(-o,o,d),v=a+gt(.028,-.028,d)+.008*Math.sin(d*Math.PI);f.set(m,v,this.surfaceZ(m,v)+.028)},d=>.009+.004*Math.sin(d*Math.PI)):u.update((d,f)=>{const m=h+c*gt(-o,o,d),v=a-.008+.028*Math.sin(d*Math.PI);f.set(m,v,this.surfaceZ(m,v)+.028)},d=>.008+.003*Math.sin(d*Math.PI)),e.push({geo:u.mesh.geometry})}const l=Di(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new mt(0,e[0][1]),...e.map(([r,a])=>new mt(r,a))],n=new $s(new Sl(i).getSpacedPoints(20),26);if(t==="folded"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=le(.06,.29,l),u=l-h*h*.14,d=c+h*.22;r.setXYZ(a,o,u,d)}n.computeVertexNormals()}else if(t==="floppy"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=le(.06,-.54,l);r.setXYZ(a,o,l,c*.82+h*.13)}n.computeVertexNormals()}return n.setAttribute("rest",n.attributes.position.clone()),n}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new Ze;const i=.38*gt(1,t,.55),n=[];for(const a of[-1,1])for(let o=0;o<3;o++){const l=new mn(8,4,this.whiskerMat,12),c=-.085-o*.048,h=a*i,u=this.surfaceZ(h,c)+.012,d=new C(h,c,u),f=new C(a*(i+.1*e),c-(.008+o*.006)*e,u-.03*e),m=new C(a*(i+.2*e),c-(.022+o*.016)*e,u-.09*e);l.update((v,g)=>{const p=1-v;g.set(p*p*d.x+2*p*v*f.x+v*v*m.x,p*p*d.y+2*p*v*f.y+v*v*m.y,p*p*d.z+2*p*v*f.z+v*v*m.z)},v=>.0042*(1-.35*v)),n.push({geo:l.mesh.geometry})}const r=Di(n);for(const a of n)a.geo.dispose();return r}applyContourGeometry(t){const e=jo(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy;const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3)].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i;const n=e.headWidth,r=e.jawSquareness,a=e.bodyChubbiness,o=e.faceShape==="fox",l=e.faceShape==="wide",c=e.faceShape==="oval",h=[[0,0],[.46*gt(1,a,.65),.006],[.6*a,.06],[.74*a,.19],[.8*a,.43],[.76*a,.67],[.68*a,.91],[.6*gt(a,n,.25),1.12],[.57*gt(a,n,.55)*(1+r*.06-(o?.08:0)),1.32],[.65*n*(o?.9:l?1.04:1)*(1+r*.05),1.5],[.61*n*(1+r*.08)*(c?.96:1),1.69],[.52*n*(1+r*.18)*(c?.95:1),1.87],[.34*n*(1+r*.38),1.948-r*.018+(c?.025:0)],[0,Hr-r*.022+(c?.04:0)]],u=new Zi(h.map(([U,D])=>new C(U,D,0)),!1,"centripetal");this.outlineSamplePts=u.getSpacedPoints(360);const d=u.getSpacedPoints(48).map(U=>new mt(Math.max(0,U.x),U.y));d[0].x=0,d[d.length-1].x=0;const f=new $s(d,56),m=f.attributes.position;for(let U=0;U<m.count;U++){let D=m.getX(U);const B=m.getY(U);let W=m.getZ(U);if(r>.02){const z=le(1.24,1.46,B)*(1-le(1.9,1.97,B)),J=r*z;if(J>.005){const H=Math.hypot(D,W);if(H>1e-5){const G=Math.abs(D/H),Z=Math.abs(W/H),Mt=gt(2,4.4,J),et=1/Math.pow(Math.pow(G,Mt)+Math.pow(Z,Mt),1/Mt);D*=gt(1,et,.85),W*=gt(1,et,.72)}}}m.setXYZ(U,D,B,W*ps)}f.computeVertexNormals(),f.setAttribute("rest",f.attributes.position.clone());const v=this.bodyGeo;this.bodyGeo=f,this.bodyMesh.geometry=f,v.dispose();const g=this.buildEarGeometry(e.earShape),p=this.earGeo;this.earGeo=g,this.earMountX=(e.earShape==="floppy"?.56*n+r*.055:.295*gt(1,n,.78)+r*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.22+r*.04:.255+r*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(c?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:.06)+e.earTilt,this.earBaseScale=e.earScale;for(const U of this.ears)U.mesh.geometry=g,U.tilt=this.earBaseTilt,U.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale);p.dispose();const S=e.eyeScale,M=e.eyeAspect;this.eyePatchRx=jr*Math.max(1,S*1.05),this.eyePatchRy=ta*Math.max(1,S*M*1.05);const x=.105-e.eyeOffsetY*.085,w=e.blushScale;for(const U of this.eyes){const D=U.s*.232*e.eyeSpacing,B=x,W=U.mesh.geometry;U.mesh.geometry=this.makeCurvedFacePatchGeo(D,B,this.eyePatchRx,this.eyePatchRy,.024,20),W.dispose();const z=U.blush.geometry;U.blush.geometry=this.makeCurvedFacePatchGeo(D+U.s*(.06*n),B-.155,.1*w,.056*w,.016,8),z.dispose();const J=.132*S;U.closedArcTube.update((G,Z)=>{const Mt=D+gt(-J,J,G),et=B-.042*S*Math.sin(G*Math.PI);Z.set(Mt,et,this.surfaceZ(Mt,et)+.028)},G=>.012+.005*Math.sin(G*Math.PI)),U.squintSlitTube.update((G,Z)=>{const Mt=D+gt(-J,J,G),et=B-.012*S*Math.sin(G*Math.PI)-U.s*(G-.5)*.016*S;Z.set(Mt,et,this.surfaceZ(Mt,et)+.028)},G=>.011+.004*Math.sin(G*Math.PI));const H=.128*S;U.happyArcTube.update((G,Z)=>{const Mt=D+gt(-H,H,G),et=B-.014+.05*S*Math.sin(G*Math.PI);Z.set(Mt,et,this.surfaceZ(Mt,et)+.028)},G=>.012+.005*Math.sin(G*Math.PI))}const _=-.042-e.noseOffsetY*.055;this.noseBaseY=_;const b=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),b.dispose(),this.noseMesh.position.set(0,_,this.surfaceZ(0,_)+.024);const y=-.092-e.mouthOffsetY*.048,I=Math.max(this.surfaceZ(0,y),this.surfaceZ(0,y-.06))+.03;this.yawnGroup.position.set(0,y,I),this.yowlGroup.position.set(0,y,I+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.updateMouthTube(e.mouthShape,e.mouthScale,_,e.mouthOffsetY);const P=_-.034-e.mouthOffsetY*.048;this.blepMesh.position.set(0,P,this.surfaceZ(0,P-.02)+.022),this.blepMesh.scale.setScalar(e.mouthScale);const L=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),L.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01;const N=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),N.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}surfaceZ(t,e){const i=ms+e,n=Math.max(.05,this.radiusAtY(i)),r=at(t/n,-.985,.985),a=this.currentContour.jawSquareness;if(a>.02){const o=le(1.24,1.46,i)*(1-le(1.9,1.97,i)),l=a*o;if(l>.005){const c=gt(2,4.4,l),h=Math.pow(Math.max(0,1-Math.pow(Math.abs(r),c)),1/c);return n*ps*h}}return n*ps*Math.sqrt(Math.max(0,1-r*r))}makeCurvedFacePatchGeo(t,e,i,n,r,a=16){const o=new Ge(2,2,a,a),l=o.attributes.position;for(let c=0;c<l.count;c++){const h=l.getX(c),u=l.getY(c),d=t+h*i,f=e+u*n;l.setXYZ(c,d,f,this.surfaceZ(d,f)+r)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return le(.14,1.75,t)**1.45}sinkWeight(t){return le(.18,Hr,t)}attachLocal(t,e){const i=this.spineWeight(t.y),n=1+this.bend.bellySwell*le(1.3,.65,t.y)*le(0,.25,t.y);return e.set(t.x*n+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*n+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll)}placeHeadAndCollar(){const t=this.spineWeight(ms),e=this.sinkWeight(ms);if(this.headMount.position.set(this.bend.x*t,ms*(1-this.bend.squash*e),this.bend.z*t),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw,this.headRot.roll,"YXZ"),!this.collarGroup.visible)return;const i=this.collarY-.18*at(this.headRot.pitch+.06,0,.45),n=this.radiusAtY(i)/Math.max(.05,this.collarR);this.collarGroup.scale.set(n,1,n);const r=this.spineWeight(i),a=(this.spineWeight(i+.01)-this.spineWeight(i-.01))/.02;this.collarGroup.position.set(this.bend.x*r,i*(1-this.bend.squash*this.sinkWeight(i)),this.bend.z*r);const o=at(Math.atan(this.bend.z*a)*.45,-.16,.16),l=at(-Math.atan(this.bend.x*a)*.45,-.16,.16);this.collarGroup.rotation.set(o,0,l),this.bellGroup.rotation.set(-o,0,-l)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),n=Math.min(1.5,window.devicePixelRatio||1),r=Math.abs(this.renderer.getPixelRatio()-n)>.001;r&&this.renderer.setPixelRatio(n),this.renderer.getSize(this.viewportSize),(r||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1);const a=this.desktopStage?.geometry;a?this.camera.setViewOffset(a.baseWidth,a.baseHeight,-a.offsetX,-a.offsetY,e,i):(this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix()),this.lastCamKey="",a&&!this.disposed&&this.renderer.render(this.scene,this.camera)}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}onDesktopStageCancelled(t){this.desktopStage?.owns(t)&&this.cancelHandover()}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.isHandoverActive()&&this.cancelHandover(),this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.cancelHandover(),this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.nameTag3d.dispose(),this.desk.dispose(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)n.map?.dispose(),n.dispose();else i&&(i.map?.dispose(),i.dispose())});for(const t of this.treatPouchTexCache.values())t.dispose();this.treatPouchTexCache.clear();for(const t of this.treatPureeTexCache.values())t.dispose();this.treatPureeTexCache.clear(),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),j1(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const u=t-this.directRafMs;u>=2.5&&u<=25&&(this.refreshMs=Math.min(1e3/60,u))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const u=Math.min(2.2,this.refreshMs*.35);if(t+u<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const n=performance.now(),r=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(r),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const a=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.isHandoverActive()||this.treatActive||this.treatPopScale>.01||this.treatLickAmt>.01||this.treatBlissAmt>.01||this.elapsed<this.curiousUntil||this.desk.isGamepadActive()&&(this.gpInputLive||this.gpTailReach>.02||this.elapsed-this.lastGamepadInput<1.25)||this.popups.length>0||this.fxList.some(u=>u.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||this.privacyMode&&this.elapsed-this.privacyTypingAt<.5||a||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const f=performance.now()-n,m=Math.max(8,Math.round(42-f-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},m);return}const u=1e3/(i?30:60),d=this.nextActiveFrameMs;this.nextActiveFrameMs=d>0&&t-d<u?d+u:t+u,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-n,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,h=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},h)};setCatSkin(t){if(this.film&&this.releaseCastHandover(),this.currentSkin=t,t.id==="dafeiyu"){this.treatActive&&this.stopTreatMode();return}this.applyContourGeometry(t);const e=o1(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.desk.setAccentColors(e.accent,e.accentRight),this.desk.setStyle(this.renderStyle),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.mouthEnabled&&this.currentContour.mouthShape==="blep",e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const n=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,r=e.isDarkFur?"#0b0c10":e.lid;for(const a of this.eyes){const o=a.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=a.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;a.mat.uniforms.uEyeTop.value.set(o),a.mat.uniforms.uEyeBottom.value.set(l),a.mat.uniforms.uPupilCol.value.set(e.pupil),a.mat.uniforms.uLashCol.value.set(r),a.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,a.mat.uniforms.uPupilShape.value=n,a.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,a.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.film&&this.cancelHandover(),this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.nameTag3d.setRenderStyle3D(t==="3d"),this.currentSkin&&this.setCatSkin(this.currentSkin)}isHandoverActive(){return this.film!==null}setSeatedCatVisible(t){const e=t;this.catRoot.visible=e,this.tailLimb.fill.mesh.visible=e;for(const i of this.tailLimb.caps)i.visible=e;for(const i of this.arms){i.limb.fill.mesh.visible=e;for(const n of i.limb.caps)n.visible=e;i.paw.visible=e}if(!e){this.angerSprite.visible=!1,this.treatGroup.visible=!1;for(const i of this.dizzyStars)i.visible=!1}}cancelHandover(){this.finishCastHandover(!1)}finishCastHandover(t){if(!this.film)return;const{nextSkin:e}=this.film;this.releaseCastHandover(t),this.setCatSkin(e),this.resetSeatedRestPose(),t&&(this.lastMouse=-1/0),this.lastInput=this.elapsed}releaseCastHandover(t=!1){const e=this.film;e&&(this.film=null,e.player.dispose(),this.desktopStage?.end(),e.yowled&&!t&&We.stopHandoverYowl(),this.setSeatedCatVisible(!0),typeof window<"u"&&this.onDeepSleep&&window.setTimeout(()=>{!this.disposed&&!this.film&&this.onDeepSleep?.()},2500))}handoverInterrupted(){return this.privacyMode||this.treatActive||this.peekEdge!=="none"||this.peekPreviewEdge!=="none"||this.isDragging||this.scruffAmt>.25}matchesCastView(){return this.renderStyle==="3d"&&Math.abs(this.orbitAzimuthTarget)<2&&Math.abs(this.orbitElevTarget-24.5)<2&&Math.abs(this.sOrbitAz.x)<2&&Math.abs(this.sOrbitEl.x-24.5)<2}resetSeatedRestPose(){this.catRoot.position.copy(this.homePos),this.catRoot.rotation.set(0,0,0),this.catRoot.scale.setScalar(.9),this.bend.x=0,this.bend.z=0,this.bend.squash=0,this.bend.bellySwell=0,this.headRot.pitch=-.04,this.headRot.yaw=0,this.headRot.roll=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.deformCatBody(),this.placeHeadAndCollar(),this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled;const t=this.currentContour.earShape==="floppy";for(const c of this.ears)t?(c.group.rotation.z=-c.s*c.tilt,c.group.rotation.x=-.02,c.group.position.set(c.s*this.earMountX,this.earMountY,.04)):(c.group.rotation.z=-c.s*c.tilt,c.group.rotation.x=-.06,c.group.position.set(c.s*this.earMountX,this.earMountY,-.015));const e=this.currentContour.eyeScale,i=this.currentContour.eyeAspect,n=this.currentContour.pupilScale*e,r=.156*e,a=Math.max(.02,.136*e*i),o=at(.064*n,.024,r-.018),l=at(.094*n*i,.032,a-.008);for(const c of this.eyes)c.mesh.visible=!0,c.closedArc.visible=!1,c.happyArc.visible=!1,c.squintSlit.visible=!1,c.mat.uniforms.uScale.value.set(r/this.eyePatchRx,a/this.eyePatchRy),c.mat.uniforms.uTilt.value=c.s*-(.06+this.currentContour.eyeTilt),c.mat.uniforms.uPupilCenter.value.set(0,0),c.mat.uniforms.uPupilRad.value.set(o/r,l/a),c.mat.uniforms.uCross.value=0,c.mat.uniforms.uCurious.value=0,c.mat.uniforms.uDizzy.value=0;this.catRoot.updateMatrixWorld(!0);for(const c of this.arms){const h=c.s<0?this.paws.L:this.paws.R;this.tmpPawLocal.set(c.s*.24,.16,.54),this.attachLocal(this.tmpPawLocal,h.pos),h.last.copy(h.pos),h.spring.x.copy(h.pos),h.spring.v.set(0,0,0),this.attachLocal(c.shoulderLocal,c.shoulder),c.hand.copy(h.pos),c.c1.copy(c.shoulder).lerp(c.hand,.36),c.c2.copy(c.shoulder).lerp(c.hand,.72),c.limb.update((u,d)=>{const f=1-u,m=f*f,v=u*u;d.set(m*f*c.shoulder.x+3*m*u*c.c1.x+3*f*v*c.c2.x+v*u*c.hand.x,m*f*c.shoulder.y+3*m*u*c.c1.y+3*f*v*c.c2.y+v*u*c.hand.y,m*f*c.shoulder.z+3*m*u*c.c1.z+3*f*v*c.c2.z+v*u*c.hand.z)},u=>gt(.118,.082,le(0,.88,u))*gt(1,.76,1-u*.4)),c.paw.position.set(c.hand.x,c.hand.y-.01,c.hand.z+.014),c.paw.scale.set(.12,.078,.112),c.paw.rotation.set(0,0,0)}for(let c=0;c<this.tailRestPts.length;c++)this.attachLocal(this.tailRestPts[c],this.tailCurve.points[c]);this.tailLimb.update((c,h)=>this.tailCurve.getPoint(c,h),c=>gt(.068,.044,c)*(this.tailFluffy?1.38:1)*(1-.12*Math.sin(c*Math.PI)))}transitionToSkin(t,e){const i=e??this.film?.nextSkin??this.currentSkin;if(this.film&&this.cancelHandover(),!this.disposed&&zc(i)&&zc(t)&&i.id!==t.id&&this.matchesCastView()&&!this.handoverInterrupted()){this.currentSkin?.id!==i.id&&this.setCatSkin(i);const n=this.desktopStage,r=()=>this.canvas.height*this.camera.projectionMatrix.elements[5]/(2*this.camera.position.distanceTo(this.camAnchor)),a=new s1(this.camAnchor,i.id,t.id,r,n?async o=>{const l=await n.begin();if(this.film?.player!==o||this.disposed)return!1;const c=n.geometry;return l&&c!==null&&c.width>c.baseWidth+80?!0:"narrow"}:void 0,()=>({collar:this.collarId,headphones:this.headsetOn}));if(a.state!=="failed"){this.film={player:a,previous:i,nextSkin:t,visible:!1,yowled:!1},this.scene.add(a.mesh),this.asleep=!1,this.idleAct=null,this.lastInput=this.elapsed,We.prewarmHandoverYowl(),this.wakeRendering();return}a.dispose()}this.setCatSkin(t),this.wakeRendering()}setCollar(t){this.collarId=t,t==="none"||this.nameTag3d.isCollarTagActive()?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(th[t]),this.placeHeadAndCollar())}setNameTag(t){this.nameTag3d.setConfig(t),this.nameTag3d.isCollarTagActive()?this.collarGroup.visible=!1:(this.collarGroup.visible=this.collarId!=="none",this.collarGroup.visible&&this.collarMat.color.set(th[this.collarId])),this.placeHeadAndCollar(),this.updateNameTag3D(1/60),this.wakeRendering()}getNameTagConfig(){return this.nameTag3d.getConfig()}hitTestNameTagAtClientPoint(t,e){if(this.nameTag3d.hitMeshes.length===0)return!1;const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return!1;const n=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);return this.camera.updateMatrixWorld(!1),this.raycaster.setFromCamera(this.tmpVec2.set(n,r),this.camera),this.raycaster.intersectObjects(this.nameTag3d.hitMeshes,!1).length>0}onNameTagPointerMove(t,e){const i=this.hitTestNameTagAtClientPoint(t,e);return this.nameTag3d.setHovered(i),i&&this.wakeRendering(),i}callCatByName(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+2.8,this.sCurious.kick(2.6),this.sEars.kick(2.9),this.sRoll.kick((Math.random()<.5?-1:1)*1.15),this.sSquash.kick(.45),this.nameTag3d.triggerGlint(),this.nameTag3d.kickTag(1.15);const t=this.catRoot.position.x+this.headMount.position.x,e=this.catRoot.position.y+this.headMount.position.y,i=this.catRoot.position.z+this.headMount.position.z;for(let n=0;n<2;n++)this.spawnFx("heart",new C(t+(n===0?-.34:.34),e+.44+n*.08,i+.25),new C(n===0?-.14:.14,.52+n*.12,.04),.22,1.15+n*.18),this.spawnFx("sparkle",new C(t+(n===0?.44:-.44),e+.22+n*.14,i+.3),new C(n===0?.08:-.08,.28,.02),.19,.78+n*.14);this.wakeRendering()}updateNameTag3D(t){const e=this.collarY-.18*at(this.headRot.pitch+.06,0,.45),i=this.spineWeight(e),n=(this.spineWeight(e+.01)-this.spineWeight(e-.01))/.02;this.nameTag3d.update({dt:t,collarY:e,collarRadiusAtY:this.radiusAtY(e),spineWeight:i,spineSlope:n,sinkWeight:this.sinkWeight(e),bendX:this.bend.x,bendZ:this.bend.z,squash:this.bend.squash,bellySwell:this.bend.bellySwell,bodyChubbiness:this.currentContour.bodyChubbiness,sleepAmt:this.sleepAmt,scruffAmt:this.scruffAmt,scruffSwing:this.scruffSwing})}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setTabletActive(t){const e=!!t;e!==this.desk.isTabletActive()&&(this.desk.setTabletActive(e),this.lastCamKey="",this.wakeRendering())}setGamepadActive(t){const e=!!t;e!==this.desk.isGamepadActive()&&(this.desk.setGamepadActive(e),e?(this.sDeskHop.kick(.24),this.sSquash.kick(.32)):(this.gpInputLive=!1,this.gpLastButtons=0,this.gpLastLtActive=!1,this.gpLastRtActive=!1,this.gpStickX=0,this.gpStickY=0,this.gpTailReach=0,this.gpTailHasPos=!1),this.lastCamKey="",this.wakeRendering())}onGamepadState(t){this.desk.setGamepadState(t);const e=(Number(t.buttons)||0)&65535,i=at(Number(t.lx)||0,-1,1),n=at(Number(t.ly)||0,-1,1),r=at(Number(t.rx)||0,-1,1),a=at(Number(t.ry)||0,-1,1),o=at(Number(t.lt)||0,0,1),l=at(Number(t.rt)||0,0,1),c=e!==0||Math.abs(i)>=.04||Math.abs(n)>=.04||Math.abs(r)>=.04||Math.abs(a)>=.04||o>=.04||l>=.04;this.gpInputLive=c,this.gpStickX=Math.abs(i)>=Math.abs(r)?i:r,this.gpStickY=Math.abs(n)>=Math.abs(a)?n:a;const h=e&~this.gpLastButtons,u=o>.18,d=l>.18,f=u&&!this.gpLastLtActive||d&&!this.gpLastRtActive;this.gpLastButtons=e,this.gpLastLtActive=u,this.gpLastRtActive=d,c&&(this.wake("gentle"),this.lastGamepadInput=this.elapsed,(h!==0||f)&&(this.strokes.push(this.elapsed),this.sSquash.kick(.18)),this.wakeRendering())}setKeyboardConfig(t,e,i=!1){this.desk.rebuildBoard(t,e,i),this.syncDeskFloorShadows(),this.paws.L.keyId=null,this.paws.R.keyId=null,this.tailTap.keyId=null}setTrackpad(t){this.desk.setTrackpad(t),this.lastCamKey="",this.wakeRendering()}onTrackpad(t){this.desk.pad.enabled&&(this.desk.setContacts(t),t.length&&(this.wake("abrupt"),this.lastMouse=this.elapsed,this.paws.L.lastActive=this.elapsed),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new It(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=at(this.peekAmt,0,1)<.35),this.syncDeskFloorShadows())}syncDeskFloorShadows(){const t=this.chromaKeyBg===null;this.desk.deskGroup.traverse(e=>{if(!(e instanceof dt)||!(e.geometry instanceof Ge)||e.renderOrder!==0||Math.abs(e.rotation.x+Math.PI/2)>.01||e.position.y>.01)return;const i=e.material;i instanceof Ot&&i.transparent&&!i.depthWrite&&i.map&&(e.visible=t)})}setTailKeyConfig(t,e){this.tailKeyMode=t==="custom"||t==="edge"||t==="off"?t:"smart",this.tailKeyIdSet=new Set((Array.isArray(e)?e:[]).map(i=>String(i).trim().toLowerCase()).filter(Boolean)),this.tailKeyMode==="off"&&(this.tailTap.down=!1,this.tailTap.keyId=null)}setRenderScale(t){const e=at(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.privacyTypingAt=this.elapsed,this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?18:28}}setPrivacyMode(t){if(this.privacyMode=t,t){this.isHandoverActive()&&this.cancelHandover(),this.desk.releaseAllKeys(),this.paws.L.down=!1,this.paws.R.down=!1,this.tailTap.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector();for(const e of this.popups)this.scene.remove(e.sprite),e.sprite.material.dispose();this.popups.length=0}this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=at(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=at(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45}triggerTailPatDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.isCross=!1;const t=this.desk.getKeyById("enter")?"enter":"space";this.triggerTailKey(t,t==="enter"?"Enter":"Space"),window.setTimeout(()=>{this.tailTap.keyId===t&&(this.tailTap.down=!1)},180)}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.wakeRendering()}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}setGait(t,e=1.6){this.gait.amt=at(t,0,1),this.gait.speed=at(e,0,6)}setProne(t){this.proneAmt=at(t,0,1)}setMuzzle(t){this.muzzleAmt=at(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=new ni(1,20,14),e=t.attributes.position;for(let a=0;a<e.count;a++){const o=e.getZ(a);e.setXYZ(a,e.getX(a)*1.34,e.getY(a)*.92,o*(o>0?1.85:1))}t.computeVertexNormals();const i=this.furSystem.createMaterial("PAW"),n=new dt(t,i);n.renderOrder=10;const r=-.042;n.position.set(0,r-.052,this.surfaceZ(0,r)+.052),n.scale.setScalar(.078),this.muzzleMesh=n,this.headMount.add(n)}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.sPeek.kick(1.4)):(this.sSquash.kick(.95),We.playSoftLand()),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.isHandoverActive()&&this.cancelHandover(),this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=at(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=at(t,-2.8,2.8),n=at(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,n,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const n=(o,l,c,h)=>{const u=Math.abs(o);if(u<.08)return{dir:l,opp:c,times:h,triggered:!1};const d=o>0?1:-1;if(l===0){const m=c+u;return m>=.8?{dir:d,opp:0,times:h,triggered:!1}:{dir:0,opp:m,times:h,triggered:!1}}if(d===l)return{dir:l,opp:Math.max(0,c-u*.5),times:h,triggered:!1};const f=c+u;if(f>=1.15){const m=h.length>0?h[h.length-1]:-100,v=h.filter(p=>i-p<=2.4);i-m>=.09&&v.push(i);const g=v.length>=3;return{dir:d,opp:0,times:g?v.slice(-2):v,triggered:g}}return{dir:l,opp:f,times:h,triggered:!1}},r=n(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=r.dir,this.scruffShakeXOpp=r.opp,this.scruffShakeXTimes=r.times;const a=n(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=a.dir,this.scruffShakeYOpp=a.opp,this.scruffShakeYTimes=a.times,(r.triggered||a.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,We.playDizzy()),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),this.sDeskHop.kick(.46),We.playSoftLand();for(const t of[-1,1])this.spawnFx("dust",new C(this.homePos.x+t*.52,.1,this.homePos.z+.22),new C(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),We.playBoopSneeze(),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new Zi(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new C(t.x,t.y+.14,t.z+.05),new C(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),We.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()}),this.triggerCrossDemo()):We.playTailFlick(!1),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,n,r,a=r){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,h=1/0;for(let u=0;u<=o;u++){const d=u/o;t.getPoint(d,this.tmpV1),this.tmpV1.project(this.camera);const f=n.left+(this.tmpV1.x*.5+.5)*n.width,m=n.top+(-this.tmpV1.y*.5+.5)*n.height,v=Math.hypot(e-f,i-m);if(u===o&&v<=a)return!0;if(v<h&&(h=v),u>0){const g=f-l,p=m-c,S=g*g+p*p,M=S>1e-4?at(((e-l)*g+(i-c)*p)/S,0,1):0,x=Math.hypot(e-(l+g*M),i-(c+p*M));x<h&&(h=x)}l=f,c=m}return h<=r}hitTestKeyAtClientPoint(t,e){if(this.disposed||this.privacyMode||this.desk.isGamepadActive()||this.peekAmt>.35||this.isDragging||this.film!==null)return null;const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);return this.raycaster.setFromCamera(this.tmpVec2.set(n,r),this.camera),this.desk.hitTestKey(this.raycaster)}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new mt(n,r),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const a=this.raycaster.intersectObjects(this.petMeshes,!1);if(a.length===0)return null;this.headMount.updateMatrixWorld(!0);const o=a[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=at(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new C(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),n=new C(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),r=new C(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),a=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(r)},{zone:"nose",...e(i)},{zone:"chin",...e(n)},{zone:"tail",...e(a)}]}onKeyDown(t,e=!1,i=!1){if(this.privacyMode){e||(this.sSquash.kick(.25),this.wakeRendering());return}const n=this.desk.resolveKey(t);if(!n||(i&&!e&&(this.lastMouse=-100,this.leftMouseDown=!1),this.wake(e?"gentle":"abrupt"),e))return;if(this.lastKey=this.elapsed,this.strokes.push(this.elapsed),this.strokes.filter(d=>this.elapsed-d<.18).length>=4&&this.pokeAnnoy(.32),this.tailKeyMode==="custom"?this.tailKeyIdSet.has(n.spec.id):!this.isCross&&this.tailKeyMode!=="off"&&(this.desk.isRightEdgeTailKey(n.spec.id)||this.tailKeyMode==="smart"&&(n.spec.id==="space"||n.spec.id==="enter"))){this.triggerTailKey(n.spec.id,n.spec.bubble||n.spec.label||n.spec.id);return}const o=this.isMousing(),l=n.x<.05,c=o?"R":l?"L":"R",h=this.paws[c];h.from.copy(h.pos),h.keyId=n.spec.id,h.t0=this.elapsed,h.lastActive=this.elapsed;const u=this.desk.keyTopWorld(n.spec.id,this.tmpV1);h.dur=at(h.pos.distanceTo(u)*.085,.048,.095),h.down=!0,this.desk.setKeyDown(n.spec.id,!0),this.sSquash.kick(.32),this.sPitch.kick(.75),this.nameTag3d.onTypingImpulse(h.side),this.showKeyBubbles&&this.spawnKeyPopup(n.spec.id,n.spec.bubble||n.spec.label||n.spec.id,h.side)}onKeyUp(t){const e=this.desk.resolveKey(t);if(e){this.tailTap.keyId===e.spec.id&&(this.tailTap.down=!1),this.desk.setKeyDown(e.spec.id,!1),this.paws.L.keyId===e.spec.id&&(this.paws.L.down=!1),this.paws.R.keyId===e.spec.id&&(this.paws.R.down=!1);for(const i of this.popups)i.keyId===e.spec.id&&i.upAt===null&&(i.upAt=this.elapsed);this.wakeRendering()}}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),n=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<n||(this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,(this.elapsed-this.lastKey<.5||this.paws.L.down||this.paws.R.down)&&i<.015))return;this.wake("abrupt");const a=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&a>0&&a<=.14){const o=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);o>.0015&&o<.45&&this.pointerSamples.push({t:this.elapsed,dist:o})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed,this.desk.setMouseNormalized(at(t,0,1),at(e,0,1)),this.lastMouse=this.elapsed,this.paws.L.lastActive=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,n){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const r=t-this.petStrokePrevX,a=e-this.petStrokePrevY,o=Math.hypot(r,a);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>n)return this.petStrokeCount>=1;const l=r/o,c=a/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){const n=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const r=this.peekEdge!=="none"&&i;r!==this.peekHoveredNow&&(this.peekHoveredNow=r,this.wakeRendering()),n>.0015&&(this.cursorNdc.set(at(t*2-1,-1.6,1.6),at(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&!this.leftMouseDown&&!this.rightMouseDown&&this.elapsed>=this.boopUntil&&n>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=at(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onMouseDown(t,e){this.desk.pad.enabled&&this.desk.pad.press(e),this.wake("abrupt"),this.lastMouse=this.elapsed,this.paws.L.lastActive=this.elapsed,t==="left"&&(this.leftMouseDown=!0),t==="right"&&(this.rightMouseDown=!0),t==="middle"&&this.desk.pulseScrollWheel(),this.sSquash.kick(.24)}onMouseUp(t){t==="left"&&(this.leftMouseDown=!1),t==="right"&&(this.rightMouseDown=!1)}onMouseWheel(t=0){this.wake("abrupt"),this.lastMouse=this.elapsed,this.paws.L.lastActive=this.elapsed,this.desk.pulseScrollWheel(t)}onPointerMove(t,e,i,n){const r=this.canvas.getBoundingClientRect();if(r.width<4||r.height<4)return!1;const a=(t-r.left)/r.width,o=(e-r.top)/r.height;this.cursorNdc.set(a*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,h=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&h>0&&h<=.14){const f=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);f>.0015&&f<.45&&this.pointerSamples.push({t:this.elapsed,dist:f})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.desk.setMouseNormalized(at(a,0,1),at(o,0,1)),this.elapsed-this.lastKey>.45&&(this.lastMouse=this.elapsed,this.paws.L.lastActive=this.elapsed));let u=!1,d=!1;if(this.peekHoveredNow=!1,i&&n&&!this.leftMouseDown&&!this.rightMouseDown&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,r,28,32)&&(u=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const f=this.raycaster.intersectObjects(this.petMeshes,!1);if(f.length>0&&(this.peekAmt>.35||f[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const m=f[0].point.clone();this.headMount.worldToLocal(m),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(m.x)<.36&&m.y<=-.16&&m.y>-.52&&m.z>.04?(u=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||f[0].point.y>=1.15)&&(u=!0,d=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=at(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return d||this.resetPetRub(),u}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":this.desk.isGamepadActive()&&(this.gpInputLive||this.elapsed-this.lastGamepadInput<3.5)?"手柄开黑中 🎮":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle}}startTreatMode(t){this.currentSkin?.id!=="dafeiyu"&&(this.isHandoverActive()&&this.cancelHandover(),t&&(this.treatFlavor=t,this.applyTreatFlavorMaterials()),this.wake("gentle"),this.isCross=!1,this.annoy=0,this.idleAct=null,this.treatActive=!0,this.treatAmount=1,this.treatPhase="tracking",this.treatNearTime=0,this.treatSwatUntil=-100,this.treatAfterglowUntil=-100,this.treatLastLickCycle=Math.floor(this.treatLickPhase/(Math.PI*2)),this.treatNextHeartAt=this.elapsed+.25,this.computeTreatMouthWorld(),this.treatGoalPos.set(this.treatMouthWorld.x+.72,this.treatMouthWorld.y+.14,this.treatMouthWorld.z+.28),this.treatPopScale<.05&&this.treatPos.copy(this.treatGoalPos),this.wakeRendering(),this.emitTreatStatus(!0))}stopTreatMode(){const t=this.treatActive||this.treatPhase!=="idle"||this.treatAutoDemo;this.treatActive=!1,this.treatAutoDemo=!1,this.treatSqueezing=!1,this.treatHasPointer=!1,this.treatPhase="idle",this.treatNearTime=0,this.treatSwatUntil=-100,this.treatAfterglowUntil=-100,t&&(this.wakeRendering(),this.emitTreatStatus(!0))}setTreatFlavor(t){this.treatFlavor=t,this.applyTreatFlavorMaterials(),this.emitTreatStatus(!0)}setTreatPointer(t,e,i){this.treatPointerClientX=t,this.treatPointerClientY=e,this.treatHasPointer=!0,this.treatSqueezing=!!i,this.treatActive&&(this.lastInput=this.elapsed,this.wakeRendering())}setTreatAutoDemo(t){const e=!!t;this.treatAutoDemo=e,this.treatAutoStartMs=performance.now(),e&&(!this.treatActive||this.treatPhase==="idle"||this.treatPhase==="afterglow")&&this.startTreatMode(this.treatFlavor),this.wakeRendering(),this.emitTreatStatus(!0)}getTreatStatus(){return{active:this.treatActive,phase:this.treatPhase,amount:at(this.treatAmount,0,1),flavor:this.treatFlavor,fedCount:this.treatFedCount,autoDemo:this.treatAutoDemo}}emitTreatStatus(t=!1){if(!this.onTreatUpdate)return;const e=performance.now();!t&&e-this.treatLastEmitMs<65||(this.treatLastEmitMs=e,this.onTreatUpdate(this.getTreatStatus()))}getTreatPouchTexture(t){let e=this.treatPouchTexCache.get(t);return e||(e=sb(t),this.treatPouchTexCache.set(t,e)),e}getTreatPureeTexture(t){let e=this.treatPureeTexCache.get(t);return e||(e=rb(t),this.treatPureeTexCache.set(t,e)),e}buildTreatProp(){const t=pa[this.treatFlavor],e=this.getTreatPouchTexture(this.treatFlavor),i=this.getTreatPureeTexture(this.treatFlavor),n=ab();this.treatBodyMat=ao(e,.22,.16,t.pouchBase,34),this.treatPureeMat=ao(i,.3,.18,t.pureeHighlight,22);const r=gs("#d5dce5",.44,.22,"#f5f8fc"),a=gs("#695446",.08,.05,"#8a705d"),o=ao(n,.48,.24,"#eef3f9",26);this.headsetShaderMats.push(this.treatBodyMat,this.treatPureeMat,r,a,o);const l=new ni(.048,18,14);l.scale(1.26,.88,.88);const c=new ni(.036,16,12);c.scale(1.12,.96,.92),c.translate(.024,.01,.008);const h=Di([{geo:l},{geo:c}]);l.dispose(),c.dispose(),this.treatPureeMesh=new dt(h,this.treatPureeMat),this.treatPureeMesh.position.set(-.014,0,0),this.treatPureeMesh.renderOrder=32;const u=new ze(.068,.042,.072,20);u.rotateZ(-Math.PI/2),u.scale(1,1,.46),this.treatNozzleMesh=new dt(u,r),this.treatNozzleMesh.position.set(.042,0,0),this.treatNozzleMesh.renderOrder=31;const d=new ys(.036,14);d.rotateY(-Math.PI/2),d.scale(1,1,.48);const f=new dt(d,a);f.position.set(.005,0,0),f.renderOrder=31;const m=new ze(.088,.07,1,24);m.rotateY(Math.PI),m.rotateZ(-Math.PI/2),m.translate(.5,0,0),m.scale(1,1,.44),this.treatBodyMesh=new dt(m,this.treatBodyMat),this.treatBodyMesh.position.set(.076,0,0),this.treatBodyMesh.renderOrder=30;const v=new ze(.028,.028,.195,16);this.treatRolledMesh=new dt(v,o),this.treatRolledMesh.position.set(.68,0,0),this.treatRolledMesh.renderOrder=31,this.treatGroup.add(this.treatPureeMesh,f,this.treatNozzleMesh,this.treatBodyMesh,this.treatRolledMesh),this.treatGroup.visible=!1,this.scene.add(this.treatGroup)}applyTreatFlavorMaterials(){const t=pa[this.treatFlavor];this.treatBodyMat&&(this.treatBodyMat.uniforms.uMap.value=this.getTreatPouchTexture(this.treatFlavor),this.treatBodyMat.uniforms.uRim.value.set(t.pouchBase),this.treatPureeMat.uniforms.uMap.value=this.getTreatPureeTexture(this.treatFlavor),this.treatPureeMat.uniforms.uRim.value.set(t.pureeHighlight))}computeTreatMouthWorld(){this.headMount.updateMatrixWorld(!1);const t=this.surfaceZ(0,-.105)+.06;this.treatMouthWorld.set(0,-.105,t).applyMatrix4(this.headMount.matrixWorld)}updateTreatState3D(t,e){if(!this.treatActive){this.treatPopScale+=(0-this.treatPopScale)*Zt(14,t),this.treatPopScale<.005&&(this.treatPopScale=0),this.treatLickAmt+=(0-this.treatLickAmt)*Zt(14,t),this.treatHugAmt+=(0-this.treatHugAmt)*Zt(12,t),this.treatBlissAmt+=(0-this.treatBlissAmt)*Zt(9,t),this.treatImpatientAmt+=(0-this.treatImpatientAmt)*Zt(12,t),this.treatPopScale<=.005&&(this.treatGroup.visible=!1);return}if(this.privacyMode||this.peekEdge!=="none"){this.stopTreatMode();return}this.lastInput=e,this.computeTreatMouthWorld();const i=this.treatMouthWorld.z+.16,n=this.treatMouthWorld.y+.052;let r=this.treatSqueezing;if(this.treatAutoDemo){const M=(performance.now()-this.treatAutoStartMs)/1e3;if(this.treatPhase==="afterglow")r=!1;else if(M<.85){const x=M/.85;this.treatGoalPos.set(this.treatMouthWorld.x+(.68+Math.sin(x*Math.PI*2)*.16),n+.08+Math.cos(x*Math.PI*2)*.12,i+.05),r=!1}else if(M<1.25){const x=le(.85,1.25,M);this.treatGoalPos.set(gt(this.treatMouthWorld.x+.68,this.treatMouthWorld.x+.01,x),gt(n+.2,n,x),gt(i+.05,i,x)),r=!1}else{const x=Math.sin(this.treatLickPhase*.25)*.016;this.treatGoalPos.set(this.treatMouthWorld.x+.01+x,n,i),r=!0}}else if(this.treatHasPointer){const M=this.canvas.getBoundingClientRect();if(M.width>4&&M.height>4){const x=at((this.treatPointerClientX-M.left)/M.width*2-1,-1.05,1.05),w=at(1-(this.treatPointerClientY-M.top)/M.height*2,-1.05,1.05);this.treatNdc.set(x,w),this.camera.updateMatrixWorld(!1),this.raycaster.setFromCamera(this.treatNdc,this.camera),this.treatPlane.constant=-i,this.raycaster.ray.intersectPlane(this.treatPlane,this.treatHit)&&this.treatGoalPos.set(at(this.treatHit.x,this.treatMouthWorld.x-1.55,this.treatMouthWorld.x+1.55),at(this.treatHit.y,.32,this.treatMouthWorld.y+.72),i)}}const a=this.treatPhase,l=Math.hypot(this.treatGoalPos.x-this.treatMouthWorld.x,this.treatGoalPos.y-n)<.62;if(this.treatPhase==="afterglow"){if(e>=this.treatAfterglowUntil)if(this.treatAutoDemo)this.treatAmount=1,this.treatPhase="tracking",this.treatAutoStartMs=performance.now(),this.treatNearTime=0;else{this.stopTreatMode();return}}else if(l&&r&&this.treatAmount>.001){this.treatPhase="licking",this.treatNearTime=0,this.treatSwatUntil=-100,this.treatGoalPos.x=gt(this.treatGoalPos.x,this.treatMouthWorld.x+.01,.72),this.treatGoalPos.y=gt(this.treatGoalPos.y,n,.76),this.treatGoalPos.z=i,this.treatAmount=Math.max(0,this.treatAmount-t*.235),this.treatLickPhase=(this.treatLickPhase+t*15.8)%(Math.PI*200);const M=Math.floor(this.treatLickPhase/(Math.PI*2));if(M!==this.treatLastLickCycle&&(this.treatLastLickCycle=M,We.playTreatLick(),this.sSquash.kick(.14)),e>=this.treatNextHeartAt){this.treatNextHeartAt=e+.36+Math.random()*.2;const x=Math.random()<.5?-1:1,w=new C(this.treatMouthWorld.x+x*(.34+Math.random()*.16),this.treatMouthWorld.y+.18+Math.random()*.12,this.treatMouthWorld.z+.14);this.spawnFx("heart",w,new C(x*.1,.46,.02),.22,1.35)}if(this.treatAmount<=.001){this.treatAmount=0,this.treatPhase="afterglow",this.treatAfterglowUntil=e+2.55,this.treatFedCount+=1,We.playTreatFinish(),this.sSquash.kick(-.36);for(const x of[-1,0,1])this.spawnFx(x===0?"sparkle":"heart",new C(this.treatMouthWorld.x+x*.34,this.treatMouthWorld.y+.24+(x===0?.14:0),this.treatMouthWorld.z+.16),new C(x*.24,.54,.05),x===0?.26:.24,1.45);this.emitTreatStatus(!0)}}else l?(this.treatNearTime+=t,this.treatNearTime>3&&e>this.treatSwatUntil+1.4&&(this.treatSwatUntil=e+.95,this.treatSwatSide=this.treatGoalPos.x<this.treatMouthWorld.x?-1:1,this.treatNearTime=1.2,We.playTreatSwat(),this.sSquash.kick(.28),this.spawnFx("sparkle",new C(this.treatPos.x,this.treatPos.y+.12,this.treatPos.z+.06),new C(this.treatSwatSide*.2,.28,.04),.19,.55)),this.treatPhase=e<this.treatSwatUntil?"impatient":"approach"):(this.treatNearTime=Math.max(0,this.treatNearTime-t*1.4),this.treatPhase=e<this.treatSwatUntil?"impatient":"tracking");this.treatPhase==="afterglow"?this.treatLickPhase=(this.treatLickPhase+t*7.8)%(Math.PI*200):this.treatPhase!=="licking"&&(this.treatPawBouncePhase=(this.treatPawBouncePhase+t*(this.treatPhase==="approach"?9.5:6.4))%(Math.PI*2),this.treatSniffPhase=(this.treatSniffPhase+t*13)%(Math.PI*2));const c=this.treatPhase==="licking",h=this.treatPhase==="afterglow",u=this.treatPhase==="impatient";this.treatLickAmt+=((c?1:0)-this.treatLickAmt)*Zt(c?18:12,t),this.treatHugAmt+=((c?1:0)-this.treatHugAmt)*Zt(c?14:10,t),this.treatBlissAmt+=((c||h?1:0)-this.treatBlissAmt)*Zt(12,t),this.treatImpatientAmt+=((u?1:0)-this.treatImpatientAmt)*Zt(16,t);const d=h?0:1;if(this.treatPopScale+=(d-this.treatPopScale)*Zt(d?18:14,t),this.treatPos.lerp(this.treatGoalPos,Zt(c?24:20,t)),u){const M=Math.sin(at((this.treatSwatUntil-e)/.95,0,1)*Math.PI);this.treatPos.x+=this.treatSwatSide*M*.04}const f=this.treatPos.x<this.treatMouthWorld.x-.14?-1:1;this.treatDirVec.set(f*.8,-.5,.32).normalize();const m=-this.treatDirVec.y*f,v=this.treatDirVec.x*f,g=Math.sin(this.treatLickPhase)*.014,p=.24,S=.36;f>0?(this.treatGripL.set(this.treatPos.x+this.treatDirVec.x*p-m*.105-.015,this.treatPos.y+this.treatDirVec.y*p-v*.105+.02+g,this.treatPos.z+this.treatDirVec.z*p+.075),this.treatGripR.set(this.treatPos.x+this.treatDirVec.x*S+m*.135+.02,this.treatPos.y+this.treatDirVec.y*S+v*.135-g,this.treatPos.z+this.treatDirVec.z*S+.075)):(this.treatGripL.set(this.treatPos.x+this.treatDirVec.x*S-m*.135-.02,this.treatPos.y+this.treatDirVec.y*S-v*.135+g,this.treatPos.z+this.treatDirVec.z*S+.075),this.treatGripR.set(this.treatPos.x+this.treatDirVec.x*p+m*.105+.015,this.treatPos.y+this.treatDirVec.y*p+v*.105+.02-g,this.treatPos.z+this.treatDirVec.z*p+.075)),(a!==this.treatPhase||c)&&this.emitTreatStatus(a!==this.treatPhase)}syncTreatPropTransform(){if(this.treatPopScale<=.008){this.treatGroup.visible=!1;return}this.treatGroup.visible=!0,this.treatGroup.position.copy(this.treatPos),this.treatQuat.setFromUnitVectors(this.treatXAxis,this.treatDirVec),this.treatGroup.quaternion.copy(this.treatQuat),this.treatGroup.scale.setScalar(this.treatPopScale);const t=at(this.treatAmount,.12,1),e=.24+t*.52;this.treatBodyMesh.scale.set(e,1,1),this.treatRolledMesh.position.x=.076+e+.014;const i=1+(1-t)*.62;this.treatRolledMesh.scale.set(i,1,i);const n=this.treatPhase==="licking",r=n?.5+.5*Math.sin(this.treatLickPhase):0,a=this.treatAmount>.01?n?1.08+.24*(1-r):this.treatSqueezing?1.18:.82:.01;this.treatPureeMesh.scale.setScalar(a),this.treatPureeMesh.visible=this.treatAmount>.01}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,n=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1)),t==="abrupt"&&n&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}isMousing(){return!this.privacyMode&&!this.asleep&&(this.leftMouseDown||this.rightMouseDown||this.desk.pad.enabled&&this.desk.pad.points.length>0||this.elapsed-this.lastMouse<1.35)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}triggerTailKey(t,e){this.tailTap.keyId=t,this.tailTap.from=this.tailTap.reach,this.tailTap.t0=this.elapsed,this.tailTap.dur=.135,this.tailTap.down=!0,this.tailTap.landAt=this.elapsed,this.desk.setKeyDown(t,!0),this.sSquash.kick(.24),this.showKeyBubbles&&this.spawnKeyPopup(t,e,1),window.setTimeout(()=>{this.tailTap.down||this.desk.setKeyDown(t,!1)},170)}spawnKeyPopup(t,e,i){if(this.peekAmt>.35||this.desk.isGamepadActive())return;const n=e.length>6?e.slice(0,6):e,{tex:r,aspect:a}=tb(n),o=new Hs({map:r,transparent:!0,depthTest:!1}),l=new Mr(o),c=.25,h=c*a;l.scale.set(h,c,1),l.renderOrder=40;const u=this.desk.keyTopWorld(t,this.tmpV2);if(l.position.set(u.x,u.y+.14,u.z),this.scene.add(l),this.popups.push({keyId:t,sprite:l,baseW:h,baseH:c,t0:this.elapsed,upAt:null,side:i}),this.popups.length>5){const d=this.popups.shift();this.scene.remove(d.sprite),d.sprite.material.dispose()}}spawnFx(t,e,i,n,r){const a=new Hs({map:ro(t),transparent:!0,depthTest:!1}),o=new Mr(a);o.position.copy(e),o.scale.set(n,n,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:r,size:n,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sDeskHop.kick(.7),this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new C(t.x,t.y+.08,t.z+.04),new C(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new C(t.x+e*.07,t.y+.05,t.z+.06),new C(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const n=this.tmpMat4.elements,r=n[0]-t*n[3];return Math.abs(r)<1e-6?this.camAnchor.x:((t*n[7]-n[4])*e+(t*n[11]-n[8])*i+(t*n[15]-n[12]))/r}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,n=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,r=i*(1-at(this.peekAmt,0,1)),a=this.desk.getLayoutId(),o=this.desk.isTabletActive()?1:0,l=this.desk.pad.enabled&&!this.desk.isTabletActive()&&!this.desk.isGamepadActive(),c=`${l?1:0}|${r.toFixed(4)}|${n.toFixed(4)}|${a}|${o}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}`;if(c!==this.lastCamKey){this.lastCamKey=c;const E=a==="108"?9.7:a==="98"?8.95:8.1,nt=(a==="108"?1.98:a==="98"?1.79:1.56)+o*.12,xt=Math.tan(this.camera.fov*Math.PI/360),zt=nt/(xt*Math.max(.55,this.camera.aspect)),re=Math.max(E,zt)/Math.max(.25,this.renderScale);if(this.camera.position.set(this.camAnchor.x+Math.sin(r)*Math.cos(n)*re,this.camAnchor.y+Math.sin(n)*re,this.camAnchor.z+Math.cos(r)*Math.cos(n)*re),this.camera.lookAt(this.camAnchor),!this.desktopStage?.geometry)if(l){const pe=this.camera.aspect,ue=.2/nt;this.camera.setViewOffset(pe,1,-pe*ue,-ue/2,pe*(1+ue),1+ue)}else this.camera.view?.enabled&&this.camera.clearViewOffset()}if(this.film){const E=this.film,nt=E.player.currentTime,xt=E.player.poll(this.gameActive||this.fpsCap===30?30:50),zt=E.player.currentTime;if(this.handoverInterrupted())this.cancelHandover();else if(xt==="failed"||!this.matchesCastView())this.finishCastHandover(!1);else if(xt==="ended")this.finishCastHandover(!0);else if(xt==="playing"){E.visible||(this.resetSeatedRestPose(),E.visible=!0,this.setSeatedCatVisible(!1),E.player.mesh.visible=!0),this.desk.update(t,this.leftMouseDown,this.rightMouseDown,this.sDeskHop.step(0,t),0,!1),this.catShadow.visible=!1,this.updateTransientFx(t,e),We.setPurrIntensity(0),!E.yowled&&nt>=jv&&zt>=ru.cueSeconds&&(E.yowled=!0,We.playHandoverSquabble("cat","cat","short"));return}}this.strokes=this.strokes.filter(E=>e-E<1);const h=this.strokes.length;this.excite+=(Math.min(1,h/7.5)-this.excite)*Zt(7.5,t);const u=!this.privacyMode&&this.peekPreviewEdge!=="none",d=!this.privacyMode&&!u&&(this.isDragging||e<this.scruffDemoUntil),f=!this.privacyMode&&(u||this.peekEdge!=="none"&&!d),m=u?.9:f?1:0;this.peekAmt=at(this.sPeek.step(m,t),0,1.06);const v=at(this.peekAmt,0,1),g=f&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||u?1:0;this.peekHover=at(this.sPeekHover.step(g,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=at(this.sScruff.step(d?1:0,t),0,1.12);const p=at(this.scruffAmt,0,1),S=d?at(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=at(this.sScruffSwing.step(S,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const M=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((M?1:0)-this.dizzyAmt)*Zt(M?14:5.5,t),this.dizzyAmt<.004&&!M&&(this.dizzyAmt=0);const x=at(this.dizzyAmt,0,1);x>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+x*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const w=!this.privacyMode&&!d&&e<this.boopUntil,_=w?e-this.boopStartAt:-1;if(this.boopAmt+=((w?1:0)-this.boopAmt)*Zt(w?18:8,t),this.boopAmt<.004&&!w&&(this.boopAmt=0),this.boopCrossEye=w&&_>=0&&_<1.62?Math.sin(Math.min(1,_/.08)*(Math.PI*.5))*(1-Math.max(0,(_-1.18)/.44)):0,w&&_>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const E of[-1,0,1]){const nt=this.tmpFxPos.set(E*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",nt,new C(E*.45,-.1+Math.random()*.12,.42),.16-Math.abs(E)*.03,.38)}}this.boopShake=w&&_>=.42&&_<.84?Math.sin((_-.42)*44)*.2*(1-(_-.42)/.42):0;const b=!this.privacyMode&&!this.isCross&&!d&&!w&&e<this.chinUntil;if(this.chinAmt+=((b?1:0)-this.chinAmt)*Zt(10,t),this.chinAmt<.004&&!b&&(this.chinAmt=0),b&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const E=Math.random()<.5?-1:1,nt=this.tmpFxPos.set(E*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",nt,new C(E*.08,.44,.02),.22,1.45)}this.tailRecoil=at(this.sTailRecoil.step(0,t),0,1.2);const y=!this.privacyMode&&!this.isCross&&!d&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((y?1:0)-this.tailGlanceAmt)*Zt(12,t),this.tailGlanceAmt<.004&&!y&&(this.tailGlanceAmt=0);const I=!this.privacyMode&&!d&&!w&&!M?$v(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(I.open-this.tailYowlAmt)*Zt(38,t),this.tailYowlAmt<.004&&I.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(I.width-this.tailYowlWidth)*Zt(28,t),this.updateTreatState3D(t,e);const P=this.embedded?20:28,L=e-this.lastInput,N=d||M||f||w||b||this.treatActive||this.petting||this.desk.pad.enabled&&this.desk.pad.points.length>0||this.idleAct!==null&&["doze","yawn","stretch","groom","knead"].includes(this.idleAct.kind);!this.asleep&&!this.privacyMode&&!N&&L>P&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const U=this.asleep&&!this.privacyMode&&!d&&!M?1:0;this.sleepAmt+=(U-this.sleepAmt)*Zt(U?1.5:6.5,t),this.sleepAmt<.002&&!U&&(this.sleepAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Zt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const D=this.petting&&!this.privacyMode&&!this.isCross&&!d&&!w&&!M;this.pointerSamples=this.pointerSamples.filter(E=>e-E.t<=.22);const B=this.pointerSamples.reduce((E,nt)=>E+nt.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!d&&!w&&!M&&!b&&e-this.lastKey>.9&&this.pointerSamples.length>=4&&B>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const z=!this.asleep&&!this.privacyMode&&!this.isCross&&!d&&!w&&!M&&(e<this.curiousUntil||this.treatActive&&(this.treatPhase==="tracking"||this.treatPhase==="approach")),J=at(this.sCurious.step(z?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!d?(h>8.5?this.pokeAnnoy((h-8.5)*.055*t):this.isCross&&e-this.lastKey<.9&&h>=4&&(this.lastPoke=e),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const H=at(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),!this.idleAct&&!this.asleep&&!this.privacyMode&&!d&&!f&&!w&&!M&&!b&&!D&&!this.treatActive&&!this.isCross&&!z){const E=new Date().getHours(),nt=E>=23||E<5,xt=this.embedded?13.5:nt?16:20.5,zt=this.embedded?10:nt?11.5:14.5;if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(!this.dozeDoneThisIdle&&L>xt&&L<P-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&L>zt&&L<xt)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&L>2.6){const re=L>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],pe=re[Math.floor(Math.random()*re.length)],ue={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:pe,t0:e,dur:ue[pe],side:Math.random()<.5?-1:1},this.nextIdleAct=e+ue[pe]+3.2+Math.random()*4.2}}const G=this.idleAct,Z=G?at((e-G.t0)/G.dur,0,1):0,Mt=G?le(0,.25,Z)*(1-le(.7,1,Z)):0;let et=0,Y=0,ot=0,pt=0,vt=0,ft=0,kt=0,Se=0,Gt=0,ee=0,he=0,rt=0;if(G&&G.kind==="doze")if(Z<.54){const E=Z/.54,nt=E<.42?Math.sin(E/.42*Math.PI)*.45:le(.38,1,E);et=Math.min(.86,.25+nt*.65),Y=nt,rt=G.side*.14*nt}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const E=(Z-.54)/.46;et=E>.72?Math.sin((E-.72)/.28*Math.PI)*.75:0,Y=-.18*(1-le(0,.35,E)),rt=-G.side*.12*Math.sin(Math.min(1,E/.55)*Math.PI)}else if(G&&G.kind==="yawn")ot=le(.06,.34,Z)*(1-le(.68,.94,Z)),Z>.82&&Z<.96&&(rt=Math.sin((Z-.82)*58)*.09*(1-(Z-.82)/.14));else if(G&&G.kind==="stretch")pt=le(.06,.28,Z)*(1-le(.74,.96,Z));else if(G&&G.kind==="groom"){if(vt=le(0,.14,Z)*(1-le(.86,1,Z)),Z>=.12&&Z<.44){const E=(Z-.12)/.32*2,nt=Math.sin(E%1*Math.PI);ft=nt,ee=.16*nt,he=G.side*.14}else if(Z>=.44&&Z<.84){const nt=(Z-.44)/.4*2%1,xt=Math.sin(le(.18,.78,nt)*Math.PI);G.side<0?kt=xt:Se=xt,he=G.side*(-.12+Math.sin(nt*Math.PI)*.18)}else if(Z>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const E of[0,1]){const nt=this.tmpFxPos.set(G.side*(.44+E*.14),.16-E*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",nt,new C(G.side*.12,.26,.04),.22-E*.04,.65)}}}else G&&G.kind==="knead"&&(Gt=le(0,.14,Z)*(1-le(.84,1,Z)),this.kneadPhase+=t*4.4);this.dozeLidClose+=(et-this.dozeLidClose)*Zt(12,t),this.dozeNod+=(Y-this.dozeNod)*Zt(9,t),this.yawnAmt+=(ot-this.yawnAmt)*Zt(12,t),this.stretchAmt+=(pt-this.stretchAmt)*Zt(8,t),this.groomAmt+=(vt-this.groomAmt)*Zt(12,t),this.groomLickAmt+=(ft-this.groomLickAmt)*Zt(18,t),this.groomEarPressL+=(kt-this.groomEarPressL)*Zt(16,t),this.groomEarPressR+=(Se-this.groomEarPressR)*Zt(16,t),this.kneadAmt+=(Gt-this.kneadAmt)*Zt(9,t);const Tt=(D||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!d&&!w;this.squintAmt+=((Tt?1:0)-this.squintAmt)*Zt(w?32:12,t);const St=this.isMousing(),Ft=this.sDeskHop.step(0,t);this.desk.update(t,this.leftMouseDown,this.rightMouseDown,Ft,this.privacyClose,St),this.desk.deskGroup.position.y=-v*1.65,this.desk.deskGroup.visible=v<.85,this.catShadow.visible=this.chromaKeyBg===null&&v<.35;const Et=e-this.lastKey<.65||this.paws.L.down||this.paws.R.down,Jt=this.paws.L.down&&(!this.paws.R.down||this.paws.L.t0>=this.paws.R.t0)?this.paws.L:this.paws.R.down?this.paws.R:null,Rt=1-v,$t=this.gait.amt*Rt;$t>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const ce=this.gait.phase,oe=this.proneAmt*Rt,F=this.desk.isGamepadActive()&&!this.asleep&&!this.privacyMode&&p<.12&&v<.25;let Ae=0;if(p>.08)Ae=-this.scruffSwing*.19*p;else if(f)Ae=0;else if(F)Ae=at(this.gpStickX*.15,-.18,.18);else if(St)Ae=-.24;else if(Jt&&Jt.keyId){const E=this.desk.keyTopWorld(Jt.keyId,this.tmpV1);Ae=at((E.x-.14)*.15,-.22,.22)}else this.tailTap.reach>.1?Ae=.08*this.tailTap.reach:this.kneadAmt>.05&&(Ae=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const Yt=p>.1?-.04*p:f?0:F?.08+.07*this.excite:Et?.09+.08*this.excite:J*.07+this.stretchAmt*.16+this.kneadAmt*.06+(D?-.05:0),Ce=(this.sleepAmt*.2+(D?.06:0)+this.dozeNod*.07-J*.04-this.yawnAmt*.06-this.stretchAmt*.12-p*.07)*Rt+(D?.025*v:0)+Math.sin(e*2)*.014;this.bend.x=this.sShift.step(Ae*Rt,t)*Rt,this.bend.z=this.sHunch.step(Yt*Rt,t)*Rt,this.bend.squash=this.sSquash.step(Ce,t),this.bend.bellySwell=(this.sleepAmt*.095+(Et?.035:0)-p*.16-this.stretchAmt*.05)*Rt,$t>.001&&(this.bend.x+=Math.sin(ce)*.05*$t,this.bend.squash+=Math.sin(ce*2)*.03*$t),oe>.001&&(this.bend.squash+=oe*.22,this.bend.bellySwell+=oe*.1);const _t=at(p*this.scruffSwing*.21,-.38,.38),Re=this.homePos.x+Math.sin(_t)*1.32,Xt=this.homePos.y+p*.08+(1-Math.cos(_t))*.55,Qt=this.homePos.z,R=this.peekVisualEdge==="left"?-1:1,T=-R,V=this.camAnchor.y+.08,ht=this.homePos.z+.35;if(v>.004){this.camera.updateMatrixWorld(!1);const E=ms*this.catRoot.scale.y,nt=this.peekHover*.12,xt=this.frustumEdgeX(R,V,ht),zt=R*1.28,pe=xt+T*(.34+nt)+Math.sin(zt)*E,ue=V-Math.cos(zt)*E;this.catRoot.position.set(gt(Re,pe,v),gt(Xt,ue,v),gt(Qt,ht,v)),this.catRoot.rotation.z=gt(_t,zt,v),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(Re,Xt,Qt),this.catRoot.rotation.z=_t;this.catRoot.rotation.x=oe*-1.32+Math.sin(ce*2)*.02*$t,($t>.001||oe>.001)&&(this.catRoot.rotation.z+=Math.sin(ce)*.03*$t,this.catRoot.position.y-=oe*.16,this.catRoot.position.z+=oe*.3,this.catRoot.updateMatrixWorld(!0));const st=at(this.scruffSwing,-1.6,1.6);for(let E=0;E<this.hindPaws.length;E++){const nt=this.hindPaws[E],xt=ce+(E===0?Math.PI:0),zt=Math.max(0,Math.sin(xt))*$t,re=Math.cos(xt)*$t;nt.mesh.visible=v<.3,nt.mesh.position.set(nt.baseX*(1-p*.28+oe*.3)+p*st*.04+re*.085,nt.baseY-p*.1+Math.abs(st)*p*.015+zt*.075,nt.baseZ+p*.05-oe*.28+re*.055),nt.mesh.rotation.x=p*.45+zt*.55,nt.mesh.rotation.z=p*st*.14}const wt=Math.tanh(this.cursorNdc.x*1.45),At=Math.tanh(this.cursorNdc.y*1.35);let tt=wt,it=At;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const E=at((this.lastMouseNX-.5)*2,-1,1),nt=at((.5-this.lastMouseNY)*2,-1,1),xt=Math.tanh(E*1.15),zt=Math.tanh(nt*(nt>0?.82:1.05)),re=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),pe=this.cursorOverCat?1:1-le(.38,.82,re);tt=gt(xt,wt,pe),it=gt(zt,At,pe)}const Ct=e-this.cursorActiveAt<2.5;let k=0,j=-.03,$=0,ut=0,ct=0;if(this.privacyMode)j=.09,$=.05;else if(this.treatActive&&this.treatPhase!=="idle"){const E=this.treatPos.x-this.treatMouthWorld.x,nt=this.treatPos.y-this.treatMouthWorld.y,xt=Math.tanh(E*1.35),zt=Math.tanh(nt*1.45);if(this.treatPhase==="licking"){const re=Math.sin(this.treatLickPhase)*.068;k=at(xt*.16,-.22,.22),j=.06+re,$=Math.sin(this.treatLickPhase*.5)*.09,ut=at(xt*.6,-.6,.6),ct=-.35}else this.treatPhase==="afterglow"?(k=Math.sin(this.treatLickPhase*.5)*.11,j=-.05,$=Math.sin(this.treatLickPhase*.45)*.12,ut=0,ct=0):(k=at(xt*.34,-.38,.38),j=at(-.04-zt*.22,-.28,.2),$=at(xt*.16,-.2,.2),ut=at(xt*1.02,-1,1),ct=at(zt*.95,-1,1))}else if(this.asleep)j=.16,$=.08;else if(p>.15)j=-.08,$=-this.scruffSwing*.1*p,ut=at(this.scruffSwing*.45,-.75,.75),ct=.15;else if(this.chinAmt>.2)this.rub+=t*3.6,j=-.22*this.chinAmt,$=Math.sin(this.rub)*.11*this.chinAmt;else if(D)this.rub+=t*4.5,k=this.petX*.16,j=-.1,$=Math.sin(this.rub)*.14;else if(F&&(this.gpInputLive||e-this.lastGamepadInput<2.2))k=at(this.gpStickX*.16,-.2,.2),j=.05-this.gpStickY*.06,$=at(this.gpStickX*.11,-.14,.14),ut=at(this.gpStickX*.62,-.72,.72),ct=at(-.34+this.gpStickY*.22,-.68,.25);else if(Ct&&(z||e-this.lastKey>.65))k=tt*(.2+J*.14),j=-.04-it*.14,$=tt*(.05+J*.13),ut=tt,ct=it;else if(Jt&&Jt.keyId){const E=this.desk.keyTopWorld(Jt.keyId,this.tmpV1),nt=at((E.x-.12)*.42,-1,1);k=nt*.18,j=.04,$=nt*.07,ut=nt*.68,ct=-.52}if(G){if(G.kind==="tilt"&&($+=G.side*.19*Mt),G.kind==="look"&&(k+=G.side*.22*Mt,ut=gt(ut,G.side*.85,Mt)),G.kind==="doze"&&(j+=this.dozeNod*.3,$+=rt,Z>=.54)){const E=(Z-.54)/.46;ut=Math.sin(Math.min(1,E/.65)*Math.PI*2)*.78,ct=.12}G.kind==="yawn"&&(j-=this.yawnAmt*.22,$+=rt),G.kind==="stretch"&&(j-=this.stretchAmt*.16),G.kind==="groom"&&(j+=ee,$+=he),G.kind==="knead"&&(j+=.06*this.kneadAmt,$+=Math.sin(this.kneadPhase)*.08*this.kneadAmt)}this.tailGlanceAmt>.05&&(k=gt(k,.3,this.tailGlanceAmt*.82),ut=gt(ut,.9,this.tailGlanceAmt*.85),ct=gt(ct,-.32,this.tailGlanceAmt*.6)),H>.05&&(k=gt(k,this.crossHuffDir*.2,H*.65),ut=gt(ut,this.crossHuffDir*.72,H*.65)),this.tailYowlAmt>.02&&(j-=this.tailYowlAmt*.1);const bt=e-this.wakeAt,qt=bt>=0&&bt<.55?Math.sin(bt*36)*.2*(1-bt/.55):0,ne=x*(1-p*.55);ne>.01&&($+=Math.sin(this.dizzyWobblePhase)*.2*ne,k+=Math.cos(this.dizzyWobblePhase*.5)*.14*ne,j+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*ne);const K=this.dizzyUntil-e,yt=!d&&x>.12&&K>0&&K<.42?Math.sin((1-K/.42)*Math.PI*6)*.24*(K/.42):0;oe>.001&&(j+=oe*.95),this.headRot.pitch=this.sPitch.step(j,t),this.headRot.yaw=this.sYaw.step(k,t),this.headRot.roll=this.sRoll.step($,t)+qt+this.boopShake+yt,this.deformCatBody(),this.placeHeadAndCollar(),this.updateNameTag3D(t);const Bt=Math.max(this.yawnAmt,this.tailYowlAmt);if(Bt>.04){const E=Math.min(1,Bt);if(this.tailYowlAmt>this.yawnAmt){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const zt=(.48+.54*E)*this.tailYowlWidth,re=.16+.86*E;this.yowlGroup.scale.set(zt,re,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*E,.14+.86*E,1);const xt=this.mouthEnabled&&Bt<.09;this.mouthTube.mesh.visible=xt,this.blepMesh.visible=xt&&this.currentContour.mouthShape==="blep"}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.mouthEnabled&&this.currentContour.mouthShape==="blep";const lt=this.treatPhase==="licking"?.52+.48*Math.sin(this.treatLickPhase):0,te=this.treatPhase==="afterglow"?Math.max(0,Math.sin(this.treatLickPhase))*.72:0,Ee=Math.max(lt*this.treatLickAmt,te);if(this.groomLickAmt>.08||Ee>.08){this.lickTongueMesh.visible=!0;const E=this.surfaceZ(0,-.112)+.032;if(Ee>=this.groomLickAmt){const nt=.58+.62*Math.min(1,Ee),xt=this.treatPhase==="afterglow"?Math.sin(this.treatLickPhase*.5)*.036:0,zt=this.treatPhase==="licking"?-.106-lt*.034:-.106,re=this.treatPhase==="licking"?E+.014+lt*.022:E+.012;this.lickTongueMesh.position.set(xt,zt,re),this.lickTongueMesh.scale.set(.95*nt,1.24*nt,1)}else{const nt=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,E),this.lickTongueMesh.scale.set(.88*nt,1.08*nt,1)}}else this.lickTongueMesh.visible=!1;if(this.noseMesh){const E=this.treatPhase==="approach"?Math.sin(this.treatSniffPhase)*.011:this.treatPhase==="licking"?Math.sin(this.treatLickPhase)*.008:0;this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014+E}const Ie=at(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(Ie>.015){this.headsetGroup.visible=!0;const E=Math.min(1,Ie),nt=(1-E)*.42,xt=gt(.84,1,E)+Math.max(0,Ie-1)*.14;this.headsetGroup.position.set(0,nt,0),this.headsetGroup.scale.setScalar(xt);const zt=.5+.5*Math.sin(e*2.3+this.excite*2),re=.88+.12*Math.sin(e*5.2)+this.excite*.16,pe=at(gt(.83,.24,zt*.58)*re,0,1),ue=at(gt(.96,.95,zt*.58)*re,0,1),jt=at(gt(.24,.92,zt*.58)*re,0,1);this.headsetLedMat.color.setRGB(pe,ue,jt);const De=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*De,.97*De,.82*De)}else this.headsetGroup.visible=!1;const li=this.sGazeX.step(ut,t),Mi=this.sGazeY.step(ct,t),rn=.12*this.excite*(1-H)+.16*J+.14*v*(.4+.6*this.peekHover)+(this.treatActive&&(this.treatPhase==="tracking"||this.treatPhase==="approach")?.16:0)-.2*this.treatBlissAmt-.34*this.treatImpatientAmt-(D?.15:0)-.56*H-.22*p-.28*x-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,Ei=this.sEars.step(rn,t),kn=G&&G.kind==="ear"?Math.sin(Z*Math.PI*2)*.22:0,Pi=this.currentContour.earShape==="floppy";for(const E of this.ears){const nt=G&&G.kind==="ear"&&G.side===E.s?kn:0,xt=E.s<0?this.groomEarPressL:this.groomEarPressR,zt=H*.56+p*.16+xt*.52;Pi?(E.group.rotation.z=-E.s*(E.tilt-zt*.25-Ei*.24+nt*.75),E.group.rotation.x=-.02+H*.08+J*.06,E.group.position.set(E.s*(this.earMountX+H*.03),this.earMountY-H*.02-xt*.02,.04)):(E.group.rotation.z=-E.s*(E.tilt+zt-Ei*.28+nt),E.group.rotation.x=-.06-H*.14-this.yawnAmt*.16+J*.1,E.group.position.set(E.s*(this.earMountX+H*.06+p*.02),this.earMountY-H*.045-xt*.035,-.015))}(z||d||w||M)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let mi=0;if(e>=this.nextBlink){const E=e-this.nextBlink;E<.14?mi=Math.sin(E/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}G&&G.kind==="slowBlink"&&(mi=Math.max(mi,Math.sin(Z*Math.PI)));const _i=this.dozeLidClose,Nn=Math.min(1,this.yawnAmt*1.45),an=Math.min(1,this.stretchAmt*1.25),Un=Math.min(.85,this.groomAmt*.95),on=w||x>.05,di=this.sleepAmt>.45||this.privacyClose>.45,ln=!di&&!on&&(Nn>.48||an>.52||this.treatBlissAmt>.36||this.chinAmt>.36&&mi<.3),Fi=!di&&!on&&!ln&&(this.squintAmt>.38||Un>.48)&&mi<.3,Es=!di&&!on&&!ln&&!Fi&&mi>.58,cr=!di&&!ln&&!Fi&&!Es,xa=this.currentContour.blushAlways?.38:0,hr=Math.max(xa,this.treatBlissAmt*.66,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:D?.46:x>.15?.42*x:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(hr-this.blushMat.opacity)*Zt(8,t),this.blushMat.opacity<.004&&hr===0&&(this.blushMat.opacity=0);const ur=this.blushMat.opacity>.004;!this.privacyMode&&!d&&!M?this.treatPhase==="licking"?We.setPurrIntensity(.76,"normal"):this.chinAmt>.25?We.setPurrIntensity(this.chinAmt,"chin"):D?We.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?We.setPurrIntensity(this.kneadAmt*.72,"knead"):We.setPurrIntensity(0):We.setPurrIntensity(0);const A=this.currentPalette,O=Math.max(J,p*.75,this.boopCrossEye*.65),Q=A?.eyeCatchlight?1+O*.2:Math.min(1.16,O*1.25);for(const E of this.eyes)if(E.blush.visible=ur,E.mesh.visible=cr,E.closedArc.visible=di||Es,E.happyArc.visible=ln,E.squintSlit.visible=Fi,cr){const nt=x>.05?0:Math.max(mi*.8,_i*.86),xt=this.currentContour.eyeScale,zt=this.currentContour.eyeAspect,re=.156*xt*(1+J*.06+p*.09+x*.05),pe=Math.max(.018,.136*xt*zt*(1+J*.09+p*.13+x*.08)*(1-nt)),ue=1-this.boopCrossEye*.26,jt=this.currentContour.pupilScale*xt,De=this.currentContour.pupilShape;let Be,xe;if(De==="round"){const Pe=(.076+J*.036+p*.03+this.excite*.006)*jt*(1-H*.24)*ue;Be=at(Pe,.028,re-.016),xe=at(Pe,.028,pe-.008)}else if(De==="slit")Be=at((.03+J*.048+p*.04+this.excite*.004)*jt*(1-H*.35)*ue,.016,re-.018),xe=at((.104+J*.016+p*.018)*jt*zt*ue,.036,pe-.006);else if(De==="dot"){const Pe=(.04+J*.018+p*.016)*jt*ue;Be=at(Pe,.018,re-.018),xe=at(Pe,.018,pe-.008)}else Be=at((.064+J*.048+p*.036+this.excite*.008)*jt*(1-H*.32)*ue,.026,re-.018),xe=at((.094+J*.02+p*.022)*jt*zt*(1-H*.08)*ue,.034,pe-.008);const Ue=Math.max(.02,re-Be-.012),je=Math.max(.014,pe-xe-.008),cn=gt(li,-E.s*1,this.boopCrossEye),ie=gt(Mi,-.5,this.boopCrossEye),Ve=at(cn*Ue,-Ue,Ue),Fe=at(ie*je,-je,je);E.mat.uniforms.uScale.value.set(re/this.eyePatchRx,pe/this.eyePatchRy),E.mat.uniforms.uTilt.value=E.s*-((.06+.06*(Et?1:0))*(1-p*.8)+this.currentContour.eyeTilt),E.mat.uniforms.uPupilCenter.value.set(Ve/re,Fe/pe),E.mat.uniforms.uPupilRad.value.set(Be/re,xe/pe),E.mat.uniforms.uCross.value=x>.2?0:Math.max(H,this.tailGlanceAmt*.42,this.treatImpatientAmt*.62),E.mat.uniforms.uCurious.value=Math.max(J,p*.55),E.mat.uniforms.uDizzy.value=x,E.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,E.mat.uniforms.uShineAmt.value=Q}let X=0,q=0;if(H>.08&&this.tailTap.reach<.25){const E=this.thumpPhase;this.thumpPhase+=t*2.55;const nt=Math.floor(this.thumpPhase),xt=this.thumpPhase-nt,zt=nt%4===3;zt||(X=xt<.58?le(0,.58,xt):xt<.72?1-((xt-.58)/.14)**2:0),q=Math.sin(this.thumpPhase*Math.PI*.5);const re=nt+.72;!zt&&this.isCross&&E<re&&this.thumpPhase>=re&&this.spawnSlamFx()}this.thumpLift+=(X-this.thumpLift)*Zt(38,t),this.thumpLash+=(q-this.thumpLash)*Zt(18,t);const Dt=this.treatActive?this.treatPhase==="licking"?2.1:1.75:0,Wt=(gt(1,2.5,this.excite)+Dt)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*Wt)%(Math.PI*200);const Pt=(1-.7*this.sleepAmt)*(1+.42*J+(this.treatActive?.55:0))+(G&&G.kind==="tail"?1.35*Mt:0),Nt=this.tmpTailAttached,Vt=this.tmpTailLoose,Kt=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let E=0;E<this.tailRestPts.length;E++){const nt=E/(this.tailRestPts.length-1),xt=this.tailCurve.points[E].lerpVectors(this.tailRestPts[E],this.tailSleepPts[E],this.sleepAmt);this.stretchAmt>.01&&(Kt.copy(this.tailStretchPts[E]),Kt.x+=Math.sin(e*18)*.05*nt*this.stretchAmt,xt.lerp(Kt,this.stretchAmt)),p>.01&&(Kt.copy(this.tailScruffPts[E]),Kt.x+=this.scruffSwing*.48*nt*p,xt.lerp(Kt,p)),this.tailRecoil>.01&&xt.lerp(this.tailRecoilPts[E],Math.min(1,this.tailRecoil)),H>.01&&(Kt.copy(this.tailThumpPts[E]),Kt.y+=this.thumpLift*1.02*nt**1.4,Kt.x-=this.thumpLift*.18*nt**2,Kt.z+=this.thumpLash*.34*nt**1.5,xt.lerp(Kt,H)),xt.x+=Math.sin(this.tailPhase*1.5+E*.68)*.045*nt*Pt,xt.y+=Math.sin(this.tailPhase*1.25+E*.85)*.05*nt*nt*Pt,this.attachLocal(xt,Nt),Vt.copy(xt).add(this.catRoot.position),xt.lerpVectors(Nt,Vt,le(.1,.7,nt))}let fe=!1;if(F?(fe=this.desk.gamepadLimbTargets(this.tmpGpL,this.tmpGpR,this.tmpGpTail).tailActive,fe&&(this.gpTailHasPos?this.gpTailTipSmooth.lerp(this.tmpGpTail,Zt(26,t)):(this.gpTailTipSmooth.copy(this.tmpGpTail),this.gpTailHasPos=!0))):this.gpTailHasPos=!1,this.gpTailReach+=((fe?1:0)-this.gpTailReach)*Zt(fe?22:9,t),this.gpTailReach<.004&&!fe&&(this.gpTailReach=0,this.gpTailHasPos=!1),this.gpTailReach>.01&&this.gpTailHasPos){const E=this.gpTailTipSmooth,nt=this.tailCurve.points[0],xt=E.z>this.homePos.z+1.24,zt=Math.max(nt.x+.44,E.x+.44,.84),re=xt?Math.max(E.z-.14,1.05):Math.max(E.z-.06,.78),pe=xt?Math.max(.3,E.y+.16):Math.max(.48,E.y+.28);this.tmpTailPath[0].set(nt.x+.42,.26,gt(nt.z,re,.42)),this.tmpTailPath[1].set(zt,xt?.28:.38,gt(nt.z,re,.85)),this.tmpTailPath[2].set(gt(zt,E.x,.42),pe,xt?E.z+.14:E.z+.06),this.tmpTailPath[3].set(gt(zt,E.x,.78),xt?E.y+.1:E.y+.18,E.z+.04);for(let ue=1;ue<this.tailCurve.points.length;ue++){const jt=ue-1<4?this.tmpTailPath[ue-1]:E;this.tailCurve.points[ue].lerp(jt,this.gpTailReach)}}else if(this.tailTap.reach>.01&&this.tailTap.keyId){const E=this.desk.keyTopWorld(this.tailTap.keyId,this.tailTap.tip);E.y+=this.tailTap.hover+.045;const nt=this.tailCurve.points[0];this.tmpTailPath[0].set(nt.x+.36,.28,nt.z+.22),this.tmpTailPath[1].set(E.x+.36,.3,gt(nt.z,E.z,.52)),this.tmpTailPath[2].set(E.x+.26,.32,E.z-.06),this.tmpTailPath[3].set(E.x+.12,gt(.32,E.y+.02,.5),E.z+.02);for(let xt=1;xt<this.tailCurve.points.length;xt++){const zt=xt-1<4?this.tmpTailPath[xt-1]:E;this.tailCurve.points[xt].lerp(zt,this.tailTap.reach)}}const Ht=this.tailTap.down||e-this.tailTap.landAt<.28;this.tailTap.reach+=((Ht?1:0)-this.tailTap.reach)*Zt(Ht?24:9,t);const be=this.tailTap.down?0:.095;this.tailTap.hover+=(be-this.tailTap.hover)*Zt(34,t);const qe=this.tailFluffy?1.38:1,ke=v<.5;this.tailLimb.fill.mesh.visible=ke;for(const E of this.tailLimb.caps)E.visible=ke;ke&&this.tailLimb.update((E,nt)=>this.tailCurve.getPoint(E,nt),E=>gt(.068,.044,E)*qe*(1-.12*Math.sin(E*Math.PI))),this.headMount.updateMatrixWorld(!1);const se=le(.05,.92,this.privacyClose)*Rt,Qe=(E,nt)=>{const xt=this.privacyClose>.05&&v<.25,zt=!xt&&p<.12&&v<.25&&this.treatActive&&(this.treatPhase==="licking"||this.treatPhase==="impatient"||this.treatPhase==="approach"||this.treatPhase==="tracking"),re=!xt&&!zt&&!F&&nt&&St&&p<.12&&v<.25,pe=!xt&&!zt&&!F&&!!(E.keyId&&(E.down||e-E.t0<.52))&&!this.asleep&&!this.privacyMode&&p<.12&&v<.25,ue=!xt&&p>.14&&!this.privacyMode,jt=!xt&&!ue&&v>.22,De=!xt&&!zt&&!ue&&!jt&&!pe&&G!==null&&G.kind==="groom"&&(G.side<0&&nt||G.side>0&&!nt)&&this.groomAmt>.08,Be=!xt&&!zt&&!ue&&!jt&&!De&&F,xe=!xt&&!zt&&!ue&&!jt&&!pe&&!re&&!Be&&this.stretchAmt>.1,Ue=!xt&&!zt&&!ue&&!jt&&!pe&&!re&&!Be&&this.kneadAmt>.1,je=!xt&&!zt&&!re&&!pe&&!ue&&!jt&&!De&&!Be&&!xe&&!Ue?1:0;E.tuckWeight+=(je-E.tuckWeight)*Zt(je?6.5:20,t),this.tmpPawLocal.set(E.side*.24,.16-this.sleepAmt*.06,.54);const cn=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(xt){const ie=this.currentContour.eyeSpacing,Ve=this.currentContour.eyeOffsetY,Fe=E.side*.236*ie,Pe=.098-Ve*.085,gi=this.surfaceZ(Fe,Pe)+.096,wl=at(1-(e-this.privacyTypingAt)/.28,0,1),Sa=Math.sin(wl*Math.PI)*.02;this.tmpV1.set(Fe-E.side*Sa*.35,Pe+Sa,gi+Sa*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),E.pos.lerp(this.tmpV1,Zt(20,t)),E.spring.x.copy(E.pos),E.spring.v.set(0,0,0),E.last.copy(E.pos);return}if(zt){if(this.treatPhase==="licking"){const Pe=nt?this.treatGripL:this.treatGripR;E.pos.lerp(Pe,Zt(18,t)),E.spring.x.copy(E.pos),E.spring.v.set(0,0,0),E.last.copy(E.pos);return}if(this.treatPhase==="impatient"&&(this.treatSwatSide<0&&nt||this.treatSwatSide>0&&!nt)){const Pe=at(1-(this.treatSwatUntil-e)/.95,0,1),gi=Math.sin(Pe*Math.PI*2)*(1-Pe*.35);this.tmpV1.set(gt(this.homePos.x+E.side*.34,this.treatPos.x-E.side*.04,Math.max(0,gi)),gt(.42,this.treatPos.y-.04,Math.abs(gi)),gt(this.homePos.z+.62,this.treatPos.z+.05,Math.abs(gi))),E.pos.lerp(this.tmpV1,Zt(28,t)),E.spring.x.copy(E.pos),E.spring.v.set(0,0,0),E.last.copy(E.pos);return}const ie=this.treatPawBouncePhase+(nt?0:Math.PI),Ve=Math.max(0,Math.sin(ie)),Fe=this.treatPhase==="approach"?.14:.07;this.tmpV1.set(this.homePos.x+E.side*.3,.24+Ve*Fe,this.homePos.z+.68+(this.treatPhase==="approach"?.08:0)),E.pos.copy(E.spring.step(this.tmpV1,t)),E.last.copy(E.pos);return}if(Be){const ie=nt?this.tmpGpL:this.tmpGpR;E.pos.lerp(ie,Zt(32,t)),E.spring.x.copy(E.pos),E.spring.v.set(0,0,0),E.last.copy(E.pos);return}if(ue){const ie=st*.045+Math.sin(e*5.2+E.side*.7)*.02,Ve=Math.abs(st)*.016+Math.cos(e*4.6+E.side)*.012;this.tmpPawLocal.set(E.side*.31+ie,.46-p*.06+Ve,.6);const Fe=this.attachLocal(this.tmpPawLocal,this.tmpV1);E.pos.copy(E.spring.step(Fe,t)),E.last.copy(E.pos);return}if(jt){const ie=this.peekVisualEdge==="left"?E.side<0:E.side>0,Ve=Math.sin(e*2.4+(ie?0:Math.PI))*.008,Fe=V+(ie?.64:-.55)+Ve,Pe=ht+.34,gi=this.frustumEdgeX(R,Fe,Pe);this.tmpV1.set(gi+T*.055,Fe,Pe),E.pos.copy(E.spring.step(this.tmpV1,t)),E.last.copy(E.pos);return}if(De&&G){const ie=E.side;if(Z<.44){const Ve=Z>.12?Math.sin((Z-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(ie*.16,-.11+Ve*.06,.56)}else{const Fe=Math.min(1.999,(Z-.44)/.4*2)%1;if(Fe<.35){const Pe=Fe/.35;this.tmpV1.set(ie*gt(.16,.44,Pe),gt(-.1,.36,Pe),gt(.56,.38,Pe))}else{const Pe=(Fe-.35)/.65;this.tmpV1.set(ie*gt(.44,.24,Pe),gt(.36,-.06,Pe),gt(.38,.56,Pe))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),E.pos.copy(E.spring.step(this.tmpV1,t)),E.last.copy(E.pos);return}if(xe){const ie=this.stretchAmt;this.tmpV1.set(this.homePos.x+E.side*(.28+ie*.26),.18+(1-ie)*.06,this.homePos.z+.54+ie*.62),E.pos.copy(E.spring.step(this.tmpV1,t)),E.last.copy(E.pos);return}if(Ue){const ie=this.kneadPhase+(nt?0:Math.PI),Ve=Math.max(0,Math.sin(ie)),Fe=Math.max(0,-Math.sin(ie));this.tmpV1.set(this.homePos.x+E.side*.3,.19+Ve*.14-Fe*.03,this.homePos.z+.86),E.pos.copy(E.spring.step(this.tmpV1,t)),E.last.copy(E.pos);return}if(re){const ie=this.desk.mouseTopWorld(this.tmpV1);E.pos.copy(E.spring.step(ie,t)),E.last.copy(E.pos);return}if(pe&&E.keyId){const ie=this.desk.keyTopWorld(E.keyId,this.tmpV1);if(E.down){const Ve=at((e-E.t0)/E.dur,0,1);E.pos.lerpVectors(E.from,ie,le(0,1,Ve)),E.pos.y+=Math.sin(Ve*Math.PI)*.22,E.spring.x.copy(E.pos),E.spring.v.set(0,0,0)}else{const Ve=this.tmpV2.set(ie.x,ie.y+.14,ie.z-.05);E.pos.copy(E.spring.step(Ve,t))}E.last.copy(E.pos);return}if($t>.12){const ie=ce+(nt?Math.PI:0),Ve=Math.max(0,Math.sin(ie))*$t,Fe=Math.cos(ie)*$t;this.tmpPawLocal.set(E.side*.28,.1+Ve*.12,.52+Fe*.16);const Pe=this.attachLocal(this.tmpPawLocal,this.tmpV1);E.pos.copy(E.spring.step(Pe,t)),E.last.copy(E.pos);return}E.pos.copy(E.spring.step(cn,t)),E.last.copy(E.pos)};Qe(this.paws.L,!0),Qe(this.paws.R,!1);const Lt=p*Rt;for(const E of this.arms){const nt=E.s<0?this.paws.L:this.paws.R;this.attachLocal(E.shoulderLocal,E.shoulder),E.hand.copy(nt.pos);const xt=nt.tuckWeight,zt=E.s<0&&St,re=E.shoulder.distanceTo(E.hand),pe=(1-xt*.85)*(1-Lt*.86),ue=gt(.24,.06,at((re-.85)/.85,0,1))*(1-xt*.65)*(1-Lt*.85)*Rt;if(this.tmpArmOff.set(E.s*(zt?.09:gt(.14*pe,.2,se))*Rt,((-.06-.05*Lt)*(1-se)-.04*se)*Rt+ue*.32*(1-se),gt(gt(.18,.02,xt)*(1-Lt*.65)+.05*Lt,.14,se)*Rt),E.c1.copy(E.shoulder).lerp(E.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(E.s*(zt?.05:gt(.05*(1-xt)*(1-Lt*.85),.1,se))*Rt,(ue*.85-.02*Lt)*(1-se)*Rt-.07*se*Rt,gt(gt(.12,.02,xt)*(1-Lt*.65)+.03*Lt,.06,se)*Rt),E.c2.copy(E.shoulder).lerp(E.hand,.72).add(this.tmpArmOff),v>.004){const ie=this.frustumEdgeX(R,E.hand.y,E.hand.z);this.tmpPeekC1.set(ie+R*.34,E.hand.y,E.hand.z-.02),this.tmpPeekC2.set(ie+R*.12,E.hand.y,E.hand.z),E.c1.lerp(this.tmpPeekC1,v),E.c2.lerp(this.tmpPeekC2,v)}const jt=E.hand.x+E.s*.015*se,De=E.hand.y-.055*se,Be=E.hand.z-.025*se;E.limb.update((ie,Ve)=>{const Fe=1-ie,Pe=Fe*Fe,gi=ie*ie;Ve.set(Pe*Fe*E.shoulder.x+3*Pe*ie*E.c1.x+3*Fe*gi*E.c2.x+gi*ie*jt,Pe*Fe*E.shoulder.y+3*Pe*ie*E.c1.y+3*Fe*gi*E.c2.y+gi*ie*De,Pe*Fe*E.shoulder.z+3*Pe*ie*E.c1.z+3*Fe*gi*E.c2.z+gi*ie*Be)},ie=>gt(.118,gt(.082,.094,v),le(0,.88,ie))*gt(1,.76,xt*(1-ie*.4))*gt(1,.88,Lt*(1-ie*.35))*gt(1,.96,v));const xe=gt(1,.94,xt);E.paw.position.set(E.hand.x,E.hand.y-.01*Rt*(1-se)+.028*se,E.hand.z+.014*Rt*(1-se)+.024*se),E.paw.scale.set(gt(gt(gt(.126,.114,Lt),.102,v),.168,se)*xe,gt(gt(gt(.08,.094,Lt),.142,v),.084,se)*xe,gt(gt(.118,.112,Lt),.158,se)*xe);const Ue=Lt*.64,je=Math.atan2(E.hand.x-E.c2.x,Math.max(.1,E.hand.z-E.c2.z))*.42*Rt*(1-Lt*.65),cn=v>.01?R*Math.PI*.5*v:_t*.72*Lt;se>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(Ue,je,cn)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-E.s*.14,Math.PI+E.s*.22)),E.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,se)):E.paw.rotation.set(Ue,je,cn)}this.syncTreatPropTransform(),this.updateScreenEffects(t,e,H,x)}updateScreenEffects(t,e,i,n){if(i>.25){this.angerSprite.visible=!0;const r=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*r*le(.25,.65,i))}else this.angerSprite.visible=!1;if(n>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const r=le(.08,.35,n);for(let a=0;a<this.dizzyStars.length;a++){const o=this.dizzyStars[a],l=this.dizzyStarPhase+a*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const h=(.175+c*.065)*(.65+.35*r);o.scale.setScalar(h),o.material.opacity=r*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+a}}else for(const r of this.dizzyStars)r.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const r=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",r,new C(.08,.36,0),.22,2.3)}this.updateTransientFx(t,e)}updateTransientFx(t,e){for(let i=this.popups.length-1;i>=0;i--){const n=this.popups[i],r=e-n.t0,a=n.upAt!==null?e-n.upAt:0;if(r>1.2||a>.55){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.popups.splice(i,1);continue}const o=le(0,.12,r),l=n.upAt!==null?1-le(.18,.55,a):1;n.sprite.position.y+=t*.2;const c=.72+.28*o;n.sprite.scale.set(n.baseW*c,n.baseH*c,1),n.sprite.material.opacity=l}for(let i=this.fxList.length-1;i>=0;i--){const n=this.fxList[i],r=(e-n.t0)/n.dur;if(r>=1){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(n.sprite.position.addScaledVector(n.vel,t),n.kind==="z"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.2)*.08+r*.14;const a=n.size*(.65+.65*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=le(0,.18,r)*(1-le(.62,1,r))}else if(n.kind==="heart"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.8)*.09;const a=le(0,.18,r),o=n.size*(.65+.45*a)*(1-r*.15);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a*(1-le(.66,1,r))}else if(n.kind==="sparkle"){const a=Math.sin(r*Math.PI),o=n.size*(.45+.75*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a}else if(n.kind==="sneeze"){n.vel.multiplyScalar(1-Zt(3.5,t));const a=n.size*(.6+.8*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.9}else if(n.kind==="bang"){const a=n.size*(.55+.65*le(0,.4,r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-le(.35,1,r)}else if(n.kind==="clash"){const a=Math.sin(r*Math.PI),o=n.size*(.65+.55*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=at(a*1.4,0,1)}else if(n.kind==="sweat"){n.vel.y-=1.6*t;const a=n.size*(.7+.35*(1-r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-le(.55,1,r)}else{n.vel.multiplyScalar(1-Zt(3.2,t));const a=n.size*(.8+.9*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.85}}}}const lb={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class cb{engine;canvas;constructor(t,e){this.canvas=t,this.engine=new ob(t,{embedded:!0}),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1)}applySpecies(t){const i={...Fv[0],...fu[t]},n=Uv(i);this.engine.setCatSkin(n),this.engine.setMuzzle(t==="dog"?1:0)}play(t){switch(t!=="walk"&&t!=="run"&&t!=="lie"&&(this.engine.setGait(0),this.engine.setProne(0)),t){case"groom":this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerKneadDemo();return;case"sit":this.engine.triggerWakeDemo();return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){switch(this.engine.setGait(0),this.engine.setProne(0),t){case"happy":this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":this.engine.triggerDizzyDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:lb[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(){this.engine.applyRemotePet("head")}headTap(){this.engine.triggerHappyDemo(1.8)}headDoubleTap(){this.engine.triggerScruffDemo(2.2)}flee(){this.engine.triggerDizzyDemo(2)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}var hb=vu("<div class=desk-pet><canvas class=desk-pet-canvas>");const ih=300,nh=6,sh=40,ub=1500,db=260,fb=300,pb=42,mb=130;function gb(s){let t,e,i=null,n=null,r=null,a=null;const[o,l]=ya({x:s.settings.x,y:s.settings.y}),[c,h]=ya(!1),[u,d]=ya(!1);let f=0,m=0,v=0,g=0,p=!1,S=0,M=0,x=0,w=null,_=null,b=1,y=0,I=0,P=!1;function L(){return{w:Math.round(db*s.settings.scale),h:Math.round(fb*s.settings.scale)}}function N(et,Y){const{w:ot,h:pt}=L(),vt=Math.max(0,window.innerWidth-ot),ft=Math.max(0,window.innerHeight-pt);return{x:Math.min(vt,Math.max(0,et)),y:Math.min(ft,Math.max(0,Y))}}function U(et){s.onChange({...s.settings,...et})}function D(et){if(et<=0){B();return}if(y=et,_!==null)return;P=!1,I=performance.now();const Y=ot=>{const pt=Math.min(.05,(ot-I)/1e3);I=ot;const{w:vt}=L(),ft=Math.max(0,window.innerWidth-vt);let kt=o().x+b*y*pt;kt<=0?(kt=0,b=1):kt>=ft&&(kt=ft,b=-1),l({x:kt,y:o().y}),P=!0,_=requestAnimationFrame(Y)};_=requestAnimationFrame(Y)}function B(){if(_!==null&&(cancelAnimationFrame(_),_=null),y=0,!P)return;P=!1;const et=o();U({x:et.x,y:et.y})}pu(()=>{if(!t)return;i=new cb(t,s.settings.species),n=new Cu({play:ot=>{i?.play(ot),ot==="walk"?D(pb*s.settings.scale):ot==="run"?D(mb*s.settings.scale):B()},mood:ot=>{i?.mood(ot),B()}}),We.setEnabled(s.settings.sound),i.setPowerSave(s.settings.powerSave),requestAnimationFrame(()=>{i?.start(),n?.start(),d(!0)}),r=window.setInterval(()=>{document.hidden||n?.tick()},1e3);const et=()=>{document.hidden?i?.stop():i?.start()};document.addEventListener("visibilitychange",et);const Y=ot=>{if(!i||!t)return;const pt=t.getBoundingClientRect(),vt=(ot.clientX-pt.left)/Math.max(1,pt.width),ft=(ot.clientY-pt.top)/Math.max(1,pt.height),kt=vt>=0&&vt<=1&&ft>=0&&ft<=1;i.onWindowCursor(vt,ft,kt)};window.addEventListener("pointermove",Y),Tl(()=>{document.removeEventListener("visibilitychange",et),window.removeEventListener("pointermove",Y),r!==null&&window.clearInterval(r),a!==null&&window.clearTimeout(a),w!==null&&window.clearTimeout(w),_!==null&&cancelAnimationFrame(_),_=null,i?.dispose(),i=null,n=null})}),oo(()=>{const et=s.sessionId;if(!et)return;const Y=wu(et),ot=_u(pt=>n?.onAgent(pt));Tl(()=>{ot(),Y()})}),oo(()=>{const et=s.settings;u()&&(We.setEnabled(et.sound),i?.setPowerSave(et.powerSave),i?.applySpecies(et.species),requestAnimationFrame(()=>i?.resize()))});function W(et){if(!e)return;et.preventDefault(),e.setPointerCapture(et.pointerId),f=et.clientX,m=et.clientY;const Y=o();v=Y.x,g=Y.y,p=!1}function z(et){if(!e||!e.hasPointerCapture(et.pointerId))return;const Y=et.clientX-f,ot=et.clientY-m;if(!p&&Math.hypot(Y,ot)>nh&&(p=!0,h(!0),i?.setDragging(!0),B()),!p)return;const pt=N(v+Y,g+ot);l(pt),i?.updateDragVelocity(Y)}function J(et){if(e){if(e.releasePointerCapture?.(et.pointerId),p){h(!1),i?.setDragging(!1),H();return}Z(et.clientX,et.clientY)}}function H(){const et=o(),{w:Y}=L(),ot=et.x<=sh,pt=et.x+Y>=window.innerWidth-sh;let vt="none",ft=et.x;if(ot?(vt="left",ft=0):pt&&(vt="right",ft=Math.max(0,window.innerWidth-Y)),vt!=="none"){const kt={x:ft,y:et.y};l(kt),i?.setPeekEdge(vt),U({x:kt.x,y:kt.y,edge:vt}),G()}else U({x:et.x,y:et.y,edge:"none"})}function G(){a!==null&&window.clearTimeout(a),a=window.setTimeout(()=>{i?.setPeekEdge("none"),U({edge:"none"}),a=null},ub)}function Z(et,Y){const ot=performance.now();if(ot-S<=ih&&Math.hypot(et-M,Y-x)<=nh){w!==null&&(window.clearTimeout(w),w=null),S=0,i?.hitTest(et,Y)==="head"?(i?.headDoubleTap(),n?.interactTransient("run",2e3,"cry"),We.playTailFlick(!0)):n?.interactTransient("scratch",1600,"angry");return}S=ot,M=et,x=Y,w!==null&&window.clearTimeout(w),w=window.setTimeout(()=>{w=null;const vt=i?.hitTest(et,Y);vt&&(vt==="head"?(i?.headTap(),n?.interactTransient("sit",1800,"happy"),We.playSoftLand()):(i?.tapZone(vt),n?.interactTransient("groom",1600),We.playTailFlick(!1)))},ih)}const Mt=()=>L();return(()=>{var et=hb(),Y=et.firstChild;et.addEventListener("pointercancel",J),et.$$pointerup=J,et.$$pointermove=z,et.$$pointerdown=W;var ot=e;typeof ot=="function"?Al(ot,et):e=et;var pt=t;return typeof pt=="function"?Al(pt,Y):t=Y,mu(vt=>{var ft=!!c(),kt=!!u(),Se=`${Mt().w}px`,Gt=`${Mt().h}px`,ee=`translate3d(${o().x}px, ${o().y}px, 0)`;return ft!==vt.e&&et.classList.toggle("dragging",vt.e=ft),kt!==vt.t&&et.classList.toggle("loaded",vt.t=kt),Se!==vt.a&&Ma(et,"width",vt.a=Se),Gt!==vt.o&&Ma(et,"height",vt.o=Gt),ee!==vt.i&&Ma(et,"transform",vt.i=ee),vt},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0}),et})()}function vb(){return gu()}bu(["pointerdown","pointermove","pointerup"]);const xb=Object.freeze(Object.defineProperty({__proto__:null,DeskPet:gb,SCALE_MAX:xu,SCALE_MIN:Su,readDeskPetSettings:vb,saveSettings:yu},Symbol.toStringTag,{value:"Module"}));export{xb as D,jv as a,Qv as c};
