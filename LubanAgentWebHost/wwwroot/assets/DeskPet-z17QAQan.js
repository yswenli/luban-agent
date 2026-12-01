import{c as bh,g as Ah,a as Fa,D as wh,p as Jo,b as Th,d as Qi,o as Eh,e as $o,u as Ch,i as qs,f as Qo,h as Qr,s as Rh,t as Zs,S as jo,j as Un,l as Ph,k as Lo,m as tl,n as Dh}from"./index-BPY3O6v-.js";import{q as wv,r as Tv,v as Ev}from"./index-BPY3O6v-.js";const Lh={cat:{},dog:{}},yc={streaming:!1,awaitingConfirm:!1,awaitingQuestion:!1,toolFailed:!1,roundDone:!1},Oa=new Set;let En={...yc};function Ih(s){for(const t of s)if(t.kind==="assistant"){for(const e of t.blocks)if(e.kind==="tool"&&(e.tool.status==="failed"||e.tool.status==="denied"))return!0}return!1}function Uh(s){return Oa.add(s),s(En),()=>Oa.delete(s)}function el(s){En=s;for(const t of Oa)t(s)}function Nh(s){let t=null,e=!1;return bh(i=>{const n=Ah(s);Fa(()=>{const r=n.streaming(),a=n.confirmation(),o=n.pendingQuestion(),l=n.items(),c=Ih(l),h=e&&!r&&!c;e=r;const u={streaming:r,awaitingConfirm:!!a,awaitingQuestion:!!o,toolFailed:c,roundDone:h};(u.streaming!==En.streaming||u.awaitingConfirm!==En.awaitingConfirm||u.awaitingQuestion!==En.awaitingQuestion||u.toolFailed!==En.toolFailed||u.roundDone!==En.roundDone)&&el(u)}),t=i}),()=>{t?.(),t=null,el({...yc})}}function Fh(s){return s.awaitingConfirm||s.awaitingQuestion?"curious":s.toolFailed?"angry":s.streaming?"focus":s.roundDone?"happy":null}const Oh={daze:["sit","lie","scratch","stretch"],bored:["yawn","lie","groom","scratch","drink","hunt","stretch","knead"],wander:["walk","walk","run","run","travel"]},Bh={daze:["sit","lie","wag","sniff"],bored:["yawn","lie","drink","wag","sniff","bark","stretch"],wander:["walk","walk","run","run","travel"]},kh={low:{min:2e4,span:2e4},normal:{min:8e3,span:12e3},high:{min:3e3,span:5e3}},zh={groom:3800,scratch:2200,yawn:2600,stretch:2600,knead:3e3,eat:2600,drink:2200,hunt:3e3,bark:1400,wag:2600,sniff:2800};class Gh{hooks;options;lastActivityAt=Date.now();currentMood="idle";idleTier="active";sleeping=!1;actionUntil=0;curAction="sit";nextIdleActAt=0;reroll;constructor(t,e=Math.random,i={}){this.hooks=t,this.reroll=e,this.options={autoBehavior:i.autoBehavior??!0,behaviorRate:i.behaviorRate??"normal",syncAgentMood:i.syncAgentMood??!0,idleMinutes:i.idleMinutes??{...wh},species:i.species??"cat"}}start(){this.lastActivityAt=Date.now(),this.applyMood("idle"),this.playAction("sit",0)}get mood(){return this.currentMood}get action(){return this.curAction}get tier(){return this.idleTier}updateOptions(t){const e=this.options;this.options={...e,...t};const i=e.autoBehavior&&t.autoBehavior===!1,n=!e.autoBehavior&&t.autoBehavior===!0,r=t.behaviorRate!==void 0&&t.behaviorRate!==e.behaviorRate;t.species!==void 0&&t.species!==e.species?(this.nextIdleActAt=0,this.playAction("sit",0)):i?(this.nextIdleActAt=0,this.curAction!=="sit"&&this.playAction("sit",0)):(n||r)&&(this.nextIdleActAt=0)}interact(t,e){this.lastActivityAt=Date.now(),this.sleeping=!1,e&&this.applyMood(e),this.playAction(t,0)}interactTransient(t,e,i){this.lastActivityAt=Date.now(),this.sleeping=!1,i&&this.applyMood(i),this.playAction(t,e)}recordActivity(t){this.lastActivityAt=Date.now(),this.sleeping=!1,t&&this.applyMood(t)}onAgent(t){if(!this.options.syncAgentMood)return;const e=Fh(t);e&&((t.streaming||t.awaitingConfirm||t.awaitingQuestion)&&(this.lastActivityAt=Date.now(),this.idleTier="active"),this.applyMood(e),!this.sleeping&&e!=="angry"&&e==="focus"&&this.playAction("sit",0))}tick(t=Date.now()){const e=this.sleeping?"sleep":this.stageFor(t),i=e!==this.idleTier;if(i&&(this.idleTier=e,e!=="active"&&(this.nextIdleActAt=0)),this.actionUntil>0&&t>=this.actionUntil&&(this.actionUntil=0,this.playAction(this.sleeping?"sleep":"sit",0)),!this.options.autoBehavior||(i&&(e==="sleep"?this.playAction("sleep",0):e==="daze"?this.applyMood("idle"):e==="bored"||e==="wander"?this.applyMood("bored"):(this.applyMood("idle"),this.curAction==="sleep"&&(this.curAction="sit",this.actionUntil=0))),e==="sleep"||this.sleeping)||e==="active"||t<this.nextIdleActAt)return;const n=(this.options.species==="dog"?Bh:Oh)[e],r=n[Math.floor(this.reroll()*n.length)%n.length],a=kh[this.options.behaviorRate];this.nextIdleActAt=t+a.min+this.reroll()*a.span,this.playAction(r,zh[r]??0)}stageFor(t){if(t<this.lastActivityAt)return"active";const e=t-this.lastActivityAt,i=this.options.idleMinutes,n=r=>r*6e4;return e>=n(i.sleep)?"sleep":e>=n(i.wander)?"wander":e>=n(i.bored)?"bored":e>=n(i.daze)?"daze":"active"}wake(){this.sleeping=!1,this.interact("sit","idle")}applyMood(t){t!==this.currentMood&&(this.currentMood=t,this.hooks.mood(t))}playAction(t,e){this.curAction=t,this.sleeping=t==="sleep",this.actionUntil=e>0?Date.now()+e:0,this.hooks.play(t,e)}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Io="187",Hh=0,il=1,Vh=2,Er=1,Wh=2,As=3,fn=0,hi=1,Wi=2,is=0,Es=1,nl=2,sl=3,rl=4,Xh=5,jn=100,Yh=101,qh=102,Zh=103,Kh=104,Jh=200,$h=201,Qh=202,jh=203,Mc=204,Sc=205,tu=206,eu=207,iu=208,nu=209,su=210,ru=211,au=212,ou=213,lu=214,Ba=0,ka=1,za=2,Ls=3,Ga=4,Ha=5,Va=6,Wa=7,bc=0,cu=1,hu=2,Yi=0,Ac=1,wc=2,Tc=3,Ec=4,Cc=5,Rc=6,Pc=7,Dc=300,ss=301,Is=302,jr=303,ta=304,Xa=1e3,Xi=1001,Ya=1002,ti=1003,uu=1004,Ks=1005,ci=1006,ea=1007,cn=1008,vi=1009,Lc=1010,Ic=1011,Us=1012,Uo=1013,Ii=1014,Pi=1015,Ui=1016,No=1017,Fo=1018,rs=1020,Uc=35902,Nc=35899,Fc=1021,Oc=1022,Di=1023,pn=1026,hn=1027,Bc=1028,Oo=1029,Rn=1030,Bo=1031,ko=1033,Cr=33776,Rr=33777,Pr=33778,Dr=33779,qa=35840,Za=35841,Ka=35842,Ja=35843,$a=36196,Qa=37492,ja=37496,to=37488,eo=37489,Or=37490,io=37491,no=37808,so=37809,ro=37810,ao=37811,oo=37812,lo=37813,co=37814,ho=37815,uo=37816,fo=37817,po=37818,mo=37819,go=37820,vo=37821,xo=36492,_o=36494,yo=36495,Mo=36283,So=36284,Br=36285,bo=36286,du=3200,al=0,fu=1,ln="",ni="srgb",kr="srgb-linear",zr="linear",Ee="srgb",ia=7680,pu=519,mu=512,gu=513,vu=514,kc=515,xu=516,_u=517,zc=518,Gc=519,Hc=35044,ol="300 es",Ai=2e3,Gr=2001;function yu(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Hr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Mu(){const s=Hr("canvas");return s.style.display="block",s}const ll={};function Vr(...s){const t="THREE."+s.shift();console.log(t,...s)}function Vc(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Yt(...s){s=Vc(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Se(...s){s=Vc(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Lr(...s){const t=s.join(" ");t in ll||(ll[t]=!0,Yt(...s))}function Su(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const bu={[Ba]:Ba,[za]:Va,[Ga]:Ga,[Ls]:Ha,[ka]:ka,[Va]:za,[Wa]:Wa,[Ha]:Ls};class Dn{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}}const ei=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],na=Math.PI/180,Ao=180/Math.PI;function gn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ei[s&255]+ei[s>>8&255]+ei[s>>16&255]+ei[s>>24&255]+"-"+ei[t&255]+ei[t>>8&255]+"-"+ei[t>>16&15|64]+ei[t>>24&255]+"-"+ei[e&63|128]+ei[e>>8&255]+"-"+ei[e>>16&255]+ei[e>>24&255]+ei[i&255]+ei[i>>8&255]+ei[i>>16&255]+ei[i>>24&255]).toLowerCase()}function fe(s,t,e){return Math.max(t,Math.min(e,s))}function Au(s,t){return(s%t+t)%t}function sa(s,t,e){return(1-e)*s+e*t}function wu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Kr(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Wc(s,t){if(t.constructor===Float32Array)return s;const e=Kr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Xc(s,t){if(t.constructor===Float32Array)return s;const e=Kr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}class bt{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class qi{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],f=r[a+0],d=r[a+1],g=r[a+2],x=r[a+3];if(u!==x||l!==f||c!==d||h!==g){let p=l*f+c*d+h*g+u*x;p<0&&(f=-f,d=-d,g=-g,x=-x,p=-p);let m=1-o;if(p<.9995){const y=Math.acos(p),b=Math.sin(y);m=Math.sin(m*y)/b,o=Math.sin(o*y)/b,l=l*m+f*o,c=c*m+d*o,h=h*m+g*o,u=u*m+x*o}else{l=l*m+f*o,c=c*m+d*o,h=h*m+g*o,u=u*m+x*o;const y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){const o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*d-c*f,t[e+1]=l*g+h*f+c*u-o*d,t[e+2]=c*g+h*d+o*f-l*u,t[e+3]=h*g-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),f=l(i/2),d=l(n/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:Yt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-n)*d}else if(i>o&&i>u){const d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(n+a)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(n+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-i-o);this._w=(a-n)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(fe(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class E{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(cl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(cl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ra.copy(this).projectOnVector(t),this.sub(ra)}reflect(t){return this.sub(ra.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ra=new E,cl=new qi;class Qt{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],g=i[8],x=n[0],p=n[3],m=n[6],y=n[1],b=n[4],_=n[7],T=n[2],w=n[5],v=n[8];return r[0]=a*x+o*y+l*T,r[3]=a*p+o*b+l*w,r[6]=a*m+o*_+l*v,r[1]=c*x+h*y+u*T,r[4]=c*p+h*b+u*w,r[7]=c*m+h*_+u*v,r[2]=f*x+d*y+g*T,r[5]=f*p+d*b+g*w,r[8]=f*m+d*_+g*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,g=e*u+i*f+n*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(o*i-n*a)*x,t[3]=f*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Lr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(aa.makeScale(t,e)),this}rotate(t){return Lr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(aa.makeRotation(-t)),this}translate(t,e){return Lr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(aa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const aa=new Qt,hl=new Qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ul=new Qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Tu(){const s={enabled:!0,workingColorSpace:kr,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ee&&(n.r=Zi(n.r),n.g=Zi(n.g),n.b=Zi(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ee&&(n.r=ns(n.r),n.g=ns(n.g),n.b=ns(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===ln?zr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[kr]:{primaries:t,whitePoint:i,transfer:zr,toXYZ:hl,fromXYZ:ul,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ni},outputColorSpaceConfig:{drawingBufferColorSpace:ni}},[ni]:{primaries:t,whitePoint:i,transfer:Ee,toXYZ:hl,fromXYZ:ul,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ni}}}),s}const xe=Tu();function Zi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ns(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Nn;class Eu{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Nn===void 0&&(Nn=Hr("canvas")),Nn.width=t.width,Nn.height=t.height;const n=Nn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Nn}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Hr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=Zi(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Zi(e[i]/255)*255):e[i]=Zi(e[i]);return{data:e,width:t.width,height:t.height}}else return Yt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Cu=0;class zo{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=gn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(oa(n[a].image)):r.push(oa(n[a]))}else r=oa(n);i.url=r}return e||(t.images[this.uuid]=i),i}}function oa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Eu.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Yt("Texture: Unable to serialize Texture."),{})}let Ru=0;const la=new E;class si extends Dn{constructor(t=si.DEFAULT_IMAGE,e=si.DEFAULT_MAPPING,i=Xi,n=Xi,r=ci,a=cn,o=Di,l=vi,c=si.DEFAULT_ANISOTROPY,h=ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=gn(),this.name="",this.source=new zo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new bt(0,0),this.repeat=new bt(1,1),this.center=new bt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(la).x}get height(){return this.source.getSize(la).y}get depth(){return this.source.getSize(la).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){Yt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){Yt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Dc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Xa:t.x=t.x-Math.floor(t.x);break;case Xi:t.x=t.x<0?0:1;break;case Ya:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Xa:t.y=t.y-Math.floor(t.y);break;case Xi:t.y=t.y<0?0:1;break;case Ya:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}si.DEFAULT_IMAGE=null;si.DEFAULT_MAPPING=Dc;si.DEFAULT_ANISOTROPY=1;class Be{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],x=l[2],p=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+p)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,_=(d+1)/2,T=(m+1)/2,w=(h+f)/4,v=(u+x)/4,M=(g+p)/4;return b>_&&b>T?b<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(b),n=w/i,r=v/i):_>T?_<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(_),i=w/n,r=M/n):T<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(T),i=v/r,n=M/r),this.set(i,n,r,e),this}let y=Math.sqrt((p-g)*(p-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(p-g)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this.w=fe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this.w=fe(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Pu extends Dn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ci,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Be(0,0,t,e),this.scissorTest=!1,this.viewport=new Be(0,0,t,e),this.textures=[];const n=i.count;for(let r=0;r<n;r++)this.textures[r]=new si({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:ci,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new zo(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Li extends Pu{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Yc extends si{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ti,this.minFilter=ti,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Du extends si{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ti,this.minFilter=ti,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Le{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,a,o,l,c,h,u,f,d,g,x,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,f,d,g,x,p)}set(t,e,i,n,r,a,o,l,c,h,u,f,d,g,x,p){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=n,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=g,m[11]=x,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Le().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,i=t.elements,n=1/Fn.setFromMatrixColumn(t,0).length(),r=1/Fn.setFromMatrixColumn(t,1).length(),a=1/Fn.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=a*h,d=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+g*c,e[5]=f-x*c,e[9]=-o*l,e[2]=x-f*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,g=c*h,x=c*u;e[0]=f+x*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-g,e[6]=x+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,g=c*h,x=c*u;e[0]=f-x*o,e[4]=-a*u,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*h,e[9]=x-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,d=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=g*c-d,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-f*u,e[8]=g*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+g,e[10]=f-x*u}else if(t.order==="XZY"){const f=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=a*h,e[9]=d*u-g,e[2]=g*u-d,e[6]=o*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Lu,t,Iu)}lookAt(t,e,i){const n=this.elements;return fi.subVectors(t,e),fi.lengthSq()===0&&(fi.z=1),fi.normalize(),ji.crossVectors(i,fi),ji.lengthSq()===0&&(Math.abs(i.z)===1?fi.x+=1e-4:fi.z+=1e-4,fi.normalize(),ji.crossVectors(i,fi)),ji.normalize(),Js.crossVectors(fi,ji),n[0]=ji.x,n[4]=Js.x,n[8]=fi.x,n[1]=ji.y,n[5]=Js.y,n[9]=fi.y,n[2]=ji.z,n[6]=Js.z,n[10]=fi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],g=i[2],x=i[6],p=i[10],m=i[14],y=i[3],b=i[7],_=i[11],T=i[15],w=n[0],v=n[4],M=n[8],U=n[12],P=n[1],F=n[5],N=n[9],G=n[13],D=n[2],W=n[6],Y=n[10],B=n[14],H=n[3],k=n[7],et=n[11],rt=n[15];return r[0]=a*w+o*P+l*D+c*H,r[4]=a*v+o*F+l*W+c*k,r[8]=a*M+o*N+l*Y+c*et,r[12]=a*U+o*G+l*B+c*rt,r[1]=h*w+u*P+f*D+d*H,r[5]=h*v+u*F+f*W+d*k,r[9]=h*M+u*N+f*Y+d*et,r[13]=h*U+u*G+f*B+d*rt,r[2]=g*w+x*P+p*D+m*H,r[6]=g*v+x*F+p*W+m*k,r[10]=g*M+x*N+p*Y+m*et,r[14]=g*U+x*G+p*B+m*rt,r[3]=y*w+b*P+_*D+T*H,r[7]=y*v+b*F+_*W+T*k,r[11]=y*M+b*N+_*Y+T*et,r[15]=y*U+b*G+_*B+T*rt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],g=t[3],x=t[7],p=t[11],m=t[15],y=l*d-c*f,b=o*d-c*u,_=o*f-l*u,T=a*d-c*h,w=a*f-l*h,v=a*u-o*h;return e*(x*y-p*b+m*_)-i*(g*y-p*T+m*w)+n*(g*b-x*T+m*v)-r*(g*_-x*w+p*v)}determinantAffine(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],g=t[12],x=t[13],p=t[14],m=t[15],y=e*o-i*a,b=e*l-n*a,_=e*c-r*a,T=i*l-n*o,w=i*c-r*o,v=n*c-r*l,M=h*x-u*g,U=h*p-f*g,P=h*m-d*g,F=u*p-f*x,N=u*m-d*x,G=f*m-d*p,D=y*G-b*N+_*F+T*P-w*U+v*M;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const W=1/D;return t[0]=(o*G-l*N+c*F)*W,t[1]=(n*N-i*G-r*F)*W,t[2]=(x*v-p*w+m*T)*W,t[3]=(f*w-u*v-d*T)*W,t[4]=(l*P-a*G-c*U)*W,t[5]=(e*G-n*P+r*U)*W,t[6]=(p*_-g*v-m*b)*W,t[7]=(h*v-f*_+d*b)*W,t[8]=(a*N-o*P+c*M)*W,t[9]=(i*P-e*N-r*M)*W,t[10]=(g*w-x*_+m*y)*W,t[11]=(u*_-h*w-d*y)*W,t[12]=(o*U-a*F-l*M)*W,t[13]=(e*F-i*U+n*M)*W,t[14]=(x*b-g*T-p*y)*W,t[15]=(h*T-u*b+f*y)*W,this}scale(t){const e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,g=r*u,x=a*h,p=a*u,m=o*u,y=l*c,b=l*h,_=l*u,T=i.x,w=i.y,v=i.z;return n[0]=(1-(x+m))*T,n[1]=(d+_)*T,n[2]=(g-b)*T,n[3]=0,n[4]=(d-_)*w,n[5]=(1-(f+m))*w,n[6]=(p+y)*w,n[7]=0,n[8]=(g+b)*v,n[9]=(p-y)*v,n[10]=(1-(f+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Fn.set(n[0],n[1],n[2]).length();const o=Fn.set(n[4],n[5],n[6]).length(),l=Fn.set(n[8],n[9],n[10]).length();r<0&&(a=-a),_i.copy(this);const c=1/a,h=1/o,u=1/l;return _i.elements[0]*=c,_i.elements[1]*=c,_i.elements[2]*=c,_i.elements[4]*=h,_i.elements[5]*=h,_i.elements[6]*=h,_i.elements[8]*=u,_i.elements[9]*=u,_i.elements[10]*=u,e.setFromRotationMatrix(_i),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=Ai,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n);let g,x;if(l)g=r/(a-r),x=a*r/(a-r);else if(o===Ai)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Gr)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=Ai,l=!1){const c=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n);let g,x;if(l)g=1/(a-r),x=a/(a-r);else if(o===Ai)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===Gr)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Fn=new E,_i=new Le,Lu=new E(0,0,0),Iu=new E(1,1,1),ji=new E,Js=new E,fi=new E,dl=new Le,fl=new qi;class Ki{constructor(t=0,e=0,i=0,n=Ki.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(fe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-fe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(fe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-fe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(fe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-fe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Yt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return dl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fl.setFromEuler(this),this.setFromQuaternion(fl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ki.DEFAULT_ORDER="XYZ";class Go{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Uu=0;const pl=new E,On=new qi,Oi=new Le,$s=new E,ms=new E,Nu=new E,Fu=new qi,ml=new E(1,0,0),gl=new E(0,1,0),vl=new E(0,0,1),xl={type:"added"},Ou={type:"removed"},Bn={type:"childadded",child:null},ca={type:"childremoved",child:null};class ui extends Dn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ui.DEFAULT_UP.clone();const t=new E,e=new Ki,i=new qi,n=new E(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Le},normalMatrix:{value:new Qt}}),this.matrix=new Le,this.matrixWorld=new Le,this.matrixAutoUpdate=ui.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ui.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Go,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return On.setFromAxisAngle(t,e),this.quaternion.multiply(On),this}rotateOnWorldAxis(t,e){return On.setFromAxisAngle(t,e),this.quaternion.premultiply(On),this}rotateX(t){return this.rotateOnAxis(ml,t)}rotateY(t){return this.rotateOnAxis(gl,t)}rotateZ(t){return this.rotateOnAxis(vl,t)}translateOnAxis(t,e){return pl.copy(t).applyQuaternion(this.quaternion),this.position.add(pl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ml,t)}translateY(t){return this.translateOnAxis(gl,t)}translateZ(t){return this.translateOnAxis(vl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Oi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?$s.copy(t):$s.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),ms.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Oi.lookAt(ms,$s,this.up):Oi.lookAt($s,ms,this.up),this.quaternion.setFromRotationMatrix(Oi),n&&(Oi.extractRotation(n.matrixWorld),On.setFromRotationMatrix(Oi),this.quaternion.premultiply(On.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Se("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(xl),Bn.child=t,this.dispatchEvent(Bn),Bn.child=null):Se("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Ou),ca.child=t,this.dispatchEvent(ca),ca.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Oi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Oi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Oi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(xl),Bn.child=t,this.dispatchEvent(Bn),Bn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ms,t,Nu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ms,Fu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=n,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}ui.DEFAULT_UP=new E(0,1,0);ui.DEFAULT_MATRIX_AUTO_UPDATE=!0;ui.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Fe extends ui{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bu={type:"move"};class ha{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const p=e.getJointPose(x,i),m=this._getHandJoint(c,x);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Bu)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Fe;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const qc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},tn={h:0,s:0,l:0},Qs={h:0,s:0,l:0};function ua(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class zt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ni){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,xe.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=xe.workingColorSpace){return this.r=t,this.g=e,this.b=i,xe.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=xe.workingColorSpace){if(t=Au(t,1),e=fe(e,0,1),i=fe(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ua(a,r,t+1/3),this.g=ua(a,r,t),this.b=ua(a,r,t-1/3)}return xe.colorSpaceToWorking(this,n),this}setStyle(t,e=ni){function i(r){r!==void 0&&parseFloat(r)<1&&Yt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Yt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Yt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ni){const i=qc[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Yt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Zi(t.r),this.g=Zi(t.g),this.b=Zi(t.b),this}copyLinearToSRGB(t){return this.r=ns(t.r),this.g=ns(t.g),this.b=ns(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ni){return xe.workingToColorSpace(ii.copy(this),t),Math.round(fe(ii.r*255,0,255))*65536+Math.round(fe(ii.g*255,0,255))*256+Math.round(fe(ii.b*255,0,255))}getHexString(t=ni){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=xe.workingColorSpace){xe.workingToColorSpace(ii.copy(this),e);const i=ii.r,n=ii.g,r=ii.b,a=Math.max(i,n,r),o=Math.min(i,n,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=xe.workingColorSpace){return xe.workingToColorSpace(ii.copy(this),e),t.r=ii.r,t.g=ii.g,t.b=ii.b,t}getStyle(t=ni){xe.workingToColorSpace(ii.copy(this),t);const e=ii.r,i=ii.g,n=ii.b;return t!==ni?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(tn),this.setHSL(tn.h+t,tn.s+e,tn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(tn),t.getHSL(Qs);const i=sa(tn.h,Qs.h,e),n=sa(tn.s,Qs.s,e),r=sa(tn.l,Qs.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ii=new zt;zt.NAMES=qc;class ku extends ui{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ki,this.environmentIntensity=1,this.environmentRotation=new Ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const yi=new E,Bi=new E,da=new E,ki=new E,kn=new E,zn=new E,_l=new E,fa=new E,pa=new E,ma=new E,ga=new Be,va=new Be,xa=new Be;class xi{constructor(t=new E,e=new E,i=new E){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),yi.subVectors(t,e),n.cross(yi);const r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){yi.subVectors(n,e),Bi.subVectors(i,e),da.subVectors(t,e);const a=yi.dot(yi),o=yi.dot(Bi),l=yi.dot(da),c=Bi.dot(Bi),h=Bi.dot(da),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,ki)===null?!1:ki.x>=0&&ki.y>=0&&ki.x+ki.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,ki)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ki.x),l.addScaledVector(a,ki.y),l.addScaledVector(o,ki.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return ga.setScalar(0),va.setScalar(0),xa.setScalar(0),ga.fromBufferAttribute(t,e),va.fromBufferAttribute(t,i),xa.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(ga,r.x),a.addScaledVector(va,r.y),a.addScaledVector(xa,r.z),a}static isFrontFacing(t,e,i,n){return yi.subVectors(i,e),Bi.subVectors(t,e),yi.cross(Bi).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return yi.subVectors(this.c,this.b),Bi.subVectors(this.a,this.b),yi.cross(Bi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return xi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return xi.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return xi.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return xi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return xi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,r=this.c;let a,o;kn.subVectors(n,i),zn.subVectors(r,i),fa.subVectors(t,i);const l=kn.dot(fa),c=zn.dot(fa);if(l<=0&&c<=0)return e.copy(i);pa.subVectors(t,n);const h=kn.dot(pa),u=zn.dot(pa);if(h>=0&&u<=h)return e.copy(n);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(kn,a);ma.subVectors(t,r);const d=kn.dot(ma),g=zn.dot(ma);if(g>=0&&d<=g)return e.copy(r);const x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(zn,o);const p=h*g-d*u;if(p<=0&&u-h>=0&&d-g>=0)return _l.subVectors(r,n),o=(u-h)/(u-h+(d-g)),e.copy(n).addScaledVector(_l,o);const m=1/(p+x+f);return a=x*m,o=f*m,e.copy(i).addScaledVector(kn,a).addScaledVector(zn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class cs{constructor(t=new E(1/0,1/0,1/0),e=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Mi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Mi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Mi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Mi):Mi.fromBufferAttribute(r,a),Mi.applyMatrix4(t.matrixWorld),this.expandByPoint(Mi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),js.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),js.copy(i.boundingBox)),js.applyMatrix4(t.matrixWorld),this.union(js)}const n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mi),Mi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(gs),tr.subVectors(this.max,gs),Gn.subVectors(t.a,gs),Hn.subVectors(t.b,gs),Vn.subVectors(t.c,gs),en.subVectors(Hn,Gn),nn.subVectors(Vn,Hn),yn.subVectors(Gn,Vn);let e=[0,-en.z,en.y,0,-nn.z,nn.y,0,-yn.z,yn.y,en.z,0,-en.x,nn.z,0,-nn.x,yn.z,0,-yn.x,-en.y,en.x,0,-nn.y,nn.x,0,-yn.y,yn.x,0];return!_a(e,Gn,Hn,Vn,tr)||(e=[1,0,0,0,1,0,0,0,1],!_a(e,Gn,Hn,Vn,tr))?!1:(er.crossVectors(en,nn),e=[er.x,er.y,er.z],_a(e,Gn,Hn,Vn,tr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(zi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const zi=[new E,new E,new E,new E,new E,new E,new E,new E],Mi=new E,js=new cs,Gn=new E,Hn=new E,Vn=new E,en=new E,nn=new E,yn=new E,gs=new E,tr=new E,er=new E,Mn=new E;function _a(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){Mn.fromArray(s,r);const o=n.x*Math.abs(Mn.x)+n.y*Math.abs(Mn.y)+n.z*Math.abs(Mn.z),l=t.dot(Mn),c=e.dot(Mn),h=i.dot(Mn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Ve=new E,ir=new bt;let zu=0;class We extends Dn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:zu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Hc,this.updateRanges=[],this.gpuType=Pi,this.version=0,this._normalizationScale=t!==void 0?Kr(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ir.fromBufferAttribute(this,e),ir.applyMatrix3(t),this.setXY(e,ir.x,ir.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Wc(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Xc(t,this.array)}}class Zc extends We{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Kc extends We{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class we extends We{constructor(t,e,i){super(new Float32Array(t),e,i)}}const Gu=new cs,vs=new E,ya=new E;class Ho{constructor(t=new E,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Gu.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;vs.subVectors(t,this.center);const e=vs.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(vs,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ya.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(vs.copy(t.center).add(ya)),this.expandByPoint(vs.copy(t.center).sub(ya))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Hu=0;const gi=new Le,Ma=new ui,Wn=new E,pi=new cs,xs=new cs,$e=new E;class Xe extends Dn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Hu++}),this.uuid=gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(yu(t)?Kc:Zc)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Qt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return gi.makeRotationFromQuaternion(t),this.applyMatrix4(gi),this}rotateX(t){return gi.makeRotationX(t),this.applyMatrix4(gi),this}rotateY(t){return gi.makeRotationY(t),this.applyMatrix4(gi),this}rotateZ(t){return gi.makeRotationZ(t),this.applyMatrix4(gi),this}translate(t,e,i){return gi.makeTranslation(t,e,i),this.applyMatrix4(gi),this}scale(t,e,i){return gi.makeScale(t,e,i),this.applyMatrix4(gi),this}lookAt(t){return Ma.lookAt(t),Ma.updateMatrix(),this.applyMatrix4(Ma.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Wn).negate(),this.translate(Wn.x,Wn.y,Wn.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,r=t.length;n<r;n++){const a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new we(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Yt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Se("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const r=e[i];pi.setFromBufferAttribute(r),this.morphTargetsRelative?($e.addVectors(this.boundingBox.min,pi.min),this.boundingBox.expandByPoint($e),$e.addVectors(this.boundingBox.max,pi.max),this.boundingBox.expandByPoint($e)):(this.boundingBox.expandByPoint(pi.min),this.boundingBox.expandByPoint(pi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Se('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ho);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Se("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(t){const i=this.boundingSphere.center;if(pi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];xs.setFromBufferAttribute(o),this.morphTargetsRelative?($e.addVectors(pi.min,xs.min),pi.expandByPoint($e),$e.addVectors(pi.max,xs.max),pi.expandByPoint($e)):(pi.expandByPoint(xs.min),pi.expandByPoint(xs.max))}pi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)$e.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared($e));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)$e.fromBufferAttribute(o,c),l&&(Wn.fromBufferAttribute(t,c),$e.add(Wn)),n=Math.max(n,i.distanceToSquared($e))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Se('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Se("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,r=e.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new We(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let U=0;U<i.count;U++)o[U]=new E,l[U]=new E;const h=new E,u=new E,f=new E,d=new bt,g=new bt,x=new bt,p=new E,m=new E;function y(U,P,F){c[U]=c[P]=c[F]=1,h.fromBufferAttribute(i,U),u.fromBufferAttribute(i,P),f.fromBufferAttribute(i,F),d.fromBufferAttribute(r,U),g.fromBufferAttribute(r,P),x.fromBufferAttribute(r,F),u.sub(h),f.sub(h),g.sub(d),x.sub(d);const N=1/(g.x*x.y-x.x*g.y);isFinite(N)&&(p.copy(u).multiplyScalar(x.y).addScaledVector(f,-g.y).multiplyScalar(N),m.copy(f).multiplyScalar(g.x).addScaledVector(u,-x.x).multiplyScalar(N),o[U].add(p),o[P].add(p),o[F].add(p),l[U].add(m),l[P].add(m),l[F].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let U=0,P=b.length;U<P;++U){const F=b[U],N=F.start,G=F.count;for(let D=N,W=N+G;D<W;D+=3)y(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const _=new E,T=new E,w=new E,v=new E;function M(U){w.fromBufferAttribute(n,U),v.copy(w);const P=o[U];_.copy(P),_.sub(w.multiplyScalar(w.dot(P))).normalize(),T.crossVectors(v,P);const N=T.dot(l[U])<0?-1:1;a.setXYZW(U,_.x,_.y,_.z,N)}for(let U=0,P=i.count;U<P;++U)c[U]&&M(U);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new We(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);const n=new E,r=new E,a=new E,o=new E,l=new E,c=new E,h=new E,u=new E;if(t)for(let f=0,d=t.count;f<d;f+=3){const g=t.getX(f+0),x=t.getX(f+1),p=t.getX(f+2);n.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,p),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)$e.fromBufferAttribute(t,e),$e.normalize(),t.setXYZ(e,$e.x,$e.y,$e.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let d=0,g=0;for(let x=0,p=l.length;x<p;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let m=0;m<h;m++)f[g++]=c[d++]}return new We(f,h,u)}if(this.index===null)return Yt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Xe,i=this.index.array,n=this.attributes;for(const o in n){const l=n[o],c=t(l,i);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const n=t.attributes;for(const c in n){const h=n[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vu{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Hc,this.updateRanges=[],this.version=0,this.uuid=gn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,r=this.stride;n<r;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=yl(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=yl(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}}function yl(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=gn()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const ri=new E;class Wr{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?Kr(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.applyMatrix4(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.applyNormalMatrix(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.transformDirection(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Vr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return new We(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Wr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Vr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Wc(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Xc(t,this.data.array)}}const Sa=new E,Wu=new E,Xu=new Qt;class an{constructor(t=new E(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=Sa.subVectors(i,e).cross(Wu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){const n=t.delta(Sa),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Xu.getNormalMatrix(t),n=this.coplanarPoint(Sa).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let Yu=0;class Bs extends Dn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yu++}),this.uuid=gn(),this.name="",this.type="Material",this.blending=Es,this.side=fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mc,this.blendDst=Sc,this.blendEquation=jn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new zt(0,0,0),this.blendAlpha=0,this.depthFunc=Ls,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ia,this.stencilZFail=ia,this.stencilZPass=ia,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){Yt(`Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){Yt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new zt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new an().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new bt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new bt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ir extends Bs{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Xn;const _s=new E,Yn=new E,qn=new E,Zn=new bt,ys=new bt,Jc=new Le,nr=new E,Ms=new E,sr=new E,Ml=new bt,ba=new bt,Sl=new bt;class Aa extends ui{constructor(t=new Ir){if(super(),this.isSprite=!0,this.type="Sprite",Xn===void 0){Xn=new Xe;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Vu(e,5);Xn.setIndex([0,1,2,0,2,3]),Xn.setAttribute("position",new Wr(i,3,0,!1)),Xn.setAttribute("uv",new Wr(i,2,3,!1))}this.geometry=Xn,this.material=t,this.center=new bt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Se('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Yn.setFromMatrixScale(this.matrixWorld),Jc.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),qn.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Yn.multiplyScalar(-qn.z);const i=this.material.rotation;let n,r;i!==0&&(r=Math.cos(i),n=Math.sin(i));const a=this.center;rr(nr.set(-.5,-.5,0),qn,a,Yn,n,r),rr(Ms.set(.5,-.5,0),qn,a,Yn,n,r),rr(sr.set(.5,.5,0),qn,a,Yn,n,r),Ml.set(0,0),ba.set(1,0),Sl.set(1,1);let o=t.ray.intersectTriangle(nr,Ms,sr,!1,_s);if(o===null&&(rr(Ms.set(-.5,.5,0),qn,a,Yn,n,r),ba.set(0,1),o=t.ray.intersectTriangle(nr,sr,Ms,!1,_s),o===null))return;const l=t.ray.origin.distanceTo(_s);l<t.near||l>t.far||e.push({distance:l,point:_s.clone(),uv:xi.getInterpolation(_s,nr,Ms,sr,Ml,ba,Sl,new bt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e}}function rr(s,t,e,i,n,r){Zn.subVectors(s,e).addScalar(.5).multiply(i),n!==void 0?(ys.x=r*Zn.x-n*Zn.y,ys.y=n*Zn.x+r*Zn.y):ys.copy(Zn),s.copy(t),s.x+=ys.x,s.y+=ys.y,s.applyMatrix4(Jc)}const Gi=new E,wa=new E,ar=new E,or=new E;class $c{constructor(t=new E,e=new E(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gi.copy(this.origin).addScaledVector(this.direction,e),Gi.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){wa.copy(t).add(e).multiplyScalar(.5),ar.copy(e).sub(t).normalize(),or.copy(this.origin).sub(wa);const r=t.distanceTo(e)*.5,a=-this.direction.dot(ar),o=or.dot(this.direction),l=-or.dot(ar),c=or.lengthSq(),h=Math.abs(1-a*a);let u,f,d,g;if(h>0)if(u=a*l-o,f=a*o-l,g=r*h,u>=0)if(f>=-g)if(f<=g){const x=1/h;u*=x,f*=x,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(wa).addScaledVector(ar,f),d}intersectSphere(t,e){if(t.radius<0)return null;Gi.subVectors(t.center,this.origin);const i=Gi.dot(this.direction),n=Gi.dot(Gi)-i*i,r=t.radius*t.radius;if(n>r)return null;const a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Gi)!==null}intersectTriangle(t,e,i,n,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,f=t.y-a.y,d=t.z-a.z,g=e.x-a.x,x=e.y-a.y,p=e.z-a.z,m=i.x-a.x,y=i.y-a.y,b=i.z-a.z,_=Math.abs(l),T=Math.abs(c),w=Math.abs(h);let v,M,U,P,F,N,G,D,W,Y,B,H;if(_>=T&&_>=w?(U=l,N=u,W=g,H=m,l>=0?(v=c,M=h,P=f,F=d,G=x,D=p,Y=y,B=b):(v=h,M=c,P=d,F=f,G=p,D=x,Y=b,B=y)):T>=w?(U=c,N=f,W=x,H=y,c>=0?(v=h,M=l,P=d,F=u,G=p,D=g,Y=b,B=m):(v=l,M=h,P=u,F=d,G=g,D=p,Y=m,B=b)):(U=h,N=d,W=p,H=b,h>=0?(v=l,M=c,P=u,F=f,G=g,D=x,Y=m,B=y):(v=c,M=l,P=f,F=u,G=x,D=g,Y=y,B=m)),U===0)return null;const k=v/U,et=M/U,rt=1/U,gt=P-k*N,Ot=F-et*N,J=G-k*W,ct=D-et*W,mt=Y-k*H,Rt=B-et*H,_t=mt*ct-Rt*J,Gt=gt*Rt-Ot*mt,he=J*Ot-ct*gt;if(n){if(_t<0||Gt<0||he<0)return null}else if((_t<0||Gt<0||he<0)&&(_t>0||Gt>0||he>0))return null;const yt=_t+Gt+he;if(yt===0)return null;const jt=rt*(_t*N+Gt*W+he*H);return(yt>0?jt<0:jt>0)?null:this.at(jt/yt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Pe extends Bs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ki,this.combine=bc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const bl=new Le,Sn=new $c,lr=new Ho,Al=new E,cr=new E,hr=new E,ur=new E,Ta=new E,dr=new E,wl=new E,fr=new E;class Ft extends ui{constructor(t=new Xe,e=new Pe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){const o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const o=this.morphTargetInfluences;if(r&&o){dr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Ta.fromBufferAttribute(u,t),a?dr.addScaledVector(Ta,h):dr.addScaledVector(Ta.sub(e),h))}e.add(dr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),lr.copy(i.boundingSphere),lr.applyMatrix4(r),Sn.copy(t.ray).recast(t.near),!(lr.containsPoint(Sn.origin)===!1&&(Sn.intersectSphere(lr,Al)===null||Sn.origin.distanceToSquared(Al)>(t.far-t.near)**2))&&(bl.copy(r).invert(),Sn.copy(t.ray).applyMatrix4(bl),!(i.boundingBox!==null&&Sn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Sn)))}_computeIntersections(t,e,i){let n;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){const p=f[g],m=a[p.materialIndex],y=Math.max(p.start,d.start),b=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let _=y,T=b;_<T;_+=3){const w=o.getX(_),v=o.getX(_+1),M=o.getX(_+2);n=pr(this,m,t,i,c,h,u,w,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=p.materialIndex,e.push(n))}}else{const g=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){const y=o.getX(p),b=o.getX(p+1),_=o.getX(p+2);n=pr(this,a,t,i,c,h,u,y,b,_),n&&(n.faceIndex=Math.floor(p/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){const p=f[g],m=a[p.materialIndex],y=Math.max(p.start,d.start),b=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let _=y,T=b;_<T;_+=3){const w=_,v=_+1,M=_+2;n=pr(this,m,t,i,c,h,u,w,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=p.materialIndex,e.push(n))}}else{const g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){const y=p,b=p+1,_=p+2;n=pr(this,a,t,i,c,h,u,y,b,_),n&&(n.faceIndex=Math.floor(p/3),e.push(n))}}}}function qu(s,t,e,i,n,r,a,o){let l;if(t.side===hi?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===fn,o),l===null)return null;fr.copy(o),fr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(fr);return c<e.near||c>e.far?null:{distance:c,point:fr.clone(),object:s}}function pr(s,t,e,i,n,r,a,o,l,c){s.getVertexPosition(o,cr),s.getVertexPosition(l,hr),s.getVertexPosition(c,ur);const h=qu(s,t,e,i,cr,hr,ur,wl);if(h){const u=new E;xi.getBarycoord(wl,cr,hr,ur,u),n&&(h.uv=xi.getInterpolatedAttribute(n,o,l,c,u,new bt)),r&&(h.uv1=xi.getInterpolatedAttribute(r,o,l,c,u,new bt)),a&&(h.normal=xi.getInterpolatedAttribute(a,o,l,c,u,new E),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new E,materialIndex:0};xi.getNormal(cr,hr,ur,f.normal),h.face=f,h.barycoord=u}return h}class Zu extends si{constructor(t=null,e=1,i=1,n,r,a,o,l,c=ti,h=ti,u,f){super(null,a,o,l,c,h,n,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const bn=new Ho,Ku=new bt(.5,.5),mr=new E;class Xr{constructor(t=new an,e=new an,i=new an,n=new an,r=new an,a=new an){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ai,i=!1){const n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],g=r[8],x=r[9],p=r[10],m=r[11],y=r[12],b=r[13],_=r[14],T=r[15];if(n[0].setComponents(c-a,d-h,m-g,T-y).normalize(),n[1].setComponents(c+a,d+h,m+g,T+y).normalize(),n[2].setComponents(c+o,d+u,m+x,T+b).normalize(),n[3].setComponents(c-o,d-u,m-x,T-b).normalize(),i)n[4].setComponents(l,f,p,_).normalize(),n[5].setComponents(c-l,d-f,m-p,T-_).normalize();else if(n[4].setComponents(c-l,d-f,m-p,T-_).normalize(),e===Ai)n[5].setComponents(c+l,d+f,m+p,T+_).normalize();else if(e===Gr)n[5].setComponents(l,f,p,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),bn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),bn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(bn)}intersectsSprite(t){bn.center.set(0,0,0);const e=Ku.distanceTo(t.center);return bn.radius=.7071067811865476+e,bn.applyMatrix4(t.matrixWorld),this.intersectsSphere(bn)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(mr.x=n.normal.x>0?t.max.x:t.min.x,mr.y=n.normal.y>0?t.max.y:t.min.y,mr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(mr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Tl=new Le;class Vo{constructor(){this.coordinateSystem=Ai,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){const r=e[n];Tl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Xr),i[n].setFromProjectionMatrix(Tl,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Xr),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new Vo().copy(this)}}class Qc extends si{constructor(t=[],e=ss,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Wo extends si{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class as extends si{constructor(t,e,i=Ii,n,r,a,o=ti,l=ti,c,h=pn,u=1){if(h!==pn&&h!==hn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:u};super(f,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new zo(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class jc extends as{constructor(t,e=Ii,i=ss,n,r,a=ti,o=ti,l,c=pn){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class th extends si{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class dn extends Xe{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};const o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,d=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,n,a,2),g("x","z","y",1,-1,t,i,-e,n,a,3),g("x","y","z",1,-1,t,e,i,n,r,4),g("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(u,2));function g(x,p,m,y,b,_,T,w,v,M,U){const P=_/v,F=T/M,N=_/2,G=T/2,D=w/2,W=v+1,Y=M+1;let B=0,H=0;const k=new E;for(let et=0;et<Y;et++){const rt=et*F-G;for(let gt=0;gt<W;gt++){const Ot=gt*P-N;k[x]=Ot*y,k[p]=rt*b,k[m]=D,c.push(k.x,k.y,k.z),k[x]=0,k[p]=0,k[m]=w>0?1:-1,h.push(k.x,k.y,k.z),u.push(gt/v),u.push(1-et/M),B+=1}}for(let et=0;et<M;et++)for(let rt=0;rt<v;rt++){const gt=f+rt+W*et,Ot=f+rt+W*(et+1),J=f+(rt+1)+W*(et+1),ct=f+(rt+1)+W*et;l.push(gt,Ot,ct),l.push(Ot,J,ct),H+=6}o.addGroup(d,H,U),d+=H,f+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new dn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class ts extends Xe{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new E,h=new bt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=i+u/e*n;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new we(a,3)),this.setAttribute("normal",new we(o,3)),this.setAttribute("uv",new we(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ts(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Vi extends Xe{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;n=Math.floor(n),r=Math.floor(r);const h=[],u=[],f=[],d=[];let g=0;const x=[],p=i/2;let m=0;y(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new we(u,3)),this.setAttribute("normal",new we(f,3)),this.setAttribute("uv",new we(d,2));function y(){const _=new E,T=new E;let w=0;const v=(e-t)/i;for(let M=0;M<=r;M++){const U=[],P=M/r,F=P*(e-t)+t;for(let N=0;N<=n;N++){const G=N/n,D=G*l+o,W=Math.sin(D),Y=Math.cos(D);T.x=F*W,T.y=-P*i+p,T.z=F*Y,u.push(T.x,T.y,T.z),_.set(W,v,Y).normalize(),f.push(_.x,_.y,_.z),d.push(G,1-P),U.push(g++)}x.push(U)}for(let M=0;M<n;M++)for(let U=0;U<r;U++){const P=x[U][M],F=x[U+1][M],N=x[U+1][M+1],G=x[U][M+1];(t>0||U!==0)&&(h.push(P,F,G),w+=3),(e>0||U!==r-1)&&(h.push(F,N,G),w+=3)}c.addGroup(m,w,0),m+=w}function b(_){const T=g,w=new bt,v=new E;let M=0;const U=_===!0?t:e,P=_===!0?1:-1;for(let N=1;N<=n;N++)u.push(0,p*P,0),f.push(0,P,0),d.push(.5,.5),g++;const F=g;for(let N=0;N<=n;N++){const D=N/n*l+o,W=Math.cos(D),Y=Math.sin(D);v.x=U*Y,v.y=p*P,v.z=U*W,u.push(v.x,v.y,v.z),f.push(0,P,0),w.x=W*.5+.5,w.y=Y*.5*P+.5,d.push(w.x,w.y),g++}for(let N=0;N<n;N++){const G=T+N,D=F+N;_===!0?h.push(D,D+1,G):h.push(D+1,D,G),M+=3}c.addGroup(m,M,_===!0?1:2),m+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Yr extends Vi{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Yr(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Fi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Yt("Curve: .getPoint() not implemented.")}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const i=this.getLengths();let n=0;const r=i.length;let a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);const h=i[n],f=i[n+1]-h,d=(a-h)/f;return(n+d)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);const a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new bt:new E);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){const i=new E,n=[],r=[],a=[],o=new E,l=new Le;for(let d=0;d<=t;d++){const g=d/t;n[d]=this.getTangentAt(g,new E)}r[0]=new E,a[0]=new E;let c=Number.MAX_VALUE;const h=Math.abs(n[0].x),u=Math.abs(n[0].y),f=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(n[d-1],n[d]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(fe(n[d-1].dot(n[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,g))}a[d].crossVectors(n[d],r[d])}if(e===!0){let d=Math.acos(fe(r[0].dot(r[t]),-1,1));d/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(n[g],d*g)),a[g].crossVectors(n[g],r[g])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Xo extends Fi{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new bt){const i=e,n=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Ju extends Xo{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Yo(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,n(a,o,f,d)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+i*o}}}const El=new E,Cl=new E,Ea=new Yo,Ca=new Yo,Ra=new Yo;class Si extends Fi{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new E){const i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(Cl.subVectors(n[0],n[1]).add(n[0]),c=Cl);const u=n[o%r],f=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(El.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=El),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),p=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),g<1e-4&&(g=x),p<1e-4&&(p=x),Ea.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,x,p),Ca.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,x,p),Ra.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,x,p)}else this.curveType==="catmullrom"&&(Ea.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ca.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Ra.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(Ea.calc(l),Ca.calc(l),Ra.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new E().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Rl(s,t,e,i,n){const r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function $u(s,t){const e=1-s;return e*e*t}function Qu(s,t){return 2*(1-s)*s*t}function ju(s,t){return s*s*t}function Cs(s,t,e,i){return $u(s,t)+Qu(s,e)+ju(s,i)}function td(s,t){const e=1-s;return e*e*e*t}function ed(s,t){const e=1-s;return 3*e*e*s*t}function id(s,t){return 3*(1-s)*s*s*t}function nd(s,t){return s*s*s*t}function Rs(s,t,e,i,n){return td(s,t)+ed(s,e)+id(s,i)+nd(s,n)}class eh extends Fi{constructor(t=new bt,e=new bt,i=new bt,n=new bt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new bt){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Rs(t,n.x,r.x,a.x,o.x),Rs(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class sd extends Fi{constructor(t=new E,e=new E,i=new E,n=new E){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new E){const i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Rs(t,n.x,r.x,a.x,o.x),Rs(t,n.y,r.y,a.y,o.y),Rs(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class ih extends Fi{constructor(t=new bt,e=new bt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new bt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new bt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class rd extends Fi{constructor(t=new E,e=new E){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new E){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new E){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class nh extends Fi{constructor(t=new bt,e=new bt,i=new bt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new bt){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(Cs(t,n.x,r.x,a.x),Cs(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class sh extends Fi{constructor(t=new E,e=new E,i=new E){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new E){const i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(Cs(t,n.x,r.x,a.x),Cs(t,n.y,r.y,a.y),Cs(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class qo extends Fi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new bt){const i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(Rl(o,l.x,c.x,h.x,u.x),Rl(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const n=t.points[e];this.points.push(new bt().fromArray(n))}return this}}var wo=Object.freeze({__proto__:null,ArcCurve:Ju,CatmullRomCurve3:Si,CubicBezierCurve:eh,CubicBezierCurve3:sd,EllipseCurve:Xo,LineCurve:ih,LineCurve3:rd,QuadraticBezierCurve:nh,QuadraticBezierCurve3:sh,SplineCurve:qo});class ad extends Fi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new wo[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),n=this.getCurveLengths();let r=0;for(;r<n.length;){if(n[r]>=i){const a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let n=0,r=this.curves;n<r.length;n++){const a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const n=t.curves[e];this.curves.push(new wo[n.type]().fromJSON(n))}return this.cacheLengths=null,this}}class Pl extends ad{constructor(t){super(),this.type="Path",this.currentPoint=new bt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new ih(this.currentPoint.clone(),new bt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){const r=new nh(this.currentPoint.clone(),new bt(t,e),new bt(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){const o=new eh(this.currentPoint.clone(),new bt(t,e),new bt(i,n),new bt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new qo(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){const c=new Xo(t,e,i,n,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class wn extends Pl{constructor(t){super(t),this.uuid=gn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const n=t.holes[e];this.holes.push(new Pl().fromJSON(n))}return this}}function od(s,t,e=2){const i=t&&t.length,n=i?t[0]*e:s.length;let r=rh(s,0,n,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=dd(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let f=e;f<n;f+=e){const d=s[f],g=s[f+1];d<o&&(o=d),g<l&&(l=g),d>h&&(h=d),g>u&&(u=g)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Ns(r,a,e,o,l,c,0),a}function rh(s,t,e,i,n){let r;if(n===bd(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=Dl(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=Dl(a/i|0,s[a],s[a+1],r);return r&&os(r,r.next)&&(Os(r),r=r.next),r}function Pn(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(os(e,e.next)||ke(e.prev,e,e.next)===0)){if(Os(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Ns(s,t,e,i,n,r,a){if(!s)return;!a&&r&&vd(s,i,n,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?cd(s,i,n,r):ld(s)){t.push(l.i,s.i,c.i),Os(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=hd(Pn(s),t),Ns(s,t,e,i,n,r,2)):a===2&&ud(s,t,e,i,n,r):Ns(Pn(s),t,e,i,n,r,1);break}}}function ld(s){const t=s.prev,e=s,i=s.next;if(ke(t,e,i)>=0)return!1;const n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),f=Math.max(n,r,a),d=Math.max(o,l,c);let g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=d&&ws(n,o,r,l,a,c,g.x,g.y)&&ke(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function cd(s,t,e,i){const n=s.prev,r=s,a=s.next;if(ke(n,r,a)>=0)return!1;const o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,f=a.y,d=Math.min(o,l,c),g=Math.min(h,u,f),x=Math.max(o,l,c),p=Math.max(h,u,f),m=To(d,g,t,e,i),y=To(x,p,t,e,i);let b=s.prevZ,_=s.nextZ;for(;b&&b.z>=m&&_&&_.z<=y;){if(b.x>=d&&b.x<=x&&b.y>=g&&b.y<=p&&b!==n&&b!==a&&ws(o,h,l,u,c,f,b.x,b.y)&&ke(b.prev,b,b.next)>=0||(b=b.prevZ,_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==n&&_!==a&&ws(o,h,l,u,c,f,_.x,_.y)&&ke(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;b&&b.z>=m;){if(b.x>=d&&b.x<=x&&b.y>=g&&b.y<=p&&b!==n&&b!==a&&ws(o,h,l,u,c,f,b.x,b.y)&&ke(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;_&&_.z<=y;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==n&&_!==a&&ws(o,h,l,u,c,f,_.x,_.y)&&ke(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function hd(s,t){let e=s;do{const i=e.prev,n=e.next.next;!os(i,n)&&oh(i,e,e.next,n)&&Fs(i,n)&&Fs(n,i)&&(t.push(i.i,e.i,n.i),Os(e),Os(e.next),e=s=n),e=e.next}while(e!==s);return Pn(e)}function ud(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&yd(a,o)){let l=lh(a,o);a=Pn(a,a.next),l=Pn(l,l.next),Ns(a,t,e,i,n,r,0),Ns(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function dd(s,t,e,i){const n=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=rh(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(_d(c))}n.sort(fd);for(let r=0;r<n.length;r++)e=pd(n[r],e);return e}function fd(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function pd(s,t){const e=md(s,t);if(!e)return t;const i=lh(e,s);return Pn(i,i.next),Pn(e,e.next)}function md(s,t){let e=t;const i=s.x,n=s.y;let r=-1/0,a;if(os(s,e))return e;do{if(os(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){const u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&ah(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){const u=Math.abs(n-e.y)/(i-e.x);Fs(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&gd(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function gd(s,t){return ke(s.prev,s,t.prev)<0&&ke(t.next,s,s.next)<0}function vd(s,t,e,i){let n=s;do n.z===0&&(n.z=To(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,xd(n)}function xd(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function To(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function _d(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function ah(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function ws(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&ah(s,t,e,i,n,r,a,o)}function yd(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Md(s,t)&&(Fs(s,t)&&Fs(t,s)&&Sd(s,t)&&(ke(s.prev,s,t.prev)||ke(s,t.prev,t))||os(s,t)&&ke(s.prev,s,s.next)>0&&ke(t.prev,t,t.next)>0)}function ke(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function os(s,t){return s.x===t.x&&s.y===t.y}function oh(s,t,e,i){const n=vr(ke(s,t,e)),r=vr(ke(s,t,i)),a=vr(ke(e,i,s)),o=vr(ke(e,i,t));return!!(n!==r&&a!==o||n===0&&gr(s,e,t)||r===0&&gr(s,i,t)||a===0&&gr(e,s,i)||o===0&&gr(e,t,i))}function gr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function vr(s){return s>0?1:s<0?-1:0}function Md(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&oh(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Fs(s,t){return ke(s.prev,s,s.next)<0?ke(s,t,s.next)>=0&&ke(s,s.prev,t)>=0:ke(s,t,s.prev)<0||ke(s,s.next,t)<0}function Sd(s,t){let e=s,i=!1;const n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function lh(s,t){const e=Eo(s.i,s.x,s.y),i=Eo(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Dl(s,t,e,i){const n=Eo(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Os(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Eo(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function bd(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}class Ad{static triangulate(t,e,i=2){return od(t,e,i)}}class Ps{static area(t){const e=t.length;let i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return Ps.area(t)<0}static triangulateShape(t,e){const i=[],n=[],r=[];Ll(t),Il(i,t);let a=t.length;e.forEach(Ll);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,Il(i,e[l]);const o=Ad.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Ll(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Il(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Ds extends Xe{constructor(t=[new bt(0,-.5),new bt(.5,0),new bt(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=fe(n,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new E,f=new bt,d=new E,g=new E,x=new E;let p=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:p=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-p,d.z=m*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:p=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-p,d.z=m*0,g.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(g)}for(let y=0;y<=e;y++){const b=i+y*h*n,_=Math.sin(b),T=Math.cos(b);for(let w=0;w<=t.length-1;w++){u.x=t[w].x*_,u.y=t[w].y,u.z=t[w].x*T,a.push(u.x,u.y,u.z),f.x=y/e,f.y=w/(t.length-1),o.push(f.x,f.y);const v=l[3*w+0]*_,M=l[3*w+1],U=l[3*w+0]*T;c.push(v,M,U)}}for(let y=0;y<e;y++)for(let b=0;b<t.length-1;b++){const _=b+y*t.length,T=_,w=_+t.length,v=_+t.length+1,M=_+1;r.push(T,w,M),r.push(v,M,w)}this.setIndex(r),this.setAttribute("position",new we(a,3)),this.setAttribute("uv",new we(o,2)),this.setAttribute("normal",new we(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ds(t.points,t.segments,t.phiStart,t.phiLength)}}class un extends Xe{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,f=e/l,d=[],g=[],x=[],p=[];for(let m=0;m<h;m++){const y=m*f-a;for(let b=0;b<c;b++){const _=b*u-r;g.push(_,-y,0),x.push(0,0,1),p.push(b/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){const b=y+c*m,_=y+c*(m+1),T=y+1+c*(m+1),w=y+1+c*m;d.push(b,_,w),d.push(_,T,w)}this.setIndex(d),this.setAttribute("position",new we(g,3)),this.setAttribute("normal",new we(x,3)),this.setAttribute("uv",new we(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new un(t.width,t.height,t.widthSegments,t.heightSegments)}}class on extends Xe{constructor(t=new wn([new bt(0,.5),new bt(-.5,-.5),new bt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],n=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new we(n,3)),this.setAttribute("normal",new we(r,3)),this.setAttribute("uv",new we(a,2));function c(h){const u=n.length/3,f=h.extractPoints(e);let d=f.shape;const g=f.holes;Ps.isClockWise(d)===!1&&(d=d.reverse());for(let p=0,m=g.length;p<m;p++){const y=g[p];Ps.isClockWise(y)===!0&&(g[p]=y.reverse())}const x=Ps.triangulateShape(d,g);for(let p=0,m=g.length;p<m;p++){const y=g[p];d=d.concat(y)}for(let p=0,m=d.length;p<m;p++){const y=d[p];n.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let p=0,m=x.length;p<m;p++){const y=x[p],b=y[0]+u,_=y[1]+u,T=y[2]+u;i.push(b,_,T),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return wd(e,t)}static fromJSON(t,e){const i=[];for(let n=0,r=t.shapes.length;n<r;n++){const a=e[t.shapes[n]];i.push(a)}return new on(i,t.curveSegments)}}function wd(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){const n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}class De extends Xe{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new E,f=new E,d=[],g=[],x=[],p=[];for(let m=0;m<=i;m++){const y=[],b=m/i,_=a+b*o,T=t*Math.cos(_),w=Math.sqrt(t*t-T*T);let v=0;m===0&&a===0?v=.5/e:m===i&&l===Math.PI&&(v=-.5/e);for(let M=0;M<=e;M++){const U=M/e,P=n+U*r;u.x=-w*Math.cos(P),u.y=T,u.z=w*Math.sin(P),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),p.push(U+v,1-b),y.push(c++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<e;y++){const b=h[m][y+1],_=h[m][y],T=h[m+1][y],w=h[m+1][y+1];(m!==0||a>0)&&d.push(b,_,w),(m!==i-1||l<Math.PI)&&d.push(_,T,w)}this.setIndex(d),this.setAttribute("position",new we(g,3)),this.setAttribute("normal",new we(x,3)),this.setAttribute("uv",new we(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new De(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Cn extends Xe{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);const l=[],c=[],h=[],u=[],f=new E,d=new E,g=new E;for(let x=0;x<=i;x++){const p=a+x/i*o;for(let m=0;m<=n;m++){const y=m/n*r;d.x=(t+e*Math.cos(p))*Math.cos(y),d.y=(t+e*Math.cos(p))*Math.sin(y),d.z=e*Math.sin(p),c.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),g.subVectors(d,f).normalize(),h.push(g.x,g.y,g.z),u.push(m/n),u.push(x/i)}}for(let x=1;x<=i;x++)for(let p=1;p<=n;p++){const m=(n+1)*x+p-1,y=(n+1)*(x-1)+p-1,b=(n+1)*(x-1)+p,_=(n+1)*x+p;l.push(m,y,_),l.push(y,b,_)}this.setIndex(l),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Cn(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class es extends Xe{constructor(t=new sh(new E(-1,-1,0),new E(-1,1,0),new E(1,1,0)),e=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new E,l=new E,c=new bt;let h=new E;const u=[],f=[],d=[],g=[];x(),this.setIndex(g),this.setAttribute("position",new we(u,3)),this.setAttribute("normal",new we(f,3)),this.setAttribute("uv",new we(d,2));function x(){for(let b=0;b<e;b++)p(b);p(r===!1?e:0),y(),m()}function p(b){h=t.getPointAt(b/e,h);const _=a.normals[b],T=a.binormals[b];for(let w=0;w<=n;w++){const v=w/n*Math.PI*2,M=Math.sin(v),U=-Math.cos(v);l.x=U*_.x+M*T.x,l.y=U*_.y+M*T.y,l.z=U*_.z+M*T.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function m(){for(let b=1;b<=e;b++)for(let _=1;_<=n;_++){const T=(n+1)*(b-1)+(_-1),w=(n+1)*b+(_-1),v=(n+1)*b+_,M=(n+1)*(b-1)+_;g.push(T,w,M),g.push(w,v,M)}}function y(){for(let b=0;b<=e;b++)for(let _=0;_<=n;_++)c.x=b/e,c.y=_/n,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new es(new wo[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function ls(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];if(Ul(n))n.isRenderTargetTexture?(Yt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Ul(n[0])){const r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function ai(s){const t={};for(let e=0;e<s.length;e++){const i=ls(s[e]);for(const n in i)t[n]=i[n]}return t}function Ul(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Td(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function ch(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xe.workingColorSpace}const Ed={clone:ls,merge:ai};var Cd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ni extends Bs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Cd,this.fragmentShader=Rd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=Td(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const i in t.uniforms){const n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new zt().setHex(n.value);break;case"v2":this.uniforms[i].value=new bt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new E().fromArray(n.value);break;case"v4":this.uniforms[i].value=new Be().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Qt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Le().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Pd extends Ni{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Dd extends Bs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=du,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Ld extends Bs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const xr=new E,_r=new qi,Ei=new E;class hh extends ui{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Le,this.projectionMatrix=new Le,this.projectionMatrixInverse=new Le,this.coordinateSystem=Ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(xr,_r,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xr,_r,Ei.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(xr,_r,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xr,_r,Ei.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const sn=new E,Nl=new bt,Fl=new bt;class bi extends hh{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ao*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(na*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ao*2*Math.atan(Math.tan(na*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){sn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(sn.x,sn.y).multiplyScalar(-t/sn.z),sn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(sn.x,sn.y).multiplyScalar(-t/sn.z)}getViewSize(t,e){return this.getViewBounds(t,Nl,Fl),e.subVectors(Fl,Nl)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(na*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Id extends hh{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Kn=-90,Jn=1;class Co extends ui{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new bi(Kn,Jn,t,e);n.layers=this.layers,this.add(n);const r=new bi(Kn,Jn,t,e);r.layers=this.layers,this.add(r);const a=new bi(Kn,Jn,t,e);a.layers=this.layers,this.add(a);const o=new bi(Kn,Jn,t,e);o.layers=this.layers,this.add(o);const l=new bi(Kn,Jn,t,e);l.layers=this.layers,this.add(l);const c=new bi(Kn,Jn,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Ai)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Gr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Ud extends bi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const Ol=new Le;class Nd{constructor(t,e,i=0,n=1/0){this.ray=new $c(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Go,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Se("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Ol.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ol),this}intersectObject(t,e=!0,i=[]){return Ro(t,this,i,e),i.sort(Bl),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)Ro(t[n],this,i,e);return i.sort(Bl),i}}function Bl(s,t){return s.distance-t.distance}function Ro(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)Ro(r[a],t,e,!0)}}function kl(s,t,e,i){const n=Fd(i);switch(e){case Fc:return s*t;case Bc:return s*t/n.components*n.byteLength;case Oo:return s*t/n.components*n.byteLength;case Rn:return s*t*2/n.components*n.byteLength;case Bo:return s*t*2/n.components*n.byteLength;case Oc:return s*t*3/n.components*n.byteLength;case Di:return s*t*4/n.components*n.byteLength;case ko:return s*t*4/n.components*n.byteLength;case Cr:case Rr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Pr:case Dr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Za:case Ja:return Math.max(s,16)*Math.max(t,8)/4;case qa:case Ka:return Math.max(s,8)*Math.max(t,8)/2;case $a:case Qa:case to:case eo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ja:case Or:case io:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case no:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case so:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ro:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ao:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case oo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case lo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case co:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ho:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case uo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case fo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case po:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case mo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case go:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case vo:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case xo:case _o:case yo:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Mo:case So:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Br:case bo:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fd(s){switch(s){case vi:case Lc:return{byteLength:1,components:1};case Us:case Ic:case Ui:return{byteLength:2,components:1};case No:case Fo:return{byteLength:2,components:4};case Ii:case Uo:case Pi:return{byteLength:4,components:1};case Uc:case Nc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Io}}));typeof window<"u"&&(window.__THREE__?Yt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Io);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function uh(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Od(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){const g=u[f],x=u[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){const x=u[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}var Bd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kd=`#ifdef USE_ALPHAHASH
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
#endif`,zd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wd=`#ifdef USE_AOMAP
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
#endif`,Xd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yd=`#ifdef USE_BATCHING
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
#endif`,qd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,$d=`#ifdef USE_IRIDESCENCE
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
#endif`,Qd=`#ifdef USE_BUMPMAP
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
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,tf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ef=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,nf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,rf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,af=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,of=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,lf=`#define PI 3.141592653589793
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
} // validated`,cf=`vec3 transformedNormal = objectNormal;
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
#endif`,hf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,uf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,df=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ff=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,pf="gl_FragColor = linearToOutputTexel( gl_FragColor );",mf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gf=`#ifdef USE_ENVMAP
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
#endif`,vf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,xf=`#ifdef USE_ENVMAP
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
#endif`,_f=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,yf=`#ifdef USE_ENVMAP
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
#endif`,Mf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Af=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,wf=`#ifdef USE_GRADIENTMAP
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
}`,Tf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ef=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Cf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Rf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Pf=`#ifdef USE_ENVMAP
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
#endif`,Df=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,If=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Uf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Nf=`PhysicalMaterial material;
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
#endif`,Ff=`uniform sampler2D dfgLUT;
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
}`,Of=`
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
#endif`,Bf=`#if defined( RE_IndirectDiffuse )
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
#endif`,kf=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zf=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Gf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Xf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Yf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Zf=`#if defined( USE_POINTS_UV )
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
#endif`,Kf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$f=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qf=`#if defined( USE_MORPHCOLORS )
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
#endif`,jf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,tp=`#ifdef USE_MORPHTARGETS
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
#endif`,ep=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ip=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,np=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,sp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ap=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,op=`#ifdef USE_NORMALMAP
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
#endif`,lp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,cp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,up=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,dp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,pp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,mp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,gp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,vp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,xp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_p=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,yp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,bp=`float getShadowMask() {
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
}`,Ap=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wp=`#ifdef USE_SKINNING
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
#endif`,Tp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ep=`#ifdef USE_SKINNING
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
#endif`,Cp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Pp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Dp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Lp=`#ifdef USE_TRANSMISSION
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
#endif`,Ip=`#ifdef USE_TRANSMISSION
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
#endif`,Up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Np=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Op=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Bp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kp=`uniform sampler2D t2D;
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
}`,zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gp=`uniform float backgroundBlurriness;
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
}`,Hp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wp=`#include <common>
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
}`,Xp=`#if DEPTH_PACKING == 3200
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
}`,Yp=`#define DISTANCE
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
}`,qp=`#define DISTANCE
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
}`,Zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jp=`uniform float scale;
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
}`,$p=`uniform vec3 diffuse;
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
}`,Qp=`#include <common>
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
}`,jp=`uniform vec3 diffuse;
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
}`,t0=`#define LAMBERT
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
}`,e0=`#define LAMBERT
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
}`,i0=`#define MATCAP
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
}`,n0=`#define MATCAP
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
}`,s0=`#define NORMAL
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
}`,r0=`#define NORMAL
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
}`,a0=`#define PHONG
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
}`,o0=`#define PHONG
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
}`,l0=`#define STANDARD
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
}`,c0=`#define STANDARD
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
}`,h0=`#define TOON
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
}`,u0=`#define TOON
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
}`,d0=`uniform float size;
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
}`,f0=`uniform vec3 diffuse;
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
}`,p0=`#include <common>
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
}`,m0=`uniform vec3 color;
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
}`,g0=`uniform float rotation;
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
}`,v0=`uniform vec3 diffuse;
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
}`,se={alphahash_fragment:Bd,alphahash_pars_fragment:kd,alphamap_fragment:zd,alphamap_pars_fragment:Gd,alphatest_fragment:Hd,alphatest_pars_fragment:Vd,aomap_fragment:Wd,aomap_pars_fragment:Xd,batching_pars_vertex:Yd,batching_vertex:qd,begin_vertex:Zd,beginnormal_vertex:Kd,bsdfs:Jd,iridescence_fragment:$d,bumpmap_pars_fragment:Qd,clipping_planes_fragment:jd,clipping_planes_pars_fragment:tf,clipping_planes_pars_vertex:ef,clipping_planes_vertex:nf,color_fragment:sf,color_pars_fragment:rf,color_pars_vertex:af,color_vertex:of,common:lf,defaultnormal_vertex:cf,displacementmap_pars_vertex:hf,displacementmap_vertex:uf,emissivemap_fragment:df,emissivemap_pars_fragment:ff,colorspace_fragment:pf,colorspace_pars_fragment:mf,envmap_fragment:gf,envmap_common_pars_fragment:vf,envmap_pars_fragment:xf,envmap_pars_vertex:_f,envmap_physical_pars_fragment:Pf,envmap_vertex:yf,fog_vertex:Mf,fog_pars_vertex:Sf,fog_fragment:bf,fog_pars_fragment:Af,gradientmap_pars_fragment:wf,lightmap_pars_fragment:Tf,lights_lambert_fragment:Ef,lights_lambert_pars_fragment:Cf,lights_pars_begin:Rf,lights_toon_fragment:Df,lights_toon_pars_fragment:Lf,lights_phong_fragment:If,lights_phong_pars_fragment:Uf,lights_physical_fragment:Nf,lights_physical_pars_fragment:Ff,lights_fragment_begin:Of,lights_fragment_maps:Bf,lights_fragment_end:kf,lightprobes_pars_fragment:zf,logdepthbuf_fragment:Gf,logdepthbuf_pars_fragment:Hf,logdepthbuf_pars_vertex:Vf,logdepthbuf_vertex:Wf,map_fragment:Xf,map_pars_fragment:Yf,map_particle_fragment:qf,map_particle_pars_fragment:Zf,metalnessmap_fragment:Kf,metalnessmap_pars_fragment:Jf,morphinstance_vertex:$f,morphcolor_vertex:Qf,morphnormal_vertex:jf,morphtarget_pars_vertex:tp,morphtarget_vertex:ep,normal_fragment_begin:ip,normal_fragment_maps:np,normal_pars_fragment:sp,normal_pars_vertex:rp,normal_vertex:ap,normalmap_pars_fragment:op,clearcoat_normal_fragment_begin:lp,clearcoat_normal_fragment_maps:cp,clearcoat_pars_fragment:hp,iridescence_pars_fragment:up,opaque_fragment:dp,packing:fp,premultiplied_alpha_fragment:pp,project_vertex:mp,dithering_fragment:gp,dithering_pars_fragment:vp,roughnessmap_fragment:xp,roughnessmap_pars_fragment:_p,shadowmap_pars_fragment:yp,shadowmap_pars_vertex:Mp,shadowmap_vertex:Sp,shadowmask_pars_fragment:bp,skinbase_vertex:Ap,skinning_pars_vertex:wp,skinning_vertex:Tp,skinnormal_vertex:Ep,specularmap_fragment:Cp,specularmap_pars_fragment:Rp,tonemapping_fragment:Pp,tonemapping_pars_fragment:Dp,transmission_fragment:Lp,transmission_pars_fragment:Ip,uv_pars_fragment:Up,uv_pars_vertex:Np,uv_vertex:Fp,worldpos_vertex:Op,background_vert:Bp,background_frag:kp,backgroundCube_vert:zp,backgroundCube_frag:Gp,cube_vert:Hp,cube_frag:Vp,depth_vert:Wp,depth_frag:Xp,distance_vert:Yp,distance_frag:qp,equirect_vert:Zp,equirect_frag:Kp,linedashed_vert:Jp,linedashed_frag:$p,meshbasic_vert:Qp,meshbasic_frag:jp,meshlambert_vert:t0,meshlambert_frag:e0,meshmatcap_vert:i0,meshmatcap_frag:n0,meshnormal_vert:s0,meshnormal_frag:r0,meshphong_vert:a0,meshphong_frag:o0,meshphysical_vert:l0,meshphysical_frag:c0,meshtoon_vert:h0,meshtoon_frag:u0,points_vert:d0,points_frag:f0,shadow_vert:p0,shadow_frag:m0,sprite_vert:g0,sprite_frag:v0},Ct={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qt}},envmap:{envMap:{value:null},envMapRotation:{value:new Qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qt},normalScale:{value:new bt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0},uvTransform:{value:new Qt}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new bt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}}},Ri={basic:{uniforms:ai([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.fog]),vertexShader:se.meshbasic_vert,fragmentShader:se.meshbasic_frag},lambert:{uniforms:ai([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new zt(0)},envMapIntensity:{value:1}}]),vertexShader:se.meshlambert_vert,fragmentShader:se.meshlambert_frag},phong:{uniforms:ai([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:se.meshphong_vert,fragmentShader:se.meshphong_frag},standard:{uniforms:ai([Ct.common,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.roughnessmap,Ct.metalnessmap,Ct.fog,Ct.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag},toon:{uniforms:ai([Ct.common,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.gradientmap,Ct.fog,Ct.lights,{emissive:{value:new zt(0)}}]),vertexShader:se.meshtoon_vert,fragmentShader:se.meshtoon_frag},matcap:{uniforms:ai([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,{matcap:{value:null}}]),vertexShader:se.meshmatcap_vert,fragmentShader:se.meshmatcap_frag},points:{uniforms:ai([Ct.points,Ct.fog]),vertexShader:se.points_vert,fragmentShader:se.points_frag},dashed:{uniforms:ai([Ct.common,Ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:se.linedashed_vert,fragmentShader:se.linedashed_frag},depth:{uniforms:ai([Ct.common,Ct.displacementmap]),vertexShader:se.depth_vert,fragmentShader:se.depth_frag},normal:{uniforms:ai([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,{opacity:{value:1}}]),vertexShader:se.meshnormal_vert,fragmentShader:se.meshnormal_frag},sprite:{uniforms:ai([Ct.sprite,Ct.fog]),vertexShader:se.sprite_vert,fragmentShader:se.sprite_frag},background:{uniforms:{uvTransform:{value:new Qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:se.background_vert,fragmentShader:se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qt}},vertexShader:se.backgroundCube_vert,fragmentShader:se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:se.cube_vert,fragmentShader:se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:se.equirect_vert,fragmentShader:se.equirect_frag},distance:{uniforms:ai([Ct.common,Ct.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:se.distance_vert,fragmentShader:se.distance_frag},shadow:{uniforms:ai([Ct.lights,Ct.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:se.shadow_vert,fragmentShader:se.shadow_frag}};Ri.physical={uniforms:ai([Ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qt},clearcoatNormalScale:{value:new bt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qt},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qt},transmissionSamplerSize:{value:new bt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qt},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qt},anisotropyVector:{value:new bt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qt}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag};const yr={r:0,b:0,g:0},x0=new Le,dh=new Qt;dh.set(-1,0,0,0,1,0,0,0,1);function _0(s,t,e,i,n,r){const a=new zt(0);let o=n===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let b=y.isScene===!0?y.background:null;if(b&&b.isTexture){const _=y.backgroundBlurriness>0;b=t.get(b,_)}return b}function g(y){let b=!1;const _=d(y);_===null?p(a,o):_&&_.isColor&&(p(_,1),b=!0);const T=s.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,b){const _=d(b);_&&_.isCubeTexture?(c===void 0&&(c=new Ft(new dn(1,1,1),new Ni({name:"BackgroundCubeMaterial",uniforms:ls(Ri.backgroundCube.uniforms),vertexShader:Ri.backgroundCube.vertexShader,fragmentShader:Ri.backgroundCube.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,w,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(x0.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(dh),c.material.toneMapped=xe.getTransfer(_.colorSpace)!==Ee,(h!==_||u!==_.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Ft(new un(2,2),new Ni({name:"BackgroundMaterial",uniforms:ls(Ri.background.uniforms),vertexShader:Ri.background.vertexShader,fragmentShader:Ri.background.fragmentShader,side:fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=xe.getTransfer(_.colorSpace)!==Ee,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,b){y.getRGB(yr,ch(s)),e.buffers.color.setClear(yr.r,yr.g,yr.b,b,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,b=1){a.set(y),o=b,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,p(a,o)},render:g,addToRenderList:x,dispose:m}}function y0(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=f(null);let r=n,a=!1;function o(F,N,G,D,W){let Y=!1;const B=u(F,D,G,N);r!==B&&(r=B,c(r.object)),Y=d(F,D,G,W),Y&&g(F,D,G,W),W!==null&&t.update(W,s.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,_(F,N,G,D),W!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return s.createVertexArray()}function c(F){return s.bindVertexArray(F)}function h(F){return s.deleteVertexArray(F)}function u(F,N,G,D){const W=D.wireframe===!0;let Y=i[N.id];Y===void 0&&(Y={},i[N.id]=Y);const B=F.isInstancedMesh===!0?F.id:0;let H=Y[B];H===void 0&&(H={},Y[B]=H);let k=H[G.id];k===void 0&&(k={},H[G.id]=k);let et=k[W];return et===void 0&&(et=f(l()),k[W]=et),et}function f(F){const N=[],G=[],D=[];for(let W=0;W<e;W++)N[W]=0,G[W]=0,D[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:G,attributeDivisors:D,object:F,attributes:{},index:null}}function d(F,N,G,D){const W=r.attributes,Y=N.attributes;let B=0;const H=G.getAttributes();for(const k in H)if(H[k].location>=0){const rt=W[k];let gt=Y[k];if(gt===void 0&&(k==="instanceMatrix"&&F.instanceMatrix&&(gt=F.instanceMatrix),k==="instanceColor"&&F.instanceColor&&(gt=F.instanceColor)),rt===void 0||rt.attribute!==gt||gt&&rt.data!==gt.data)return!0;B++}return r.attributesNum!==B||r.index!==D}function g(F,N,G,D){const W={},Y=N.attributes;let B=0;const H=G.getAttributes();for(const k in H)if(H[k].location>=0){let rt=Y[k];rt===void 0&&(k==="instanceMatrix"&&F.instanceMatrix&&(rt=F.instanceMatrix),k==="instanceColor"&&F.instanceColor&&(rt=F.instanceColor));const gt={};gt.attribute=rt,rt&&rt.data&&(gt.data=rt.data),W[k]=gt,B++}r.attributes=W,r.attributesNum=B,r.index=D}function x(){const F=r.newAttributes;for(let N=0,G=F.length;N<G;N++)F[N]=0}function p(F){m(F,0)}function m(F,N){const G=r.newAttributes,D=r.enabledAttributes,W=r.attributeDivisors;G[F]=1,D[F]===0&&(s.enableVertexAttribArray(F),D[F]=1),W[F]!==N&&(s.vertexAttribDivisor(F,N),W[F]=N)}function y(){const F=r.newAttributes,N=r.enabledAttributes;for(let G=0,D=N.length;G<D;G++)N[G]!==F[G]&&(s.disableVertexAttribArray(G),N[G]=0)}function b(F,N,G,D,W,Y,B){B===!0?s.vertexAttribIPointer(F,N,G,W,Y):s.vertexAttribPointer(F,N,G,D,W,Y)}function _(F,N,G,D){x();const W=D.attributes,Y=G.getAttributes(),B=N.defaultAttributeValues;for(const H in Y){const k=Y[H];if(k.location>=0){let et=W[H];if(et===void 0&&(H==="instanceMatrix"&&F.instanceMatrix&&(et=F.instanceMatrix),H==="instanceColor"&&F.instanceColor&&(et=F.instanceColor)),et!==void 0){const rt=et.normalized,gt=et.itemSize,Ot=t.get(et);if(Ot===void 0)continue;const J=Ot.buffer,ct=Ot.type,mt=Ot.bytesPerElement,Rt=ct===s.INT||ct===s.UNSIGNED_INT||et.gpuType===Uo;if(et.isInterleavedBufferAttribute){const _t=et.data,Gt=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,he=et.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let yt=0;yt<k.locationSize;yt++)m(k.location+yt,_t.meshPerAttribute);F.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let yt=0;yt<k.locationSize;yt++)p(k.location+yt);s.bindBuffer(s.ARRAY_BUFFER,J);for(let yt=0;yt<k.locationSize;yt++)b(k.location+yt,gt/k.locationSize,ct,rt,Gt*mt,(he+gt/k.locationSize*yt)*mt,Rt)}else{if(et.isInstancedBufferAttribute){for(let _t=0;_t<k.locationSize;_t++)m(k.location+_t,et.meshPerAttribute);F.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let _t=0;_t<k.locationSize;_t++)p(k.location+_t);s.bindBuffer(s.ARRAY_BUFFER,J);for(let _t=0;_t<k.locationSize;_t++)b(k.location+_t,gt/k.locationSize,ct,rt,gt*mt,gt/k.locationSize*_t*mt,Rt)}}else if(B!==void 0){const rt=B[H];if(rt!==void 0)switch(rt.length){case 2:s.vertexAttrib2fv(k.location,rt);break;case 3:s.vertexAttrib3fv(k.location,rt);break;case 4:s.vertexAttrib4fv(k.location,rt);break;default:s.vertexAttrib1fv(k.location,rt)}}}}y()}function T(){U();for(const F in i){const N=i[F];for(const G in N){const D=N[G];for(const W in D){const Y=D[W];for(const B in Y)h(Y[B].object),delete Y[B];delete D[W]}}delete i[F]}}function w(F){if(i[F.id]===void 0)return;const N=i[F.id];for(const G in N){const D=N[G];for(const W in D){const Y=D[W];for(const B in Y)h(Y[B].object),delete Y[B];delete D[W]}}delete i[F.id]}function v(F){for(const N in i){const G=i[N];for(const D in G){const W=G[D];if(W[F.id]===void 0)continue;const Y=W[F.id];for(const B in Y)h(Y[B].object),delete Y[B];delete W[F.id]}}}function M(F){for(const N in i){const G=i[N],D=F.isInstancedMesh===!0?F.id:0,W=G[D];if(W!==void 0){for(const Y in W){const B=W[Y];for(const H in B)h(B[H].object),delete B[H];delete W[Y]}delete G[D],Object.keys(G).length===0&&delete i[N]}}}function U(){P(),a=!0,r!==n&&(r=n,c(r.object))}function P(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:U,resetDefaultState:P,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfObject:M,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:p,disableUnusedAttributes:y}}function M0(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function S0(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const v=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(v){return!(v!==Di&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const M=v===Ui&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==vi&&v!==Pi&&!M&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Yt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Yt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Yt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:_,maxSamples:T,samples:w}}function b0(s){const t=this;let e=null,i=0,n=!1,r=!1;const a=new an,o=new Qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const g=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,m=s.get(u);if(!n||g===null||g.length===0||r&&!p)r?h(null):c();else{const y=r?0:i,b=y*4;let _=m.clippingState||null;l.value=_,_=h(g,f,b,d);for(let T=0;T!==b;++T)_[T]=e[T];m.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,g){const x=u!==null?u.length:0;let p=null;if(x!==0){if(p=l.value,g!==!0||p===null){const m=d+x*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(p===null||p.length<m)&&(p=new Float32Array(m));for(let b=0,_=d;b!==x;++b,_+=4)a.copy(u[b]).applyMatrix4(y,o),a.normal.toArray(p,_),p[_+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}class Zo extends Li{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Qc(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new dn(5,5,5),r=new Ni({name:"CubemapFromEquirect",uniforms:ls(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:hi,blending:is});r.uniforms.tEquirect.value=e;const a=new Ft(n,r),o=e.minFilter;return e.minFilter===cn&&(e.minFilter=ci),new Co(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}}const zl=256,A0=3,w0=20,fh=256,ph=16,T0=3,E0=new E,C0=new zt;class qr{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Co(1,10,null),this._boxMesh=new Ft(new dn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){const{size:a=256,position:o=E0}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(C0));const p=new Co(i,n,h);return p.position.copy(o),p.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(zl,wu(t))}_fromTexture(t,e){t.mapping===ss||t.mapping===Is?this._setSize(t.image.length===0?zl:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){const t=this._cubeSize,e=Gl(t,!1,!1),i=Math.log2(t)-A0;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Gl(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){const n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;const a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ss||t.mapping===Is?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vl()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hl()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=R0(),this._integrationMaterial=P0());const e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/ph);for(let a=0;a<=i;a++){const o=qr.lodToRoughness(a,i);if(a>i-T0)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(fh*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=D0());const i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}}function Gl(s,t,e){return new Zo(s,{minFilter:cn,generateMipmaps:t,type:Ui,colorSpace:kr,depthBuffer:e})}function ks(s,t,e){return new Ni({name:s,uniforms:t,vertexShader:se.cube_vert,fragmentShader:e,side:hi,blending:is,depthTest:!1,depthWrite:!1})}function R0(){return ks("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fh}u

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
	`)}function P0(){return ks("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ph}},`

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
	`)}function D0(){return ks("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${w0}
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
	`)}function Hl(){return ks("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Vl(){return ks("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function L0(s){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){const d=f.mapping;if(d===jr||d===ta)if(t.has(f)){const g=t.get(f).texture;return o(g,f.mapping)}else{const g=f.image;if(g&&g.height>0){const x=new Zo(g.height);return x.fromEquirectangularTexture(s,f),t.set(f,x),f.addEventListener("dispose",c),o(x.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,g=d===jr||d===ta,x=d===ss||d===Is;if(g||x){let p=e.get(f);const m=p!==void 0?p.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return i===null&&(i=new qr(s)),p=g?i.fromEquirectangular(f,p):i.fromCubemap(f,p),p.texture.pmremVersion=f.pmremVersion,e.set(f,p),p.texture;if(p!==void 0)return p.texture;{const y=f.image;return g&&y&&y.height>0||x&&y&&l(y)?(i===null&&(i=new qr(s)),p=g?i.fromEquirectangular(f):i.fromCubemap(f),p.texture.pmremVersion=f.pmremVersion,e.set(f,p),f.addEventListener("dispose",h),p.texture):null}}}return f}function o(f,d){return d===jr?f.mapping=ss:d===ta&&(f.mapping=Is),f}function l(f){let d=0;const g=6;for(let x=0;x<g;x++)f[x]!==void 0&&d++;return d===g}function c(f){const d=f.target;d.removeEventListener("dispose",c);const g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function h(f){const d=f.target;d.removeEventListener("dispose",h);const g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function I0(s){const t={};function e(i){if(t[i]!==void 0)return t[i];const n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&Lr("WebGLRenderer: "+i+" extension not supported."),n}}}function U0(s,t,e,i){const n={},r=new WeakMap,a=new FinalizationRegistry(g=>delete n[g]);function o(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(const p in g.attributes)t.remove(g.attributes[p]);g.removeEventListener("dispose",o),delete n[g.id],a.unregister(g);const x=r.get(g);x&&(t.remove(x),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(g){const x=g.attributes;for(const p in x)t.update(x[p],s.ARRAY_BUFFER)}function u(g){const x=g.index,p=g.attributes.position;let m=0;if(p===void 0)return;const y=x!==null?x.array.length:p.array.length/3-1,b=p.count>=65535?Kc:Zc,_=new b(Math.ceil(y/3)*6,1),T=_.array;if(x!==null){const v=x.array;m=x.version;for(let M=0,U=0;M<y;M+=3){const P=v[M+0],F=v[M+1],N=v[M+2];T[U++]=P,T[U++]=F,T[U++]=F,T[U++]=N,T[U++]=N,T[U++]=P}}else{m=p.version;for(let v=0,M=0;v<y;v+=3){const U=v+0,P=v+1,F=v+2;T[M++]=U,T[M++]=P,T[M++]=P,T[M++]=F,T[M++]=F,T[M++]=U}}_.version=m;const w=r.get(g);w&&t.remove(w),r.set(g,_)}function f(g){const x=r.get(g);if(x){const p=g.index;p!==null&&x.version<p.version&&u(g)}else u(g);return r.get(g)}function d(){for(const g in n){const x=n[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function N0(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){s.drawElements(i,f,r,u*a),e.update(f,i,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(i,f,r,u*a,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let x=0;for(let p=0;p<d;p++)x+=f[p];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function F0(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Se("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function O0(s,t,e){const i=new WeakMap,n=new Be;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==u){let U=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",U)};f!==void 0&&f.texture.dispose();const d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let b=0;d===!0&&(b=1),g===!0&&(b=2),x===!0&&(b=3);let _=o.attributes.position.count*b,T=1;_>t.maxTextureSize&&(T=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);const w=new Float32Array(_*T*4*u),v=new Yc(w,_,T,u);v.type=Pi,v.needsUpdate=!0;const M=b*4;for(let P=0;P<u;P++){const F=p[P],N=m[P],G=y[P],D=_*T*4*P;for(let W=0;W<F.count;W++){const Y=W*M;d===!0&&(n.fromBufferAttribute(F,W),w[D+Y+0]=n.x,w[D+Y+1]=n.y,w[D+Y+2]=n.z,w[D+Y+3]=0),g===!0&&(n.fromBufferAttribute(N,W),w[D+Y+4]=n.x,w[D+Y+5]=n.y,w[D+Y+6]=n.z,w[D+Y+7]=0),x===!0&&(n.fromBufferAttribute(G,W),w[D+Y+8]=n.x,w[D+Y+9]=n.y,w[D+Y+10]=n.z,w[D+Y+11]=G.itemSize===4?n.w:1)}}f={count:u,texture:v,size:new bt(_,T)},i.set(o,f),o.addEventListener("dispose",U)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];const g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function B0(s,t,e,i,n){let r=new WeakMap;function a(c){const h=n.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const k0={[Ac]:"LINEAR_TONE_MAPPING",[wc]:"REINHARD_TONE_MAPPING",[Tc]:"CINEON_TONE_MAPPING",[Ec]:"ACES_FILMIC_TONE_MAPPING",[Rc]:"AGX_TONE_MAPPING",[Pc]:"NEUTRAL_TONE_MAPPING",[Cc]:"CUSTOM_TONE_MAPPING"};function z0(s,t,e,i,n,r){const a=new Li(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Xe;h.setAttribute("position",new we([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new we([0,2,0,0,2,0],2));const u=new Pd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Ft(h,u),d=new Id(-1,1,1,-1,0,1);let g=null,x=null,p=!1,m,y=null,b=[],_=!1;this.setSize=function(T,w){a.setSize(T,w),o!==null&&o.setSize(T,w),l!==null&&l.setSize(T,w);for(let v=0;v<b.length;v++){const M=b[v];M.setSize&&M.setSize(T,w)}},this.setEffects=function(T){b=T,_=b.length>0&&b[0].isRenderPass===!0;const w=a.width,v=a.height;b.length>0&&o===null&&(o=new Li(w,v,{type:Ui,depthBuffer:!1,stencilBuffer:!1}),l=new Li(w,v,{type:Ui,depthBuffer:!1,stencilBuffer:!1}));const M=n===!0&&b.some(U=>U.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new as(w,v),r===!0&&(c.format=hn,c.type=rs)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let U=0;U<b.length;U++){const P=b[U];P.setSize&&P.setSize(w,v),M&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(T,w){if(p||T.toneMapping===Yi&&b.length===0)return!1;if(y=w,w!==null){const v=w.width,M=w.height;(a.width!==v||a.height!==M)&&this.setSize(v,M)}return _===!1&&T.setRenderTarget(a),m=T.toneMapping,T.toneMapping=Yi,!0},this.hasRenderPass=function(){return _},this.end=function(T,w){T.toneMapping=m,p=!0;let v=a,M=o;for(let U=0;U<b.length;U++){const P=b[U];P.enabled!==!1&&(P.render(T,M,v,w),P.needsSwap!==!1&&(v=M,M=M===o?l:o))}if(g!==T.outputColorSpace||x!==T.toneMapping){g=T.outputColorSpace,x=T.toneMapping,u.defines={},xe.getTransfer(g)===Ee&&(u.defines.SRGB_TRANSFER="");const U=k0[x];U&&(u.defines[U]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=v.texture,T.setRenderTarget(y),T.render(f,d),y=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const mh=new si,gh=new as(1,1),vh=new jc(1),xh=new Yc,_h=new Du,yh=new Qc,Wl=[],Xl=[],Yl=new Float32Array(16),ql=new Float32Array(9),Zl=new Float32Array(4);function hs(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let r=Wl[n];if(r===void 0&&(r=new Float32Array(n),Wl[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ke(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Je(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Jr(s,t){let e=Xl[t];e===void 0&&(e=new Int32Array(t),Xl[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function G0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function H0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2fv(this.addr,t),Je(e,t)}}function V0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ke(e,t))return;s.uniform3fv(this.addr,t),Je(e,t)}}function W0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4fv(this.addr,t),Je(e,t)}}function X0(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,i))return;Zl.set(i),s.uniformMatrix2fv(this.addr,!1,Zl),Je(e,i)}}function Y0(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,i))return;ql.set(i),s.uniformMatrix3fv(this.addr,!1,ql),Je(e,i)}}function q0(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,i))return;Yl.set(i),s.uniformMatrix4fv(this.addr,!1,Yl),Je(e,i)}}function Z0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function K0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2iv(this.addr,t),Je(e,t)}}function J0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;s.uniform3iv(this.addr,t),Je(e,t)}}function $0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4iv(this.addr,t),Je(e,t)}}function Q0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function j0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2uiv(this.addr,t),Je(e,t)}}function tm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;s.uniform3uiv(this.addr,t),Je(e,t)}}function em(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4uiv(this.addr,t),Je(e,t)}}function $r(s){return s.version===0&&(s.compareFunction=Gc,s.needsUpdate=!0),s}function im(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=$r(gh):r=mh,e.setTexture2D(t||r,n)}function nm(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||_h,n)}function sm(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=$r(vh):r=yh,e.setTextureCube(t||r,n)}function rm(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||xh,n)}function am(s){switch(s){case 5126:return G0;case 35664:return H0;case 35665:return V0;case 35666:return W0;case 35674:return X0;case 35675:return Y0;case 35676:return q0;case 5124:case 35670:return Z0;case 35667:case 35671:return K0;case 35668:case 35672:return J0;case 35669:case 35673:return $0;case 5125:return Q0;case 36294:return j0;case 36295:return tm;case 36296:return em;case 35678:case 36198:case 36298:case 36306:case 35682:return im;case 35679:case 36299:case 36307:return nm;case 35680:case 36300:case 36308:case 36293:return sm;case 36289:case 36303:case 36311:case 36292:return rm}}function om(s,t){s.uniform1fv(this.addr,t)}function lm(s,t){const e=hs(t,this.size,2);s.uniform2fv(this.addr,e)}function cm(s,t){const e=hs(t,this.size,3);s.uniform3fv(this.addr,e)}function hm(s,t){const e=hs(t,this.size,4);s.uniform4fv(this.addr,e)}function um(s,t){const e=hs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function dm(s,t){const e=hs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function fm(s,t){const e=hs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function pm(s,t){s.uniform1iv(this.addr,t)}function mm(s,t){s.uniform2iv(this.addr,t)}function gm(s,t){s.uniform3iv(this.addr,t)}function vm(s,t){s.uniform4iv(this.addr,t)}function xm(s,t){s.uniform1uiv(this.addr,t)}function _m(s,t){s.uniform2uiv(this.addr,t)}function ym(s,t){s.uniform3uiv(this.addr,t)}function Mm(s,t){s.uniform4uiv(this.addr,t)}function Sm(s,t,e){const i=this.cache,n=t.length,r=Jr(e,n);Ke(i,r)||(s.uniform1iv(this.addr,r),Je(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=$r(gh):a=mh;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function bm(s,t,e){const i=this.cache,n=t.length,r=Jr(e,n);Ke(i,r)||(s.uniform1iv(this.addr,r),Je(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||_h,r[a])}function Am(s,t,e){const i=this.cache,n=t.length,r=Jr(e,n);Ke(i,r)||(s.uniform1iv(this.addr,r),Je(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=$r(vh):a=yh;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function wm(s,t,e){const i=this.cache,n=t.length,r=Jr(e,n);Ke(i,r)||(s.uniform1iv(this.addr,r),Je(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||xh,r[a])}function Tm(s){switch(s){case 5126:return om;case 35664:return lm;case 35665:return cm;case 35666:return hm;case 35674:return um;case 35675:return dm;case 35676:return fm;case 5124:case 35670:return pm;case 35667:case 35671:return mm;case 35668:case 35672:return gm;case 35669:case 35673:return vm;case 5125:return xm;case 36294:return _m;case 36295:return ym;case 36296:return Mm;case 35678:case 36198:case 36298:case 36306:case 35682:return Sm;case 35679:case 36299:case 36307:return bm;case 35680:case 36300:case 36308:case 36293:return Am;case 36289:case 36303:case 36311:case 36292:return wm}}class Em{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=am(e.type)}}class Cm{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Tm(e.type)}}class Rm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.setValue(t,e[o.id],i)}}}const Pa=/(\w+)(\])?(\[|\.)?/g;function Kl(s,t){s.seq.push(t),s.map[t.id]=t}function Pm(s,t,e){const i=s.name,n=i.length;for(Pa.lastIndex=0;;){const r=Pa.exec(i),a=Pa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Kl(e,c===void 0?new Em(o,s,t):new Cm(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Rm(o),Kl(e,u)),e=u}}}class Ur{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Pm(o,l,this)}const n=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){const r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,r=t.length;n!==r;++n){const a=t[n];a.id in e&&i.push(a)}return i}}function Jl(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const Dm=37297;let Lm=0;function Im(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const $l=new Qt;function Um(s){xe._getMatrix($l,xe.workingColorSpace,s);const t=`mat3( ${$l.elements.map(e=>e.toFixed(4))} )`;switch(xe.getTransfer(s)){case zr:return[t,"LinearTransferOETF"];case Ee:return[t,"sRGBTransferOETF"];default:return Yt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Ql(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Im(s.getShaderSource(t),o)}else return r}function Nm(s,t){const e=Um(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Fm={[Ac]:"Linear",[wc]:"Reinhard",[Tc]:"Cineon",[Ec]:"ACESFilmic",[Rc]:"AgX",[Pc]:"Neutral",[Cc]:"Custom"};function Om(s,t){const e=Fm[t];return e===void 0?(Yt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Mr=new E;function Bm(){xe.getLuminanceCoefficients(Mr);const s=Mr.x.toFixed(4),t=Mr.y.toFixed(4),e=Mr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function km(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ts).join(`
`)}function zm(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Gm(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const r=s.getActiveAttrib(t,n),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Ts(s){return s!==""}function jl(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function tc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Hm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Po(s){return s.replace(Hm,Vm)}function Vm(s,t){const e=se[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Po(e)}const Wm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ec(s){return s.replace(Wm,Xm)}function Xm(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function ic(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}const Ym={[Er]:"SHADOWMAP_TYPE_PCF",[As]:"SHADOWMAP_TYPE_VSM"};function qm(s){return Ym[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Zm={[Is]:"ENVMAP_MODE_REFRACTION"};function Km(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Zm[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Jm={[bc]:"ENVMAP_BLENDING_MULTIPLY",[cu]:"ENVMAP_BLENDING_MIX",[hu]:"ENVMAP_BLENDING_ADD"};function $m(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Jm[s.combine]||"ENVMAP_BLENDING_NONE"}function Qm(s,t,e,i){const n=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=qm(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Km(e),u=$m(e),f=km(e),d=zm(r),g=n.createProgram();let x,p,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Ts).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Ts).join(`
`),p.length>0&&(p+=`
`)):(x=[ic(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ts).join(`
`),p=[ic(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yi?"#define TONE_MAPPING":"",e.toneMapping!==Yi?se.tonemapping_pars_fragment:"",e.toneMapping!==Yi?Om("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",se.colorspace_pars_fragment,Nm("linearToOutputTexel",e.outputColorSpace),Bm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ts).join(`
`)),a=Po(a),a=jl(a,e),a=tc(a,e),o=Po(o),o=jl(o,e),o=tc(o,e),a=ec(a),o=ec(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",e.glslVersion===ol?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ol?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const y=m+x+a,b=m+p+o,_=Jl(n,n.VERTEX_SHADER,y),T=Jl(n,n.FRAGMENT_SHADER,b);n.attachShader(g,_),n.attachShader(g,T),e.index0AttributeName!==void 0?n.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g);function w(P){if(s.debug.checkShaderErrors){const F=n.getProgramInfoLog(g)||"",N=n.getShaderInfoLog(_)||"",G=n.getShaderInfoLog(T)||"",D=F.trim(),W=N.trim(),Y=G.trim();let B=!0,H=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(B=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,g,_,T);else{const k=Ql(n,_,"vertex"),et=Ql(n,T,"fragment");Se("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+k+`
`+et)}else D!==""?Yt("WebGLProgram: Program Info Log:",D):(W===""||Y==="")&&(H=!1);H&&(P.diagnostics={runnable:B,programLog:D,vertexShader:{log:W,prefix:x},fragmentShader:{log:Y,prefix:p}})}n.deleteShader(_),n.deleteShader(T),v=new Ur(n,g),M=Gm(n,g)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let M;this.getAttributes=function(){return M===void 0&&w(this),M};let U=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=n.getProgramParameter(g,Dm)),U},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Lm++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=_,this.fragmentShader=T,this}let jm=0;class tg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){const n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new eg(t),e.set(t,i)),i}}class eg{constructor(t){this.id=jm++,this.code=t,this.usedTimes=0}}function ig(s){return s===Rn||s===Or||s===Br}function ng(s,t,e,i,n,r){const a=new Go,o=new tg,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return l.add(v),v===0?"uv":`uv${v}`}function g(v,M,U,P,F,N){const G=P.fog,D=F.geometry,W=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?P.environment:null,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,B=t.get(v.envMap||W,Y),H=f[v.type];let k=i.precision;v.precision!==null&&(k=i.getMaxPrecision(v.precision),k!==v.precision&&Yt("WebGLProgram.getParameters:",v.precision,"not supported, using",k,"instead."));const et=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,rt=et!==void 0?et.length:0;let gt=0;D.morphAttributes.position!==void 0&&(gt=1),D.morphAttributes.normal!==void 0&&(gt=2),D.morphAttributes.color!==void 0&&(gt=3);let Ot,J,ct,mt;if(H){const ut=Ri[H];Ot=ut.vertexShader,J=ut.fragmentShader}else{Ot=v.vertexShader,J=v.fragmentShader;const ut=o.getVertexShaderStage(v),Ht=o.getFragmentShaderStage(v);o.update(v,ut,Ht),ct=ut.id,mt=Ht.id}const Rt=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),Gt=F.isInstancedMesh===!0,he=F.isBatchedMesh===!0,yt=!!v.map,jt=!!v.matcap,ne=!!B,Vt=ne&&B.isPMREMTexture===!0,me=!!v.aoMap,_e=!!v.lightMap,ze=!!v.bumpMap&&v.wireframe===!1,re=!!v.normalMap,Qe=!!v.displacementMap,Zt=!!v.emissiveMap,ye=!!v.metalnessMap,Oe=!!v.roughnessMap,Me=v.anisotropy>0,z=v.clearcoat>0,je=v.diffuseRoughness>0,Ce=v.dispersion>0,ae=v.retroreflectivity>0,vt=v.iridescence>0,Ne=v.sheen>0,Bt=v.transmission>0,kt=Me&&!!v.anisotropyMap,C=z&&!!v.clearcoatMap,S=z&&!!v.clearcoatNormalMap,X=z&&!!v.clearcoatRoughnessMap,lt=je&&!!v.diffuseRoughnessMap,st=vt&&!!v.iridescenceMap,pt=vt&&!!v.iridescenceThicknessMap,xt=Ne&&!!v.sheenColorMap,tt=Ne&&!!v.sheenRoughnessMap,it=!!v.specularMap,dt=!!v.specularColorMap,I=!!v.specularIntensityMap,nt=Bt&&!!v.transmissionMap,Q=Bt&&!!v.thicknessMap,ft=!!v.gradientMap,L=!!v.alphaMap,V=v.alphaTest>0,j=!!v.alphaHash,ht=!!v.extensions;let Z=Yi;v.toneMapped&&(Rt===null||Rt.isXRRenderTarget===!0)&&(Z=s.toneMapping);const ot=Vt?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,wt={shaderID:H,shaderType:v.type,shaderName:v.name,vertexShader:Ot,fragmentShader:J,defines:v.defines,customVertexShaderID:ct,customFragmentShaderID:mt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:k,batching:he,batchingColor:he&&F._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&F.instanceColor!==null,instancingMorph:Gt&&F.morphTexture!==null,outputColorSpace:Rt===null?s.outputColorSpace:Rt.isXRRenderTarget===!0?Rt.texture.colorSpace:xe.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:yt,matcap:jt,envMap:ne,envMapMode:ne&&B.mapping,envMapPMREM:Vt,envMapMaxLod:Vt?ot.length-1:null,envMapSize:Vt?ot[0].width:null,aoMap:me,lightMap:_e,bumpMap:ze,normalMap:re,displacementMap:Qe,emissiveMap:Zt,normalMapObjectSpace:re&&v.normalMapType===fu,normalMapTangentSpace:re&&v.normalMapType===al,packedNormalMap:re&&v.normalMapType===al&&ig(v.normalMap.format),metalnessMap:ye,roughnessMap:Oe,anisotropy:Me,anisotropyMap:kt,clearcoat:z,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:X,diffuseRoughness:je,diffuseRoughnessMap:lt,dispersion:Ce,retroreflection:ae,iridescence:vt,iridescenceMap:st,iridescenceThicknessMap:pt,sheen:Ne,sheenColorMap:xt,sheenRoughnessMap:tt,specularMap:it,specularColorMap:dt,specularIntensityMap:I,transmission:Bt,transmissionMap:nt,thicknessMap:Q,gradientMap:ft,opaque:v.transparent===!1&&v.blending===Es&&v.alphaToCoverage===!1,alphaMap:L,alphaTest:V,alphaHash:j,combine:v.combine,mapUv:yt&&d(v.map.channel),aoMapUv:me&&d(v.aoMap.channel),lightMapUv:_e&&d(v.lightMap.channel),bumpMapUv:ze&&d(v.bumpMap.channel),normalMapUv:re&&d(v.normalMap.channel),displacementMapUv:Qe&&d(v.displacementMap.channel),emissiveMapUv:Zt&&d(v.emissiveMap.channel),metalnessMapUv:ye&&d(v.metalnessMap.channel),roughnessMapUv:Oe&&d(v.roughnessMap.channel),anisotropyMapUv:kt&&d(v.anisotropyMap.channel),clearcoatMapUv:C&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:S&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:lt&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:st&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:pt&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:tt&&d(v.sheenRoughnessMap.channel),specularMapUv:it&&d(v.specularMap.channel),specularColorMapUv:dt&&d(v.specularColorMap.channel),specularIntensityMapUv:I&&d(v.specularIntensityMap.channel),transmissionMapUv:nt&&d(v.transmissionMap.channel),thicknessMapUv:Q&&d(v.thicknessMap.channel),alphaMapUv:L&&d(v.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(re||Me),vertexNormals:!!D.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!D.attributes.uv&&(yt||L),fog:!!G,useFog:v.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||D.attributes.normal===void 0&&re===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:gt,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:N.filter(ut=>ut.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&U.length>0,shadowMapType:s.shadowMap.type,toneMapping:Z,decodeVideoTexture:yt&&v.map.isVideoTexture===!0&&xe.getTransfer(v.map.colorSpace)===Ee,decodeVideoTextureEmissive:Zt&&v.emissiveMap.isVideoTexture===!0&&xe.getTransfer(v.emissiveMap.colorSpace)===Ee,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Wi,flipSided:v.side===hi,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:ht&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ht&&v.extensions.multiDraw===!0||he)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return wt.vertexUv1s=l.has(1),wt.vertexUv2s=l.has(2),wt.vertexUv3s=l.has(3),l.clear(),wt}function x(v){const M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(const U in v.defines)M.push(U),M.push(v.defines[U]);return v.isRawShaderMaterial===!1&&(p(M,v),m(M,v),M.push(s.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function p(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapPMREM),v.push(M.envMapMaxLod),v.push(M.envMapSize),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.diffuseRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.numSunLights),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numSunLightShadows),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.numLightProbeGrids),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function m(v,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function y(v){const M=f[v.type];let U;if(M){const P=Ri[M];U=Ed.clone(P.uniforms)}else U=v.uniforms;return U}function b(v,M){let U=h.get(M);return U!==void 0?++U.usedTimes:(U=new Qm(s,M,v,n),c.push(U),h.set(M,U)),U}function _(v){if(--v.usedTimes===0){const M=c.indexOf(v);c[M]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function T(v){o.remove(v)}function w(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:y,acquireProgram:b,releaseProgram:_,releaseShaderCache:T,programs:c,dispose:w}}function sg(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function rg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function nc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function sc(){const s=[];let t=0;const e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,g,x,p,m){let y=s[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:g,materialVariant:a(f),groupOrder:x,renderOrder:f.renderOrder,z:p,group:m},s[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=g,y.materialVariant=a(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=p,y.group=m),t++,y}function l(f,d,g,x,p,m,y){y.reversedDepth===!0&&(p=-p);const b=o(f,d,g,x,p,m);g.transmission>0?i.push(b):g.transparent===!0?n.push(b):e.push(b)}function c(f,d,g,x,p,m){const y=o(f,d,g,x,p,m);g.transmission>0?i.unshift(y):g.transparent===!0?n.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||rg),i.length>1&&i.sort(d||nc),n.length>1&&n.sort(d||nc)}function u(){for(let f=t,d=s.length;f<d;f++){const g=s[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function ag(){let s=new WeakMap;function t(i,n){const r=s.get(i);let a;return r===void 0?(a=new sc,s.set(i,[a])):n>=r.length?(a=new sc,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function og(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new E,color:new zt};break;case"SpotLight":e={position:new E,direction:new E,color:new zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new E,color:new zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new E,skyColor:new zt,groundColor:new zt};break;case"RectAreaLight":e={color:new zt,position:new E,halfWidth:new E,halfHeight:new E};break}return s[t.id]=e,e}}}function lg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let cg=0;function hg(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function ug(s){const t=new og,e=lg(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new E);const n=new E,r=new Le,a=new Le;function o(c){let h=0,u=0,f=0;for(let N=0;N<9;N++)i.probe[N].set(0,0,0);let d=0,g=0,x=0,p=0,m=0,y=0,b=0,_=0,T=0,w=0,v=0,M=0,U=0,P=0;c.sort(hg);for(let N=0,G=c.length;N<G;N++){const D=c[N],W=D.color,Y=D.intensity,B=D.distance;let H=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Rn?H=D.shadow.map.texture:H=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=W.r*Y,u+=W.g*Y,f+=W.b*Y;else if(D.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(D.sh.coefficients[k],Y);P++}else if(D.isSunLight){const k=t.get(D);if(k.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const et=D.shadow,rt=e.get(D);rt.shadowIntensity=et.intensity,rt.shadowBias=et.bias,rt.shadowNormalBias=et.normalBias,rt.shadowRadius=et.radius,rt.shadowMapSize.copy(et.mapSize).multiply(et.getFrameExtents()),i.sunShadow[g]=rt,i.sunShadowMap[g]=H;const gt=et.getViewportCount();for(let Ot=0;Ot<gt;Ot++)i.sunShadowMatrix[x+Ot]=et.getMatrix(Ot),i.sunShadowCascade[x+Ot]=et._cascadeData[Ot];x+=gt,g++}i.sun[d]=k,d++}else if(D.isDirectionalLight){const k=t.get(D);if(k.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const et=D.shadow,rt=e.get(D);rt.shadowIntensity=et.intensity,rt.shadowBias=et.bias,rt.shadowNormalBias=et.normalBias,rt.shadowRadius=et.radius,rt.shadowMapSize=et.mapSize,i.directionalShadow[p]=rt,i.directionalShadowMap[p]=H,i.directionalShadowMatrix[p]=D.shadow.matrix,T++}i.directional[p]=k,p++}else if(D.isSpotLight){const k=t.get(D);k.position.setFromMatrixPosition(D.matrixWorld),k.color.copy(W).multiplyScalar(Y),k.distance=B,k.coneCos=Math.cos(D.angle),k.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),k.decay=D.decay,i.spot[y]=k;const et=D.shadow;if(D.map&&(i.spotLightMap[M]=D.map,M++,et.updateMatrices(D),D.castShadow&&U++),i.spotLightMatrix[y]=et.matrix,D.castShadow){const rt=e.get(D);rt.shadowIntensity=et.intensity,rt.shadowBias=et.bias,rt.shadowNormalBias=et.normalBias,rt.shadowRadius=et.radius,rt.shadowMapSize=et.mapSize,i.spotShadow[y]=rt,i.spotShadowMap[y]=H,v++}y++}else if(D.isRectAreaLight){const k=t.get(D);k.color.copy(W).multiplyScalar(Y),k.halfWidth.set(D.width*.5,0,0),k.halfHeight.set(0,D.height*.5,0),i.rectArea[b]=k,b++}else if(D.isPointLight){const k=t.get(D);if(k.color.copy(D.color).multiplyScalar(D.intensity),k.distance=D.distance,k.decay=D.decay,D.castShadow){const et=D.shadow,rt=e.get(D);rt.shadowIntensity=et.intensity,rt.shadowBias=et.bias,rt.shadowNormalBias=et.normalBias,rt.shadowRadius=et.radius,rt.shadowMapSize=et.mapSize,rt.shadowCameraNear=et.camera.near,rt.shadowCameraFar=et.camera.far,i.pointShadow[m]=rt,i.pointShadowMap[m]=H,i.pointShadowMatrix[m]=D.shadow.matrix,w++}i.point[m]=k,m++}else if(D.isHemisphereLight){const k=t.get(D);k.skyColor.copy(D.color).multiplyScalar(Y),k.groundColor.copy(D.groundColor).multiplyScalar(Y),i.hemi[_]=k,_++}}b>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ct.LTC_FLOAT_1,i.rectAreaLTC2=Ct.LTC_FLOAT_2):(i.rectAreaLTC1=Ct.LTC_HALF_1,i.rectAreaLTC2=Ct.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;const F=i.hash;(F.sunLength!==d||F.directionalLength!==p||F.pointLength!==m||F.spotLength!==y||F.rectAreaLength!==b||F.hemiLength!==_||F.numSunShadows!==g||F.numDirectionalShadows!==T||F.numPointShadows!==w||F.numSpotShadows!==v||F.numSpotMaps!==M||F.numLightProbes!==P)&&(i.sun.length=d,i.directional.length=p,i.spot.length=y,i.rectArea.length=b,i.point.length=m,i.hemi.length=_,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+M-U,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=U,i.numLightProbes=P,F.sunLength=d,F.directionalLength=p,F.pointLength=m,F.spotLength=y,F.rectAreaLength=b,F.hemiLength=_,F.numSunShadows=g,F.numDirectionalShadows=T,F.numPointShadows=w,F.numSpotShadows=v,F.numSpotMaps=M,F.numLightProbes=P,i.version=cg++)}function l(c,h){let u=0,f=0,d=0,g=0,x=0,p=0;const m=h.matrixWorldInverse;for(let y=0,b=c.length;y<b;y++){const _=c[y];if(_.isSunLight){const T=i.sun[u];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),u++}else if(_.isDirectionalLight){const T=i.directional[f];T.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(m),f++}else if(_.isSpotLight){const T=i.spot[g];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(m),g++}else if(_.isRectAreaLight){const T=i.rectArea[x];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){const T=i.point[d];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){const T=i.hemi[p];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),p++}}}return{setup:o,setupView:l,state:i}}function rc(s){const t=new ug(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function dg(s){let t=new WeakMap;function e(n,r=0){const a=t.get(n);let o;return a===void 0?(o=new rc(s),t.set(n,[o])):r>=a.length?(o=new rc(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const fg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,pg=`uniform sampler2D shadow_pass;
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
}`,mg=[new E(1,0,0),new E(-1,0,0),new E(0,1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1)],gg=[new E(0,-1,0),new E(0,-1,0),new E(0,0,1),new E(0,0,-1),new E(0,-1,0),new E(0,-1,0)],ac=new Le,Ss=new E,Da=new E;function vg(s,t,e){let i=new Xr;const n=new bt,r=new bt,a=new Be,o=new Dd,l=new Ld,c={},h=e.maxTextureSize,u={[fn]:hi,[hi]:fn,[Wi]:Wi},f=new Ni({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new bt},radius:{value:4}},vertexShader:fg,fragmentShader:pg}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new Xe;g.setAttribute("position",new We(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Ft(g,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Er;let m=this.type;this.render=function(w,v,M){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;this.type===Wh&&(Yt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Er);const U=s.getRenderTarget(),P=s.getActiveCubeFace(),F=s.getActiveMipmapLevel(),N=s.state;N.setBlending(is),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const G=m!==this.type;G&&v.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(W=>W.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,W=w.length;D<W;D++){const Y=w[D],B=Y.shadow;if(B===void 0){Yt("WebGLShadowMap:",Y,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;n.copy(B.mapSize);const H=B.getFrameExtents();n.multiply(H),r.copy(B.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/H.x),n.x=r.x*H.x,B.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/H.y),n.y=r.y*H.y,B.mapSize.y=r.y));const k=s.state.buffers.depth.getReversed();if(B.camera._reversedDepth=k,B.map===null||G===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===As){if(Y.isPointLight){Yt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Li(n.x,n.y,{format:Rn,type:Ui,minFilter:ci,magFilter:ci,generateMipmaps:!1}),B.map.texture.name=Y.name+".shadowMap",B.map.depthTexture=new as(n.x,n.y,Pi),B.map.depthTexture.name=Y.name+".shadowMapDepth",B.map.depthTexture.format=pn,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ti,B.map.depthTexture.magFilter=ti}else Y.isPointLight?(B.map=new Zo(n.x),B.map.depthTexture=new jc(n.x,Ii)):(B.map=new Li(n.x,n.y),B.map.depthTexture=new as(n.x,n.y,Ii)),B.map.depthTexture.name=Y.name+".shadowMap",B.map.depthTexture.format=pn,this.type===Er?(B.map.depthTexture.compareFunction=k?zc:kc,B.map.depthTexture.minFilter=ci,B.map.depthTexture.magFilter=ci):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ti,B.map.depthTexture.magFilter=ti);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==n.x||B.map.height!==n.y)&&B.map.setSize(n.x,n.y);const et=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();Y.isPointLight!==!0&&B.updateMatrices(Y,M);const rt=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:M.layers;for(let gt=0;gt<et;gt++){const Ot=B.getCamera(gt);if(Y.isPointLight){const J=B.camera,ct=B.matrix,mt=Y.distance||J.far;mt!==J.far&&(J.far=mt,J.updateProjectionMatrix()),Ss.setFromMatrixPosition(Y.matrixWorld),J.position.copy(Ss),Da.copy(J.position),Da.add(mg[gt]),J.up.copy(gg[gt]),J.lookAt(Da),J.updateMatrixWorld(),ct.makeTranslation(-Ss.x,-Ss.y,-Ss.z),ac.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),B._frustum.setFromProjectionMatrix(ac,J.coordinateSystem,J.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)s.setRenderTarget(B.map,gt),s.clear();else{gt===0&&(s.setRenderTarget(B.map),s.clear());const J=B.getViewport(gt);a.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),N.viewport(a)}i=B.getFrustum(gt),_(v,M,Ot,Y,rt,this.type)}B.isPointLightShadow!==!0&&this.type===As&&y(B,M),B.needsUpdate=!1}m=this.type,p.needsUpdate=!1,s.setRenderTarget(U,P,F)};function y(w,v){const M=t.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new Li(n.x,n.y,{format:Rn,type:Ui}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(v,null,M,f,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(v,null,M,d,x,null)}function b(w,v,M,U){let P=null;const F=M.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(F!==void 0)P=F;else if(P=M.isPointLight===!0?l:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const N=P.uuid,G=v.uuid;let D=c[N];D===void 0&&(D={},c[N]=D);let W=D[G];W===void 0&&(W=P.clone(),D[G]=W,v.addEventListener("dispose",T)),P=W}if(P.visible=v.visible,P.wireframe=v.wireframe,U===As?P.side=v.shadowSide!==null?v.shadowSide:v.side:P.side=v.shadowSide!==null?v.shadowSide:u[v.side],P.alphaMap=v.alphaMap,P.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,P.map=v.map,P.clipShadows=v.clipShadows,P.clippingPlanes=v.clippingPlanes,P.clipIntersection=v.clipIntersection,P.displacementMap=v.displacementMap,P.displacementScale=v.displacementScale,P.displacementBias=v.displacementBias,P.wireframeLinewidth=v.wireframeLinewidth,P.linewidth=v.linewidth,M.isPointLight===!0&&P.isMeshDistanceMaterial===!0){const N=s.properties.get(P);N.light=M}return P}function _(w,v,M,U,P,F){if(w.visible===!1)return;if(w.layers.test(P)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&F===As)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,w.matrixWorld);const D=t.update(w),W=w.material;if(Array.isArray(W)){const Y=D.groups;for(let B=0,H=Y.length;B<H;B++){const k=Y[B],et=W[k.materialIndex];if(et&&et.visible){const rt=b(w,et,U,F);w.onBeforeShadow(s,w,v,M,D,rt,k),s.renderBufferDirect(M,null,D,rt,w,k),w.onAfterShadow(s,w,v,M,D,rt,k)}}}else if(W.visible){const Y=b(w,W,U,F);w.onBeforeShadow(s,w,v,M,D,Y,null),s.renderBufferDirect(M,null,D,Y,w,null),w.onAfterShadow(s,w,v,M,D,Y,null)}}const G=w.children;for(let D=0,W=G.length;D<W;D++)_(G[D],v,M,U,P,F)}function T(w){w.target.removeEventListener("dispose",T);for(const M in c){const U=c[M],P=w.target.uuid;P in U&&(U[P].dispose(),delete U[P])}}}function xg(s,t){function e(){let I=!1;const nt=new Be;let Q=null;const ft=new Be(0,0,0,0);return{setMask:function(L){Q!==L&&!I&&(s.colorMask(L,L,L,L),Q=L)},setLocked:function(L){I=L},setClear:function(L,V,j,ht,Z){Z===!0&&(L*=ht,V*=ht,j*=ht),nt.set(L,V,j,ht),ft.equals(nt)===!1&&(s.clearColor(L,V,j,ht),ft.copy(nt))},reset:function(){I=!1,Q=null,ft.set(-1,0,0,0)}}}function i(){let I=!1,nt=!1,Q=null,ft=null,L=null;return{setReversed:function(V){if(nt!==V){const j=t.get("EXT_clip_control");V?j.clipControlEXT(j.LOWER_LEFT_EXT,j.ZERO_TO_ONE_EXT):j.clipControlEXT(j.LOWER_LEFT_EXT,j.NEGATIVE_ONE_TO_ONE_EXT),nt=V;const ht=L;L=null,this.setClear(ht)}},getReversed:function(){return nt},setTest:function(V){V?_t(s.DEPTH_TEST):Gt(s.DEPTH_TEST)},setMask:function(V){Q!==V&&!I&&(s.depthMask(V),Q=V)},setFunc:function(V){if(nt&&(V=bu[V]),ft!==V){switch(V){case Ba:s.depthFunc(s.NEVER);break;case ka:s.depthFunc(s.ALWAYS);break;case za:s.depthFunc(s.LESS);break;case Ls:s.depthFunc(s.LEQUAL);break;case Ga:s.depthFunc(s.EQUAL);break;case Ha:s.depthFunc(s.GEQUAL);break;case Va:s.depthFunc(s.GREATER);break;case Wa:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ft=V}},setLocked:function(V){I=V},setClear:function(V){L!==V&&(L=V,nt&&(V=1-V),s.clearDepth(V))},reset:function(){I=!1,Q=null,ft=null,L=null,nt=!1}}}function n(){let I=!1,nt=null,Q=null,ft=null,L=null,V=null,j=null,ht=null,Z=null;return{setTest:function(ot){I||(ot?_t(s.STENCIL_TEST):Gt(s.STENCIL_TEST))},setMask:function(ot){nt!==ot&&!I&&(s.stencilMask(ot),nt=ot)},setFunc:function(ot,wt,ut){(Q!==ot||ft!==wt||L!==ut)&&(s.stencilFunc(ot,wt,ut),Q=ot,ft=wt,L=ut)},setOp:function(ot,wt,ut){(V!==ot||j!==wt||ht!==ut)&&(s.stencilOp(ot,wt,ut),V=ot,j=wt,ht=ut)},setLocked:function(ot){I=ot},setClear:function(ot){Z!==ot&&(s.clearStencil(ot),Z=ot)},reset:function(){I=!1,nt=null,Q=null,ft=null,L=null,V=null,j=null,ht=null,Z=null}}}const r=new e,a=new i,o=new n;let l={};const c=new WeakMap;let h={},u={},f={},d=new WeakMap,g=[],x=null,p=!1,m=null,y=null,b=null,_=null,T=null,w=null,v=null,M=new zt(0,0,0),U=0,P=!1,F=null,N=null,G=null,D=null,W=null;const Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,H=0;const k=s.getParameter(s.VERSION);k.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(k)[1]),B=H>=1):k.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),B=H>=2);let et=null,rt={};const gt=s.getParameter(s.SCISSOR_BOX),Ot=s.getParameter(s.VIEWPORT),J=new Be().fromArray(gt),ct=new Be().fromArray(Ot);function mt(I,nt,Q,ft){const L=new Uint8Array(4),V=s.createTexture();s.bindTexture(I,V),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let j=0;j<Q;j++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(nt,0,s.RGBA,1,1,ft,0,s.RGBA,s.UNSIGNED_BYTE,L):s.texImage2D(nt+j,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,L);return V}const Rt={};Rt[s.TEXTURE_2D]=mt(s.TEXTURE_2D,s.TEXTURE_2D,1),Rt[s.TEXTURE_CUBE_MAP]=mt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Rt[s.TEXTURE_2D_ARRAY]=mt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Rt[s.TEXTURE_3D]=mt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(s.DEPTH_TEST),a.setFunc(Ls),ze(!1),re(il),_t(s.CULL_FACE),me(is);function _t(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function Gt(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function he(I,nt){return f[I]!==nt?(s.bindFramebuffer(I,nt),f[I]=nt,I===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=nt),I===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=nt),!0):!1}function yt(I,nt){let Q=g,ft=!1;if(I){Q=d.get(nt),Q===void 0&&(Q=[],d.set(nt,Q));const L=I.textures;if(Q.length!==L.length||Q[0]!==s.COLOR_ATTACHMENT0){for(let V=0,j=L.length;V<j;V++)Q[V]=s.COLOR_ATTACHMENT0+V;Q.length=L.length,ft=!0}}else Q[0]!==s.BACK&&(Q[0]=s.BACK,ft=!0);ft&&s.drawBuffers(Q)}function jt(I){return x!==I?(s.useProgram(I),x=I,!0):!1}const ne={[jn]:s.FUNC_ADD,[Yh]:s.FUNC_SUBTRACT,[qh]:s.FUNC_REVERSE_SUBTRACT};ne[Zh]=s.MIN,ne[Kh]=s.MAX;const Vt={[Jh]:s.ZERO,[$h]:s.ONE,[Qh]:s.SRC_COLOR,[Mc]:s.SRC_ALPHA,[su]:s.SRC_ALPHA_SATURATE,[iu]:s.DST_COLOR,[tu]:s.DST_ALPHA,[jh]:s.ONE_MINUS_SRC_COLOR,[Sc]:s.ONE_MINUS_SRC_ALPHA,[nu]:s.ONE_MINUS_DST_COLOR,[eu]:s.ONE_MINUS_DST_ALPHA,[ru]:s.CONSTANT_COLOR,[au]:s.ONE_MINUS_CONSTANT_COLOR,[ou]:s.CONSTANT_ALPHA,[lu]:s.ONE_MINUS_CONSTANT_ALPHA};function me(I,nt,Q,ft,L,V,j,ht,Z,ot){if(I===is){p===!0&&(Gt(s.BLEND),p=!1);return}if(p===!1&&(_t(s.BLEND),p=!0),I!==Xh){if(I!==m||ot!==P){if((y!==jn||T!==jn)&&(s.blendEquation(s.FUNC_ADD),y=jn,T=jn),ot)switch(I){case Es:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case nl:s.blendFunc(s.ONE,s.ONE);break;case sl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case rl:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Se("WebGLState: Invalid blending: ",I);break}else switch(I){case Es:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case nl:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case sl:Se("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case rl:Se("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Se("WebGLState: Invalid blending: ",I);break}b=null,_=null,w=null,v=null,M.set(0,0,0),U=0,m=I,P=ot}return}L=L||nt,V=V||Q,j=j||ft,(nt!==y||L!==T)&&(s.blendEquationSeparate(ne[nt],ne[L]),y=nt,T=L),(Q!==b||ft!==_||V!==w||j!==v)&&(s.blendFuncSeparate(Vt[Q],Vt[ft],Vt[V],Vt[j]),b=Q,_=ft,w=V,v=j),(ht.equals(M)===!1||Z!==U)&&(s.blendColor(ht.r,ht.g,ht.b,Z),M.copy(ht),U=Z),m=I,P=!1}function _e(I,nt){I.side===Wi?Gt(s.CULL_FACE):_t(s.CULL_FACE);let Q=I.side===hi;nt&&(Q=!Q),ze(Q),I.blending===Es&&I.transparent===!1?me(is):me(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const ft=I.stencilWrite;o.setTest(ft),ft&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Zt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?_t(s.SAMPLE_ALPHA_TO_COVERAGE):Gt(s.SAMPLE_ALPHA_TO_COVERAGE)}function ze(I){F!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),F=I)}function re(I){I!==Hh?(_t(s.CULL_FACE),I!==N&&(I===il?s.cullFace(s.BACK):I===Vh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Gt(s.CULL_FACE),N=I}function Qe(I){I!==G&&(B&&s.lineWidth(I),G=I)}function Zt(I,nt,Q){I?(_t(s.POLYGON_OFFSET_FILL),(D!==nt||W!==Q)&&(D=nt,W=Q,a.getReversed()&&(nt=-nt,Q=-Q),s.polygonOffset(nt,Q))):Gt(s.POLYGON_OFFSET_FILL)}function ye(I){I?_t(s.SCISSOR_TEST):Gt(s.SCISSOR_TEST)}function Oe(I){I===void 0&&(I=s.TEXTURE0+Y-1),et!==I&&(s.activeTexture(I),et=I)}function Me(I,nt,Q){Q===void 0&&(et===null?Q=s.TEXTURE0+Y-1:Q=et);let ft=rt[Q];ft===void 0&&(ft={type:void 0,texture:void 0},rt[Q]=ft),(ft.type!==I||ft.texture!==nt)&&(et!==Q&&(s.activeTexture(Q),et=Q),s.bindTexture(I,nt||Rt[I]),ft.type=I,ft.texture=nt)}function z(){const I=rt[et];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function je(){try{s.compressedTexImage2D(...arguments)}catch(I){Se("WebGLState:",I)}}function Ce(){try{s.compressedTexImage3D(...arguments)}catch(I){Se("WebGLState:",I)}}function ae(){try{s.texSubImage2D(...arguments)}catch(I){Se("WebGLState:",I)}}function vt(){try{s.texSubImage3D(...arguments)}catch(I){Se("WebGLState:",I)}}function Ne(){try{s.compressedTexSubImage2D(...arguments)}catch(I){Se("WebGLState:",I)}}function Bt(){try{s.compressedTexSubImage3D(...arguments)}catch(I){Se("WebGLState:",I)}}function kt(){try{s.texStorage2D(...arguments)}catch(I){Se("WebGLState:",I)}}function C(){try{s.texStorage3D(...arguments)}catch(I){Se("WebGLState:",I)}}function S(){try{s.texImage2D(...arguments)}catch(I){Se("WebGLState:",I)}}function X(){try{s.texImage3D(...arguments)}catch(I){Se("WebGLState:",I)}}function lt(I){return u[I]!==void 0?u[I]:s.getParameter(I)}function st(I,nt){u[I]!==nt&&(s.pixelStorei(I,nt),u[I]=nt)}function pt(I){J.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),J.copy(I))}function xt(I){ct.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),ct.copy(I))}function tt(I,nt){let Q=c.get(nt);Q===void 0&&(Q=new WeakMap,c.set(nt,Q));let ft=Q.get(I);ft===void 0&&(ft=s.getUniformBlockIndex(nt,I.name),s.uniformBlockBinding(nt,ft,ft),Q.set(I,ft))}function it(I,nt,Q){const L=c.get(nt).get(I);l[L]!==Q&&(s.bindBufferBase(s.UNIFORM_BUFFER,L,Q),l[L]=Q)}function dt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},et=null,rt={},f={},l={},d=new WeakMap,g=[],x=null,p=!1,m=null,y=null,b=null,_=null,T=null,w=null,v=null,M=new zt(0,0,0),U=0,P=!1,F=null,N=null,G=null,D=null,W=null,J.set(0,0,s.canvas.width,s.canvas.height),ct.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:Gt,bindFramebuffer:he,drawBuffers:yt,useProgram:jt,setBlending:me,setMaterial:_e,setFlipSided:ze,setCullFace:re,setLineWidth:Qe,setPolygonOffset:Zt,setScissorTest:ye,activeTexture:Oe,bindTexture:Me,unbindTexture:z,compressedTexImage2D:je,compressedTexImage3D:Ce,texImage2D:S,texImage3D:X,pixelStorei:st,getParameter:lt,updateUBOMapping:tt,uniformBlockBinding:it,texStorage2D:kt,texStorage3D:C,texSubImage2D:ae,texSubImage3D:vt,compressedTexSubImage2D:Ne,compressedTexSubImage3D:Bt,scissor:pt,viewport:xt,reset:dt}}function _g(s,t,e,i,n,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new bt,h=new WeakMap,u=new Set;let f;const d=new WeakMap,g=new Set,x=new FinalizationRegistry(C=>g.delete(C));let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,S){return p?new OffscreenCanvas(C,S):Hr("canvas")}function y(C,S,X){let lt=1;const st=kt(C);if((st.width>X||st.height>X)&&(lt=X/Math.max(st.width,st.height)),lt<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const pt=Math.floor(lt*st.width),xt=Math.floor(lt*st.height);f===void 0&&(f=m(pt,xt));const tt=S?m(pt,xt):f;return tt.width=pt,tt.height=xt,tt.getContext("2d").drawImage(C,0,0,pt,xt),Yt("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+pt+"x"+xt+")."),tt}else return"data"in C&&Yt("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),C;return C}function b(C){return C.generateMipmaps}function _(C){s.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(C,S,X,lt,st,pt=!1){if(C!==null){if(s[C]!==void 0)return s[C];Yt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let xt;lt&&(xt=t.get("EXT_texture_norm16"),xt||Yt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let tt=S;if(S===s.RED&&(X===s.FLOAT&&(tt=s.R32F),X===s.HALF_FLOAT&&(tt=s.R16F),X===s.UNSIGNED_BYTE&&(tt=s.R8),X===s.UNSIGNED_SHORT&&xt&&(tt=xt.R16_EXT),X===s.SHORT&&xt&&(tt=xt.R16_SNORM_EXT)),S===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(tt=s.R8UI),X===s.UNSIGNED_SHORT&&(tt=s.R16UI),X===s.UNSIGNED_INT&&(tt=s.R32UI),X===s.BYTE&&(tt=s.R8I),X===s.SHORT&&(tt=s.R16I),X===s.INT&&(tt=s.R32I)),S===s.RG&&(X===s.FLOAT&&(tt=s.RG32F),X===s.HALF_FLOAT&&(tt=s.RG16F),X===s.UNSIGNED_BYTE&&(tt=s.RG8),X===s.UNSIGNED_SHORT&&xt&&(tt=xt.RG16_EXT),X===s.SHORT&&xt&&(tt=xt.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(X===s.UNSIGNED_BYTE&&(tt=s.RG8UI),X===s.UNSIGNED_SHORT&&(tt=s.RG16UI),X===s.UNSIGNED_INT&&(tt=s.RG32UI),X===s.BYTE&&(tt=s.RG8I),X===s.SHORT&&(tt=s.RG16I),X===s.INT&&(tt=s.RG32I)),S===s.RGB_INTEGER&&(X===s.UNSIGNED_BYTE&&(tt=s.RGB8UI),X===s.UNSIGNED_SHORT&&(tt=s.RGB16UI),X===s.UNSIGNED_INT&&(tt=s.RGB32UI),X===s.BYTE&&(tt=s.RGB8I),X===s.SHORT&&(tt=s.RGB16I),X===s.INT&&(tt=s.RGB32I)),S===s.RGBA_INTEGER&&(X===s.UNSIGNED_BYTE&&(tt=s.RGBA8UI),X===s.UNSIGNED_SHORT&&(tt=s.RGBA16UI),X===s.UNSIGNED_INT&&(tt=s.RGBA32UI),X===s.BYTE&&(tt=s.RGBA8I),X===s.SHORT&&(tt=s.RGBA16I),X===s.INT&&(tt=s.RGBA32I)),S===s.RGB&&(X===s.UNSIGNED_SHORT&&xt&&(tt=xt.RGB16_EXT),X===s.SHORT&&xt&&(tt=xt.RGB16_SNORM_EXT),X===s.UNSIGNED_INT_5_9_9_9_REV&&(tt=s.RGB9_E5),X===s.UNSIGNED_INT_10F_11F_11F_REV&&(tt=s.R11F_G11F_B10F)),S===s.RGBA){const it=pt?zr:xe.getTransfer(st);X===s.FLOAT&&(tt=s.RGBA32F),X===s.HALF_FLOAT&&(tt=s.RGBA16F),X===s.UNSIGNED_BYTE&&(tt=it===Ee?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT&&xt&&(tt=xt.RGBA16_EXT),X===s.SHORT&&xt&&(tt=xt.RGBA16_SNORM_EXT),X===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function v(C,S){let X;return C?S===null||S===Ii||S===rs?X=s.DEPTH24_STENCIL8:S===Pi?X=s.DEPTH32F_STENCIL8:S===Us&&(X=s.DEPTH24_STENCIL8,Yt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ii||S===rs?X=s.DEPTH_COMPONENT24:S===Pi?X=s.DEPTH_COMPONENT32F:S===Us&&(X=s.DEPTH_COMPONENT16),X}function M(C,S){return b(C)===!0||C.isFramebufferTexture&&C.minFilter!==ti&&C.minFilter!==ci?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function U(C){const S=new WeakRef(C);i.get(C).__ref=S,g.add(S),x.register(C,S,S)}function P(C){const S=i.get(C).__ref;S!==void 0&&(g.delete(S),x.unregister(S))}function F(C){G(C.target)}function N(C){D(C.target)}function G(C){C.removeEventListener("dispose",F),P(C),Y(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function D(C){C.removeEventListener("dispose",N),P(C),H(C)}function W(){for(const C of g){const S=C.deref();S!==void 0&&(S.isRenderTarget===!0?D(S):G(S))}g.clear(),u.clear()}function Y(C){const S=i.get(C);if(S.__webglInit===void 0)return;const X=C.source,lt=d.get(X);if(lt){const st=lt[S.__cacheKey];st.usedTimes--,st.usedTimes===0&&B(C),Object.keys(lt).length===0&&d.delete(X)}i.remove(C)}function B(C){const S=i.get(C);s.deleteTexture(S.__webglTexture);const X=C.source,lt=d.get(X);delete lt[S.__cacheKey],a.memory.textures--}function H(C){const S=i.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();const X=C.depthTexture;if(X&&X.renderTarget===C&&G(X),C.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(S.__webglFramebuffer[st]))for(let pt=0;pt<S.__webglFramebuffer[st].length;pt++)s.deleteFramebuffer(S.__webglFramebuffer[st][pt]);else s.deleteFramebuffer(S.__webglFramebuffer[st]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[st])}else{if(Array.isArray(S.__webglFramebuffer))for(let st=0;st<S.__webglFramebuffer.length;st++)s.deleteFramebuffer(S.__webglFramebuffer[st]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let st=0;st<S.__webglColorRenderbuffer.length;st++)S.__webglColorRenderbuffer[st]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[st]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const lt=C.textures;for(let st=0,pt=lt.length;st<pt;st++){const xt=i.get(lt[st]);xt.__webglTexture&&(s.deleteTexture(xt.__webglTexture),a.memory.textures--),i.remove(lt[st])}i.remove(C)}let k=0;function et(){k=0}function rt(){return k}function gt(C){k=C}function Ot(){const C=k;return C>=n.maxTextures&&Yt("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+n.maxTextures),k+=1,C}function J(C){const S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function ct(C,S){const X=i.get(C);if(C.isVideoTexture&&Ne(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&X.__version!==C.version){const lt=C.image;if(lt===null)Yt("WebGLRenderer: Texture marked for update but no image data found.");else if(lt.complete===!1)Yt("WebGLRenderer: Texture marked for update but image is incomplete");else{_e(X,C,S);return}}else C.isExternalTexture&&(X.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+S)}function mt(C,S){const X=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&X.__version!==C.version){_e(X,C,S);return}else C.isExternalTexture&&(X.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+S)}function Rt(C,S){const X=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&X.__version!==C.version){_e(X,C,S);return}e.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+S)}function _t(C,S){const X=i.get(C);if(C.version>0&&X.__version!==C.version){ze(X,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+S)}const Gt={[Xa]:s.REPEAT,[Xi]:s.CLAMP_TO_EDGE,[Ya]:s.MIRRORED_REPEAT},he={[ti]:s.NEAREST,[uu]:s.NEAREST_MIPMAP_NEAREST,[Ks]:s.NEAREST_MIPMAP_LINEAR,[ci]:s.LINEAR,[ea]:s.LINEAR_MIPMAP_NEAREST,[cn]:s.LINEAR_MIPMAP_LINEAR},yt={[mu]:s.NEVER,[Gc]:s.ALWAYS,[gu]:s.LESS,[kc]:s.LEQUAL,[vu]:s.EQUAL,[zc]:s.GEQUAL,[xu]:s.GREATER,[_u]:s.NOTEQUAL};function jt(C,S){if(S.type===Pi&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===ci||S.magFilter===ea||S.magFilter===Ks||S.magFilter===cn||S.minFilter===ci||S.minFilter===ea||S.minFilter===Ks||S.minFilter===cn)&&Yt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Gt[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Gt[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Gt[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,he[S.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,he[S.minFilter]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,yt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===ti||S.minFilter!==Ks&&S.minFilter!==cn||S.type===Pi&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function ne(C,S){let X=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",F),U(S));const lt=S.source;let st=d.get(lt);st===void 0&&(st={},d.set(lt,st));const pt=J(S);if(pt!==C.__cacheKey){st[pt]===void 0&&(st[pt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,X=!0),st[pt].usedTimes++;const xt=st[C.__cacheKey];xt!==void 0&&(st[C.__cacheKey].usedTimes--,xt.usedTimes===0&&B(S)),C.__cacheKey=pt,C.__webglTexture=st[pt].texture}return X}function Vt(C,S,X){return Math.floor(Math.floor(C/X)/S)}function me(C,S,X,lt){const pt=C.updateRanges;if(pt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,X,lt,S.data);else{pt.sort((I,nt)=>I.start-nt.start);let xt=0;for(let I=1;I<pt.length;I++){const nt=pt[xt],Q=pt[I],ft=nt.start+nt.count,L=Vt(Q.start,S.width,4),V=Vt(nt.start,S.width,4);Q.start<=ft+1&&L===V&&Vt(Q.start+Q.count-1,S.width,4)===L?nt.count=Math.max(nt.count,Q.start+Q.count-nt.start):(++xt,pt[xt]=Q)}pt.length=xt+1;const tt=e.getParameter(s.UNPACK_ROW_LENGTH),it=e.getParameter(s.UNPACK_SKIP_PIXELS),dt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let I=0,nt=pt.length;I<nt;I++){const Q=pt[I],ft=Math.floor(Q.start/4),L=Math.ceil(Q.count/4),V=ft%S.width,j=Math.floor(ft/S.width),ht=L,Z=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,V),e.pixelStorei(s.UNPACK_SKIP_ROWS,j),e.texSubImage2D(s.TEXTURE_2D,0,V,j,ht,Z,X,lt,S.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,tt),e.pixelStorei(s.UNPACK_SKIP_PIXELS,it),e.pixelStorei(s.UNPACK_SKIP_ROWS,dt)}}function _e(C,S,X){let lt=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(lt=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(lt=s.TEXTURE_3D);const st=ne(C,S),pt=S.source;e.bindTexture(lt,C.__webglTexture,s.TEXTURE0+X);const xt=i.get(pt);if(pt.version!==xt.__version||st===!0){if(e.activeTexture(s.TEXTURE0+X),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){const Z=xe.getPrimaries(xe.workingColorSpace),ot=S.colorSpace===ln?null:xe.getPrimaries(S.colorSpace),wt=S.colorSpace===ln||Z===ot?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let it=y(S.image,!1,n.maxTextureSize);it=Bt(S,it);const dt=r.convert(S.format,S.colorSpace),I=r.convert(S.type);let nt=w(S.internalFormat,dt,I,S.normalized,S.colorSpace,S.isVideoTexture);jt(lt,S);let Q;const ft=S.mipmaps,L=S.isVideoTexture!==!0,V=xt.__version===void 0||st===!0,j=pt.dataReady,ht=M(S,it);if(S.isDepthTexture)nt=v(S.format===hn,S.type),V&&(L?e.texStorage2D(s.TEXTURE_2D,1,nt,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,dt,I,null));else if(S.isDataTexture)if(ft.length>0){L&&V&&e.texStorage2D(s.TEXTURE_2D,ht,nt,ft[0].width,ft[0].height);for(let Z=0,ot=ft.length;Z<ot;Z++)Q=ft[Z],L?j&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,Q.width,Q.height,dt,I,Q.data):e.texImage2D(s.TEXTURE_2D,Z,nt,Q.width,Q.height,0,dt,I,Q.data);S.generateMipmaps=!1}else L?(V&&e.texStorage2D(s.TEXTURE_2D,ht,nt,it.width,it.height),j&&me(S,it,dt,I)):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,dt,I,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){L&&V&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ht,nt,ft[0].width,ft[0].height,it.depth);for(let Z=0,ot=ft.length;Z<ot;Z++)if(Q=ft[Z],S.format!==Di)if(dt!==null)if(L){if(j)if(S.layerUpdates.size>0){const wt=kl(Q.width,Q.height,S.format,S.type);for(const ut of S.layerUpdates){const Ht=Q.data.subarray(ut*wt/Q.data.BYTES_PER_ELEMENT,(ut+1)*wt/Q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,ut,Q.width,Q.height,1,dt,Ht)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,0,Q.width,Q.height,it.depth,dt,Q.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Z,nt,Q.width,Q.height,it.depth,0,Q.data,0,0);else Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else L?j&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,0,Q.width,Q.height,it.depth,dt,I,Q.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Z,nt,Q.width,Q.height,it.depth,0,dt,I,Q.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{L&&V&&e.texStorage2D(s.TEXTURE_2D,ht,nt,ft[0].width,ft[0].height);for(let Z=0,ot=ft.length;Z<ot;Z++)Q=ft[Z],S.format!==Di?dt!==null?L?j&&e.compressedTexSubImage2D(s.TEXTURE_2D,Z,0,0,Q.width,Q.height,dt,Q.data):e.compressedTexImage2D(s.TEXTURE_2D,Z,nt,Q.width,Q.height,0,Q.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):L?j&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,Q.width,Q.height,dt,I,Q.data):e.texImage2D(s.TEXTURE_2D,Z,nt,Q.width,Q.height,0,dt,I,Q.data)}else if(S.isDataArrayTexture)if(L){if(V&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ht,nt,it.width,it.height,it.depth),j)if(S.layerUpdates.size>0){const Z=kl(it.width,it.height,S.format,S.type);for(const ot of S.layerUpdates){const wt=it.data.subarray(ot*Z/it.data.BYTES_PER_ELEMENT,(ot+1)*Z/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ot,it.width,it.height,1,dt,I,wt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,dt,I,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,nt,it.width,it.height,it.depth,0,dt,I,it.data);else if(S.isData3DTexture)L?(V&&e.texStorage3D(s.TEXTURE_3D,ht,nt,it.width,it.height,it.depth),j&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,dt,I,it.data)):e.texImage3D(s.TEXTURE_3D,0,nt,it.width,it.height,it.depth,0,dt,I,it.data);else if(S.isFramebufferTexture){if(V)if(L)e.texStorage2D(s.TEXTURE_2D,ht,nt,it.width,it.height);else{let Z=it.width,ot=it.height;for(let wt=0;wt<ht;wt++)e.texImage2D(s.TEXTURE_2D,wt,nt,Z,ot,0,dt,I,null),Z>>=1,ot>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in s){const Z=s.canvas;if(Z.hasAttribute("layoutsubtree")||Z.setAttribute("layoutsubtree","true"),it.parentNode!==Z){Z.appendChild(it),u.add(S),Z.onpaint=ot=>{const wt=ot.changedElements;for(const ut of u)wt.includes(ut.image)&&(ut.needsUpdate=!0)},Z.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,it);else{const wt=s.RGBA,ut=s.RGBA,Ht=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,wt,ut,Ht,it)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ft.length>0){if(L&&V){const Z=kt(ft[0]);e.texStorage2D(s.TEXTURE_2D,ht,nt,Z.width,Z.height)}for(let Z=0,ot=ft.length;Z<ot;Z++)Q=ft[Z],L?j&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,dt,I,Q):e.texImage2D(s.TEXTURE_2D,Z,nt,dt,I,Q);S.generateMipmaps=!1}else if(L){if(V){const Z=kt(it);e.texStorage2D(s.TEXTURE_2D,ht,nt,Z.width,Z.height)}j&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,dt,I,it)}else e.texImage2D(s.TEXTURE_2D,0,nt,dt,I,it);b(S)&&S.mipmapsAutoUpdate===!0&&_(lt),xt.__version=pt.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function ze(C,S,X){if(S.image.length!==6)return;const lt=ne(C,S),st=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+X);const pt=i.get(st);if(st.version!==pt.__version||lt===!0){e.activeTexture(s.TEXTURE0+X);const xt=xe.getPrimaries(xe.workingColorSpace),tt=S.colorSpace===ln?null:xe.getPrimaries(S.colorSpace),it=S.colorSpace===ln||xt===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);const dt=S.isCompressedTexture||S.image[0].isCompressedTexture,I=S.image[0]&&S.image[0].isDataTexture,nt=[];for(let ut=0;ut<6;ut++)!dt&&!I?nt[ut]=y(S.image[ut],!0,n.maxCubemapSize):nt[ut]=I?S.image[ut].image:S.image[ut],nt[ut]=Bt(S,nt[ut]);const Q=nt[0],ft=r.convert(S.format,S.colorSpace),L=r.convert(S.type);let V=w(S.internalFormat,ft,L,S.normalized,S.colorSpace);const j=S.isVideoTexture!==!0,ht=pt.__version===void 0||lt===!0,Z=st.dataReady;let ot=M(S,Q);jt(s.TEXTURE_CUBE_MAP,S);let wt;if(S.isDepthTexture){if(V=v(S.format===hn,S.type),ht)if(j)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,V,Q.width,Q.height);else for(let ut=0;ut<6;ut++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,V,Q.width,Q.height,0,ft,L,null)}else if(dt){j&&ht&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ot,V,Q.width,Q.height);for(let ut=0;ut<6;ut++){wt=nt[ut].mipmaps;for(let Ht=0;Ht<wt.length;Ht++){const ee=wt[Ht];S.format!==Di?ft!==null?j?Z&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht,0,0,ee.width,ee.height,ft,ee.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht,V,ee.width,ee.height,0,ee.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):j?Z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht,0,0,ee.width,ee.height,ft,L,ee.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht,V,ee.width,ee.height,0,ft,L,ee.data)}}}else{if(wt=S.mipmaps,j&&ht){wt.length>0&&ot++;const ut=kt(nt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ot,V,ut.width,ut.height)}for(let ut=0;ut<6;ut++)if(I){j?Z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,nt[ut].width,nt[ut].height,ft,L,nt[ut].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,V,nt[ut].width,nt[ut].height,0,ft,L,nt[ut].data);for(let Ht=0;Ht<wt.length;Ht++){const Kt=wt[Ht].image[ut].image;j?Z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht+1,0,0,Kt.width,Kt.height,ft,L,Kt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht+1,V,Kt.width,Kt.height,0,ft,L,Kt.data)}}else{j?Z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,ft,L,nt[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,V,ft,L,nt[ut]);for(let Ht=0;Ht<wt.length;Ht++){const ee=wt[Ht];j?Z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht+1,0,0,ft,L,ee.image[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Ht+1,V,ft,L,ee.image[ut])}}}b(S)&&S.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),pt.__version=st.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function re(C,S,X,lt,st,pt){const xt=r.convert(X.format,X.colorSpace),tt=r.convert(X.type),it=w(X.internalFormat,xt,tt,X.normalized,X.colorSpace),dt=i.get(S),I=i.get(X);if(I.__renderTarget=S,!dt.__hasExternalTextures){const nt=Math.max(1,S.width>>pt),Q=Math.max(1,S.height>>pt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,pt,it,nt,Q,S.depth,0,xt,tt,null):e.texImage2D(st,pt,it,nt,Q,0,xt,tt,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,st,I.__webglTexture,0,ae(S)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,lt,st,I.__webglTexture,pt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Qe(C,S,X){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){const lt=S.depthTexture,st=lt&&lt.isDepthTexture?lt.type:null,pt=v(S.stencilBuffer,st),xt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;vt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ae(S),pt,S.width,S.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,ae(S),pt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,pt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,xt,s.RENDERBUFFER,C)}else{const lt=S.textures;for(let st=0;st<lt.length;st++){const pt=lt[st],xt=r.convert(pt.format,pt.colorSpace),tt=r.convert(pt.type),it=w(pt.internalFormat,xt,tt,pt.normalized,pt.colorSpace);vt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ae(S),it,S.width,S.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,ae(S),it,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,it,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Zt(C,S,X){const lt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const st=i.get(S.depthTexture);st.__renderTarget=S;const pt=lt?S.depthTexture.image[0]:S.depthTexture.image;(!st.__webglTexture||pt.width!==S.width||pt.height!==S.height)&&(pt.width=S.width,pt.height=S.height,S.depthTexture.needsUpdate=!0),lt?_t(S.depthTexture,0):ct(S.depthTexture,0);const xt=st.__webglTexture,tt=ae(S),it=lt?s.TEXTURE_CUBE_MAP_POSITIVE_X+X:s.TEXTURE_2D,dt=S.depthTexture.format===hn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===pn)vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,dt,it,xt,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,dt,it,xt,0);else if(S.depthTexture.format===hn)vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,dt,it,xt,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,dt,it,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ye(C){const S=i.get(C),X=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){const lt=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),lt){const st=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,lt.removeEventListener("dispose",st)};lt.addEventListener("dispose",st),S.__depthDisposeCallback=st}S.__boundDepthTexture=lt}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(X)for(let lt=0;lt<6;lt++)Zt(S.__webglFramebuffer[lt],C,lt);else C.texture.mipmaps.length>0?Zt(S.__webglFramebuffer[0],C,0):Zt(S.__webglFramebuffer,C,0);else if(X){S.__webglDepthbuffer=[];for(let lt=0;lt<6;lt++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[lt]),S.__webglDepthbuffer[lt]===void 0)S.__webglDepthbuffer[lt]=s.createRenderbuffer(),Qe(S.__webglDepthbuffer[lt],C,!1);else{const st=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=S.__webglDepthbuffer[lt];s.bindRenderbuffer(s.RENDERBUFFER,pt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,pt)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),Qe(S.__webglDepthbuffer,C,!1);else{const st=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,pt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,pt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Oe(C,S,X){const lt=i.get(C);S!==void 0&&re(lt.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&ye(C)}function Me(C){const S=C.texture,X=i.get(C),lt=i.get(S);C.addEventListener("dispose",N),U(C);const st=C.textures,pt=C.isWebGLCubeRenderTarget===!0,xt=st.length>1;if(xt||(lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture()),lt.__version=S.version,a.memory.textures++),pt){X.__webglFramebuffer=[];for(let tt=0;tt<6;tt++)if(S.mipmaps.length>0){X.__webglFramebuffer[tt]=[];for(let it=0;it<S.mipmaps.length;it++)X.__webglFramebuffer[tt][it]=s.createFramebuffer()}else X.__webglFramebuffer[tt]=s.createFramebuffer()}else{if(S.mipmaps.length>0){X.__webglFramebuffer=[];for(let tt=0;tt<S.mipmaps.length;tt++)X.__webglFramebuffer[tt]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(xt)for(let tt=0,it=st.length;tt<it;tt++){const dt=i.get(st[tt]);dt.__webglTexture===void 0&&(dt.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&vt(C)===!1){X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let tt=0;tt<st.length;tt++){const it=st[tt];X.__webglColorRenderbuffer[tt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[tt]);const dt=r.convert(it.format,it.colorSpace),I=r.convert(it.type),nt=w(it.internalFormat,dt,I,it.normalized,it.colorSpace,C.isXRRenderTarget===!0),Q=ae(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Q,nt,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+tt,s.RENDERBUFFER,X.__webglColorRenderbuffer[tt])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),Qe(X.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(pt){e.bindTexture(s.TEXTURE_CUBE_MAP,lt.__webglTexture),jt(s.TEXTURE_CUBE_MAP,S);for(let tt=0;tt<6;tt++)if(S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)re(X.__webglFramebuffer[tt][it],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,it);else re(X.__webglFramebuffer[tt],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0);b(S)?_(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let tt=0,it=st.length;tt<it;tt++){const dt=st[tt],I=i.get(dt);let nt=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(nt=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(nt,I.__webglTexture),jt(nt,dt),re(X.__webglFramebuffer,C,dt,s.COLOR_ATTACHMENT0+tt,nt,0),b(dt)&&_(nt)}e.unbindTexture()}else{let tt=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(tt=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(tt,lt.__webglTexture),jt(tt,S),S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)re(X.__webglFramebuffer[it],C,S,s.COLOR_ATTACHMENT0,tt,it);else re(X.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,tt,0);b(S)?_(tt):S.mipmaps.length>0&&s.texParameteri(tt,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&ye(C)}function z(C){const S=C.textures;for(let X=0,lt=S.length;X<lt;X++){const st=S[X];if(b(st)&&st.mipmapsAutoUpdate===!0){const pt=T(C),xt=i.get(st).__webglTexture;e.bindTexture(pt,xt),_(pt),e.unbindTexture()}}}const je=[];function Ce(C){if(C.samples>0){if(vt(C)===!1){const S=C.textures,X=C.width,lt=C.height;let st=s.COLOR_BUFFER_BIT;const pt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xt=i.get(C),tt=S.length>1;if(tt)for(let dt=0;dt<S.length;dt++)e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let dt=0;dt<S.length;dt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),tt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,xt.__webglColorRenderbuffer[dt]);const I=i.get(S[dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,I,0)}s.blitFramebuffer(0,0,X,lt,0,0,X,lt,st,s.NEAREST),l===!0&&(je.length=0,je.push(s.COLOR_ATTACHMENT0+dt),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&je.push(pt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,je))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),tt)for(let dt=0;dt<S.length;dt++){e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,xt.__webglColorRenderbuffer[dt]);const I=i.get(S[dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,I,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function ae(C){return Math.min(n.maxSamples,C.samples)}function vt(C){const S=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Ne(C){const S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Bt(C,S){const X=C.colorSpace,lt=C.format,st=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||X!==kr&&X!==ln&&(xe.getTransfer(X)===Ee?(lt!==Di||st!==vi)&&Yt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Se("WebGLTextures: Unsupported texture color space:",X)),S}function kt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ot,this.resetTextureUnits=et,this.getTextureUnits=rt,this.setTextureUnits=gt,this.setTexture2D=ct,this.setTexture2DArray=mt,this.setTexture3D=Rt,this.setTextureCube=_t,this.rebindTextures=Oe,this.setupRenderTarget=Me,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=Ce,this.setupDepthRenderbuffer=ye,this.setupFrameBufferTexture=re,this.useMultisampledRTT=vt,this.dispose=W}function yg(s,t){function e(i,n=ln){let r;const a=xe.getTransfer(n);if(i===vi)return s.UNSIGNED_BYTE;if(i===No)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Fo)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Uc)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Nc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Lc)return s.BYTE;if(i===Ic)return s.SHORT;if(i===Us)return s.UNSIGNED_SHORT;if(i===Uo)return s.INT;if(i===Ii)return s.UNSIGNED_INT;if(i===Pi)return s.FLOAT;if(i===Ui)return s.HALF_FLOAT;if(i===Fc)return s.ALPHA;if(i===Oc)return s.RGB;if(i===Di)return s.RGBA;if(i===pn)return s.DEPTH_COMPONENT;if(i===hn)return s.DEPTH_STENCIL;if(i===Bc)return s.RED;if(i===Oo)return s.RED_INTEGER;if(i===Rn)return s.RG;if(i===Bo)return s.RG_INTEGER;if(i===ko)return s.RGBA_INTEGER;if(i===Cr||i===Rr||i===Pr||i===Dr)if(a===Ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Cr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Cr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Rr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Pr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Dr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===qa||i===Za||i===Ka||i===Ja)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===qa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Za)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ja)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$a||i===Qa||i===ja||i===to||i===eo||i===Or||i===io)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$a||i===Qa)return a===Ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ja)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===to)return r.COMPRESSED_R11_EAC;if(i===eo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Or)return r.COMPRESSED_RG11_EAC;if(i===io)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===no||i===so||i===ro||i===ao||i===oo||i===lo||i===co||i===ho||i===uo||i===fo||i===po||i===mo||i===go||i===vo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===no)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===so)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ro)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ao)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===oo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===lo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===co)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ho)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===uo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===po)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===mo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===go)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===vo)return a===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===xo||i===_o||i===yo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===xo)return a===Ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===_o)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===yo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Mo||i===So||i===Br||i===bo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Mo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===So)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Br)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===bo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===rs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const Mg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sg=`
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

}`;class bg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new th(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Ni({vertexShader:Mg,fragmentShader:Sg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ft(new un(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ag extends Dn{constructor(t,e){super();const i=this;let n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null;const x=typeof XRWebGLBinding<"u",p=new bg,m={},y=e.getContextAttributes();let b=null,_=null;const T=[],w=[],v=new bt;let M=null,U=null;const P=new bi;P.viewport=new Be;const F=new bi;F.viewport=new Be;const N=[P,F],G=new Ud;let D=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ct=T[J];return ct===void 0&&(ct=new ha,T[J]=ct),ct.getTargetRaySpace()},this.getControllerGrip=function(J){let ct=T[J];return ct===void 0&&(ct=new ha,T[J]=ct),ct.getGripSpace()},this.getHand=function(J){let ct=T[J];return ct===void 0&&(ct=new ha,T[J]=ct),ct.getHandSpace()};function Y(J){const ct=w.indexOf(J.inputSource);if(ct===-1)return;const mt=T[ct];mt!==void 0&&(mt.update(J.inputSource,J.frame,c||a),mt.dispatchEvent({type:J.type,data:J.inputSource}))}function B(){n.removeEventListener("select",Y),n.removeEventListener("selectstart",Y),n.removeEventListener("selectend",Y),n.removeEventListener("squeeze",Y),n.removeEventListener("squeezestart",Y),n.removeEventListener("squeezeend",Y),n.removeEventListener("end",B),n.removeEventListener("inputsourceschange",H);for(let J=0;J<T.length;J++){const ct=w[J];ct!==null&&(w[J]=null,T[J].disconnect(ct))}D=null,W=null,p.reset();for(const J in m)delete m[J];if(t.setRenderTarget(b),d=null,f=null,u=null,n=null,_=null,Ot.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(v.width,v.height,!1),U!==null){const J=U.camera;J.fov=U.fov,J.zoom=U.zoom,J.updateProjectionMatrix(),U=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&Yt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&Yt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return g},this.getSession=function(){return n},this.setSession=async function(J){if(n=J,n!==null){if(b=t.getRenderTarget(),n.addEventListener("select",Y),n.addEventListener("selectstart",Y),n.addEventListener("selectend",Y),n.addEventListener("squeeze",Y),n.addEventListener("squeezestart",Y),n.addEventListener("squeezeend",Y),n.addEventListener("end",B),n.addEventListener("inputsourceschange",H),y.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let mt=null,Rt=null,_t=null;y.depth&&(_t=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,mt=y.stencil?hn:pn,Rt=y.stencil?rs:Ii);const Gt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Gt),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Li(f.textureWidth,f.textureHeight,{format:Di,type:vi,depthTexture:new as(f.textureWidth,f.textureHeight,Rt,void 0,void 0,void 0,void 0,void 0,void 0,mt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const mt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(n,e,mt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Li(d.framebufferWidth,d.framebufferHeight,{format:Di,type:vi,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Ot.setContext(n),Ot.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function H(J){for(let ct=0;ct<J.removed.length;ct++){const mt=J.removed[ct],Rt=w.indexOf(mt);Rt>=0&&(w[Rt]=null,T[Rt].disconnect(mt))}for(let ct=0;ct<J.added.length;ct++){const mt=J.added[ct];let Rt=w.indexOf(mt);if(Rt===-1){for(let Gt=0;Gt<T.length;Gt++)if(Gt>=w.length){w.push(mt),Rt=Gt;break}else if(w[Gt]===null){w[Gt]=mt,Rt=Gt;break}if(Rt===-1)break}const _t=T[Rt];_t&&_t.connect(mt)}}function k(J,ct){ct===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ct.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(n===null)return;let ct=J.near,mt=J.far;p.texture!==null&&(p.depthNear>0&&(ct=p.depthNear),p.depthFar>0&&(mt=p.depthFar)),G.near=F.near=P.near=ct,G.far=F.far=P.far=mt,(D!==G.near||W!==G.far)&&(n.updateRenderState({depthNear:G.near,depthFar:G.far}),D=G.near,W=G.far),G.layers.mask=J.layers.mask|6,P.layers.mask=G.layers.mask&-5,F.layers.mask=G.layers.mask&-3;const Rt=J.parent,_t=G.cameras;k(G,Rt);for(let Gt=0;Gt<_t.length;Gt++)k(_t[Gt],Rt);G.projectionMatrix.copy(P.projectionMatrix),G.projectionMatrixInverse.copy(P.projectionMatrixInverse),U===null&&J.isPerspectiveCamera&&(U={camera:J,fov:J.fov,zoom:J.zoom}),et(J,G,Rt)};function et(J,ct,mt){mt===null?J.matrix.copy(ct.matrixWorld):(J.matrix.copy(mt.matrixWorld),J.matrix.invert(),J.matrix.multiply(ct.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ct.projectionMatrix),J.projectionMatrixInverse.copy(ct.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Ao*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(J){l=J,f!==null&&(f.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(G)},this.getCameraTexture=function(J){return m[J]};let rt=null;function gt(J,ct){if(h=ct.getViewerPose(c||a),g=ct,h!==null){const mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Rt=!1;mt.length!==G.cameras.length&&(G.cameras.length=0,Rt=!0);for(let yt=0;yt<mt.length;yt++){const jt=mt[yt];let ne=null;if(d!==null)ne=d.getViewport(jt);else{const me=u.getViewSubImage(f,jt);ne=me.viewport,yt===0&&(t.setRenderTargetTextures(_,me.colorTexture,me.depthStencilTexture),t.setRenderTarget(_))}let Vt=N[yt];Vt===void 0&&(Vt=new bi,Vt.layers.enable(yt),Vt.viewport=new Be,N[yt]=Vt),Vt.matrix.fromArray(jt.transform.matrix),Vt.matrix.decompose(Vt.position,Vt.quaternion,Vt.scale),Vt.projectionMatrix.fromArray(jt.projectionMatrix),Vt.projectionMatrixInverse.copy(Vt.projectionMatrix).invert(),Vt.viewport.set(ne.x,ne.y,ne.width,ne.height),yt===0&&(G.matrix.copy(Vt.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),Rt===!0&&G.cameras.push(Vt)}const _t=n.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();const yt=u.getDepthInformation(mt[0]);yt&&yt.isValid&&yt.texture&&p.init(yt,n.renderState)}if(_t&&_t.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let yt=0;yt<mt.length;yt++){const jt=mt[yt].camera;if(jt){let ne=m[jt];ne||(ne=new th,m[jt]=ne);const Vt=u.getCameraImage(jt);ne.sourceTexture=Vt}}}}for(let mt=0;mt<T.length;mt++){const Rt=w[mt],_t=T[mt];Rt!==null&&_t!==void 0&&_t.update(Rt,ct,c||a)}rt&&rt(J,ct),ct.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ct}),g=null}const Ot=new uh;Ot.setAnimationLoop(gt),this.setAnimationLoop=function(J){rt=J},this.dispose=function(){}}}const wg=new Le,Mh=new Qt;Mh.set(-1,0,0,0,1,0,0,0,1);function Tg(s,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function i(p,m){m.color.getRGB(p.fogColor.value,ch(s)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function n(p,m,y,b,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(p,m):m.isMeshLambertMaterial?(r(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(p,m),u(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(p,m),f(p,m),m.isMeshPhysicalMaterial&&d(p,m,_)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),x(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,y,b):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===hi&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===hi&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const y=t.get(m),b=y.envMap,_=y.envMapRotation;b&&(p.envMap.value=b,p.envMapRotation.value.setFromMatrix4(wg.makeRotationFromEuler(_)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Mh),p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,y,b){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*y,p.scale.value=b*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function f(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function d(p,m,y){p.ior.value=m.ior,m.diffuseRoughness>0&&(p.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===hi&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.retroreflectivity>0&&(p.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function x(p,m){const y=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Eg(s,t,e,i){let n={},r={};function a(y,b){const _=b.program;i.uniformBlockBinding(y,_,n[y.id])}function o(y,b){let _=n[y.id];_===void 0&&(g(y),_=l(y),n[y.id]=_,y.addEventListener("dispose",p));const T=b.program;i.updateUBOMapping(y,T);const w=t.render.frame;r[y.id]!==w&&(c(y),r[y.id]=w)}function l(y){const b=s.createBuffer(),_=y.__size,T=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,_,T),s.bindBuffer(s.UNIFORM_BUFFER,null),b}function c(y){const b=n[y.id],_=y.uniforms,T=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let w=0,v=_.length;w<v;w++){const M=_[w];if(Array.isArray(M))for(let U=0,P=M.length;U<P;U++)h(M[U],w,U,T);else h(M,w,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,b,_,T){if(f(y,b,_,T)===!0){const w=y.__offset,v=y.value;if(Array.isArray(v)){let M=0;for(let U=0;U<v.length;U++){const P=v[U],F=x(P,!0);u(P,y.__data,M),M+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,y.__data)}}function u(y,b,_){typeof y=="number"||typeof y=="boolean"?b[_]=y:y.isMatrix3?(b[_]=y.elements[0],b[_+1]=y.elements[1],b[_+2]=y.elements[2],b[_+3]=0,b[_+4]=y.elements[3],b[_+5]=y.elements[4],b[_+6]=y.elements[5],b[_+7]=0,b[_+8]=y.elements[6],b[_+9]=y.elements[7],b[_+10]=y.elements[8],b[_+11]=0):ArrayBuffer.isView(y)?b.set(y.subarray(0,b.length-_),_):y.toArray(b,_)}function f(y,b,_,T){const w=y.value,v=b+"_"+_;if(Array.isArray(w)){T[v]===void 0&&(T[v]=[]);const M=T[v];let U=!1;for(let P=0;P<w.length;P++)d(w[P],M,P)===!0&&(U=!0);return U}return d(w,T,v)}function d(y,b,_){if(b[_]===void 0)return typeof y=="number"||typeof y=="boolean"?b[_]=y:ArrayBuffer.isView(y)?b[_]=y.slice():b[_]=y.clone(),!0;{const T=b[_];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return b[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function g(y){const b=y.uniforms;let _=0;const T=16;for(let v=0,M=b.length;v<M;v++){const U=Array.isArray(b[v])?b[v]:[b[v]];for(let P=0,F=U.length;P<F;P++){const N=U[P],G=Array.isArray(N.value)?N.value:[N.value],D=Array.isArray(b[v])||Array.isArray(N.value);let W=_;for(let B=0,H=G.length;B<H;B++){const k=G[B],et=x(k,D),rt=_%T,gt=rt%et.boundary,Ot=rt+gt;_+=gt,Ot!==0&&T-Ot<et.storage&&(_+=T-Ot),B===0&&(W=_),_+=et.storage}const Y=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Y((_-W)/Float32Array.BYTES_PER_ELEMENT),N.__offset=W}}const w=_%T;return w>0&&(_+=T-w),y.__size=_,y.__cache={},this}function x(y,b){const _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?Yt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):Yt("WebGLRenderer: Unsupported uniform value type.",y),b===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function p(y){const b=y.target;b.removeEventListener("dispose",p),s.deleteBuffer(n[b.id]),delete n[b.id],delete r[b.id]}function m(){for(const y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:a,update:o,dispose:m}}const Cg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Ci=null;function Rg(){return Ci===null&&(Ci=new Zu(Cg,16,16,Rn,Ui),Ci.name="DFG_LUT",Ci.minFilter=ci,Ci.magFilter=ci,Ci.wrapS=Xi,Ci.wrapT=Xi,Ci.generateMipmaps=!1,Ci.needsUpdate=!0),Ci}class Pg{constructor(t={}){const{canvas:e=Mu(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=vi}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const x=d,p=new Set([ko,Bo,Oo]),m=new Set([vi,Ii,Us,rs,No,Fo]),y=new Uint32Array(4),b=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]};let T=null,w=null;const v=[],M=[];let U=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const P=this;let F=!1,N=null,G=null,D=null,W=null;this._outputColorSpace=ni;let Y=0,B=0,H=null,k=-1,et=null;const rt=new Be,gt=new Be;let Ot=null;const J=new zt(0);let ct=0,mt=e.width,Rt=e.height,_t=1,Gt=null,he=null;const yt=new Be(0,0,mt,Rt),jt=new Be(0,0,mt,Rt);let ne=!1;const Vt=new Xr,me=new Vo;let _e=!1,ze=!1;const re=new Le,Qe=new E,Zt=new Be,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Oe=!1;function Me(){return H===null?_t:1}let z=i;function je(A,O){return e.getContext(A,O)}let Ce,ae,vt,Ne,Bt,kt,C,S,X,lt,st,pt,xt,tt,it,dt,I,nt,Q,ft,L,V,j;try{const A={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Io}`),e.addEventListener("webglcontextlost",ot,!1),e.addEventListener("webglcontextrestored",wt,!1),e.addEventListener("webglcontextcreationerror",ut,!1),z===null){const O="webgl2";if(z=je(O,A),z===null)throw je(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ht()}catch(A){throw e.removeEventListener("webglcontextlost",ot,!1),e.removeEventListener("webglcontextrestored",wt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),Se("WebGLRenderer: "+A.message),A}function ht(){Ce=new I0(z),Ce.init(),L=new yg(z,Ce),ae=new S0(z,Ce,t,L),vt=new xg(z,Ce),ae.reversedDepthBuffer&&f&&vt.buffers.depth.setReversed(!0),G=z.createFramebuffer(),D=z.createFramebuffer(),W=z.createFramebuffer(),Ne=new F0(z),Bt=new sg,kt=new _g(z,Ce,vt,Bt,ae,L,Ne),C=new L0(P),S=new Od(z),V=new y0(z,S),X=new U0(z,S,Ne,V),lt=new B0(z,X,S,V,Ne),nt=new O0(z,ae,kt),it=new b0(Bt),st=new ng(P,C,Ce,ae,V,it),pt=new Tg(P,Bt),xt=new ag,tt=new dg(Ce),I=new _0(P,C,vt,lt,g,l),dt=new vg(P,lt,ae),j=new Eg(z,Ne,ae,vt),Q=new M0(z,Ce,Ne),ft=new N0(z,Ce,Ne),Ne.programs=st.programs,P.capabilities=ae,P.extensions=Ce,P.properties=Bt,P.renderLists=xt,P.shadowMap=dt,P.state=vt,P.info=Ne}x!==vi&&(U=new z0(x,e.width,e.height,o,n,r));const Z=new Ag(P,z);this.xr=Z,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const A=Ce.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Ce.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(A){A!==void 0&&(_t=A,this.setSize(mt,Rt,!1))},this.getSize=function(A){return A.set(mt,Rt)},this.setSize=function(A,O,$=!0){if(Z.isPresenting){Yt("WebGLRenderer: Can't change size while VR device is presenting.");return}mt=A,Rt=O,e.width=Math.floor(A*_t),e.height=Math.floor(O*_t),$===!0&&(e.style.width=A+"px",e.style.height=O+"px"),U!==null&&U.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(mt*_t,Rt*_t).floor()},this.setDrawingBufferSize=function(A,O,$){mt=A,Rt=O,_t=$,e.width=Math.floor(A*$),e.height=Math.floor(O*$),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(x===vi){Se("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){Yt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(rt)},this.getViewport=function(A){return A.copy(yt)},this.setViewport=function(A,O,$,q){A.isVector4?yt.set(A.x,A.y,A.z,A.w):yt.set(A,O,$,q),vt.viewport(rt.copy(yt).multiplyScalar(Me()).round())},this.getScissor=function(A){return A.copy(jt)},this.setScissor=function(A,O,$,q){A.isVector4?jt.set(A.x,A.y,A.z,A.w):jt.set(A,O,$,q),vt.scissor(gt.copy(jt).multiplyScalar(Me()).round())},this.getScissorTest=function(){return ne},this.setScissorTest=function(A){vt.setScissorTest(ne=A)},this.setOpaqueSort=function(A){Gt=A},this.setTransparentSort=function(A){he=A},this.getClearColor=function(A){return A.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,$=!0){let q=0;if(A){let K=!1;if(H!==null){const St=H.texture.format;K=p.has(St)}if(K){const St=H.texture.type,Lt=m.has(St),Mt=I.getClearColor(),Tt=I.getClearAlpha(),Nt=Mt.r,qt=Mt.g,oe=Mt.b;Lt?(y[0]=Nt,y[1]=qt,y[2]=oe,y[3]=Tt,z.clearBufferuiv(z.COLOR,0,y)):(b[0]=Nt,b[1]=qt,b[2]=oe,b[3]=Tt,z.clearBufferiv(z.COLOR,0,b))}else q|=z.COLOR_BUFFER_BIT}O&&(q|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(q|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&z.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),N=A},this.dispose=function(){e.removeEventListener("webglcontextlost",ot,!1),e.removeEventListener("webglcontextrestored",wt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),I.dispose(),xt.dispose(),tt.dispose(),kt.dispose(),Bt.dispose(),C.dispose(),lt.dispose(),X.dispose(),V.dispose(),j.dispose(),st.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",Ln),Z.removeEventListener("sessionend",zs),wi.stop()};function ot(A){A.preventDefault(),Vr("WebGLRenderer: Context Lost."),F=!0}function wt(){Vr("WebGLRenderer: Context Restored."),F=!1;const A=Ne.autoReset,O=dt.enabled,$=dt.autoUpdate,q=dt.needsUpdate,K=dt.type;ht(),Ne.autoReset=A,dt.enabled=O,dt.autoUpdate=$,dt.needsUpdate=q,dt.type=K}function ut(A){Se("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ht(A){const O=A.target;O.removeEventListener("dispose",Ht),ee(O)}function ee(A){Kt(A),Bt.remove(A)}function Kt(A){const O=Bt.get(A).programs;O!==void 0&&(O.forEach(function($){st.releaseProgram($)}),A.isShaderMaterial&&st.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,$,q,K,St){O===null&&(O=ye);const Lt=K.isMesh&&K.matrixWorld.determinantAffine()<0,Mt=fs(A,O,$,q,K);vt.setMaterial(q,Lt);let Tt=$.index,Nt=1;if(q.wireframe===!0){if(Tt=X.getWireframeAttribute($),Tt===void 0)return;Nt=2}const qt=$.drawRange,oe=$.attributes.position;let It=qt.start*Nt,le=(qt.start+qt.count)*Nt;St!==null&&(It=Math.max(It,St.start*Nt),le=Math.min(le,(St.start+St.count)*Nt)),Tt!==null?(It=Math.max(It,0),le=Math.min(le,Tt.count)):oe!=null&&(It=Math.max(It,0),le=Math.min(le,oe.count));const ge=le-It;if(ge<0||ge===1/0)return;V.setup(K,q,Mt,$,Tt);let Re,Ae=Q;if(Tt!==null&&(Re=S.get(Tt),Ae=ft,Ae.setIndex(Re)),K.isMesh)q.wireframe===!0?(vt.setLineWidth(q.wireframeLinewidth*Me()),Ae.setMode(z.LINES)):Ae.setMode(z.TRIANGLES);else if(K.isLine){let ue=q.linewidth;ue===void 0&&(ue=1),vt.setLineWidth(ue*Me()),K.isLineSegments?Ae.setMode(z.LINES):K.isLineLoop?Ae.setMode(z.LINE_LOOP):Ae.setMode(z.LINE_STRIP)}else K.isPoints?Ae.setMode(z.POINTS):K.isSprite&&Ae.setMode(z.TRIANGLES);if(K.isBatchedMesh)if(Ce.get("WEBGL_multi_draw"))Ae.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{const ue=K._multiDrawStarts,Ut=K._multiDrawCounts,be=K._multiDrawCount,ve=Tt?S.get(Tt).bytesPerElement:1,R=Bt.get(q).currentProgram.getUniforms();for(let at=0;at<be;at++)R.setValue(z,"_gl_DrawID",at),Ae.render(ue[at]/ve,Ut[at])}else if(K.isInstancedMesh)Ae.renderInstances(It,ge,K.count);else if($.isInstancedBufferGeometry){const ue=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ut=Math.min($.instanceCount,ue);Ae.renderInstances(It,ge,Ut)}else Ae.render(It,ge)};function Ye(A,O,$,q){N!==null&&A.isNodeMaterial&&N.setObject(q,A),_e===!0&&it.setState(A,$,!1),A.transparent===!0&&A.side===Wi&&A.forceSinglePass===!1?(A.side=hi,A.needsUpdate=!0,xn(A,O,q),A.side=fn,A.needsUpdate=!0,xn(A,O,q),A.side=Wi):xn(A,O,q)}this.compile=function(A,O,$=null){$===null&&($=A),N!==null&&N.renderStart(A,O,$),w=tt.get($),w.init(O),M.push(w),$.traverseVisible(function(K){K.isLight&&K.layers.test(O.layers)&&(w.pushLight(K),K.castShadow&&w.pushShadow(K))}),A!==$&&A.traverseVisible(function(K){K.isLight&&K.layers.test(O.layers)&&(w.pushLight(K),K.castShadow&&w.pushShadow(K))}),w.setupLights(),N!==null&&N.updateLights(w.state.lightsArray),ze=this.localClippingEnabled,_e=it.init(this.clippingPlanes,ze),_e===!0&&it.setGlobalState(this.clippingPlanes,O),N!==null&&dt.render(w.state.shadowsArray,$,O);const q=new Set;return A.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;const St=K.material;if(St)if(Array.isArray(St))for(let Lt=0;Lt<St.length;Lt++){const Mt=St[Lt];Ye(Mt,$,O,K),q.add(Mt)}else Ye(St,$,O,K),q.add(St)}),w=M.pop(),N!==null&&N.renderEnd(),q},this.compileAsync=function(A,O,$=null){const q=this.compile(A,O,$);return new Promise(K=>{function St(){if(q.forEach(function(Lt){const Tt=Bt.get(Lt).currentProgram;(Tt===void 0||Tt.isReady())&&q.delete(Lt)}),q.size===0){K(A);return}setTimeout(St,10)}Ce.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let oi=null;function vn(A){oi&&oi(A)}function Ln(){wi.stop()}function zs(){wi.start()}const wi=new uh;wi.setAnimationLoop(vn),typeof self<"u"&&wi.setContext(self),this.setAnimationLoop=function(A){oi=A,Z.setAnimationLoop(A),A===null?wi.stop():wi.start()},Z.addEventListener("sessionstart",Ln),Z.addEventListener("sessionend",zs),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){Se("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;N!==null&&N.renderStart(A,O);const $=Z.enabled===!0&&Z.isPresenting===!0,q=U!==null&&(H===null||$)&&U.begin(P,H);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(O),O=Z.getCamera()),A.isScene===!0&&A.onBeforeRender(P,A,O,H),w=tt.get(A,M.length),w.init(O),w.state.textureUnits=kt.getTextureUnits(),M.push(w),re.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?me.setFromArrayCamera(O):Vt.setFromProjectionMatrix(re,Ai,O.reversedDepth),ze=this.localClippingEnabled,_e=it.init(this.clippingPlanes,ze),T=xt.get(A,v.length),T.init(),v.push(T),this.info.render.frame++,Z.enabled===!0&&Z.isPresenting===!0){const Lt=P.xr.getDepthSensingMesh();Lt!==null&&us(Lt,O,-1/0,P.sortObjects)}us(A,O,0,P.sortObjects),T.finish(),N!==null&&N.updateLights(w.state.lightsArray),P.sortObjects===!0&&T.sort(Gt,he),Oe=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,Oe&&I.addToRenderList(T,A),this.info.autoReset===!0&&this.info.reset(),_e===!0&&it.beginShadows();const K=w.state.shadowsArray;if(dt.render(K,A,O),_e===!0&&it.endShadows(),(q&&U.hasRenderPass())===!1){const Lt=T.opaque,Mt=T.transmissive;if(w.setupLights(),O.isArrayCamera){const Tt=O.cameras;if(Mt.length>0)for(let Nt=0,qt=Tt.length;Nt<qt;Nt++){const oe=Tt[Nt];Ti(Lt,Mt,A,oe)}Oe&&I.render(A);for(let Nt=0,qt=Tt.length;Nt<qt;Nt++){const oe=Tt[Nt];Gs(T,A,oe,oe.viewport)}}else Mt.length>0&&Ti(Lt,Mt,A,O),Oe&&I.render(A),Gs(T,A,O)}H!==null&&B===0&&(kt.updateMultisampleRenderTarget(H),kt.updateRenderTargetMipmap(H)),q&&U.end(P),A.isScene===!0&&A.onAfterRender(P,A,O),V.resetDefaultState(),k=-1,et=null,M.pop(),M.length>0?(w=M[M.length-1],kt.setTextureUnits(w.state.textureUnits),_e===!0&&it.setGlobalState(P.clippingPlanes,w.state.camera)):w=null,v.pop(),v.length>0?T=v[v.length-1]:T=null,N!==null&&N.renderEnd()};function us(A,O,$,q){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)$=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)w.pushLight(A),A.castShadow&&w.pushShadow(A);else if(A.isSprite){const Lt=O.isArrayCamera?me:Vt;if(!A.frustumCulled||A.intersectsFrustum(Lt)){q&&Zt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(re);const Mt=lt.update(A),Tt=A.material;Tt.visible&&T.push(A,Mt,Tt,$,Zt.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){const Lt=O.isArrayCamera?me:Vt;if(!A.frustumCulled||A.intersectsFrustum(Lt)){const Mt=lt.update(A),Tt=A.material;if(q&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Zt.copy(A.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),Zt.copy(Mt.boundingSphere.center)),Zt.applyMatrix4(A.matrixWorld).applyMatrix4(re)),Array.isArray(Tt)){const Nt=Mt.groups;for(let qt=0,oe=Nt.length;qt<oe;qt++){const It=Nt[qt],le=Tt[It.materialIndex];le&&le.visible&&T.push(A,Mt,le,$,Zt.z,It,O)}}else Tt.visible&&T.push(A,Mt,Tt,$,Zt.z,null,O)}}}const St=A.children;for(let Lt=0,Mt=St.length;Lt<Mt;Lt++)us(St[Lt],O,$,q)}function Gs(A,O,$,q){const{opaque:K,transmissive:St,transparent:Lt}=A;w.setupLightsView($),_e===!0&&it.setGlobalState(P.clippingPlanes,$),q&&vt.viewport(rt.copy(q)),K.length>0&&In(K,O,$),St.length>0&&In(St,O,$),Lt.length>0&&In(Lt,O,$),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function Ti(A,O,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[q.id]===void 0){const It=Ce.has("EXT_color_buffer_half_float")||Ce.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[q.id]=new Li(1,1,{generateMipmaps:!0,type:It?Ui:vi,minFilter:cn,samples:Math.max(4,ae.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xe.workingColorSpace})}const St=w.state.transmissionRenderTarget[q.id],Lt=q.viewport||rt;St.setSize(Lt.z*P.transmissionResolutionScale,Lt.w*P.transmissionResolutionScale);const Mt=P.getRenderTarget(),Tt=P.getActiveCubeFace(),Nt=P.getActiveMipmapLevel();P.setRenderTarget(St),P.getClearColor(J),ct=P.getClearAlpha(),ct<1&&P.setClearColor(16777215,.5),P.clear(),Oe&&I.render($);const qt=P.toneMapping;P.toneMapping=Yi;const oe=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),w.setupLightsView(q),_e===!0&&it.setGlobalState(P.clippingPlanes,q),In(A,$,q),kt.updateMultisampleRenderTarget(St),kt.updateRenderTargetMipmap(St),Ce.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let le=0,ge=O.length;le<ge;le++){const Re=O[le],{object:Ae,geometry:ue,material:Ut,group:be}=Re;if(Ut.side===Wi&&Ae.layers.test(q.layers)){const ve=Ut.side;Ut.side=hi,Ut.needsUpdate=!0,Hs(Ae,$,q,ue,Ut,be),Ut.side=ve,Ut.needsUpdate=!0,It=!0}}It===!0&&(kt.updateMultisampleRenderTarget(St),kt.updateRenderTargetMipmap(St))}P.setRenderTarget(Mt,Tt,Nt),P.setClearColor(J,ct),oe!==void 0&&(q.viewport=oe),P.toneMapping=qt}function In(A,O,$){const q=O.isScene===!0?O.overrideMaterial:null;for(let K=0,St=A.length;K<St;K++){const Lt=A[K],{object:Mt,geometry:Tt,group:Nt}=Lt;let qt=Lt.material;qt.allowOverride===!0&&q!==null&&(qt=q),Mt.layers.test($.layers)&&Hs(Mt,O,$,Tt,qt,Nt)}}function Hs(A,O,$,q,K,St){N!==null&&K.isNodeMaterial&&N.setObject(A,K),A.onBeforeRender(P,O,$,q,K,St),A.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),K.onBeforeRender(P,O,$,q,A,St),K.transparent===!0&&K.side===Wi&&K.forceSinglePass===!1?(K.side=hi,K.needsUpdate=!0,P.renderBufferDirect($,O,q,K,A,St),K.side=fn,K.needsUpdate=!0,P.renderBufferDirect($,O,q,K,A,St),K.side=Wi):P.renderBufferDirect($,O,q,K,A,St),A.onAfterRender(P,O,$,q,K,St)}function Vs(A){let O=0;for(const $ of A)$.texture!==null&&O++;return O}function xn(A,O,$){O.isScene!==!0&&(O=ye);const q=Bt.get(A),K=w.state.lights,St=w.state.shadowsArray,Lt=K.state.version,Mt=st.getParameters(A,K.state,St,O,$,w.state.lightProbeGridArray),Tt=st.getProgramCacheKey(Mt);let Nt=q.programs;q.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,q.fog=O.fog;const qt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;q.envMap=C.get(A.envMap||q.environment,qt),q.envMapRotation=q.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Nt===void 0&&(A.addEventListener("dispose",Ht),Nt=new Map,q.programs=Nt,q.programVariants=new Map);let oe=Nt.get(Tt);if(oe!==void 0){if(q.currentProgram===oe&&q.lightsStateVersion===Lt)return _n(A,Mt),oe}else Mt.uniforms=st.getUniforms(A),N!==null&&A.isNodeMaterial&&N.build(A,$,Mt),A.onBeforeCompile(Mt,P),oe=st.acquireProgram(Mt,Tt),Nt.set(Tt,oe),q.uniforms=Mt.uniforms;const It=q.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(It.clippingPlanes=it.uniform),_n(A,Mt),q.needsLights=Xs(A),q.lightsStateVersion=Lt,q.needsLights&&(It.ambientLightColor.value=K.state.ambient,It.lightProbe.value=K.state.probe,It.sunLights.value=K.state.sun,It.sunLightShadows.value=K.state.sunShadow,It.directionalLights.value=K.state.directional,It.directionalLightShadows.value=K.state.directionalShadow,It.spotLights.value=K.state.spot,It.spotLightShadows.value=K.state.spotShadow,It.rectAreaLights.value=K.state.rectArea,It.ltc_1.value=K.state.rectAreaLTC1,It.ltc_2.value=K.state.rectAreaLTC2,It.pointLights.value=K.state.point,It.pointLightShadows.value=K.state.pointShadow,It.hemisphereLights.value=K.state.hemi,It.sunShadowMatrix.value=K.state.sunShadowMatrix,It.sunShadowCascade.value=K.state.sunShadowCascade,It.directionalShadowMatrix.value=K.state.directionalShadowMatrix,It.spotLightMatrix.value=K.state.spotLightMatrix,It.spotLightMap.value=K.state.spotLightMap,It.pointShadowMatrix.value=K.state.pointShadowMatrix),q.numLightProbeGrids=Vs(w.state.lightProbeGridArray),q.currentProgram=oe,q.uniformsList=null,oe}function ds(A,O,$,q,K){const St=Bt.get(A),Lt=St.currentProgram.id+","+q+","+K;let Mt=St.programVariants.get(Lt);return Mt===void 0?(Mt=xn(A,O,$),St.programVariants.set(Lt,Mt)):(St.currentProgram=Mt,St.uniformsList=null,St.outputColorSpace=q,St.toneMapping=K),Mt}function Ji(A){if(A.uniformsList===null){const O=A.currentProgram.getUniforms();A.uniformsList=Ur.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function _n(A,O){const $=Bt.get(A);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.batchingColor=O.batchingColor,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.instancingMorph=O.instancingMorph,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function fs(A,O,$,q,K){O.isScene!==!0&&(O=ye),kt.resetTextureUnits();const St=O.fog,Lt=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?O.environment:null,Mt=H===null?P.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:xe.workingColorSpace,Tt=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Nt=C.get(q.envMap||Lt,Tt),qt=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,oe=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),It=!!$.morphAttributes.position,le=!!$.morphAttributes.normal,ge=!!$.morphAttributes.color;let Re=Yi;q.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(Re=P.toneMapping);const Ae=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,ue=Ae!==void 0?Ae.length:0,Ut=Bt.get(q),be=w.state.lights;if(_e===!0&&(ze===!0||A!==et)){const ce=A===et&&q.id===k;it.setState(q,A,ce)}let ve=!1,R=!1;q.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==be.state.version||K.isBatchedMesh&&Ut.batching===!1||!K.isBatchedMesh&&Ut.batching===!0||K.isBatchedMesh&&Ut.batchingColor===!0&&K._colorsTexture===null||K.isBatchedMesh&&Ut.batchingColor===!1&&K._colorsTexture!==null||K.isInstancedMesh&&Ut.instancing===!1||!K.isInstancedMesh&&Ut.instancing===!0||K.isSkinnedMesh&&Ut.skinning===!1||!K.isSkinnedMesh&&Ut.skinning===!0||K.isInstancedMesh&&Ut.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Ut.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Ut.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Ut.instancingMorph===!1&&K.morphTexture!==null||Ut.envMap!==Nt||q.fog===!0&&Ut.fog!==St||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==it.numPlanes||Ut.numIntersection!==it.numIntersection)||Ut.vertexAlphas!==qt||Ut.vertexTangents!==oe||Ut.morphTargets!==It||Ut.morphNormals!==le||Ut.morphColors!==ge||Ut.morphTargetsCount!==ue||Ut.numLightProbeGrids!==Vs(w.state.lightProbeGridArray)?ve=!0:(Ut.outputColorSpace!==Mt||Ut.toneMapping!==Re)&&(R=!0):(ve=!0,Ut.__version=q.version);let at=Ut.currentProgram;(ve===!0||R===!0)&&(at=R===!0?ds(q,O,K,Mt,Re):xn(q,O,K),N&&q.isNodeMaterial&&N.onUpdateProgram(q,at,Ut));let Et=!1,Xt=!1,te=!1;const Dt=at.getUniforms(),ie=Ut.uniforms;if(vt.useProgram(at.program)&&(Et=!0,Xt=!0,te=!0),q.id!==k&&(k=q.id,Xt=!0),Et||et!==A){vt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Dt.setValue(z,"projectionMatrix",A.projectionMatrix),Dt.setValue(z,"viewMatrix",A.matrixWorldInverse);const Te=Dt.map.cameraPosition;Te!==void 0&&Te.setValue(z,Qe.setFromMatrixPosition(A.matrixWorld)),ae.logarithmicDepthBuffer&&Dt.setValue(z,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Dt.setValue(z,"isOrthographic",A.isOrthographicCamera===!0),et!==A&&(et=A,Xt=!0,te=!0)}if(Ut.needsLights&&(be.state.sunShadowMap.length>0&&Dt.setValue(z,"sunShadowMap",be.state.sunShadowMap,kt),be.state.directionalShadowMap.length>0&&Dt.setValue(z,"directionalShadowMap",be.state.directionalShadowMap,kt),be.state.spotShadowMap.length>0&&Dt.setValue(z,"spotShadowMap",be.state.spotShadowMap,kt),be.state.pointShadowMap.length>0&&Dt.setValue(z,"pointShadowMap",be.state.pointShadowMap,kt)),K.isSkinnedMesh){Dt.setOptional(z,K,"bindMatrix"),Dt.setOptional(z,K,"bindMatrixInverse");const ce=K.skeleton;ce&&(ce.boneTexture===null&&ce.computeBoneTexture(),Dt.setValue(z,"boneTexture",ce.boneTexture,kt))}K.isBatchedMesh&&(Dt.setOptional(z,K,"batchingTexture"),Dt.setValue(z,"batchingTexture",K._matricesTexture,kt),Dt.setOptional(z,K,"batchingIdTexture"),Dt.setValue(z,"batchingIdTexture",K._indirectTexture,kt),Dt.setOptional(z,K,"batchingColorTexture"),K._colorsTexture!==null&&Dt.setValue(z,"batchingColorTexture",K._colorsTexture,kt));const Ie=$.morphAttributes;if((Ie.position!==void 0||Ie.normal!==void 0||Ie.color!==void 0)&&nt.update(K,$,at),(Xt||Ut.receiveShadow!==K.receiveShadow)&&(Ut.receiveShadow=K.receiveShadow,Dt.setValue(z,"receiveShadow",K.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&O.environment!==null&&(ie.envMapIntensity.value=O.environmentIntensity),ie.dfgLUT!==void 0&&(ie.dfgLUT.value=Rg()),Xt){if(Dt.setValue(z,"toneMappingExposure",P.toneMappingExposure),Ut.needsLights&&Ws(ie,te),St&&q.fog===!0&&pt.refreshFogUniforms(ie,St),pt.refreshMaterialUniforms(ie,q,_t,Rt,w.state.transmissionRenderTarget[A.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){const ce=_;let Te=0;for(const He of w.state.lightProbeGridArray)He.texture!==null&&(ce.textures[Te]=He.texture,ce.min[Te]=He.boundingBox.min,ce.max[Te]=He.boundingBox.max,ce.resolution[Te]=He.resolution,Te++);for(const He in ce)ce[He].length=Te;ie.probesSH.value=ce.textures,ie.probesMin.value=ce.min,ie.probesMax.value=ce.max,ie.probesResolution.value=ce.resolution}Ur.upload(z,Ji(Ut),ie,kt)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Ur.upload(z,Ji(Ut),ie,kt),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Dt.setValue(z,"center",K.center),Dt.setValue(z,"modelViewMatrix",K.modelViewMatrix),Dt.setValue(z,"normalMatrix",K.normalMatrix),Dt.setValue(z,"modelMatrix",K.matrixWorld),q.uniformsGroups!==void 0){const ce=q.uniformsGroups;for(let Te=0,He=ce.length;Te<He;Te++){const pe=ce[Te];j.update(pe,at),j.bind(pe,at)}}return at}function Ws(A,O){A.ambientLightColor.needsUpdate=O,A.lightProbe.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function Xs(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(A,O,$){const q=Bt.get(A);q.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),Bt.get(A.texture).__webglTexture=O,Bt.get(A.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:$,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){const $=Bt.get(A);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,$=0){H=A,Y=O,B=$;let q=null,K=!1,St=!1;if(A){const Mt=Bt.get(A);if(Mt.__useDefaultFramebuffer!==void 0){vt.bindFramebuffer(z.FRAMEBUFFER,Mt.__webglFramebuffer),rt.copy(A.viewport),gt.copy(A.scissor),Ot=A.scissorTest,vt.viewport(rt),vt.scissor(gt),vt.setScissorTest(Ot),k=-1;return}else if(Mt.__webglFramebuffer===void 0)kt.setupRenderTarget(A);else if(Mt.__hasExternalTextures)kt.rebindTextures(A,Bt.get(A.texture).__webglTexture,Bt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const qt=A.depthTexture;if(Mt.__boundDepthTexture!==qt){if(qt!==null&&Bt.has(qt)&&(A.width!==qt.image.width||A.height!==qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");kt.setupDepthRenderbuffer(A)}}const Tt=A.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(St=!0);const Nt=Bt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Nt[O])?q=Nt[O][$]:q=Nt[O],K=!0):A.samples>0&&kt.useMultisampledRTT(A)===!1?q=Bt.get(A).__webglMultisampledFramebuffer:Array.isArray(Nt)?q=Nt[$]:q=Nt,rt.copy(A.viewport),gt.copy(A.scissor),Ot=A.scissorTest}else rt.copy(yt).multiplyScalar(_t).floor(),gt.copy(jt).multiplyScalar(_t).floor(),Ot=ne;if($!==0&&(q=G),vt.bindFramebuffer(z.FRAMEBUFFER,q)&&vt.drawBuffers(A,q),vt.viewport(rt),vt.scissor(gt),vt.setScissorTest(Ot),K){const Mt=Bt.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,Mt.__webglTexture,$)}else if(St){const Mt=O;for(let Tt=0;Tt<A.textures.length;Tt++){const Nt=Bt.get(A.textures[Tt]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Tt,Nt.__webglTexture,$,Mt)}}else if(A!==null&&$!==0){const Mt=Bt.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Mt.__webglTexture,$)}k=-1};function Ys(A){const O=Bt.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=ae.textureFormatReadable(A.format),O.__typeReadable=ae.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,$,q,K,St,Lt,Mt=0){if(!(A&&A.isWebGLRenderTarget)){Se("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=Bt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt],Array.isArray(Tt)&&(Tt=Tt[0])),Tt){vt.bindFramebuffer(z.FRAMEBUFFER,Tt);try{const Nt=A.textures[Mt],qt=Nt.format,oe=Nt.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Mt);const It=Ys(Nt);if(It.__formatReadable===!1){Se("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(It.__typeReadable===!1){Se("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-q&&$>=0&&$<=A.height-K&&z.readPixels(O,$,q,K,L.convert(qt),L.convert(oe),St)}finally{const Nt=H!==null?Bt.get(H).__webglFramebuffer:null;vt.bindFramebuffer(z.FRAMEBUFFER,Nt)}}},this.readRenderTargetPixelsAsync=async function(A,O,$,q,K,St,Lt,Mt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=Bt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt],Array.isArray(Tt)&&(Tt=Tt[0])),Tt)if(O>=0&&O<=A.width-q&&$>=0&&$<=A.height-K){vt.bindFramebuffer(z.FRAMEBUFFER,Tt);const Nt=A.textures[Mt],qt=Nt.format,oe=Nt.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Mt);const It=Ys(Nt);if(It.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(It.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const le=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,le),z.bufferData(z.PIXEL_PACK_BUFFER,St.byteLength,z.STREAM_READ),z.readPixels(O,$,q,K,L.convert(qt),L.convert(oe),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);const ge=H!==null?Bt.get(H).__webglFramebuffer:null;vt.bindFramebuffer(z.FRAMEBUFFER,ge);const Re=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Su(z,Re,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,le),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,St),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(le),z.deleteSync(Re),St}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,$=0){const q=Math.pow(2,-$),K=Math.floor(A.image.width*q),St=Math.floor(A.image.height*q),Lt=O!==null?O.x:0,Mt=O!==null?O.y:0;kt.setTexture2D(A,0),z.copyTexSubImage2D(z.TEXTURE_2D,$,0,0,Lt,Mt,K,St),vt.unbindTexture()},this.copyTextureToTexture=function(A,O,$=null,q=null,K=0,St=0){let Lt,Mt,Tt,Nt,qt,oe,It,le,ge;const Re=A.isCompressedTexture?A.mipmaps[St]:A.image;if($!==null)Lt=$.max.x-$.min.x,Mt=$.max.y-$.min.y,Tt=$.isBox3?$.max.z-$.min.z:1,Nt=$.min.x,qt=$.min.y,oe=$.isBox3?$.min.z:0;else{const Dt=Math.pow(2,-K);Lt=Math.floor(Re.width*Dt),Mt=Math.floor(Re.height*Dt),A.isDataArrayTexture?Tt=Re.depth:A.isData3DTexture?Tt=Math.floor(Re.depth*Dt):Tt=1,Nt=0,qt=0,oe=0}q!==null?(It=q.x,le=q.y,ge=q.z):(It=0,le=0,ge=0);const Ae=L.convert(O.format),ue=L.convert(O.type);let Ut;O.isData3DTexture?(kt.setTexture3D(O,0),Ut=z.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(kt.setTexture2DArray(O,0),Ut=z.TEXTURE_2D_ARRAY):(kt.setTexture2D(O,0),Ut=z.TEXTURE_2D),vt.activeTexture(z.TEXTURE0),vt.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,O.flipY),vt.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),vt.pixelStorei(z.UNPACK_ALIGNMENT,O.unpackAlignment);const be=vt.getParameter(z.UNPACK_ROW_LENGTH),ve=vt.getParameter(z.UNPACK_IMAGE_HEIGHT),R=vt.getParameter(z.UNPACK_SKIP_PIXELS),at=vt.getParameter(z.UNPACK_SKIP_ROWS),Et=vt.getParameter(z.UNPACK_SKIP_IMAGES);vt.pixelStorei(z.UNPACK_ROW_LENGTH,Re.width),vt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Re.height),vt.pixelStorei(z.UNPACK_SKIP_PIXELS,Nt),vt.pixelStorei(z.UNPACK_SKIP_ROWS,qt),vt.pixelStorei(z.UNPACK_SKIP_IMAGES,oe);const Xt=A.isDataArrayTexture||A.isData3DTexture,te=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){const Dt=Bt.get(A),ie=Bt.get(O),Ie=Bt.get(Dt.__renderTarget),ce=Bt.get(ie.__renderTarget);vt.bindFramebuffer(z.READ_FRAMEBUFFER,Ie.__webglFramebuffer),vt.bindFramebuffer(z.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let Te=0;Te<Tt;Te++)Xt&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Bt.get(A).__webglTexture,K,oe+Te),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Bt.get(O).__webglTexture,St,ge+Te)),z.blitFramebuffer(Nt,qt,Nt+Lt,qt+Mt,It,le,It+Lt,le+Mt,z.DEPTH_BUFFER_BIT,z.NEAREST);vt.bindFramebuffer(z.READ_FRAMEBUFFER,null),vt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(K!==0||A.isRenderTargetTexture||Bt.has(A)){const Dt=Bt.get(A),ie=Bt.get(O);vt.bindFramebuffer(z.READ_FRAMEBUFFER,D),vt.bindFramebuffer(z.DRAW_FRAMEBUFFER,W);for(let Ie=0;Ie<Tt;Ie++)Xt?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Dt.__webglTexture,K,oe+Ie):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Dt.__webglTexture,K),te?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ie.__webglTexture,St,ge+Ie):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ie.__webglTexture,St),K!==0?z.blitFramebuffer(Nt,qt,Nt+Lt,qt+Mt,It,le,It+Lt,le+Mt,z.COLOR_BUFFER_BIT,z.NEAREST):te?z.copyTexSubImage3D(Ut,St,It,le,ge+Ie,Nt,qt,Lt,Mt):z.copyTexSubImage2D(Ut,St,It,le,Nt,qt,Lt,Mt);vt.bindFramebuffer(z.READ_FRAMEBUFFER,null),vt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else te?A.isDataTexture||A.isData3DTexture?z.texSubImage3D(Ut,St,It,le,ge,Lt,Mt,Tt,Ae,ue,Re.data):O.isCompressedArrayTexture?z.compressedTexSubImage3D(Ut,St,It,le,ge,Lt,Mt,Tt,Ae,Re.data):z.texSubImage3D(Ut,St,It,le,ge,Lt,Mt,Tt,Ae,ue,Re):A.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,St,It,le,Lt,Mt,Ae,ue,Re.data):A.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,St,It,le,Re.width,Re.height,Ae,Re.data):z.texSubImage2D(z.TEXTURE_2D,St,It,le,Lt,Mt,Ae,ue,Re);vt.pixelStorei(z.UNPACK_ROW_LENGTH,be),vt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,ve),vt.pixelStorei(z.UNPACK_SKIP_PIXELS,R),vt.pixelStorei(z.UNPACK_SKIP_ROWS,at),vt.pixelStorei(z.UNPACK_SKIP_IMAGES,Et),St===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&z.generateMipmap(Ut),vt.unbindTexture()},this.initRenderTarget=function(A){Bt.get(A).__webglFramebuffer===void 0&&kt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?kt.setTextureCube(A,0):A.isData3DTexture?kt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?kt.setTexture2DArray(A,0):kt.setTexture2D(A,0),vt.unbindTexture()},this.resetState=function(){Y=0,B=0,H=null,vt.reset(),V.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=xe._getDrawingBufferColorSpace(t),e.unpackColorSpace=xe._getUnpackColorSpace()}}function Dg(s,t,e){return Math.max(t,Math.min(e,s))}function Do(s){const t=(s?.faceShape||"round").toLowerCase(),e=t==="square"||t==="wide"||t==="fox"||t==="oval"?t:"round",i=(s?.earShape||"cat").toLowerCase(),n=i==="round"||i==="tall"||i==="small"||i==="wide"||i==="folded"||i==="floppy"||i==="erect"?i:"cat",r=(s?.pupilShape||"oval").toLowerCase(),a=r==="round"||r==="slit"||r==="dot"||r==="star"?r:"oval",o=(s?.noseShape||"cat").toLowerCase(),l=o==="round"||o==="wide"||o==="small"||o==="none"?o:"cat",c=(s?.mouthShape||"w").toLowerCase(),h=c==="smile"||c==="flat"||c==="open"||c==="blep"||c==="none"?c:"w",u=(s?.eyebrowStyle||"none").toLowerCase(),f=u==="soft"||u==="thick"||u==="angry"||u==="worried"?u:"none",d=(p,m,y,b)=>typeof p=="number"&&Number.isFinite(p)?Dg(p,m,y):b,g=e==="square"?1.14:e==="wide"?1.12:e==="fox"?.98:e==="oval"?.93:1,x=e==="square"?.88:e==="wide"?.36:0;return{faceShape:e,headWidth:d(s?.headWidth,.78,1.32,g),jawSquareness:d(s?.jawSquareness,0,1,x),earShape:n,earScale:d(s?.earScale,.55,1.55,1),earSpacing:d(s?.earSpacing,.7,1.35,1),earTilt:d(s?.earTilt,-.45,.65,0),eyeSquint:d(s?.eyeSquint,0,.75,0),eyeScale:d(s?.eyeScale,.55,1.45,1),eyeAspect:d(s?.eyeAspect,.6,1.4,1),eyeSpacing:d(s?.eyeSpacing,.72,1.35,1),eyeOffsetY:d(s?.eyeOffsetY,-1,1,0),eyeTilt:d(s?.eyeTilt,-.5,.5,0),pupilShape:a,pupilScale:d(s?.pupilScale,.4,1.45,1),noseShape:l,noseScale:d(s?.noseScale,.5,1.8,1),noseOffsetY:d(s?.noseOffsetY,-1,1,0),mouthShape:h,mouthScale:d(s?.mouthScale,.55,1.7,1),mouthOffsetY:d(s?.mouthOffsetY,-1,1,0),whiskerLength:d(s?.whiskerLength,0,1.6,1),eyebrowStyle:f,blushAlways:!!s?.blushAlways,blushScale:d(s?.blushScale,.5,1.6,1),bodyChubbiness:d(s?.bodyChubbiness,.8,1.25,1)}}function Lg(s){const t=s.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!t)return .5;let e=t[1];e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const i=parseInt(e.slice(0,2),16)/255,n=parseInt(e.slice(2,4),16)/255,r=parseInt(e.slice(4,6),16)/255;return .299*i+.587*n+.114*r}function oc(s){return Lg(s)>.48}function Ig(s){const t=s.furColor||"#f2a452",e=!oc(t),i=s.pattern||"solid",n=e?null:"#524840",r=s.outlineColor!==void 0?s.outlineColor||null:n,a=s.pawColor||(i==="tuxedo"?"#faf9f5":t),o=s.armColor||t,l=oc(a);return{id:s.id,name:s.name||s.id,isDarkBase:e,furColor:t,furSecondaryColor:s.furSecondaryColor||t,outlineColor:r,legLineColor:s.legLineColor||(e?"rgba(214, 218, 224, 0.62)":"rgba(82, 72, 64, 0.62)"),pattern:i,maskColor:s.maskColor||(i==="siamese"?"#4a382c":i==="bicolor"?"#9e8e7f":null),foreheadBridgeColor:s.foreheadBridgeColor||null,flankColor:s.flankColor||null,bellyBibColor:s.bellyBibColor||(i==="tuxedo"?"#faf9f5":null),stripeColor:s.stripeColor||(i==="tabby"?"#9e5318":null),calicoPatchColor:s.calicoPatchColor||(i==="calico"?"#3a3533":null),earOuterColor:s.earOuterColor||s.maskColor||t,earTipColor:s.earTipColor||null,earInnerColor:s.earInnerColor||(e?null:"#efc4c8"),earTuftColor:s.earTuftColor||null,tailColor:s.tailColor||s.earOuterColor||s.maskColor||t,tailTipColor:s.tailTipColor||s.earTipColor||s.tailColor||t,tailFluffy:!!s.tailFluffy,tailStripes:!!(s.tailStripes||i==="tabby"),eyeColorTop:s.eyeColorTop||"#5a94d6",eyeColorBottom:s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",rightEyeColorTop:s.rightEyeColorTop||s.eyeColorTop||"#5a94d6",rightEyeColorBottom:s.rightEyeColorBottom||s.rightEyeColorTop||s.eyeColorBottom||s.eyeColorTop||"#a3d2f2",pupilColor:s.pupilColor||"#10141e",eyeCatchlight:s.eyeCatchlight??!e,eyeRimColor:s.eyeRimColor||(e?null:"rgba(42, 46, 58, 0.78)"),squintColor:s.squintColor||(e?s.eyeColorTop||"#d4f044":"#2c2928"),squintGlowColor:s.squintGlowColor||null,noseColor:s.noseColor!==void 0?s.noseColor||null:e?null:"#ee8e9e",mouthColor:s.mouthColor||(e?null:"rgba(72, 68, 76, 0.78)"),blushColor:s.blushColor||(e?null:"#f492a6"),whiskerColor:s.whiskerColor||(e?"rgba(210, 214, 220, 0.56)":"rgba(84, 76, 70, 0.56)"),eyebrowColor:s.eyebrowColor||(e?"#e8e2d4":r||"#4a3d35"),armColor:o,pawColor:a,pawOutlineColor:s.pawOutlineColor!==void 0?s.pawOutlineColor||null:l?r||"#524840":null,armCreaseColor:s.armCreaseColor!==void 0?s.armCreaseColor||null:l?null:"rgba(216, 218, 222, 0.62)",accentColor:s.accentColor||"#d2f244",accentSideColor:s.accentSideColor||"#8cb014",contour:Do(s),spots:Array.isArray(s.spots)?s.spots:[]}}const Ug={black:{id:"black",name:"小黑猫",emoji:"🐈‍⬛",furColor:"#141314",eyeColorTop:"#d4f044",eyeColorBottom:"#a8c92c",accentColor:"#d2f244",accentSideColor:"#8cb014"},white:{id:"white",name:"白猫",emoji:"🐱",furColor:"#f6f3ea",furSecondaryColor:"#ffffff",earInnerColor:"#f3c9cc",eyeColorTop:"#4c8fd0",eyeColorBottom:"#a8d8f0",noseColor:"#e79aa2",mouthColor:"#b9777e",tailFluffy:!0},tabby:{id:"tabby",name:"狸花猫",emoji:"🐈",furColor:"#9a8562",pattern:"tabby",stripeColor:"#3b3228",bellyBibColor:"#eee2c9",maskColor:"#8a7452",eyeColorTop:"#a8c94a",eyeColorBottom:"#d6e88a",noseColor:"#c98d86",tailStripes:!0,tailFluffy:!0},golden:{id:"golden",name:"金渐层",emoji:"🐱",furColor:"#e7c78d",furSecondaryColor:"#f7e7c6",pattern:"tabby",stripeColor:"#c9a35f",bellyBibColor:"#f8efdc",earTipColor:"#8a6a3a",tailTipColor:"#7a5c30",eyeColorTop:"#7ba843",eyeColorBottom:"#c8e08a",noseColor:"#c58f7c",tailStripes:!0,tailFluffy:!0},calico:{id:"calico",name:"三花猫",emoji:"🐱",furColor:"#f5f0e6",pattern:"calico",calicoPatchColor:"#3a3533",maskColor:"#c8793f",bellyBibColor:"#fffaf0",eyeColorTop:"#c9a13b",eyeColorBottom:"#e8cf82",noseColor:"#e0a0a0",tailFluffy:!0}},Ng="tabby",lc={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,muzzle:.9,tongue:!0,browMask:0},Fg={pomeranian:{id:"pomeranian",name:"博美",emoji:"🐶",furColor:"#e8a752",furSecondaryColor:"#f6d49a",bellyBibColor:"#fbeccd",earInnerColor:"#e5b9a4",earTipColor:"#d99a4e",noseColor:"#2a2320",mouthColor:"#8c5f46",eyeColorTop:"#7b4a1e",eyeColorBottom:"#e2b478",pupilColor:"#1d1412",faceShape:"round",earShape:"erect",earScale:.84,earSpacing:.94,earTilt:.2,pupilShape:"round",pupilScale:.95,eyeScale:.98,eyeAspect:.98,eyeSpacing:.98,noseShape:"round",noseScale:1,noseOffsetY:-.18,mouthShape:"smile",mouthScale:1.05,whiskerLength:.14,eyebrowStyle:"none",tailFluffy:!0,dog:{...lc,legLength:.82,bodyLength:.94,bodyHeight:1}},husky:{id:"husky",name:"二哈",emoji:"🐕",furColor:"#3c4147",furSecondaryColor:"#eef2f6",bellyBibColor:"#f7fafc",maskColor:"#f2f5f8",earOuterColor:"#2b2f34",tailColor:"#3c4147",earInnerColor:"#c9b6b3",earTipColor:"#2b2f34",noseColor:"#1f1c1c",mouthColor:"#6f4a4a",eyeColorTop:"#5aa4d6",eyeColorBottom:"#a9d8ef",pupilColor:"#14171a",pattern:"solid",faceShape:"wide",earShape:"erect",earScale:.78,earSpacing:1.04,earTilt:.14,pupilShape:"round",pupilScale:1.1,eyeScale:.94,noseShape:"wide",noseScale:.96,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.06,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{...lc,tailStyle:"plume",legLength:1.02,bodyLength:1.02,bodyHeight:1,mane:.55,muzzle:1.05,tongue:!1,browMask:1}},golden:{id:"golden",name:"金毛",emoji:"🦮",furColor:"#e0a458",furSecondaryColor:"#f3cf95",bellyBibColor:"#f8e4bf",maskColor:"#eab97a",earInnerColor:"#dfb08c",earTipColor:"#c9903f",noseColor:"#2b2320",mouthColor:"#8a5c40",eyeColorTop:"#4d3419",eyeColorBottom:"#8f6534",pupilColor:"#1d1612",faceShape:"oval",earShape:"floppy",earScale:.82,earSpacing:1,earTilt:0,pupilShape:"round",pupilScale:1.05,eyeScale:.95,noseShape:"round",noseScale:.94,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1.08,whiskerLength:.12,eyebrowStyle:"none",tailFluffy:!0,dog:{earStyle:"drop",earScale:.82,tailStyle:"plume",tailFluff:1,legLength:1,bodyLength:1.06,bodyHeight:1,mane:.5,muzzle:1.15,tongue:!1,browMask:.35}},german:{id:"german",name:"德牧",emoji:"🐕‍🦺",furColor:"#3a2f28",furSecondaryColor:"#c98a3e",bellyBibColor:"#d9a25d",maskColor:"#d19a4d",earOuterColor:"#3a2f28",tailColor:"#3a2f28",earInnerColor:"#c9a084",earTipColor:"#2a211b",noseColor:"#1c1815",mouthColor:"#7a5233",eyeColorTop:"#8a5f2a",eyeColorBottom:"#d2ad6f",pupilColor:"#161110",pattern:"bicolor",faceShape:"square",earShape:"erect",earScale:.8,earSpacing:1,earTilt:.08,pupilShape:"round",pupilScale:1,eyeScale:.92,noseShape:"wide",noseScale:1,noseOffsetY:-.14,mouthShape:"flat",mouthScale:1.1,whiskerLength:.1,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:1.02,tailStyle:"plume",tailFluff:.7,legLength:1.16,bodyLength:1.1,bodyHeight:1,mane:.35,muzzle:1.25,tongue:!1,browMask:.7}},tugou:{id:"tugou",name:"中华田园犬",emoji:"🐕",furColor:"#d9a253",furSecondaryColor:"#f2e3c6",bellyBibColor:"#fbf0da",earInnerColor:"#dcae95",earTipColor:"#c08a3e",noseColor:"#2a2320",mouthColor:"#8a5c40",eyeColorTop:"#4a3520",eyeColorBottom:"#8a6636",pupilColor:"#1d1612",faceShape:"oval",earShape:"erect",earScale:.9,earSpacing:1,earTilt:.18,pupilShape:"round",pupilScale:1.08,eyeScale:.96,noseShape:"round",noseScale:.9,noseOffsetY:-.16,mouthShape:"smile",mouthScale:1,whiskerLength:.12,eyebrowStyle:"thick",tailFluffy:!0,dog:{earStyle:"erect",earScale:.88,tailStyle:"curl",tailFluff:.85,legLength:1,bodyLength:1,bodyHeight:.98,mane:.45,muzzle:1.1,tongue:!1,browMask:.9}}},Og="pomeranian",Zr="synth-dog-pant",Sh={cat:{happy:{oneShot:["cat-happy-mew"]},angry:{oneShot:["cat-angry-yowl"]},scared:{oneShot:["cat-scared-mew"]},fight:{},sleep:{loop:"cat-sleep-purr"},yawn:{}},dog:{happy:{oneShot:["dog-happy-bark1","dog-happy-bark2","dog-happy-bark3"],loop:Zr},angry:{oneShot:["dog-angry-growl","dog-angry-grumble"]},scared:{oneShot:["dog-scared-whine"]},fight:{oneShot:["dog-fight-snarl"]},sleep:{loop:"dog-sleep-snore"},yawn:{}}};function $n(s,t){const e=Sh[s][t].oneShot;return!e||e.length===0?null:e[Math.floor(Math.random()*e.length)]}function cc(s,t){return Sh[s][t].loop??null}const Ko=s=>`/PetAsset/Asset?name=${encodeURIComponent(s)}`,Bg=Ko("cat-happy-purr"),kg=Ko("cat-angry-yowl");class mi{ctx=null;enabled=!0;idlePurrEnabled=!1;masterVolume=1;muted=!1;graphReady=!1;outputGain=null;purrGain=null;purrFilter=null;purrSource=null;purrBuffer=null;purrFallbackBuffer=null;purrDecodePromise=null;purrDecodeFailedCtx=null;tailYowlBuffer=null;tailYowlDecodePromise=null;tailYowlDecodeFailedCtx=null;tailYowlDecodeRetryAfterMs=0;tailYowlSource=null;tailYowlGain=null;purrStopTimer=null;currentIntensity=0;currentPurrTone="normal";deviceWatcherAttached=!1;visibilityWatcherAttached=!1;pendingRebuildOnActivity=!1;lastHealthRealMs=0;lastHealthCtxTime=0;suspendedSinceMs=0;lastForcedRebuildMs=0;rebuildTimer=null;idleCloseTimer=null;voiceBuffers=new Map;voiceLoads=new Map;voiceRetryAt=new Map;loopVoiceName=null;loopVoiceSource=null;loopVoiceGain=null;loopVoiceTarget=0;getEffectiveVolume(){return this.muted?0:this.masterVolume}isEffectivelyMuted(){return this.muted||this.masterVolume<=.001}isPurrToneAllowed(t){return this.enabled?t==="knead"||t==="idle"?this.idlePurrEnabled:!0:!1}syncOutputGain(){const t=this.outputGain,e=this.ctx;if(!t||!e||e.state==="closed")return;const i=this.getEffectiveVolume();try{const n=e.currentTime;Number.isFinite(n)?t.gain.setTargetAtTime(i,n,.015):t.gain.value=i}catch{try{t.gain.value=i}catch{}}}getMasterOutput(t){if(!this.outputGain){const e=t.createGain();e.gain.value=this.getEffectiveVolume(),e.connect(t.destination),this.outputGain=e}return this.outputGain}setMasterVolume(t){const e=typeof t=="number"&&Number.isFinite(t)?Math.max(0,Math.min(1,t>=10&&t<=100?t/100:t)):1;this.isEffectivelyMuted(),this.masterVolume=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setMuted(t){const e=!!t;this.isEffectivelyMuted(),this.muted=e,this.syncOutputGain(),this.isEffectivelyMuted()&&(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setEnabled(t){this.enabled=t,t||(this.setPurrIntensity(0),this.stopTailPokeYowl(),this.stopLoopVoice())}setIdlePurrEnabled(t){this.idlePurrEnabled=!!t,!this.idlePurrEnabled&&this.currentPurrTone==="idle"&&this.currentIntensity>.01&&this.setPurrIntensity(0)}attachDeviceWatcher(){if(!this.deviceWatcherAttached)try{const t=typeof navigator<"u"?navigator.mediaDevices:void 0;t&&typeof t.addEventListener=="function"&&(t.addEventListener("devicechange",()=>this.scheduleRebuild()),this.deviceWatcherAttached=!0)}catch{}if(!this.visibilityWatcherAttached&&typeof document<"u"){this.visibilityWatcherAttached=!0;const t=()=>{document.hidden||(this.pendingRebuildOnActivity?this.scheduleRebuild():this.ctx&&this.checkContextHealth(this.ctx))};document.addEventListener("visibilitychange",t),typeof window<"u"&&window.addEventListener("focus",t)}}onSystemResume(){this.isEffectivelyMuted()||!this.enabled||(this.purrDecodeFailedCtx=null,this.tailYowlDecodeFailedCtx=null,this.ctx&&this.scheduleRebuild())}scheduleRebuild(){if(!(typeof window>"u")){if(typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.pendingRebuildOnActivity=!1,this.rebuildTimer===null&&(this.rebuildTimer=window.setTimeout(()=>{if(this.rebuildTimer=null,typeof document<"u"&&document.hidden){this.pendingRebuildOnActivity=!0;return}this.rebuild()},280))}}checkContextHealth(t){if(typeof document<"u"&&document.hidden)return!1;const e=typeof performance<"u"?performance.now():Date.now();if(this.pendingRebuildOnActivity)return this.pendingRebuildOnActivity=!1,this.lastForcedRebuildMs=e,this.rebuild(),!0;const i=t.state;if(i==="closed"||i==="interrupted")return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(i==="suspended"){if(this.suspendedSinceMs===0)this.suspendedSinceMs=e;else if(e-this.suspendedSinceMs>=650&&e-this.lastForcedRebuildMs>=2e3)return this.suspendedSinceMs=0,this.lastForcedRebuildMs=e,this.rebuild(),!0;return!1}this.suspendedSinceMs=0;const n=t.currentTime;if(!Number.isFinite(n))return e-this.lastForcedRebuildMs>=1500?(this.lastForcedRebuildMs=e,this.rebuild(),!0):!1;if(this.lastHealthRealMs===0)return this.lastHealthRealMs=e,this.lastHealthCtxTime=n,!1;const r=e-this.lastHealthRealMs,a=n-this.lastHealthCtxTime;if(r>=700){if(a<.005&&e-this.lastForcedRebuildMs>=2e3)return this.lastForcedRebuildMs=e,this.rebuild(),!0;this.lastHealthRealMs=e,this.lastHealthCtxTime=n}return!1}safeResume(t){if(t.state==="suspended")try{const e=t.resume();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}clearIdleCloseTimer(){this.idleCloseTimer!==null&&typeof window<"u"&&window.clearTimeout(this.idleCloseTimer),this.idleCloseTimer=null}touchAudioActivity(){if(typeof window>"u")return;this.clearIdleCloseTimer();const t=3e4;this.idleCloseTimer=window.setTimeout(()=>{if(this.idleCloseTimer=null,!!this.ctx){if(this.currentIntensity>.01||this.purrSource||this.tailYowlSource){this.touchAudioActivity();return}this.teardownGraph()}},t)}clearPurrStopTimer(){this.purrStopTimer!==null&&typeof window<"u"&&window.clearTimeout(this.purrStopTimer),this.purrStopTimer=null}stopPurrSource(){this.clearPurrStopTimer();const t=this.purrSource;if(this.purrSource=null,!!t){try{t.stop()}catch{}try{t.disconnect()}catch{}}}teardownGraph(){const t=this.ctx;if(this.clearIdleCloseTimer(),this.stopPurrSource(),this.purrFilter)try{this.purrFilter.disconnect()}catch{}if(this.purrGain)try{this.purrGain.disconnect()}catch{}if(this.outputGain)try{this.outputGain.disconnect()}catch{}if(this.purrGain=null,this.outputGain=null,this.purrFilter=null,this.purrBuffer=null,this.purrFallbackBuffer=null,this.purrDecodePromise=null,this.purrDecodeFailedCtx=null,this.stopTailPokeYowl(),this.tailYowlBuffer=null,this.tailYowlDecodePromise=null,this.tailYowlDecodeFailedCtx=null,this.stopLoopVoice(),this.voiceBuffers.clear(),this.voiceLoads.clear(),this.voiceRetryAt.clear(),this.graphReady=!1,this.lastHealthRealMs=0,this.lastHealthCtxTime=0,this.suspendedSinceMs=0,this.ctx=null,t)try{t.onstatechange=null;const e=t.close();e&&typeof e.catch=="function"&&e.catch(()=>{})}catch{}}rebuild(){if(!this.ctx)return;const t=this.currentPurrTone,i=this.isPurrToneAllowed(t)&&!this.isEffectivelyMuted()?this.currentIntensity:0;if(this.teardownGraph(),i>.01&&this.ensurePurrGraph()&&this.ctx&&this.purrGain)try{this.startPurrLoopIfNeeded(this.ctx,!0),this.applyPurrParams(this.ctx,i,t,.05)}catch{}}ensureAudioContext(){if(this.isEffectivelyMuted()||!this.enabled||typeof window>"u")return null;if(this.ctx&&this.checkContextHealth(this.ctx),this.ctx&&this.ctx.state==="closed"&&this.teardownGraph(),!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;try{this.ctx=new e}catch{return this.ctx=null,null}const i=this.ctx;i.onstatechange=()=>{if(this.ctx!==i)return;const n=i.state;(n==="closed"||n==="interrupted")&&this.scheduleRebuild()},this.attachDeviceWatcher()}const t=this.ctx;return t.state==="closed"?null:!Number.isFinite(t.sampleRate)||t.sampleRate<=0?(this.teardownGraph(),null):(this.safeResume(t),this.touchAudioActivity(),t)}static buildSeamlessPurrBuffer(t,e){const i=e.sampleRate,n=e.getChannelData(0),r=Math.min(Math.floor(i*.12),Math.floor(n.length*.08)),a=Math.max(1024,n.length-r*2),o=Math.min(Math.floor(i*.55),Math.floor(a*.22)),l=Math.max(512,a-o),c=t.createBuffer(1,l,i),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=n[r+u];for(let u=0;u<o;u++){const f=u/o*Math.PI*.5,d=h[u],g=n[r+l+u];h[u]=d*Math.sin(f)+g*Math.cos(f)}return c}static buildSeamlessLoopBuffer(t,e,i=.25){const n=e.sampleRate,r=e.getChannelData(0),a=Math.min(Math.floor(n*.08),Math.floor(r.length*.05)),o=Math.max(1024,r.length-a*2),l=Math.min(Math.floor(n*i),Math.floor(o*.2)),c=Math.max(512,o-l),h=t.createBuffer(1,c,n),u=h.getChannelData(0);for(let f=0;f<c;f++)u[f]=r[a+f];for(let f=0;f<l;f++){const d=f/l*Math.PI*.5;u[f]=u[f]*Math.sin(d)+r[a+c+f]*Math.cos(d)}return h}static buildPantBuffer(t){const e=t.sampleRate,n=Math.max(1024,Math.floor(e*1.89)),r=t.createBuffer(1,n,e),a=r.getChannelData(0);let o=0;for(let l=0;l<n;l++){const c=l/e%.63,h=c<.2?Math.sin(c/.2*Math.PI)*.5:0,u=c>=.33&&c<.5?Math.sin((c-.33)/.17*Math.PI)*.16:0,f=Math.random()*2-1;o+=(f-o)*.16,a[l]=o*(h+u)}return r}static buildGlottalFallbackBuffer(t){const e=t.sampleRate,i=1.85,n=i*2,r=Math.max(2048,Math.floor(e*n)),a=new Float32Array(r);let o=0,l=0,c=0,h=0,u=0,f=0,d=0;for(let T=0;T<r;T++){const v=T/e%i/i;let M=.05,U=!1;v<.46?M=Math.pow(Math.sin(v/.46*Math.PI),.65)*.86:v>=.52&&v<.95&&(U=!0,M=Math.pow(Math.sin((v-.52)/.43*Math.PI),.58)),d=d*.9992+(Math.random()*2-1)*.045,o+=((U?27.6:25.2)+d*1.4)/e,o>=1&&(o-=1);let P=0;o<.38?P=.5*(1-Math.cos(Math.PI*(o/.38))):o<.54&&(P=Math.cos(.5*Math.PI*((o-.38)/.16)));const F=o>.48&&o<.62?Math.sin((o-.48)/.14*Math.PI)*.3:0,N=(Math.random()*2-1)*(.07+.14*P)*(U?1.15:.85),G=((P-.28)*1.15+F+N)*M;l+=(G-l)*.065,c+=(l-c)*.11,h+=(G-h)*.24;const D=c*1.55+(h-c)*.48;u=.996*(u+D-f),f=D,a[T]=u}const g=Math.min(Math.floor(e*.35),Math.floor(r*.2)),x=r-g,p=t.createBuffer(1,x,e),m=p.getChannelData(0);let y=0;for(let T=0;T<x;T++){let w=a[T];if(T<g){const v=T/g*Math.PI*.5;w=w*Math.sin(v)+a[x+T]*Math.cos(v)}m[T]=w,y+=w*w}const _=.14/Math.sqrt(y/x+1e-12);for(let T=0;T<x;T++)m[T]=Math.max(-.92,Math.min(.92,m[T]*_));return p}prewarmPurrBuffer(t){if(this.purrBuffer||this.purrDecodePromise||this.purrDecodeFailedCtx===t)return;const e=t,i=(async()=>{try{const n=await mi.fetchAudioArrayBuffer(Bg),r=await mi.decodeAudioBuffer(e,n);if(this.ctx!==e)return;this.purrBuffer=mi.buildSeamlessPurrBuffer(e,r),this.isPurrToneAllowed(this.currentPurrTone)&&!this.isEffectivelyMuted()&&this.currentIntensity>.01&&this.graphReady&&this.purrFilter&&(this.stopPurrSource(),this.startPurrLoopIfNeeded(e,!0),this.applyPurrParams(e,this.currentIntensity,this.currentPurrTone,.08))}catch{this.ctx===e&&(this.purrDecodeFailedCtx=e)}})().catch(()=>{}).finally(()=>{this.purrDecodePromise===i&&(this.purrDecodePromise=null)});this.purrDecodePromise=i}startPurrLoopIfNeeded(t,e){if(this.clearPurrStopTimer(),this.purrSource||!this.purrFilter)return;const i=this.purrBuffer??(this.purrFallbackBuffer??=mi.buildGlottalFallbackBuffer(t)),n=t.createBufferSource();n.buffer=i,n.loop=!0;const r=this.currentPurrTone==="chin"?.94:this.currentPurrTone==="knead"?.98:1;n.playbackRate.value=r,n.connect(this.purrFilter);const a=e&&i.duration>.25?Math.random()*(i.duration-.15):0;n.start(0,a),this.purrSource=n}applyPurrParams(t,e,i,n){if(!this.purrGain)return;const r=t.currentTime;if(!Number.isFinite(r))return;const a=i==="chin"?.54:i==="knead"?.28:i==="idle"?.18:.44,o=e>.01?e*a:1e-4;if(this.purrGain.gain.setTargetAtTime(o,r,n),this.purrFilter){const l=i==="chin"?2600:i==="knead"?1900:i==="idle"?2400:3400;this.purrFilter.frequency.setTargetAtTime(l,r,.12)}if(this.purrSource){const l=i==="chin"?.94:i==="knead"||i==="idle"?.98:1;this.purrSource.playbackRate.setTargetAtTime(l,r,.12)}}ensurePurrGraph(){if(!this.enabled||this.isEffectivelyMuted()||typeof window>"u")return!1;const t=this.ensureAudioContext();if(!t)return!1;if(this.graphReady)return t.state!=="closed";try{const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,e.Q.value=.7;const i=t.createGain();return i.gain.value=1e-4,e.connect(i),i.connect(this.getMasterOutput(t)),this.purrFilter=e,this.purrGain=i,this.graphReady=!0,this.prewarmPurrBuffer(t),!0}catch{return this.teardownGraph(),!1}}getReadyContext(){if(!this.enabled||this.isEffectivelyMuted()||!this.ensurePurrGraph()||!this.ctx)return null;const t=this.ctx;return t.state==="closed"||!Number.isFinite(t.currentTime)||!Number.isFinite(t.sampleRate)||t.sampleRate<=0?null:(this.safeResume(t),this.touchAudioActivity(),t)}static async fetchAudioArrayBuffer(t){const e=await fetch(t);if(!e.ok)throw new Error(`Audio fetch failed (${e.status})`);return e.arrayBuffer()}static trimLeadingSilence(t,e,i=.06){const n=e.sampleRate,r=e.getChannelData(0),a=Math.min(r.length-64,Math.floor(n*i));let o=0;for(;o<a&&Math.abs(r[o])<.008;)o++;if(o=Math.max(0,o-2),o<=4||r.length-o<64)return e;const l=r.length-o,c=t.createBuffer(1,l,n);return c.getChannelData(0).set(r.subarray(o)),c}static decodeAudioBuffer(t,e){return new Promise((i,n)=>{try{const r=t.decodeAudioData(e,a=>i(a),a=>n(a??new Error("decodeAudioData failed")));r&&typeof r.then=="function"&&r.then(i,n)}catch(r){n(r)}})}setPurrIntensity(t,e="normal"){const n=this.isPurrToneAllowed(e)&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,t)):0;if(n<=.01&&!this.graphReady||Math.abs(n-this.currentIntensity)<.005&&e===this.currentPurrTone)return;const r=this.currentIntensity<=.01;if(this.currentIntensity=n,this.currentPurrTone=e,!(n>.01&&!this.ensurePurrGraph())&&!(!this.ctx||!this.purrGain||this.ctx.state==="closed")){n>.01&&(this.safeResume(this.ctx),this.prewarmPurrBuffer(this.ctx));try{n>.01?(this.startPurrLoopIfNeeded(this.ctx,r),this.applyPurrParams(this.ctx,n,e,.14)):(this.applyPurrParams(this.ctx,0,e,.22),this.clearPurrStopTimer(),typeof window<"u"&&this.purrSource&&(this.purrStopTimer=window.setTimeout(()=>{this.purrStopTimer=null,this.currentIntensity<=.01&&this.stopPurrSource()},950)))}catch{}}}playBoopSneeze(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=t.createOscillator(),n=t.createGain();i.type="sine",i.frequency.setValueAtTime(520,e),i.frequency.exponentialRampToValueAtTime(780,e+.045),i.frequency.exponentialRampToValueAtTime(420,e+.11),n.gain.setValueAtTime(1e-4,e),n.gain.linearRampToValueAtTime(.075,e+.014),n.gain.exponentialRampToValueAtTime(1e-4,e+.12);const r=this.getMasterOutput(t);i.connect(n),n.connect(r),i.start(e),i.stop(e+.14),i.onended=()=>{try{i.disconnect(),n.disconnect()}catch{}};const a=e+.3,o=Math.max(1,Math.floor(t.sampleRate*.14)),l=t.createBuffer(1,o,t.sampleRate),c=l.getChannelData(0);for(let d=0;d<o;d++)c[d]=(Math.random()*2-1)*Math.exp(-d/(o*.45));const h=t.createBufferSource();h.buffer=l;const u=t.createBiquadFilter();u.type="bandpass",u.frequency.setValueAtTime(2400,a),u.frequency.exponentialRampToValueAtTime(1100,a+.11),u.Q.value=1.4;const f=t.createGain();f.gain.setValueAtTime(1e-4,a),f.gain.linearRampToValueAtTime(.085,a+.015),f.gain.exponentialRampToValueAtTime(1e-4,a+.12),h.connect(u),u.connect(f),f.connect(r),h.start(a),h.stop(a+.14),h.onended=()=>{try{h.disconnect(),u.disconnect(),f.disconnect()}catch{}}}catch{}}prewarmTailPokeYowlBuffer(t){const e=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlBuffer||this.tailYowlDecodePromise||this.tailYowlDecodeFailedCtx===t&&e<this.tailYowlDecodeRetryAfterMs)return;const i=t,n=(async()=>{try{const r=await mi.fetchAudioArrayBuffer(kg),a=await mi.decodeAudioBuffer(i,r);if(this.ctx!==i)return;this.tailYowlBuffer=mi.trimLeadingSilence(i,a,.12),this.tailYowlDecodeFailedCtx=null,this.tailYowlDecodeRetryAfterMs=0}catch{this.ctx===i&&(this.tailYowlDecodeFailedCtx=i,this.tailYowlDecodeRetryAfterMs=(typeof performance<"u"?performance.now():Date.now())+5e3)}})().catch(()=>{}).finally(()=>{this.tailYowlDecodePromise===n&&(this.tailYowlDecodePromise=null)});this.tailYowlDecodePromise=n}stopTailPokeYowl(){const t=this.tailYowlSource,e=this.tailYowlGain;if(this.tailYowlSource=null,this.tailYowlGain=null,t)try{t.onended=null,t.stop(),t.disconnect()}catch{}if(e)try{e.disconnect()}catch{}}playDecodedTailYowlBuffer(t,e,i){const n=()=>{if(this.ctx!==t||!this.enabled||this.isEffectivelyMuted())return;this.stopTailPokeYowl();const r=t.currentTime+.008,a=t.createBufferSource();a.buffer=e;const o=t.createGain();o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(.48,r+.015),o.gain.setValueAtTime(.48,r+Math.max(.04,e.duration-.08)),o.gain.linearRampToValueAtTime(1e-4,r+e.duration),a.connect(o),o.connect(this.getMasterOutput(t)),this.tailYowlSource=a,this.tailYowlGain=o,a.onended=()=>{this.tailYowlSource===a&&(this.tailYowlSource=null,this.tailYowlGain=null);try{a.disconnect(),o.disconnect()}catch{}},a.start(r),i?.()};if(t.state==="suspended")try{const r=t.resume();if(r&&typeof r.then=="function"){r.then(n).catch(()=>{});return}}catch{}n()}playTailFlick(t=!1,e){const i=this.getReadyContext();if(i)try{if(t){if(this.tailYowlBuffer){this.playDecodedTailYowlBuffer(i,this.tailYowlBuffer,e);return}const o=typeof performance<"u"?performance.now():Date.now();if(this.tailYowlDecodeFailedCtx!==i||o>=this.tailYowlDecodeRetryAfterMs){this.prewarmTailPokeYowlBuffer(i);const l=this.tailYowlDecodePromise;if(l){l.then(()=>{this.enabled&&!this.isEffectivelyMuted()&&this.ctx===i&&this.tailYowlBuffer&&this.playDecodedTailYowlBuffer(i,this.tailYowlBuffer,e)});return}}}else this.prewarmTailPokeYowlBuffer(i);const n=i.currentTime+.006,r=i.createOscillator(),a=i.createGain();r.type=t?"triangle":"sine",r.frequency.setValueAtTime(t?340:460,n),r.frequency.exponentialRampToValueAtTime(t?210:690,n+.085),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(t?.09:.06,n+.012),a.gain.exponentialRampToValueAtTime(1e-4,n+.105),r.connect(a),a.connect(this.getMasterOutput(i)),r.start(n),r.stop(n+.12),r.onended=()=>{try{r.disconnect(),a.disconnect()}catch{}}}catch{}}playBark(){const t=this.getReadyContext();if(t)try{const e=this.getMasterOutput(t),i=t.currentTime+.01;for(let n=0;n<2;n++){const r=i+n*.17,a=n===0?330:280,o=t.createOscillator(),l=t.createGain();o.type="square",o.frequency.setValueAtTime(a,r),o.frequency.exponentialRampToValueAtTime(a*.55,r+.11),l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.05,r+.012),l.gain.exponentialRampToValueAtTime(1e-4,r+.13),o.connect(l),l.connect(e),o.start(r),o.stop(r+.15),o.onended=()=>{try{o.disconnect(),l.disconnect()}catch{}};const c=Math.max(1,Math.floor(t.sampleRate*.11)),h=t.createBuffer(1,c,t.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=(Math.random()*2-1)*Math.exp(-x/(c*.32));const f=t.createBufferSource();f.buffer=h;const d=t.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(900,r),d.Q.setValueAtTime(.9,r);const g=t.createGain();g.gain.setValueAtTime(.055,r),g.gain.exponentialRampToValueAtTime(1e-4,r+.1),f.connect(d),d.connect(g),g.connect(e),f.start(r),f.stop(r+.12),f.onended=()=>{try{f.disconnect(),d.disconnect(),g.disconnect()}catch{}}}}catch{}}playSoftLand(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.005,i=t.createOscillator(),n=t.createGain();i.type="sine",i.frequency.setValueAtTime(165,e),i.frequency.exponentialRampToValueAtTime(88,e+.095),n.gain.setValueAtTime(1e-4,e),n.gain.linearRampToValueAtTime(.08,e+.012),n.gain.exponentialRampToValueAtTime(1e-4,e+.11),i.connect(n),n.connect(this.getMasterOutput(t)),i.start(e),i.stop(e+.125),i.onended=()=>{try{i.disconnect(),n.disconnect()}catch{}}}catch{}}playDizzy(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.008,i=.48,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(610,e),n.frequency.exponentialRampToValueAtTime(410,e+.16),n.frequency.exponentialRampToValueAtTime(490,e+.28),n.frequency.exponentialRampToValueAtTime(320,e+i),r.type="sine",r.frequency.setValueAtTime(12.5,e),a.gain.setValueAtTime(34,e),a.gain.exponentialRampToValueAtTime(14,e+i),o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.052,e+.035),o.gain.setValueAtTime(.044,e+.26),o.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(a),a.connect(n.frequency),n.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),r.start(e),n.stop(e+i+.02),r.stop(e+i+.02),n.onended=()=>{try{r.disconnect(),a.disconnect(),n.disconnect(),o.disconnect()}catch{}}}catch{}}playVoice(t,e={}){const i=this.getReadyContext();if(!i){e.onFallback?.();return}const n=Math.max(0,Math.min(1,e.gain??.55)),r=e.rate&&e.rate>0?e.rate:1;this.loadVoiceBuffer(t,i,!1).then(a=>{if(!a){e.onFallback?.();return}if(!(this.ctx!==i||!this.enabled||this.isEffectivelyMuted()))try{const o=i.currentTime+.01,l=a.duration/r,c=i.createBufferSource();c.buffer=a,c.playbackRate.value=r;const h=i.createGain();h.gain.setValueAtTime(1e-4,o),h.gain.linearRampToValueAtTime(n,o+.012),h.gain.setValueAtTime(n,Math.max(o+.02,o+l-.06)),h.gain.linearRampToValueAtTime(1e-4,o+l),c.connect(h),h.connect(this.getMasterOutput(i)),c.onended=()=>{try{c.disconnect(),h.disconnect()}catch{}},c.start(o)}catch{e.onFallback?.()}})}setLoopVoice(t,e,i=.5){const n=t&&this.enabled&&!this.isEffectivelyMuted()?Math.max(0,Math.min(1,e)):0;if(!t||n<=.01){if(!this.loopVoiceName&&!this.loopVoiceSource)return;this.fadeOutLoopVoice();return}const r=this.getReadyContext();if(!r){this.stopLoopVoice();return}if(this.loopVoiceName===t){this.loopVoiceTarget=n*i,this.loopVoiceGain&&this.applyLoopGain(r,this.loopVoiceTarget);return}this.stopLoopVoice(),this.loopVoiceTarget=n*i,this.loopVoiceName=t,this.loadVoiceBuffer(t,r,!0).then(a=>{if(this.loopVoiceName===t){if(!a){this.loopVoiceGain||(this.loopVoiceName=null);return}if(this.ctx===r&&!(!this.enabled||this.isEffectivelyMuted()))try{const o=r.createBufferSource();o.buffer=a,o.loop=!0;const l=r.createGain();l.gain.value=1e-4,o.connect(l),l.connect(this.getMasterOutput(r)),o.start(),this.loopVoiceSource=o,this.loopVoiceGain=l,this.applyLoopGain(r,this.loopVoiceTarget)}catch{}}})}applyLoopGain(t,e){const i=this.loopVoiceGain;if(i)try{i.gain.setTargetAtTime(Math.max(0,e),t.currentTime,.18)}catch{try{i.gain.value=e}catch{}}}fadeOutLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain,i=this.ctx;if(this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null,!t&&!e)return;try{i&&e&&e.gain.setTargetAtTime(1e-4,i.currentTime,.12)}catch{}const n=()=>{try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}};typeof window<"u"?window.setTimeout(n,420):n()}stopLoopVoice(){const t=this.loopVoiceSource,e=this.loopVoiceGain;this.loopVoiceTarget=0,this.loopVoiceName=null,this.loopVoiceSource=null,this.loopVoiceGain=null;try{t?.stop()}catch{}try{t?.disconnect(),e?.disconnect()}catch{}}loadVoiceBuffer(t,e,i){const n=`${i?"loop":"one"}:${t}`,r=this.voiceBuffers.get(n);if(r)return Promise.resolve(r);const a=this.voiceLoads.get(n);if(a)return a;const o=typeof performance<"u"?performance.now():Date.now(),l=this.voiceRetryAt.get(n)??0;if(o<l)return Promise.resolve(null);const c=(async()=>{try{const h=t===Zr?mi.buildPantBuffer(e):await mi.decodeAudioBuffer(e,await mi.fetchAudioArrayBuffer(Ko(t)));if(this.ctx!==e)return null;const u=i?mi.buildSeamlessLoopBuffer(e,h):h;return this.voiceBuffers.set(n,u),this.voiceRetryAt.delete(n),u}catch{return this.voiceRetryAt.set(n,o+5e3),null}})().finally(()=>{this.voiceLoads.get(n)===c&&this.voiceLoads.delete(n)});return this.voiceLoads.set(n,c),c}playHiss(){const t=this.getReadyContext();if(t)try{const i=Math.max(1,Math.floor(t.sampleRate*.55)),n=t.createBuffer(1,i,t.sampleRate),r=n.getChannelData(0);for(let c=0;c<i;c++){const h=c/t.sampleRate,u=Math.min(1,h/.04)*Math.exp(-h*3.4);r[c]=(Math.random()*2-1)*u}const a=t.createBufferSource();a.buffer=n;const o=t.createBiquadFilter();o.type="highpass",o.frequency.value=2400;const l=t.createGain();l.gain.value=.32,a.connect(o),o.connect(l),l.connect(this.getMasterOutput(t)),a.onended=()=>{try{a.disconnect(),o.disconnect(),l.disconnect()}catch{}},a.start()}catch{}}playYawn(t="cat"){const e=this.getReadyContext();if(e)try{const i=e.currentTime+.01,n=t==="dog"?1.45:1.1,r=t==="dog"?185:520,a=this.getMasterOutput(e),o=e.createOscillator();o.type="sawtooth",o.frequency.setValueAtTime(r,i),o.frequency.linearRampToValueAtTime(r*1.32,i+n*.32),o.frequency.linearRampToValueAtTime(r*.74,i+n);const l=e.createBiquadFilter();l.type="lowpass",l.Q.value=3,l.frequency.setValueAtTime(900,i),l.frequency.linearRampToValueAtTime(1700,i+n*.3),l.frequency.linearRampToValueAtTime(480,i+n);const c=e.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.085,i+.18),c.gain.setValueAtTime(.075,i+n*.62),c.gain.exponentialRampToValueAtTime(1e-4,i+n),o.connect(l),l.connect(c),c.connect(a),o.start(i),o.stop(i+n+.02);const h=Math.max(1,Math.floor(e.sampleRate*n)),u=e.createBuffer(1,h,e.sampleRate),f=u.getChannelData(0);for(let p=0;p<h;p++){const m=p/e.sampleRate,y=Math.sin(m/n*Math.PI)**1.5;f[p]=(Math.random()*2-1)*y*.5}const d=e.createBufferSource();d.buffer=u;const g=e.createBiquadFilter();g.type="bandpass",g.frequency.value=1100,g.Q.value=.7;const x=e.createGain();x.gain.value=.12,d.connect(g),g.connect(x),x.connect(a),d.start(i),o.onended=()=>{try{o.disconnect(),l.disconnect(),c.disconnect(),d.disconnect(),g.disconnect(),x.disconnect()}catch{}}}catch{}}playFightYowl(){const t=this.getReadyContext();if(t)try{const e=t.currentTime+.01,i=.95,n=t.createOscillator(),r=t.createOscillator(),a=t.createGain(),o=t.createGain(),l=t.createBiquadFilter();n.type="sawtooth",n.frequency.setValueAtTime(520,e),n.frequency.exponentialRampToValueAtTime(980,e+i*.35),n.frequency.exponentialRampToValueAtTime(400,e+i),r.type="sine",r.frequency.value=7.5,a.gain.value=42,r.connect(a),a.connect(n.frequency),l.type="lowpass",l.frequency.value=2200,l.Q.value=1.4,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.1,e+.06),o.gain.setValueAtTime(.09,e+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,e+i),n.connect(l),l.connect(o),o.connect(this.getMasterOutput(t)),n.start(e),r.start(e),n.stop(e+i+.02),r.stop(e+i+.02),n.onended=()=>{try{n.disconnect(),r.disconnect(),a.disconnect(),l.disconnect(),o.disconnect()}catch{}}}catch{}}}const zg=.96,bs=[.82,1,.92,.78,.44,.48,.52,.62,.64,.74,.88,.84,.88,.94,.9,.78,.66,.58,.52,.44,.34,.1,.02,0,0],La=[1.1,1.16,1.12,1.04,.86,.8,.76,.72,.68,.66,.64,.64,.63,.64,.64,.65,.66,.68,.7,.74,.78,.84,.92,1,1];function Gg(s){if(s<0||s>=zg)return{open:0,width:1};const t=s/.04,e=Math.min(bs.length-1,Math.floor(t)),i=Math.min(bs.length-1,e+1),n=t-e;return{open:bs[e]+(bs[i]-bs[e])*n,width:La[e]+(La[i]-La[e])*n}}const $t=new mi,rn=16,Hg=`
  float rootK = 1.0 - smoothstep(0.0, 0.28, along);
  float rootPush = 0.34 * rootK * rootK;
  mv.xyz += normalize(mv.xyz) * rootPush;
`;function Ue(s,t){if(!s)return{hex:t};const e=s.trim();if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e))return{hex:e};const i=e.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);if(i){const n=Math.min(255,parseInt(i[1],10)),r=Math.min(255,parseInt(i[2],10)),a=Math.min(255,parseInt(i[3],10)),o=`#${n.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}${a.toString(16).padStart(2,"0")}`,l=i[4]!==void 0?Math.max(.15,Math.min(1,parseFloat(i[4]))):void 0;return{hex:o,opacity:l}}return{hex:t}}function Vg(s,t){const e=t==="3d",i=s.accentColor||"#d4f044",n=s.accentSideColor||"#92ba12",a=/^#(f[a-f0-9][89a-c]|ff[789a-c]|e[89a-f][789a])/i.test(i)?"#58c7ff":"#ff7b3b";if(s.builtin!==!1)switch(s.id){case"black":return{id:"black",fur:"#0d0d0f",light:"#0d0d0f",dark:"#0d0d0f",patchA:"#0d0d0f",patchB:"#0d0d0f",point:"#0d0d0f",earOuter:null,tailBase:null,inner:"#1a1b22",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:0,innerAmt:e?.42:0,shade:e?1:0,paw:"#0e0e11",pawTuckLine:null,toe:"#23252d",whisker:"#d4d8e0",whiskerOpacity:.56,nose:null,mouth:null,eyeTop:"#d7f346",eyeBottom:"#bde62c",pupil:"#0c0d0f",lid:"#d4f044",squintLine:"#d4f044",eyeCatchlight:!1,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"ragdoll":return{id:"ragdoll",fur:"#f7f3ea",light:"#fdfbf7",dark:"#7e6c5e",patchA:"#f7f3ea",patchB:"#f7f3ea",point:"#8a786a",earOuter:null,tailBase:null,inner:"#dec4be",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:1,innerAmt:.92,shade:e?.85:0,paw:"#fdfbf7",pawTuckLine:"rgba(116, 102, 90, 0.28)",toe:"#d4c8bc",whisker:"#7e6f64",whiskerOpacity:.56,nose:"#ee8e9e",mouth:"#5c524c",eyeTop:"#2c5594",eyeBottom:"#a3d2f2",pupil:"#101624",lid:"#222736",squintLine:"#222736",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#685b50",accent:i,accentRight:a,accentSide:n};case"orange-tabby":return{id:"orange-tabby",fur:"#ef9e4b",light:"#fff4e0",dark:"#b75816",patchA:"#ef9e4b",patchB:"#ef9e4b",point:"#ef9e4b",earOuter:null,tailBase:null,inner:"#f4b8ae",stripes:1,muzzle:1,bib:1,calico:0,tuxedo:0,points:0,innerAmt:.95,shade:e?.88:0,paw:"#fff5e4",pawTuckLine:"rgba(155, 84, 30, 0.26)",toe:"#d8ad84",whisker:"#fff9ee",whiskerOpacity:.68,nose:"#ee8d98",mouth:"#86502d",eyeTop:"#b96c14",eyeBottom:"#ffd66b",pupil:"#15120e",lid:"#6b3b15",squintLine:"#6b3b15",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#a65c20",accent:i,accentRight:a,accentSide:n};case"calico":return{id:"calico",fur:"#fcfaf4",light:"#fcfaf4",dark:"#35302d",patchA:"#ea9445",patchB:"#262324",point:"#fcfaf4",earOuter:null,tailBase:null,inner:"#f2bcc1",stripes:0,muzzle:0,bib:1,calico:1,tuxedo:0,points:0,innerAmt:.95,shade:e?.82:0,paw:"#fcfaf4",pawTuckLine:"rgba(110, 98, 90, 0.28)",toe:"#d8c5be",whisker:"#85786f",whiskerOpacity:.56,nose:"#ef95a2",mouth:"#6b5e57",eyeTop:"#568d3a",eyeBottom:"#cbe87a",pupil:"#101412",lid:"#403632",squintLine:"#403632",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#7c7067",accent:i,accentRight:a,accentSide:n};case"tuxedo":return{id:"tuxedo",fur:"#191a1f",light:"#faf9f5",dark:"#191a1f",patchA:"#191a1f",patchB:"#191a1f",point:"#191a1f",earOuter:null,tailBase:null,inner:"#dfb1b8",stripes:0,muzzle:1,bib:1,calico:0,tuxedo:1,points:0,innerAmt:.82,shade:e?.96:0,paw:"#faf9f5",pawTuckLine:"rgba(92, 96, 108, 0.28)",toe:"#c7c5bd",whisker:"#e6e9f0",whiskerOpacity:.64,nose:"#ee9aa6",mouth:"#6b6f7a",eyeTop:"#6ab83d",eyeBottom:"#daf66a",pupil:"#0d1014",lid:"#c8f052",squintLine:"#c8f052",eyeCatchlight:!0,isDarkFur:!0,lightContour:null,accent:i,accentRight:a,accentSide:n};case"siamese":return{id:"siamese",fur:"#efe3cf",light:"#f7efe0",dark:"#3b2c23",patchA:"#efe3cf",patchB:"#efe3cf",point:"#3d2c22",earOuter:null,tailBase:null,inner:"#7f675b",stripes:0,muzzle:0,bib:0,calico:0,tuxedo:0,points:1,innerAmt:.62,shade:e?.86:0,paw:"#3d2c22",pawTuckLine:"rgba(180, 158, 140, 0.30)",toe:"#695244",whisker:"#6c5a4f",whiskerOpacity:.56,nose:"#2d201a",mouth:"#5b453a",eyeTop:"#2462be",eyeBottom:"#8ed6ff",pupil:"#0c1220",lid:"#2c2019",squintLine:"#2c2019",eyeCatchlight:!0,isDarkFur:!1,lightContour:"#6d5848",accent:i,accentRight:a,accentSide:n}}{const o=s.pattern||"solid",l=Ue(s.furColor,"#f2a452").hex,c=new zt(l),h=.299*c.r+.587*c.g+.114*c.b<.16,u=Ue(s.whiskerColor,h?"#d8dce4":"#7f7268"),f=s.blushColor?Ue(s.blushColor,"#f4889e").hex:null;return{id:s.id||"custom",fur:l,light:Ue(s.bellyBibColor,"#faf8f2").hex,dark:Ue(s.stripeColor||s.furSecondaryColor||l,"#664422").hex,patchA:Ue(s.maskColor,"#ea9445").hex,patchB:Ue(s.calicoPatchColor,"#2e2927").hex,point:Ue(s.maskColor||s.earOuterColor,"#5a4436").hex,earOuter:s.earOuterColor&&s.earOuterColor.toLowerCase()!==l.toLowerCase()?Ue(s.earOuterColor,l).hex:null,earTip:s.earTipColor&&s.earTipColor.toLowerCase()!==(s.earOuterColor||l).toLowerCase()?Ue(s.earTipColor,l).hex:null,tailBase:s.tailColor&&s.tailColor.toLowerCase()!==l.toLowerCase()?Ue(s.tailColor,l).hex:null,tailTip:s.tailTipColor&&s.tailTipColor.toLowerCase()!==l.toLowerCase()?Ue(s.tailTipColor,l).hex:null,tailStripes:s.tailStripes||o==="tabby"?1:0,armColor:s.armColor&&s.armColor.toLowerCase()!==l.toLowerCase()?Ue(s.armColor,l).hex:null,blush:f,inner:Ue(s.earInnerColor,"#f0bcc0").hex,stripes:o==="tabby"?1:0,muzzle:o==="tabby"||o==="bicolor"||o==="tuxedo"?1:0,bib:s.bellyBibColor||o==="bicolor"||o==="tuxedo"?1:0,calico:o==="calico"?1:0,tuxedo:o==="tuxedo"||o==="bicolor"?1:0,points:o==="siamese"||o==="bicolor"?1:0,innerAmt:s.earInnerColor?.9:0,shade:e?.86:0,paw:Ue(s.pawColor||l,"#faf8f2").hex,pawTuckLine:h?"rgba(182, 188, 198, 0.34)":"rgba(110, 98, 90, 0.28)",toe:"#bdb5aa",whisker:u.hex,whiskerOpacity:u.opacity??.6,nose:s.noseColor?Ue(s.noseColor,"#ee8e9e").hex:h?null:"#ee8e9e",mouth:s.mouthColor?Ue(s.mouthColor,"#5e5550").hex:h?null:"#5e5550",eyebrow:Ue(s.eyebrowColor,h?"#e8e2d4":s.outlineColor||"#4a3d35").hex,eyeTop:Ue(s.eyeColorTop,"#4a88d8").hex,eyeBottom:Ue(s.eyeColorBottom||s.eyeColorTop,"#a3d2f2").hex,rightEyeTop:s.rightEyeColorTop?Ue(s.rightEyeColorTop,"#4a88d8").hex:void 0,rightEyeBottom:s.rightEyeColorBottom||s.rightEyeColorTop?Ue(s.rightEyeColorBottom||s.rightEyeColorTop,"#a3d2f2").hex:void 0,pupil:Ue(s.pupilColor,"#10141c").hex,lid:Ue(s.squintColor,"#282c36").hex,squintLine:Ue(s.squintColor,"#282c36").hex,eyeCatchlight:s.eyeCatchlight!==!1,isDarkFur:h,lightContour:h?null:Ue(s.outlineColor,"#6b5e54").hex,accent:i,accentRight:a,accentSide:n}}}class Wg{uniforms;constructor(){this.uniforms={uFur:{value:new zt("#141315")},uLight:{value:new zt("#f7f5ee")},uDark:{value:new zt("#141315")},uPatchA:{value:new zt("#141315")},uPatchB:{value:new zt("#141315")},uPoint:{value:new zt("#141315")},uInner:{value:new zt("#272931")},uStripes:{value:0},uMuzzle:{value:0},uBib:{value:0},uCalico:{value:0},uTuxedo:{value:0},uPoints:{value:0},uInnerAmt:{value:.5},uShade:{value:1},uIsDarkFur:{value:1},uPawColor:{value:new zt("#151417")},uEarOuter:{value:new zt("#141315")},uEarOuterAmt:{value:0},uEarTip:{value:new zt("#141315")},uEarTipAmt:{value:0},uArmColor:{value:new zt("#141315")},uArmColorAmt:{value:0},uTailBase:{value:new zt("#141315")},uTailBaseAmt:{value:0},uTailTip:{value:new zt("#141315")},uTailTipAmt:{value:0},uTailStripes:{value:0},uDogMask:{value:0},uDogBrow:{value:0},uSpotCount:{value:0},uSpotPos:{value:Array.from({length:rn},()=>new Be)},uSpotCol:{value:Array.from({length:rn},()=>new Be)},uSpotMeta:{value:Array.from({length:rn},()=>new Be)},uBend:{value:new Be(0,0,0,0)},uHeadRot:{value:new E(-.04,0,0)},uCatStance:{value:0},uStanceDrop:{value:0}}}setBodyDeform(t,e,i,n,r,a,o,l=0,c=0){this.uniforms.uBend.value.set(t,e,i,n),this.uniforms.uHeadRot.value.set(r,a,o),this.uniforms.uCatStance.value=l,this.uniforms.uStanceDrop.value=c}createMaterial(t,e=0){const i={[t]:1};e<0&&(i.LEFT=1);const n=`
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
            vec3 rel = vec3(pDef.x, pDef.y - headPivotY, pDef.z);
            rel = rot * rel;
            pDef = vec3(rel.x, rel.y + headPivotY, rel.z);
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
          ${Hg}
        #endif
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,r=`
      uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner, uPawColor, uEarOuter, uEarTip, uArmColor, uTailBase, uTailTip;
      uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uInnerAmt, uShade, uIsDarkFur, uEarOuterAmt, uEarTipAmt, uArmColorAmt, uTailBaseAmt, uTailTipAmt, uTailStripes;
      uniform float uDogMask, uDogBrow;
      uniform int uSpotCount;
      uniform vec4 uSpotPos[${rn}];
      uniform vec4 uSpotCol[${rn}];
      uniform vec4 uSpotMeta[${rn}];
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
            for (int si = 0; si < ${rn}; si++) {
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
    `;return new Ni({uniforms:this.uniforms,vertexShader:n,fragmentShader:r,defines:i})}applyPalette(t,e=[]){const i=(c,h)=>{this.uniforms[c].value.set(h)};i("uFur",t.fur),i("uLight",t.light),i("uDark",t.dark),i("uPatchA",t.patchA),i("uPatchB",t.patchB),i("uPoint",t.point),i("uInner",t.inner),i("uPawColor",t.paw),this.uniforms.uStripes.value=t.stripes,this.uniforms.uMuzzle.value=t.muzzle,this.uniforms.uBib.value=t.bib,this.uniforms.uCalico.value=t.calico,this.uniforms.uTuxedo.value=t.tuxedo,this.uniforms.uPoints.value=t.points,this.uniforms.uInnerAmt.value=t.innerAmt,this.uniforms.uShade.value=t.shade,this.uniforms.uIsDarkFur.value=t.isDarkFur?1:0,t.earOuter?(i("uEarOuter",t.earOuter),this.uniforms.uEarOuterAmt.value=1):this.uniforms.uEarOuterAmt.value=0,t.earTip?(i("uEarTip",t.earTip),this.uniforms.uEarTipAmt.value=1):this.uniforms.uEarTipAmt.value=0,t.armColor?(i("uArmColor",t.armColor),this.uniforms.uArmColorAmt.value=1):this.uniforms.uArmColorAmt.value=0,t.tailBase?(i("uTailBase",t.tailBase),this.uniforms.uTailBaseAmt.value=1):this.uniforms.uTailBaseAmt.value=0,t.tailTip?(i("uTailTip",t.tailTip),this.uniforms.uTailTipAmt.value=1):this.uniforms.uTailTipAmt.value=0,this.uniforms.uTailStripes.value=t.tailStripes??t.stripes;const n=Array.isArray(e)?e.slice(0,rn):[],r=this.uniforms.uSpotPos.value,a=this.uniforms.uSpotCol.value,o=this.uniforms.uSpotMeta.value,l=new zt;this.uniforms.uSpotCount.value=n.length;for(let c=0;c<n.length;c++){const h=n[c],u=h.part==="head"?0:h.part==="body"?1:h.part==="leftArm"?2:3;u===0?r[c].set(h.x,-h.y,Math.max(.06,h.rx/55),Math.max(.06,h.ry/45)):u===1?r[c].set(h.x,-h.y,Math.max(.06,h.rx/65),Math.max(.06,h.ry/65)):r[c].set(Math.max(.08,Math.min(.92,h.x)),h.y||0,Math.max(.06,h.rx/95),Math.max(.06,h.ry/30));try{l.set(h.color||"#3c3634")}catch{l.set("#3c3634")}a[c].set(l.r,l.g,l.b,h.opacity??.85),o[c].set(u,-(h.rotation||0),0,0)}}}class Ze{x;v=0;hz;damping;constructor(t=0,e=2,i=.7){this.x=t,this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v+=(i*i*(t-this.x)-2*this.damping*i*this.v)*r,this.x+=this.v*r;return this.x}kick(t){this.v+=t}set(t){this.x=t,this.v=0}}class Xg{x;v=new E;hz;damping;constructor(t,e=3.2,i=.78){this.x=t.clone(),this.hz=e,this.damping=i}step(t,e){const i=2*Math.PI*this.hz,n=Math.max(1,Math.ceil(e*240)),r=e/n;for(let a=0;a<n;a++)this.v.x+=(i*i*(t.x-this.x.x)-2*this.damping*i*this.v.x)*r,this.v.y+=(i*i*(t.y-this.x.y)-2*this.damping*i*this.v.y)*r,this.v.z+=(i*i*(t.z-this.x.z)-2*this.damping*i*this.v.z)*r,this.x.x+=this.v.x*r,this.x.y+=this.v.y*r,this.x.z+=this.v.z*r;return this.x}}const Jt=(s,t)=>1-Math.exp(-s*t),Pt=(s,t,e)=>Math.max(t,Math.min(e,s)),At=(s,t,e)=>s+(t-s)*e,Wt=(s,t,e)=>{const i=Pt((e-s)/(t-s),0,1);return i*i*(3-2*i)};function An(s){let t=0,e=0,i=!1;const n=s.map(({geo:d,matrix:g,color:x})=>{const p=d.clone();g&&p.applyMatrix4(g),p.attributes.normal||p.computeVertexNormals(),x!==void 0&&(i=!0);const m=p.attributes.position,y=p.getIndex();return t+=m.count,e+=y?y.count:m.count,{g:p,color:x}}),r=new Float32Array(t*3),a=new Float32Array(t*3),o=i?new Float32Array(t*3):null,l=t>65535?new Uint32Array(e):new Uint16Array(e),c=new zt;let h=0,u=0;for(const{g:d,color:g}of n){const x=d.attributes.position,p=d.attributes.normal,m=x.count;for(let b=0;b<m;b++){const _=(h+b)*3;r[_]=x.getX(b),r[_+1]=x.getY(b),r[_+2]=x.getZ(b),a[_]=p.getX(b),a[_+1]=p.getY(b),a[_+2]=p.getZ(b)}if(o){c.set(g??"#ffffff");for(let b=0;b<m;b++){const _=(h+b)*3;o[_]=c.r,o[_+1]=c.g,o[_+2]=c.b}}const y=d.getIndex();if(y)for(let b=0;b<y.count;b++)l[u++]=y.getX(b)+h;else for(let b=0;b<m;b++)l[u++]=h+b;h+=m,d.dispose()}const f=new Xe;return f.setAttribute("position",new We(r,3)),f.setAttribute("normal",new We(a,3)),o&&f.setAttribute("color",new We(o,3)),f.setIndex(new We(l,1)),f}class Tn{mesh;n;m;pts;cosTable;sinTable;T=new E;N=new E;B=new E;tmp=new E;constructor(t,e,i,n=0){this.n=t,this.m=e,this.cosTable=new Float32Array(e),this.sinTable=new Float32Array(e);for(let l=0;l<e;l++){const c=l/e*Math.PI*2;this.cosTable[l]=Math.cos(c),this.sinTable[l]=Math.sin(c)}const r=new Xe,a=(t+1)*e;r.setAttribute("position",new We(new Float32Array(a*3),3)),r.setAttribute("normal",new We(new Float32Array(a*3),3)),r.setAttribute("along",new We(Float32Array.from({length:a},(l,c)=>Math.floor(c/e)/t),1));const o=[];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const h=l*e+c,u=l*e+(c+1)%e,f=h+e,d=u+e;o.push(h,u,f,u,d,f)}r.setIndex(o),this.mesh=new Ft(r,i),this.mesh.renderOrder=n,this.mesh.frustumCulled=!1,this.pts=Array.from({length:t+1},()=>new E)}update(t,e,i=0){const{n,m:r,pts:a,cosTable:o,sinTable:l,T:c,N:h,B:u,tmp:f}=this;for(let p=0;p<=n;p++)t(p/n,a[p]);const d=this.mesh.geometry.attributes.position.array,g=this.mesh.geometry.attributes.normal.array,x=typeof i=="function";for(let p=0;p<=n;p++){c.subVectors(a[Math.min(n,p+1)],a[Math.max(0,p-1)]).normalize(),p===0?(f.set(0,1,0),Math.abs(c.dot(f))>.9&&f.set(1,0,0),h.crossVectors(c,f).normalize()):(u.crossVectors(h,c),h.crossVectors(c,u).normalize()),u.crossVectors(c,h).normalize();const m=p/n,y=x?i(m):i,b=Math.max(8e-4,e(m)+y),_=a[p].x,T=a[p].y,w=a[p].z,v=h.x,M=h.y,U=h.z,P=u.x,F=u.y,N=u.z;for(let G=0;G<r;G++){const D=o[G],W=l[G],Y=D*b,B=W*b,H=(p*r+G)*3;d[H]=_+v*Y+P*B,d[H+1]=T+M*Y+F*B,d[H+2]=w+U*Y+N*B,g[H]=v*D+P*W,g[H+1]=M*D+F*W,g[H+2]=U*D+N*W}}this.mesh.geometry.attributes.position.needsUpdate=!0,this.mesh.geometry.attributes.normal.needsUpdate=!0}}const Yg={red:"#d9483b",blue:"#3d7cc9",pink:"#e57b98",green:"#4fa368"},Nr=.175,Fr=.16,Qn=.82,Sr=1.98,Hi=1.56,br=.9,hc=1.15;function uc(s){const t=new De(1,10,8),e=t.attributes.position.count;return t.setAttribute("along",new We(new Float32Array(e).fill(s),1)),t}function Ia(s,t){const e=t.order??0,i=new Tn(t.segments,t.radial,t.fill,e);s.add(i.mesh);const n=[],r=[];t.capStart!==!1&&r.push(0),t.capEnd!==!1&&r.push(1);for(let o=0;o<r.length;o++){const l=new Ft(r[o]>=1?t.capGeoEnd:t.capGeoStart,t.fill);l.renderOrder=e,s.add(l),n.push(l)}const a=new E;return{fill:i,caps:n,update(o,l){i.update(o,l),r.forEach((c,h)=>{o(c,a);const u=Math.max(.002,l(c));n[h].position.copy(a),n[h].scale.setScalar(u)})}}}function Ar(s,t){return s.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`vec4 mvPosition = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz -= normalize(mvPosition.xyz) * ${t.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},s}const mn=new Map;function qg(){for(const s of mn.values())s.tex.dispose();mn.clear()}function Ua(s){const t=`fx:${s}`,e=mn.get(t);if(e)return e.tex;const i=document.createElement("canvas");i.width=128,i.height=128;const n=i.getContext("2d");if(s==="z")n.font='800 84px "Segoe UI", system-ui, sans-serif',n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.lineWidth=14,n.strokeStyle="#15161c",n.strokeText("Z",64,68),n.fillStyle="#f8f8f2",n.fillText("Z",64,68);else if(s==="anger"){n.lineCap="round";const a=()=>{for(const[o,l,c,h]of[[24,24,.1,1.45],[104,24,1.7,3.05],[104,104,3.25,4.6],[24,104,4.82,6.18]])n.beginPath(),n.arc(o,l,31,c,h),n.stroke()};n.strokeStyle="#14151a",n.lineWidth=28,a(),n.stroke(),n.strokeStyle="#e5483d",n.lineWidth=14,a(),n.stroke()}else if(s==="bang"){n.beginPath();for(let a=0;a<20;a++){const o=a/20*Math.PI*2,l=a%2?26:58;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fbfaf3",n.fill(),n.strokeStyle="#1d1d1b",n.lineWidth=7,n.stroke()}else if(s==="heart")n.beginPath(),n.moveTo(64,108),n.bezierCurveTo(6,62,16,12,64,42),n.bezierCurveTo(112,12,122,62,64,108),n.closePath(),n.fillStyle="#ffcb52",n.fill(),n.strokeStyle="#241f1c",n.lineWidth=9,n.lineJoin="round",n.stroke();else if(s==="sparkle"){n.beginPath();for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=a%2===0?54:15;a===0?n.moveTo(64+Math.cos(o)*l,64+Math.sin(o)*l):n.lineTo(64+Math.cos(o)*l,64+Math.sin(o)*l)}n.closePath(),n.fillStyle="#fff5b8",n.fill(),n.strokeStyle="#332e22",n.lineWidth=6,n.lineJoin="round",n.stroke()}else if(s==="sneeze")n.beginPath(),n.arc(64,64,38,0,Math.PI*2),n.fillStyle="#e7f5ff",n.fill(),n.strokeStyle="#fbfaf3",n.lineWidth=10,n.stroke();else if(s==="sweat")n.beginPath(),n.moveTo(64,14),n.bezierCurveTo(92,54,102,76,94,96),n.bezierCurveTo(86,114,42,114,34,96),n.bezierCurveTo(26,76,36,54,64,14),n.closePath(),n.fillStyle="#58c8ff",n.fill(),n.strokeStyle="#182433",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.ellipse(52,74,8,16,-.22,0,Math.PI*2),n.fillStyle="rgba(255,255,255,0.85)",n.fill();else if(s==="dizzyStar"){n.beginPath();for(let a=0;a<10;a++){const o=a/10*Math.PI*2-Math.PI/2,l=a%2===0?52:23,c=64+Math.cos(o)*l,h=64+Math.sin(o)*l;a===0?n.moveTo(c,h):n.lineTo(c,h)}n.closePath(),n.fillStyle="#ffe14d",n.fill(),n.strokeStyle="#251d14",n.lineWidth=10,n.lineJoin="round",n.stroke(),n.beginPath(),n.arc(54,52,9,0,Math.PI*2),n.fillStyle="rgba(255, 255, 255, 0.78)",n.fill()}else s==="clash"?(n.beginPath(),n.moveTo(74,10),n.lineTo(36,62),n.lineTo(62,62),n.lineTo(48,118),n.lineTo(94,56),n.lineTo(68,56),n.closePath(),n.fillStyle="#ffd63b",n.fill(),n.strokeStyle="#201812",n.lineWidth=10,n.lineJoin="round",n.stroke()):(n.beginPath(),n.arc(64,64,44,0,Math.PI*2),n.fillStyle="#f4f1e6",n.fill(),n.strokeStyle="#b9b4a4",n.lineWidth=8,n.stroke());const r=new Wo(i);return r.colorSpace=ni,mn.set(t,{tex:r,aspect:1}),r}function Zg(){const s="shadow:cat",t=mn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d"),n=i.createRadialGradient(128,128,28,128,128,122);n.addColorStop(0,"rgba(0, 0, 0, 0.50)"),n.addColorStop(.55,"rgba(0, 0, 0, 0.22)"),n.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=n,i.fillRect(0,0,256,256);const r=new Wo(e);return r.colorSpace=ni,mn.set(s,{tex:r,aspect:1}),r}function Kg(){const s="blush:soft",t=mn.get(s);if(t)return t.tex;const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),n=i.createRadialGradient(32,32,4,32,32,30);n.addColorStop(0,"rgba(255, 255, 255, 1)"),n.addColorStop(.55,"rgba(255, 255, 255, 0.52)"),n.addColorStop(1,"rgba(255, 255, 255, 0)"),i.fillStyle=n,i.fillRect(0,0,64,64);const r=new Wo(e);return r.colorSpace=ni,mn.set(s,{tex:r,aspect:1}),r}function Jg(s){return new Ni({uniforms:{uSide:{value:s},uScale:{value:new bt(.156/Nr,.136/Fr)},uTilt:{value:s*-.09},uEyeTop:{value:new zt("#d7f346")},uEyeBottom:{value:new zt("#bde62c")},uPupilCol:{value:new zt("#0c0d0f")},uLashCol:{value:new zt("#0b0c10")},uPupilCenter:{value:new bt(0,0)},uPupilRad:{value:new bt(.43,.67)},uPupilShape:{value:0},uCross:{value:0},uRestSquint:{value:0},uCurious:{value:0},uDizzy:{value:0},uDizzyPhase:{value:0},uShineAmt:{value:0},uIs3D:{value:1},uLimbalAmt:{value:.28}},transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:fn,vertexShader:`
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
    `})}function wr(s,t=.22,e=.24,i="#8ea2c4"){return new Ni({uniforms:{uBase:{value:new zt(s)},uRim:{value:new zt(i)},uSpec:{value:t},uRimAmt:{value:e},uIs3D:{value:1}},vertexShader:`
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
    `})}class $g{privacyMode=!1;canvas;renderer;scene=new ku;camera;furSystem=new Wg;catRoot=new Fe;homePos=new E(.02,0,-.02);capGeoStart=uc(0);capGeoEnd=uc(1);bodyGeo;earGeo;disposed=!1;bodyMesh;outlineSamplePts;currentContour=Do(null);lastContourKey="";tailFluffy=!1;earMountX=.295;earMountY=.255;earBaseTilt=.06;earBaseScale=1;eyePatchRx=Nr;eyePatchRy=Fr;noseBaseY=-.042;mouthEnabled=!0;whiskerMesh;eyebrowMesh;noseMesh;mouthTube;blepMesh;eyebrowMat=new Pe({color:"#4a3d35",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blepMat=new Pe({color:"#f489a0",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});yawnGroup=new Fe;yowlGroup=new Fe;lickTongueMesh;catShadow;hindPaws=[];tailHitMeshes=[];headMount=new Fe;headsetGroup=new Fe;headsetShaderMats=[];headsetLedMat=new Pe({color:"#d4f53d"});headsetMicLedMat=new Pe({color:"#52f7d4"});sHeadset=new Ze(0,5.4,.7);headsetOn=!1;collarGroup=new Fe;collarMat;bellGroup=new Fe;collarY=1.32;collarR;ears=[];eyes=[];faceGroup=new Fe;pawMat;toeMat=new Pe({color:"#343640",depthTest:!0});lidArcMat=new Pe({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});squintMat=new Pe({color:"#d4f044",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});whiskerMat=new Pe({color:"#d4d8e0",transparent:!0,opacity:.62,depthTest:!0,depthWrite:!1});noseMat=new Pe({color:"#ee8e9e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mouthMat=new Pe({color:"#5c524c",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});blushMat=new Pe({color:"#f4889e",map:Kg(),transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});tuckLineMat=new Pe({color:"#aeb4c0",transparent:!0,opacity:.36,depthTest:!0,depthWrite:!1});arms=[];tailLimb;tailCurve;tailRestPts=[new E(.56,.24,-.14),new E(.84,.16,-.18),new E(1.1,.24,-.2),new E(1.26,.42,-.18),new E(1.36,.56,-.16),new E(1.48,.62,-.14)];tailSleepPts=[new E(.56,.12,-.14),new E(.96,.1,.02),new E(1.14,.1,.3),new E(1.04,.1,.58),new E(.82,.1,.72),new E(.56,.1,.76)];tailThumpPts=[new E(.56,.24,-.14),new E(.84,.12,-.12),new E(1.08,.06,-.02),new E(1.26,.05,.1),new E(1.42,.05,.18),new E(1.56,.06,.22)];tailStretchPts=[new E(.54,.28,-.16),new E(.76,.56,-.24),new E(.92,.92,-.28),new E(.98,1.24,-.26),new E(.9,1.46,-.2),new E(.76,1.54,-.14)];tailScruffPts=[new E(.5,.14,-.16),new E(.68,-.06,-.18),new E(.78,-.26,-.16),new E(.82,-.44,-.12),new E(.76,-.56,-.06),new E(.66,-.62,0)];tailHappyPts=[new E(.52,.26,-.16),new E(.66,.54,-.22),new E(.74,.88,-.26),new E(.74,1.2,-.28),new E(.66,1.46,-.26),new E(.54,1.62,-.22)];tailRecoilPts=[new E(.52,.16,-.12),new E(.68,.12,.04),new E(.72,.1,.22),new E(.62,.1,.36),new E(.46,.1,.42),new E(.32,.1,.42)];angerSprite;dizzyStars=[];fxList=[];petMeshes=[];raycaster=new Nd;torsoBox=new cs;sShift=new Ze(0,1.85,.72);sHunch=new Ze(0,1.75,.78);sSquash=new Ze(0,2.3,.54);sYaw=new Ze(0,2.8,.72);sPitch=new Ze(-.04,2.6,.7);sRoll=new Ze(0,2.4,.62);sGazeX=new Ze(0,9.2,.94);sGazeY=new Ze(0,9.2,.94);sEars=new Ze(0,5.2,.36);sCross=new Ze(0,1.8,.88);sCurious=new Ze(0,3.6,.74);sScruff=new Ze(0,5,.72);sScruffSwing=new Ze(0,2.9,.24);sTailRecoil=new Ze(0,7.6,.42);sPeek=new Ze(0,4.4,.72);sPeekHover=new Ze(0,5.8,.74);orbitAzimuthTarget=0;orbitElevTarget=24.5;sOrbitAz=new Ze(0,4.2,.86);sOrbitEl=new Ze(24.5,4.2,.86);camAnchor=new E(.06,.82,.36);currentSkin=null;currentPalette=null;renderStyle="3d";collarId="none";chromaKeyBg=null;embedded=!1;renderScale=1;bend={x:0,z:0,squash:0,bellySwell:0};headRot={pitch:-.04,yaw:0,roll:0};gait={amt:0,phase:0,speed:1};proneAmt=0;idlePacingEnabled=!0;roamFacing=0;roamFacingTarget=0;catQuadGroup=null;catQuadLegs=[];catQuadHits=[];catQuadTailPivot=null;stanceAmt=0;stanceHeadDrop=0;species="cat";dogBodyGroup=null;dogHitMeshes=[];eyesFollowCursor=!0;shadowEnabled=!0;muzzleMesh=null;muzzleAmt=0;faceSnoutZ=0;dogTraits={earStyle:"erect",earScale:.92,tailStyle:"curl",tailFluff:1,legLength:.92,bodyLength:.92,bodyHeight:1.06,mane:1,muzzle:.9,tongue:!0,browMask:0};dogSitTarget=0;dogSitAmt=0;dogHeadDrop=0;dogHeadPitch=0;dogWagPhase=0;dogLegs=[];dogTailPivot=null;dogBarkUntil=-100;dogBarkAmt=0;dogBarkPhase=0;dogWagUntil=-100;dogWagAmt=0;dogWagBoost=0;dogSniffUntil=-100;dogSniffAmt=0;dogBellyUpTarget=0;dogBellyUpAmt=0;dogBellyUpUntil=-100;dogRollStart=-100;dogRollDur=1.6;dogChaseStart=-100;dogChaseDur=2.2;dogShakeStart=-100;dogShakeDur=.9;dogHeadYaw=0;dogHeadRoll=0;dogHeadOffX=0;dogHeadOffY=0;dogHeadOffZ=0;paws;rafId=null;idleTimer=null;isIdlePacing=!1;lastFrameMs=0;nextActiveFrameMs=0;directRafMs=null;refreshMs=1e3/60;gameActive=!1;lastCamKey="";elapsed=0;lastInput=0;lastMouseNX=.5;lastMouseNY=.5;hasGlobalScreenCursor=!1;eyeGazeMode="screen";cursorOverCat=!1;lastCursorRelX=.5;lastCursorRelY=.5;cursorNdc=new bt(0,0);cursorActiveAt=-100;pointerSamples=[];lastSampleX=null;lastSampleY=null;lastSampleT=-100;petting=!1;petUntil=-100;petX=0;rub=0;petStrokePrevX=null;petStrokePrevY=null;petStrokeDirX=0;petStrokeDirY=0;petStrokeTravel=0;petStrokeCount=0;petStrokeLastT=-100;squintAmt=0;asleep=!1;sleepAmt=0;tailRaiseAmt=0;tailRaiseUntil=-100;wakeAt=-100;nextBlink=2.8;nextZ=0;privacyClose=0;strokes=[];excite=0;tailPhase=0;annoy=0;lastPoke=-100;isCross=!1;crossSince=-100;crossHuffDir=-1;thumpPhase=0;thumpLift=0;thumpLash=0;lastSlam=-100;curiousUntil=-100;idleAct=null;nextIdleAct=4.5;dozeLidClose=0;dozeNod=0;dozeJoltFired=!1;yawnAmt=0;stretchAmt=0;groomAmt=0;groomLickAmt=0;groomEarPressL=0;groomEarPressR=0;groomSparkleFired=!1;kneadAmt=0;kneadPhase=0;scratchAmt=0;scratchAmtL=0;scratchAmtR=0;scratchPhase=0;feedAmt=0;feedLickAmt=0;feedLickPhase=0;feedPhase=0;feedUntil=-100;feedItem="none";feedItemAmt=0;feedGroup=null;feedFishMesh=null;feedBowlMesh=null;huntAmt=0;huntPhase=0;huntPounce=0;huntUntil=-100;huntStartAt=-100;huntGroup=null;huntMouseMesh=null;travelAmt=0;travelTarget=0;travelGroup=null;friendGroup=null;friendBody=null;friendHead=null;friendEarL=null;friendEarR=null;friendAmt=0;friendTarget=0;friendBounce=0;friendSide=1;hadHeartyPet=!1;petEndedAt=-100;yawnDoneThisIdle=!1;dozeDoneThisIdle=!1;isDragging=!1;scruffDemoUntil=-100;scruffAmt=0;scruffSwing=0;scruffDragVelX=0;dizzyUntil=-100;dizzyAmt=0;dizzyPhase=0;dizzyWobblePhase=0;dizzyStarPhase=0;lastDizzySfxAt=-100;scruffShakeXDir=0;scruffShakeXOpp=0;scruffShakeXTimes=[];scruffShakeYDir=0;scruffShakeYOpp=0;scruffShakeYTimes=[];scruffShakeLastAt=-100;boopStartAt=-100;boopUntil=-100;boopAmt=0;boopCrossEye=0;boopSneezeFired=!1;boopShake=0;chinUntil=-100;chinAmt=0;nextHeartAt=0;tailRecoil=0;tailGlanceUntil=-100;tailGlanceAmt=0;tailPokeTimes=[];tailLastPokeCurve=null;tailLastPokeAt=-100;tailYowlStartAt=-100;tailYowlAmt=0;tailYowlWidth=1;peekEdge="none";peekPreviewEdge="none";peekVisualEdge="left";peekAmt=0;peekHover=0;peekHoveredNow=!1;tmpV1=new E;tmpV2=new E;tmpV3=new E;tmpVec2=new bt;tmpTailAttached=new E;tmpTailLoose=new E;tmpTailScratch=new E;tmpTailPath=[new E,new E,new E,new E];tmpPawLocal=new E;tmpPawQuatBase=new qi;tmpPawQuatPriv=new qi;tmpPawEuler=new Ki;tmpArmOff=new E;tmpFxPos=new E;tmpMat4=new Le;tmpPeekC1=new E;tmpPeekC2=new E;fpsCap=0;dprCap=1.5;sleepTrimSent=!1;onDeepSleep=null;onInteractionSync=null;viewportSize=new bt;handleContextRestored=()=>{this.applyChromaKeyState(),this.wakeRendering()};constructor(t,e){this.canvas=t,this.embedded=!!e?.embedded,this.renderer=new Pg({canvas:t,antialias:!0,alpha:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"}),this.renderer.setPixelRatio(Math.min(this.dprCap,window.devicePixelRatio||1)),this.renderer.setClearColor(0,0),this.renderer.outputColorSpace=ni,this.camera=new bi(22,1.35,.1,100),this.pawMat=this.furSystem.createMaterial("PAW"),this.catRoot.position.copy(this.homePos),this.catRoot.scale.setScalar(.9),this.catRoot.rotation.order="YXZ",this.scene.add(this.catRoot),this.catShadow=new Ft(new un(2.15,1.75),new Pe({map:Zg(),transparent:!0,depthWrite:!1,opacity:.78})),this.catShadow.rotation.x=-Math.PI/2,this.catShadow.position.set(0,.003,.02),this.catRoot.add(this.catShadow);const i=new Si([[0,0],[.46,.006],[.6,.06],[.74,.19],[.8,.43],[.76,.67],[.68,.91],[.6,1.12],[.57,1.32],[.65,1.5],[.61,1.69],[.52,1.87],[.34,1.948],[0,Sr]].map(([d,g])=>new E(d,g,0)),!1,"centripetal");this.outlineSamplePts=i.getSpacedPoints(360);const n=i.getSpacedPoints(48).map(d=>new bt(Math.max(0,d.x),d.y));n[0].x=0,n[n.length-1].x=0,this.bodyGeo=new Ds(n,56);const r=this.bodyGeo.attributes.position;for(let d=0;d<r.count;d++)r.setZ(d,r.getZ(d)*Qn);this.bodyGeo.computeVertexNormals(),this.bodyGeo.setAttribute("rest",this.bodyGeo.attributes.position.clone()),this.bodyMesh=new Ft(this.bodyGeo,this.furSystem.createMaterial("CAT_BODY")),this.bodyMesh.frustumCulled=!1,this.catRoot.add(this.bodyMesh),this.petMeshes.push(this.bodyMesh);const a=this.makePlushPawGeo();for(const d of[-1,1]){const g=new Ft(a,this.pawMat);g.scale.set(.185,.11,.165);const x=d*.56,p=.065,m=.34;g.position.set(x,p,m),g.rotation.y=d*.24,this.catRoot.add(g),this.hindPaws.push({mesh:g,baseX:x,baseY:p,baseZ:m})}this.collarR=this.radiusAtY(this.collarY);const o=.055;this.collarMat=Ar(new Pe({color:"#d9483b"}),o);const l=Ar(new Pe({color:"#edb938"}),o);Ia(this.collarGroup,{segments:38,radial:8,fill:this.collarMat,capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:2}).update((d,g)=>{const x=At(-1.35,1.35,d);g.set(Math.sin(x)*(this.collarR+.012),.012*(1-Math.cos(x)),Math.cos(x)*(this.collarR+.012)*Qn)},d=>.032*(.28+.72*Wt(0,.22,Math.min(d,1-d))));{const g=new Ft(new De(.068,20,14),l),x=_=>Ar(new Pe({color:_,depthTest:!1}),o+.01),p=new Ft(new un(.068,.012),x("#1d1d1b"));p.position.set(0,-.02,Math.sqrt(.068*.068-.02*.02)+.002),p.rotation.x=-.33;const m=new Ft(new ts(.014,12),x("#fff6d8"));m.position.set(-.02,.022,Math.sqrt(.068*.068-.02*.02-.022*.022)+.002),m.rotation.set(-.35,-.35,0);const y=new Ft(new Cn(.019,.006,8,16),Ar(new Pe({color:"#1d1d1b"}),o));y.position.y=.068+.009;const b=new Fe;b.position.y=-.084,b.add(g,p,m,y),this.bellGroup.add(b),this.bellGroup.position.set(0,-.012,(this.collarR+.044)*Qn)}this.collarGroup.add(this.bellGroup),this.collarGroup.visible=!1,this.catRoot.add(this.collarGroup),this.headMount.position.set(0,Hi,0),this.catRoot.add(this.headMount),this.earGeo=this.buildEarGeometry("cat");for(const d of[-1,1]){const g=new Fe;g.position.set(d*.295,.255,-.015),g.rotation.set(-.06,0,-d*.06),g.scale.set(1,1.04,1);const x=new Ft(this.earGeo,this.furSystem.createMaterial("EAR",d));x.scale.set(1,1,.56),g.add(x),this.headMount.add(g),this.ears.push({group:g,mesh:x,s:d,tilt:.06}),this.petMeshes.push(x)}for(const d of[-1,1]){const g=d*.232,x=.105,p=this.makeCurvedFacePatchGeo(g,x,Nr,Fr,.024,20),m=Jg(d),y=new Ft(p,m);y.renderOrder=10;const b=new Tn(18,6,this.lidArcMat,14);b.update((M,U)=>{const P=g+At(-.132,.132,M),F=x-.042*Math.sin(M*Math.PI);U.set(P,F,this.surfaceZ(P,F)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),b.mesh.visible=!1;const _=new Tn(18,6,this.squintMat,14);_.update((M,U)=>{const P=g+At(-.132,.132,M),F=x-.012*Math.sin(M*Math.PI)-d*(M-.5)*.016;U.set(P,F,this.surfaceZ(P,F)+.028)},M=>.011+.004*Math.sin(M*Math.PI)),_.mesh.visible=!1;const T=new Tn(18,6,this.lidArcMat,14);T.update((M,U)=>{const P=g+At(-.128,.128,M),F=x-.014+.05*Math.sin(M*Math.PI);U.set(P,F,this.surfaceZ(P,F)+.028)},M=>.012+.005*Math.sin(M*Math.PI)),T.mesh.visible=!1;const w=this.makeCurvedFacePatchGeo(g+d*.06,x-.155,.1,.056,.016,8),v=new Ft(w,this.blushMat);v.renderOrder=9,v.visible=!1,this.headMount.add(v,y,b.mesh,_.mesh,T.mesh),this.eyes.push({s:d,mesh:y,mat:m,closedArc:b.mesh,closedArcTube:b,squintSlit:_.mesh,squintSlitTube:_,happyArc:T.mesh,happyArcTube:T,blush:v})}this.whiskerMesh=new Ft(this.buildWhiskersGeometry(),this.whiskerMat),this.whiskerMesh.renderOrder=12,this.eyebrowMesh=new Ft(new Xe,this.eyebrowMat),this.eyebrowMesh.renderOrder=13,this.eyebrowMesh.visible=!1,this.headMount.add(this.whiskerMesh,this.eyebrowMesh);{this.noseMesh=new Ft(this.buildNoseGeometry("cat",1),this.noseMat),this.noseMesh.position.set(0,-.042,this.surfaceZ(0,-.042)+.024),this.noseMesh.renderOrder=12,this.mouthTube=new Tn(24,4,this.mouthMat,12),this.updateMouthTube("w",1,-.042,0);const g=new wn;g.moveTo(-.024,0),g.bezierCurveTo(-.028,-.052,.028,-.052,.024,0),g.closePath(),this.blepMesh=new Ft(new on(g,10),this.blepMat),this.blepMesh.position.set(0,-.042-.036,this.surfaceZ(0,-.042-.046)+.022),this.blepMesh.renderOrder=11,this.blepMesh.visible=!1,this.faceGroup.add(this.noseMesh,this.mouthTube.mesh,this.blepMesh),this.headMount.add(this.faceGroup);const x=-.092,p=Math.max(this.surfaceZ(0,x),this.surfaceZ(0,x-.06))+.03,m=new wn;m.moveTo(0,-.008),m.quadraticCurveTo(.036,.005,.068,-.014),m.bezierCurveTo(.082,-.048,.058,-.104,0,-.104),m.bezierCurveTo(-.058,-.104,-.082,-.048,-.068,-.014),m.quadraticCurveTo(-.036,.005,0,-.008);const y=new Ft(new on(m,18),new Pe({color:"#6d2c3e",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));y.renderOrder=15;const b=new wn;b.moveTo(-.046,-.064),b.quadraticCurveTo(0,-.045,.046,-.064),b.bezierCurveTo(.042,-.097,-.042,-.097,-.046,-.064);const _=new Ft(new on(b,14),new Pe({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));_.position.set(0,0,.004),_.renderOrder=16,this.yawnGroup.add(y,_),this.yawnGroup.position.set(0,x,p),this.yawnGroup.rotation.x=.14,this.yawnGroup.visible=!1,this.headMount.add(this.yawnGroup);const T=new wn;T.moveTo(0,-.009),T.quadraticCurveTo(.032,.004,.062,-.014),T.bezierCurveTo(.072,-.044,.048,-.094,0,-.094),T.bezierCurveTo(-.048,-.094,-.072,-.044,-.062,-.014),T.quadraticCurveTo(-.032,.004,0,-.009);const w=new Ft(new on(T,18),new Pe({color:"#632234",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));w.renderOrder=16;const v=new wn;v.moveTo(-.039,-.056),v.quadraticCurveTo(0,-.04,.039,-.056),v.bezierCurveTo(.035,-.088,-.035,-.088,-.039,-.056);const M=new Ft(new on(v,14),new Pe({color:"#ff8fa8",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));M.position.set(0,0,.004),M.renderOrder=17,this.yowlGroup.add(w,M),this.yowlGroup.position.set(0,x,p+.001),this.yowlGroup.rotation.x=.14,this.yowlGroup.visible=!1,this.headMount.add(this.yowlGroup),this.lickTongueMesh=new Ft(new ts(.04,16),new Pe({color:"#ff9bb3",depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.lickTongueMesh.scale.set(.88,1.08,1),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032),this.lickTongueMesh.renderOrder=16,this.lickTongueMesh.visible=!1,this.headMount.add(this.lickTongueMesh)}this.buildGamingHeadset(),this.tailCurve=new Si(this.tailRestPts.map(d=>d.clone()),!1,"catmullrom",.5),this.tailLimb=Ia(this.scene,{segments:22,radial:10,fill:this.furSystem.createMaterial("TAIL"),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,capStart:!1}),this.tailHitMeshes.push(this.tailLimb.fill.mesh,...this.tailLimb.caps);const h=new un(.024,.28);h.rotateX(-Math.PI/2);const u=An([{geo:h,matrix:new Le().makeTranslation(-.28,.68,.7)},{geo:h,matrix:new Le().makeTranslation(.28,.68,.7)}]);h.dispose();for(const d of[-1,1]){const g=Ia(this.scene,{segments:16,radial:10,fill:this.furSystem.createMaterial("ARM",d),capGeoStart:this.capGeoStart,capGeoEnd:this.capGeoEnd,order:18}),x=new Ft(a,this.pawMat);x.renderOrder=20;const p=new Ft(u,this.toeMat);p.renderOrder=21,x.add(p);const m=new Ft;m.visible=!1,this.scene.add(x),this.arms.push({s:d,limb:g,paw:x,tuckArc:m,shoulderLocal:new E(d*.54,.78,.22),shoulder:new E,c1:new E,c2:new E,hand:new E})}const f=d=>{const g=new E(d*.28,.34,.62);return{side:d,pos:g,from:g.clone(),last:g.clone(),spring:new Xg(g,3.6,.78),keyId:null,t0:-100,dur:.08,down:!1,lastActive:-100,tuckWeight:1}};this.paws={L:f(-1),R:f(1)},this.angerSprite=new Aa(new Ir({map:Ua("anger"),depthTest:!1,transparent:!0})),this.angerSprite.renderOrder=45,this.angerSprite.visible=!1,this.scene.add(this.angerSprite);for(let d=0;d<3;d++){const g=new Aa(new Ir({map:Ua("dizzyStar"),depthTest:!1,transparent:!0}));g.renderOrder=46,g.visible=!1,this.scene.add(g),this.dizzyStars.push(g)}this.canvas.addEventListener("webglcontextrestored",this.handleContextRestored),this.applyChromaKeyState(),this.resize()}buildGamingHeadset(){const t=wr("#242934",.28,.28,"#8da4c9"),e=wr("#384050",.12,.16,"#7f8da6"),i=wr("#a2afc4",.58,.34,"#e6f0ff"),n=wr("#202530",.2,.2,"#7889a6");this.headsetShaderMats.push(t,e,i,n);const r=[],a=[],o=[],l=[],c=[],h=(N,G,D)=>{const W=new Le,Y=new qi().setFromEuler(new Ki(G[0],G[1],G[2]));return W.compose(new E(...N),Y,new E(...D)),W},u=new Si([new E(-.675,.09,-.015),new E(-.635,.33,-.068),new E(-.36,.495,-.106),new E(0,.535,-.114),new E(.36,.495,-.106),new E(.635,.33,-.068),new E(.675,.09,-.015)],!1,"centripetal"),f=new es(u,28,.046,10,!1),d=f.attributes.position;for(let N=0;N<d.count;N++){const G=d.getZ(N),D=d.getY(N),W=Wt(.18,.52,D);d.setZ(N,G-W*.012)}f.computeVertexNormals(),r.push({geo:f}),c.push(f);const g=[];for(let N=0;N<=12;N++){const G=At(.24,.76,N/12),D=u.getPoint(G);g.push(new E(D.x*.96,D.y-.036,D.z+.012))}const x=new es(new Si(g,!1,"centripetal"),16,.032,8,!1);a.push({geo:x}),c.push(x);for(const N of[-1,1]){const G=[u.getPoint(N<0?.02:.98),u.getPoint(N<0?.09:.91),u.getPoint(N<0?.16:.84)],D=new es(new Si(G),8,.052,8,!1);o.push({geo:D}),c.push(D)}const p=new Cn(.145,.058,12,20);p.rotateY(Math.PI/2);const m=new De(.185,16,12),y=new Cn(.155,.022,10,20);y.rotateY(Math.PI/2);const b=new Cn(.112,.015,8,22);b.rotateY(Math.PI/2);const _=new Vi(.068,.078,.032,14);_.rotateZ(Math.PI/2);const T=new De(.024,10,8),w=new Vi(.036,.042,.09,10);c.push(p,m,y,b,_,T,w);for(const N of[-1,1]){const G=h([N*.652,.045,.012],[0,N*.08,-N*.1],[1,1,1]),D=(W,Y,B,H,k)=>{W.push({geo:Y,matrix:G.clone().multiply(h(B,H,k))})};D(a,p,[0,0,0],[0,0,0],[.95,1.18,.94]),D(r,m,[N*.048,0,0],[0,0,0],[.56,1.12,.9]),D(o,y,[N*.068,0,0],[0,0,0],[.85,1.12,.91]),D(o,_,[N*.132,0,0],[0,0,0],[1,1.08,.92]),D(l,b,[N*.138,0,0],[0,0,0],[1,1.1,.92]),D(l,T,[N*.15,0,0],[0,0,0],[.45,1,1]),D(o,w,[N*.032,.195,-.025],[0,0,N*.16],[1,1,1])}const v=new Si([new E(-.64,-.065,.075),new E(-.585,-.148,.31),new E(-.415,-.168,.495),new E(-.235,-.132,.562)]),M=new Ft(new es(v,16,.017,8,!1),n);this.headsetGroup.add(M);const U=new De(.032,10,8);o.push({geo:U,matrix:h([-.645,-.062,.072],[0,0,0],[1,1,1])}),c.push(U);const P=new De(.044,12,10);a.push({geo:P,matrix:h([-.222,-.128,.568],[0,-.35,.22],[1.32,.88,.88])}),c.push(P),this.headsetGroup.add(new Ft(An(r),t),new Ft(An(a),e),new Ft(An(o),i),new Ft(An(l),this.headsetLedMat));for(const N of c)N.dispose();const F=new Ft(new De(.014,8,6),this.headsetMicLedMat);F.position.set(-.172,-.118,.588),this.headsetGroup.add(F),this.headsetGroup.visible=!1,this.headMount.add(this.headsetGroup)}makePlushPawGeo(){const t=new De(1,18,12),e=t.attributes.position;for(let i=0;i<e.count;i++){const n=e.getX(i),r=e.getY(i),a=e.getZ(i);e.setXYZ(i,n*(1+.1*a),r<0?r*.48:r,a)}return t.computeVertexNormals(),t}radiusAtY(t){const e=Pt(t,0,Sr),i=this.outlineSamplePts;for(let n=0;n<i.length-1;n++){const r=i[n],a=i[n+1];if(e>=r.y&&e<=a.y||e<=r.y&&e>=a.y){const o=a.y-r.y,l=Math.abs(o)>1e-6?Pt((e-r.y)/o,0,1):0;return At(r.x,a.x,l)}}return i[i.length-1].x}buildNoseGeometry(t,e){const i=Math.max(.45,Math.min(1.9,e)),n=new wn;return t==="round"?n.absellipse(0,0,.042*i,.032*i,0,Math.PI*2,!1,0):t==="wide"?(n.moveTo(-.06*i,.014*i),n.quadraticCurveTo(0,.028*i,.06*i,.014*i),n.quadraticCurveTo(.054*i,-.022*i,0,-.03*i),n.quadraticCurveTo(-.054*i,-.022*i,-.06*i,.014*i)):t==="small"?n.absellipse(0,0,.025*i,.019*i,0,Math.PI*2,!1,0):(n.moveTo(-.04*i,.011*i),n.quadraticCurveTo(0,.023*i,.04*i,.011*i),n.quadraticCurveTo(.044*i,.003*i,.011*i,-.022*i),n.quadraticCurveTo(0,-.028*i,-.011*i,-.022*i),n.quadraticCurveTo(-.044*i,.003*i,-.04*i,.011*i)),new on(n,10)}get showRestTongue(){return this.mouthEnabled&&(this.currentContour.mouthShape==="blep"||this.species==="dog"&&this.dogTraits.tongue)}updateMouthTube(t,e,i,n){const r=Math.max(.5,Math.min(1.8,e)),a=i-.032-n*.048,o=.064*r,l=.005*Math.max(.8,Math.sqrt(r));if(t==="smile")this.mouthTube.update((c,h)=>{const u=At(-o*1.05,o*1.05,c),f=a+.006-.034*r*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="flat")this.mouthTube.update((c,h)=>{const u=At(-o*.95,o*.95,c),f=a-.008+.004*Math.sin(c*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l);else if(t==="open"){const c=.03*r,h=.034*r,u=a-.018*r;this.mouthTube.update((f,d)=>{const g=f*Math.PI*2,x=Math.cos(g)*c,p=u+Math.sin(g)*h;d.set(x,p,this.surfaceZ(x,p)+.024+this.faceSnoutZ)},()=>l*1.05)}else this.mouthTube.update((c,h)=>{const u=At(-o,o,c),f=a-.02*r*Math.sin(Math.abs(u)/Math.max(.01,o)*Math.PI);h.set(u,f,this.surfaceZ(u,f)+.024+this.faceSnoutZ)},()=>l)}buildEyebrowsGeometry(t){if(t.eyebrowStyle==="none")return new Xe;const e=[],i=t.eyeScale,n=t.eyeAspect,a=.105-t.eyeOffsetY*.085+.136*i*n+.056,o=.095*Math.max(.75,i);for(const c of[-1,1]){const h=c*.232*t.eyeSpacing,u=new Tn(12,5,this.eyebrowMat,13);t.eyebrowStyle==="thick"?u.update((f,d)=>{const g=h+c*At(-.04,.026,f)*i,x=a+.01*Math.sin(f*Math.PI)+c*(f-.5)*.012;d.set(g,x,this.surfaceZ(g,x)+.028)},f=>(.014+.015*Math.sin(f*Math.PI))*Math.max(.75,i)):t.eyebrowStyle==="angry"?u.update((f,d)=>{const g=h+c*At(-o,o,f),x=a+At(-.028,.032,f);d.set(g,x,this.surfaceZ(g,x)+.028)},f=>.011+.005*Math.sin(f*Math.PI)):t.eyebrowStyle==="worried"?u.update((f,d)=>{const g=h+c*At(-o,o,f),x=a+At(.028,-.028,f)+.008*Math.sin(f*Math.PI);d.set(g,x,this.surfaceZ(g,x)+.028)},f=>.009+.004*Math.sin(f*Math.PI)):u.update((f,d)=>{const g=h+c*At(-o,o,f),x=a-.008+.028*Math.sin(f*Math.PI);d.set(g,x,this.surfaceZ(g,x)+.028)},f=>.008+.003*Math.sin(f*Math.PI)),e.push({geo:u.mesh.geometry})}const l=An(e);for(const c of e)c.geo.dispose();return l}buildEarGeometry(t){let e;switch(t){case"round":e=[[.16,-.04],[.21,.02],[.22,.09],[.2,.16],[.155,.215],[.09,.252],[.032,.268],[0,.272]];break;case"tall":e=[[.19,-.05],[.18,.06],[.155,.18],[.12,.3],[.072,.4],[.032,.455],[.01,.472],[0,.478]];break;case"small":e=[[.18,-.04],[.165,.03],[.14,.1],[.105,.165],[.062,.215],[.026,.242],[0,.25]];break;case"wide":e=[[.28,-.05],[.26,.04],[.22,.14],[.165,.24],[.098,.32],[.04,.365],[.012,.38],[0,.386]];break;case"erect":e=[[.3,-.07],[.306,.04],[.292,.15],[.262,.27],[.216,.37],[.158,.445],[.096,.492],[.042,.516],[0,.528]];break;case"folded":e=[[.21,-.04],[.2,.03],[.18,.11],[.145,.19],[.098,.25],[.045,.285],[0,.295]];break;case"floppy":e=[[.08,.08],[.145,.02],[.185,-.08],[.21,-.22],[.205,-.36],[.16,-.47],[.085,-.53],[0,-.55]];break;default:e=[[.23,-.05],[.21,.03],[.18,.12],[.135,.21],[.082,.28],[.036,.322],[.012,.336],[0,.34]];break}const i=[new bt(0,e[0][1]),...e.map(([r,a])=>new bt(r,a))],n=new Ds(new qo(i).getSpacedPoints(20),26);if(t==="folded"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=Wt(.06,.29,l),u=l-h*h*.14,f=c+h*.22;r.setXYZ(a,o,u,f)}n.computeVertexNormals()}else if(t==="floppy"){const r=n.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),l=r.getY(a),c=r.getZ(a),h=Wt(.06,-.54,l);r.setXYZ(a,o,l,c*.82+h*.13)}n.computeVertexNormals()}return n.setAttribute("rest",n.attributes.position.clone()),n}buildWhiskersGeometry(){const t=this.currentContour.headWidth,e=this.currentContour.whiskerLength;if(e<=.01)return new Xe;const i=.38*At(1,t,.55),n=[];for(const a of[-1,1])for(let o=0;o<3;o++){const l=new Tn(8,4,this.whiskerMat,12),c=-.085-o*.048,h=a*i,u=this.surfaceZ(h,c)+.012,f=new E(h,c,u),d=new E(a*(i+.1*e),c-(.008+o*.006)*e,u-.03*e),g=new E(a*(i+.2*e),c-(.022+o*.016)*e,u-.09*e);l.update((x,p)=>{const m=1-x;p.set(m*m*f.x+2*m*x*d.x+x*x*g.x,m*m*f.y+2*m*x*d.y+x*x*g.y,m*m*f.z+2*m*x*d.z+x*x*g.z)},x=>.0042*(1-.35*x)),n.push({geo:l.mesh.geometry})}const r=An(n);for(const a of n)a.geo.dispose();return r}applyContourGeometry(t){const e=t.contour??Do(t);this.currentContour=e,this.tailFluffy=!!t.tailFluffy,this.headMount.scale.setScalar(this.species==="dog"?br:1);const i=[e.faceShape,e.headWidth.toFixed(3),e.jawSquareness.toFixed(3),e.earShape,e.earScale.toFixed(3),e.earSpacing.toFixed(3),e.earTilt.toFixed(3),e.eyeScale.toFixed(3),e.eyeAspect.toFixed(3),e.eyeSpacing.toFixed(3),e.eyeOffsetY.toFixed(3),e.noseShape,e.noseScale.toFixed(3),e.noseOffsetY.toFixed(3),e.mouthShape,e.mouthScale.toFixed(3),e.mouthOffsetY.toFixed(3),e.whiskerLength.toFixed(3),e.eyebrowStyle,e.blushScale.toFixed(3),e.bodyChubbiness.toFixed(3),this.species].join("|");if(i===this.lastContourKey)return;this.lastContourKey=i,this.faceSnoutZ=this.species==="dog"?.13*this.dogTraits.muzzle:0;const n=this.faceSnoutZ,r=e.headWidth,a=e.jawSquareness,o=e.bodyChubbiness,l=e.faceShape==="fox",c=e.faceShape==="wide",h=e.faceShape==="oval",u=[[0,0],[.46*At(1,o,.65),.006],[.6*o,.06],[.74*o,.19],[.8*o,.43],[.76*o,.67],[.68*o,.91],[.6*At(o,r,.25),1.12],[.57*At(o,r,.55)*(1+a*.06-(l?.08:0)),1.32],[.65*r*(l?.9:c?1.04:1)*(1+a*.05),1.5],[.61*r*(1+a*.08)*(h?.96:1),1.69],[.52*r*(1+a*.18)*(h?.95:1),1.87],[.34*r*(1+a*.38),1.948-a*.018+(h?.025:0)],[0,Sr-a*.022+(h?.04:0)]],f=new Si((this.species==="dog"?u.map(([B,H])=>{if(H>=1.32)return[B*br,Hi+(H-Hi)*br];const k=Wt(.86,1.32,H);return[B*k,H]}):u).map(([B,H])=>new E(B,H,0)),!1,"centripetal");this.outlineSamplePts=f.getSpacedPoints(360);const d=f.getSpacedPoints(48).map(B=>new bt(Math.max(0,B.x),B.y));d[0].x=0,d[d.length-1].x=0;const g=new Ds(d,56),x=g.attributes.position;for(let B=0;B<x.count;B++){let H=x.getX(B);const k=x.getY(B);let et=x.getZ(B);if(a>.02){const rt=Wt(1.24,1.46,k)*(1-Wt(1.9,1.97,k)),gt=a*rt;if(gt>.005){const Ot=Math.hypot(H,et);if(Ot>1e-5){const J=Math.abs(H/Ot),ct=Math.abs(et/Ot),mt=At(2,4.4,gt),Rt=1/Math.pow(Math.pow(J,mt)+Math.pow(ct,mt),1/mt);H*=At(1,Rt,.85),et*=At(1,Rt,.72)}}}x.setXYZ(B,H,k,et*Qn)}g.computeVertexNormals(),g.setAttribute("rest",g.attributes.position.clone());const p=this.bodyGeo;this.bodyGeo=g,this.bodyMesh.geometry=g,p.dispose();const m=this.buildEarGeometry(e.earShape),y=this.earGeo;this.earGeo=m,this.earMountX=(e.earShape==="floppy"?.5*r+a*.05:.295*At(1,r,.78)+a*.075+(e.earShape==="round"?.05:e.earShape==="folded"?.06:0))*e.earSpacing,this.earMountY=(e.earShape==="floppy"?.1+a*.04:.255+a*.105+(e.earShape==="round"?.068:e.earShape==="small"?.065:e.earShape==="folded"?.025:0))+(h?.028:0),this.earBaseTilt=(e.earShape==="wide"?.24:e.earShape==="round"?.3:e.earShape==="small"?.14:e.earShape==="folded"?.44:e.earShape==="floppy"?-.24:e.earShape==="erect"?.12:.06)+e.earTilt,this.earBaseScale=e.earScale;const b=this.species==="dog"?e.earShape==="floppy"?.55:.66:1;this.species==="dog"&&e.earShape==="floppy"&&(this.earMountY-=.05,this.earBaseScale*=1.15);for(const B of this.ears)B.mesh.geometry=m,B.tilt=this.earBaseTilt,B.group.scale.set(this.earBaseScale,this.earBaseScale*1.04,this.earBaseScale*b);y.dispose();const _=e.eyeScale,T=e.eyeAspect;this.eyePatchRx=Nr*Math.max(1,_*1.05),this.eyePatchRy=Fr*Math.max(1,_*T*1.05);const w=.105-e.eyeOffsetY*.085,v=e.blushScale;for(const B of this.eyes){const H=B.s*.232*e.eyeSpacing,k=w;B.mat.uniforms.uTilt.value=B.s*(this.species==="dog"?-.02:-.09);const et=B.mesh.geometry;B.mesh.geometry=this.makeCurvedFacePatchGeo(H,k,this.eyePatchRx,this.eyePatchRy,.024,20),et.dispose();const rt=B.blush.geometry;B.blush.geometry=this.makeCurvedFacePatchGeo(H+B.s*(.06*r),k-.155,.1*v,.056*v,.016,8),rt.dispose();const gt=.132*_;B.closedArcTube.update((J,ct)=>{const mt=H+At(-gt,gt,J),Rt=k-.042*_*Math.sin(J*Math.PI);ct.set(mt,Rt,this.surfaceZ(mt,Rt)+.028)},J=>.012+.005*Math.sin(J*Math.PI)),B.squintSlitTube.update((J,ct)=>{const mt=H+At(-gt,gt,J),Rt=k-.012*_*Math.sin(J*Math.PI)-B.s*(J-.5)*.016*_;ct.set(mt,Rt,this.surfaceZ(mt,Rt)+.028)},J=>.011+.004*Math.sin(J*Math.PI));const Ot=.128*_;B.happyArcTube.update((J,ct)=>{const mt=H+At(-Ot,Ot,J),Rt=k-.014+.05*_*Math.sin(J*Math.PI);ct.set(mt,Rt,this.surfaceZ(mt,Rt)+.028)},J=>.012+.005*Math.sin(J*Math.PI))}const M=-.042-e.noseOffsetY*.055;this.noseBaseY=M;const U=this.noseMesh.geometry;this.noseMesh.geometry=this.buildNoseGeometry(e.noseShape,e.noseScale),U.dispose(),this.noseMesh.position.set(0,M,this.surfaceZ(0,M)+.024+n);const P=this.species==="dog"?1.45:1;this.noseMesh.scale.set(P,P*.94,1);const F=-.092-e.mouthOffsetY*.048,N=Math.max(this.surfaceZ(0,F),this.surfaceZ(0,F-.06))+.03+n;this.yawnGroup.position.set(0,F,N),this.yowlGroup.position.set(0,F,N+.001),this.lickTongueMesh.position.set(0,-.112,this.surfaceZ(0,-.112)+.032+n),this.updateMouthTube(e.mouthShape,e.mouthScale,M,e.mouthOffsetY);const G=M-.034-e.mouthOffsetY*.048,D=this.species==="dog"&&this.dogTraits.tongue?Math.max(.6,this.dogTraits.muzzle):0;if(D>0){const B=this.surfaceZ(0,-.062)+.024+n;this.blepMesh.position.set(0,-.062-.082*.62,B-.012),this.blepMesh.scale.set(e.mouthScale*(1+D*1),e.mouthScale*(1+D*.9),1),this.blepMesh.rotation.x=-.28}else this.blepMesh.position.set(0,G,this.surfaceZ(0,G-.02)+.022+n),this.blepMesh.scale.setScalar(e.mouthScale),this.blepMesh.rotation.x=0;const W=this.whiskerMesh.geometry;this.whiskerMesh.geometry=this.buildWhiskersGeometry(),W.dispose(),this.whiskerMesh.visible=e.whiskerLength>.01&&this.species!=="dog";const Y=this.eyebrowMesh.geometry;this.eyebrowMesh.geometry=this.buildEyebrowsGeometry(e),Y.dispose(),this.eyebrowMesh.visible=e.eyebrowStyle!=="none"}surfaceZ(t,e){const i=Hi+e;let n=Math.max(.05,this.radiusAtY(i));this.species==="dog"&&i>=1.32&&(n/=br);const r=Pt(t/n,-.985,.985),a=this.currentContour.jawSquareness;if(a>.02){const o=Wt(1.24,1.46,i)*(1-Wt(1.9,1.97,i)),l=a*o;if(l>.005){const c=At(2,4.4,l),h=Math.pow(Math.max(0,1-Math.pow(Math.abs(r),c)),1/c);return n*Qn*h}}return n*Qn*Math.sqrt(Math.max(0,1-r*r))}makeCurvedFacePatchGeo(t,e,i,n,r,a=16){const o=new un(2,2,a,a),l=o.attributes.position;for(let c=0;c<l.count;c++){const h=l.getX(c),u=l.getY(c),f=t+h*i,d=e+u*n;l.setXYZ(c,f,d,this.surfaceZ(f,d)+r)}return o.computeVertexNormals(),o.computeBoundingSphere(),o}spineWeight(t){return Wt(.14,1.75,t)**1.45}sinkWeight(t){return Wt(.18,Sr,t)}attachLocal(t,e){const i=this.spineWeight(t.y),n=1+this.bend.bellySwell*Wt(1.3,.65,t.y)*Wt(0,.25,t.y);return e.set(t.x*n+this.bend.x*i,t.y*(1-this.bend.squash*this.sinkWeight(t.y)),t.z*n+this.bend.z*i).applyMatrix4(this.catRoot.matrixWorld)}deformCatBody(){this.furSystem.setBodyDeform(this.bend.x,this.bend.z,this.bend.squash,this.bend.bellySwell,this.headRot.pitch,this.headRot.yaw,this.headRot.roll,this.species==="cat"?this.stanceAmt:0,this.stanceHeadDrop)}placeHeadAndCollar(){const t=this.spineWeight(Hi),e=this.sinkWeight(Hi),i=this.species==="dog",n=this.stanceHeadDrop;if(this.headMount.position.set(this.bend.x*t+this.dogHeadOffX,Hi*(1-this.bend.squash*e)+(i?this.dogHeadDrop+this.dogHeadOffY:0)-n,this.bend.z*t+this.dogHeadOffZ),this.headMount.rotation.set(this.headRot.pitch,this.headRot.yaw+this.dogHeadYaw,this.headRot.roll+this.dogHeadRoll,"YXZ"),!this.collarGroup.visible)return;const r=this.collarY-.18*Pt(this.headRot.pitch+.06,0,.45)-n*.55,a=this.radiusAtY(r)/Math.max(.05,this.collarR);this.collarGroup.scale.set(a,1,a);const o=this.spineWeight(r),l=(this.spineWeight(r+.01)-this.spineWeight(r-.01))/.02;this.collarGroup.position.set(this.bend.x*o,r*(1-this.bend.squash*this.sinkWeight(r)),this.bend.z*o);const c=Pt(Math.atan(this.bend.z*l)*.45,-.16,.16),h=Pt(-Math.atan(this.bend.x*l)*.45,-.16,.16);this.collarGroup.rotation.set(c,0,h),this.bellGroup.rotation.set(-c,0,-h)}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?t.clientWidth:this.canvas.clientWidth||640),i=Math.max(1,t?t.clientHeight:this.canvas.clientHeight||420),n=Math.min(this.dprCap,window.devicePixelRatio||1),r=Math.abs(this.renderer.getPixelRatio()-n)>.001;r&&this.renderer.setPixelRatio(n),this.renderer.getSize(this.viewportSize),(r||e!==this.viewportSize.x||i!==this.viewportSize.y)&&this.renderer.setSize(e,i,!1),this.camera.view?.enabled&&this.camera.clearViewOffset(),this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.lastCamKey=""}renderSnapshot(){!this.disposed&&!this.isContextLost()&&this.renderer.render(this.scene,this.camera)}start(){this.disposed||this.rafId!==null||this.idleTimer!==null||(this.lastFrameMs=performance.now(),this.nextActiveFrameMs=0,this.directRafMs=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}stop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.idleTimer!==null&&(window.clearTimeout(this.idleTimer),this.idleTimer=null),this.isIdlePacing=!1,this.nextActiveFrameMs=0,this.directRafMs=null}setGameActive(t){const e=!!t;this.gameActive!==e&&(this.gameActive=e,!e&&!this.disposed&&this.idleTimer!==null&&!this.isIdlePacing&&(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.nextActiveFrameMs=0,this.rafId=requestAnimationFrame(this.renderFrame)))}setFpsCap(t){this.fpsCap=t===30?30:t===60?60:0}setDprCap(t){const e=Math.min(1.5,Math.max(.5,t));Math.abs(e-this.dprCap)<1e-4||(this.dprCap=e,this.resize())}setEyeGazeMode(t){this.eyeGazeMode=t==="window"?"window":"screen"}isContextLost(){if(this.disposed)return!0;try{return this.renderer.getContext().isContextLost()}catch{return!0}}dispose(){if(!this.disposed){this.disposed=!0,this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestored),this.stop(),this.scene.traverse(t=>{const e=t;e.geometry&&e.geometry.dispose();const i=e.material;if(Array.isArray(i))for(const n of i)n.map?.dispose(),n.dispose();else i&&(i.map?.dispose(),i.dispose())}),this.capGeoStart.dispose(),this.capGeoEnd.dispose(),qg(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}}}renderFrame=t=>{if(this.disposed)return;const e=this.rafId;if(this.directRafMs!==null&&t>this.directRafMs){const u=t-this.directRafMs;u>=2.5&&u<=25&&(this.refreshMs=Math.min(1e3/60,u))}this.directRafMs=t;const i=this.gameActive||this.fpsCap===30;if(!this.isIdlePacing&&this.nextActiveFrameMs>0){const u=Math.min(2.2,this.refreshMs*.35);if(t+u<this.nextActiveFrameMs){this.rafId=requestAnimationFrame(this.renderFrame);return}}const n=performance.now(),r=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,this.update(r),this.renderer.render(this.scene,this.camera),this.rafId!==e)return;const a=Math.abs(this.sHeadset.v)>.02||Math.abs(this.sHeadset.x-(this.headsetOn?1:0))>.01,o=this.elapsed-this.lastInput<3||this.elapsed-this.cursorActiveAt<2.4||this.isCross||this.petting||this.idleAct!==null||this.scruffAmt>.02||this.dizzyAmt>.02||this.peekAmt>.01&&this.peekAmt<.99||Math.abs(this.sPeek.v)>.02||Math.abs(this.sPeekHover.v)>.02||this.boopAmt>.02||this.chinAmt>.02||this.tailGlanceAmt>.02||this.tailYowlAmt>.02||this.tailRecoil>.02||this.elapsed<this.curiousUntil||this.fxList.some(u=>u.kind!=="z")||this.sleepAmt>.02&&this.sleepAmt<.98||this.privacyClose>.01&&this.privacyClose<.99||a||Math.abs(this.sOrbitAz.v)>.05||Math.abs(this.sOrbitEl.v)>.05;if(this.sleepAmt>.96?this.sleepTrimSent||(this.sleepTrimSent=!0,this.onDeepSleep?.()):this.sleepAmt<.2&&(this.sleepTrimSent=!1),o){if(this.gameActive){this.nextActiveFrameMs=0,this.directRafMs=null;const d=performance.now()-n,g=Math.max(8,Math.round(42-d-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!1,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},g);return}const u=1e3/(i?30:60),f=this.nextActiveFrameMs;this.nextActiveFrameMs=f>0&&t-f<u?f+u:t+u,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame);return}this.nextActiveFrameMs=0,this.directRafMs=null;const l=performance.now()-n,c=this.sleepAmt>.95?this.gameActive?110:85:this.gameActive?75:55,h=Math.max(4,Math.round(c-l-this.refreshMs*.35));this.rafId=null,this.isIdlePacing=!0,this.idleTimer=window.setTimeout(()=>{this.idleTimer=null,this.isIdlePacing=!1,!this.disposed&&(this.rafId=requestAnimationFrame(this.renderFrame))},h)};setCatSkin(t){if(this.currentSkin=t,t.id==="dafeiyu")return;this.applyContourGeometry(t);const e=Vg(t,this.renderStyle);this.currentPalette=e,this.furSystem.applyPalette(e,t.spots||[]),this.toeMat.color.set(e.toe),this.whiskerMat.color.set(e.whisker),this.whiskerMat.opacity=e.whiskerOpacity,this.blushMat.color.set(e.blush||"#f4889e"),this.lidArcMat.color.set(e.lid),this.squintMat.color.set(e.squintLine),this.tuckLineMat.color.set(e.isDarkFur?"#b2b8c4":"#7b6e64"),this.tuckLineMat.opacity=e.isDarkFur?.36:.24;const i=!!e.nose&&this.currentContour.noseShape!=="none";this.mouthEnabled=!!e.mouth&&this.currentContour.mouthShape!=="none",this.faceGroup.visible=i||this.mouthEnabled,this.noseMesh.visible=i,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue,e.nose&&this.noseMat.color.set(e.nose),e.mouth&&this.mouthMat.color.set(e.mouth),this.eyebrowMat.color.set(e.eyebrow||e.lid);const n=this.currentContour.pupilShape==="round"?1:this.currentContour.pupilShape==="slit"?2:this.currentContour.pupilShape==="dot"?3:this.currentContour.pupilShape==="star"?4:0,r=e.isDarkFur?"#0b0c10":e.lid;for(const a of this.eyes){const o=a.s===1&&e.rightEyeTop?e.rightEyeTop:e.eyeTop,l=a.s===1&&e.rightEyeBottom?e.rightEyeBottom:e.eyeBottom;a.mat.uniforms.uEyeTop.value.set(o),a.mat.uniforms.uEyeBottom.value.set(l),a.mat.uniforms.uPupilCol.value.set(e.pupil),a.mat.uniforms.uLashCol.value.set(r),a.mat.uniforms.uRestSquint.value=this.currentContour.eyeSquint,a.mat.uniforms.uPupilShape.value=n,a.mat.uniforms.uIs3D.value=this.renderStyle==="3d"?1:0,a.mat.uniforms.uLimbalAmt.value=e.isDarkFur?.22:.56}this.wakeRendering()}setRenderStyle(t){if(this.renderStyle===t)return;this.renderStyle=t;const e=t==="3d"?1:0;for(const i of this.headsetShaderMats)i.uniforms.uIs3D.value=e;this.currentSkin&&this.setCatSkin(this.currentSkin)}setCollar(t){this.collarId=t,t==="none"?this.collarGroup.visible=!1:(this.collarGroup.visible=!0,this.collarMat.color.set(Yg[t]),this.placeHeadAndCollar())}setHeadphones(t){const e=!!t;e!==this.headsetOn&&(this.headsetOn=e,e&&this.sHeadset.kick(1.8),this.wakeRendering())}setChromaKeyBg(t){const e=typeof t=="string"&&t.trim()?t.trim():null;this.chromaKeyBg=e,this.applyChromaKeyState(),this.wakeRendering()}applyChromaKeyState(){this.disposed||(this.chromaKeyBg?(this.renderer.setClearColor(new zt(this.chromaKeyBg),1),this.catShadow.visible=!1):(this.renderer.setClearColor(0,0),this.catShadow.visible=this.shadowEnabled&&Pt(this.peekAmt,0,1)<.35))}setRenderScale(t){const e=Pt(t,.2,2);Math.abs(e-this.renderScale)>1e-4&&(this.renderScale=e,this.wakeRendering())}onPrivacyTyping(){this.privacyMode&&(this.sSquash.kick(.22),this.wakeRendering())}getSleepStatus(){return{asleep:this.asleep,sleepAmt:this.sleepAmt,idleSec:Math.max(0,this.elapsed-this.lastInput),sleepAfterSec:this.embedded?18:28}}setPrivacyMode(t){this.privacyMode=t,t&&(this.paws.L.down=!1,this.paws.R.down=!1,this.isCross=!1,this.curiousUntil=-100,this.dizzyUntil=-100,this.dizzyAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.resetScruffShakeDetector()),this.wakeRendering()}addOrbitDelta(t,e){this.orbitAzimuthTarget=Pt(this.orbitAzimuthTarget+t,-165,165),this.orbitElevTarget=Pt(this.orbitElevTarget+e,6,58),this.wakeRendering()}resetOrbit(){this.orbitAzimuthTarget=0,this.orbitElevTarget=24.5,this.wakeRendering()}triggerCuriousDemo(t=3.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=this.elapsed+t,this.sCurious.kick(2.4),this.sEars.kick(2.2)}triggerCrossDemo(t=!0){this.wake("gentle"),this.wakeAt=-100,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.annoy=1,this.lastPoke=this.elapsed,this.isCross=!0,this.crossSince=this.elapsed,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.sCross.kick(2.6),this.sEars.kick(-1.8),t&&this.species!=="dog"&&$t.playHiss(),this.wakeRendering()}triggerSleepDemo(){this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.asleep=!0,this.lastInput=this.elapsed-90,this.nextZ=this.elapsed+.45,this.wakeRendering()}triggerHappyDemo(t=2.6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),this.species!=="dog"?$t.playVoice($n("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1}):(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),$t.playVoice($n("dog","happy")??"dog-happy-bark1",{gain:.25,rate:1.04+Math.random()*.05})),this.wakeRendering())}triggerWakeDemo(){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.idleAct=null,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.wakeRendering()}startIdleVignette(t,e,i=Math.random()<.5?-1:1){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.curiousUntil=-100,this.boopUntil=-100,this.chinUntil=-100,this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:t,t0:this.elapsed,dur:e,side:i},this.nextIdleAct=this.elapsed+e+3.6+Math.random()*4,t==="yawn"&&$t.playYawn(this.species),this.wakeRendering()}triggerDozeDemo(){this.startIdleVignette("doze",3.5)}triggerYawnDemo(){this.startIdleVignette("yawn",2.5)}triggerStretchDemo(){this.startIdleVignette("stretch",2.7)}triggerGroomDemo(){this.startIdleVignette("groom",3.4)}triggerKneadDemo(){this.startIdleVignette("knead",4)}setDogSit(t){this.dogSitTarget=Pt(t,0,1),this.wakeRendering()}triggerBarkDemo(t=1.4){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),$t.playVoice($n("dog","angry")??"dog-angry-growl",{gain:.6,rate:.95+Math.random()*.1,onFallback:()=>$t.playBark()}),this.wakeRendering())}triggerWagDemo(t=2.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.55),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),$t.playVoice($n("dog","happy")??"dog-happy-bark1",{gain:.5,onFallback:()=>$t.playBark()}),this.wakeRendering())}triggerTailRaise(t=2.8){this.species!=="dog"&&(this.tailRaiseUntil=Math.max(this.tailRaiseUntil,this.elapsed+t),this.wakeRendering())}triggerGreetDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.species==="dog"?(this.dogBarkUntil=Math.max(this.dogBarkUntil,this.elapsed+.9),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),$t.playVoice($n("dog","happy")??"dog-happy-bark1",{gain:.45,onFallback:()=>$t.playBark()})):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+t),this.sSquash.kick(.32),$t.playVoice($n("cat","happy")??"cat-happy-mew",{gain:.4,rate:.96+Math.random()*.1}),this.triggerTailRaise(t)),this.wakeRendering()}triggerSniffDemo(t=2.8){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogSniffUntil=Math.max(this.dogSniffUntil,this.elapsed+t),this.wakeRendering())}setDogBellyUp(t){this.dogBellyUpTarget=this.species==="dog"?Pt(t,0,1):0,this.wakeRendering()}triggerBellyUp(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=Math.max(this.dogBellyUpUntil,this.elapsed+t),this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+t),this.wakeRendering())}triggerRoll(t=1.6){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogRollDur=Math.max(.5,t),this.dogRollStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogRollDur+.8),this.wakeRendering())}triggerTailChase(t=2.2){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogBellyUpUntil=-100,this.dogChaseDur=Math.max(.8,t),this.dogChaseStart=this.elapsed,this.dogWagUntil=Math.max(this.dogWagUntil,this.elapsed+this.dogChaseDur),this.wakeRendering())}triggerShake(t=.9){this.species==="dog"&&(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.dogSitTarget=0,this.dogShakeDur=Math.max(.3,t),this.dogShakeStart=this.elapsed,this.wakeRendering())}triggerBathDemo(t=1.4){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.dogSitTarget=0,this.species==="dog"?(this.dogShakeDur=Math.max(.4,t),this.dogShakeStart=this.elapsed):(this.sSquash.kick(.9),this.tailRaiseUntil=-100);for(let e=0;e<7;e++){const i=e%2===0?-1:1;this.spawnFx("sweat",new E(i*(.16+Math.random()*.3),1.32+Math.random()*.34,-.05+Math.random()*.42),new E(i*(.1+Math.random()*.16),-.42-Math.random()*.22,.04),.12+Math.random()*.05,.55+Math.random()*.25)}this.wakeRendering()}triggerScratchDemo(){this.startIdleVignette("scratch",3.8)}triggerEatFishDemo(t=5.2){this.startFeed("fish",t)}triggerDrinkDemo(t=4.4){this.startFeed("water",t)}triggerHuntDemo(t=6){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.ensureHuntProp(),this.huntUntil=this.elapsed+t,this.huntStartAt=this.elapsed,this.huntPounce=0,this.nextIdleAct=this.elapsed+t+3.4+Math.random()*3,this.wakeRendering())}setTravel(t){this.travelTarget=Pt(t,0,1),this.travelTarget>.001&&this.ensureTravelProp()}setFriendPresence(t,e=1,i=!1){if(this.friendTarget=Pt(t,0,1),this.friendSide=e<0?-1:1,this.friendTarget>.001&&this.ensureFriend(),this.friendEarL&&this.friendEarR){const n=i?1:0;this.friendEarL.rotation.z=-.35-n*1.05,this.friendEarR.rotation.z=.35+n*1.05,this.friendEarL.scale.set(.038,.052-n*.016,.03),this.friendEarR.scale.set(.038,.052-n*.016,.03)}}ensureFriend(){if(this.friendGroup)return;const t=new Fe,i=this.currentPalette?.fur??"#b0a89c",n=new Pe({color:i}),r=new De(1,16,12),a=r.attributes.position;for(let m=0;m<a.count;m++){const y=a.getY(m),b=1-Math.max(0,y)*.32;a.setXYZ(m,a.getX(m)*b,y,a.getZ(m)*b)}r.computeVertexNormals();const o=new Ft(r,n);o.scale.set(.3,.34,.26),o.position.set(0,.34,0);const l=new De(1,16,12);l.scale(1.16,.96,1);const c=new Ft(l,n);c.scale.setScalar(.225),c.position.set(0,.78,.02);const h=new Yr(1,1,12);h.scale(.34,1,.2);const u=new Ft(h,n);u.position.set(-.105,.955,.01),u.scale.set(.038,.052,.03),u.rotation.z=-.35;const f=new Ft(h,n);f.position.set(.105,.955,.01),f.scale.set(.038,.052,.03),f.rotation.z=.35;const d=new De(.0175,8,6),g=new Pe({color:"#20222a"}),x=new Ft(d,g);x.position.set(-.07,.8,.205);const p=new Ft(d,g);p.position.set(.07,.8,.205),t.add(o,c,u,f,x,p),t.visible=!1,this.scene.add(t),this.friendGroup=t,this.friendBody=o,this.friendHead=c,this.friendEarL=u,this.friendEarR=f}ensureTravelProp(){if(this.travelGroup)return;const t=new Fe;this.furSystem.createMaterial("PAW");const e=new Pe({color:"#c4683f"}),i=new Pe({color:"#5a3722"}),n=new dn(.15,.185,.075),r=new Ft(n,e),a=new Cn(.03,.0085,8,14,Math.PI),o=new Ft(a,i);o.position.set(0,.096,0);const l=new Ft(new dn(.151,.022,.077),i);l.position.set(0,.032,0);const c=new Ft(new dn(.151,.022,.077),i);c.position.set(0,-.032,0);const h=new De(.017,10,8),u=new Ft(h,i);u.position.set(-.058,-.1,.02);const f=new Ft(h,i);f.position.set(.058,-.1,.02),t.add(r,o,l,c,u,f),t.position.set(0,-.235,this.surfaceZ(0,-.2)+.055),t.rotation.x=.18,t.visible=!1,this.headMount.add(t),this.travelGroup=t}ensureHuntProp(){if(this.huntGroup)return;const t=new Fe,e=this.furSystem.createMaterial("PAW"),i=new De(1,16,12);i.scale(1.55,.86,.92);const n=new Ft(i,e);n.scale.setScalar(.055);const r=new De(1,10,8);r.scale(.86,1,.42);const a=new Ft(r,e);a.position.set(-.018,.052,.008),a.scale.setScalar(.03);const o=new Ft(r,e);o.position.set(.018,.052,.008),o.scale.setScalar(.03);const l=new Vi(.0045,.0022,.115,8);l.rotateZ(Math.PI/2);const c=new Ft(l,e);c.position.set(-.1,.012,0),c.rotation.y=.34,t.add(n,a,o,c),t.visible=!1,this.catRoot.add(t),this.huntGroup=t,this.huntMouseMesh=t}startFeed(t,e){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.feedItem=t,this.ensureFeedProp(t),this.feedUntil=this.elapsed+e,this.feedPhase=this.elapsed,this.nextIdleAct=this.elapsed+e+3.6+Math.random()*3,this.wakeRendering())}ensureFeedProp(t){if(this.feedGroup||(this.feedGroup=new Fe,this.feedGroup.visible=!1,this.catRoot.add(this.feedGroup)),t==="fish"&&!this.feedFishMesh){const e=new De(1,18,12),i=e.attributes.position;for(let l=0;l<i.count;l++){const c=i.getX(l),h=i.getY(l),u=i.getZ(l);i.setXYZ(l,c*2.05,h*.62,u*(c>0?.72:.52))}e.computeVertexNormals();const n=new Ft(e,this.furSystem.createMaterial("PAW"));n.scale.setScalar(.115);const r=new Yr(1,1,3);r.scale(.3,.24,.1);const a=new Ft(r,n.material);a.position.set(-.3,0,0),a.rotation.z=Math.PI/2;const o=new Ft;o.add(n),o.add(a),o.position.set(.02,.075,.42),o.rotation.y=.22,this.feedFishMesh=o,this.feedGroup.add(o)}if(t==="water"&&!this.feedBowlMesh){const e=new Fe,i=new Vi(.15,.116,.085,22,1,!0),n=this.furSystem.createMaterial("PAW"),r=new Ft(i,n);r.position.y=.0425;const a=new ts(.116,22);a.rotateX(-Math.PI/2);const o=new Ft(a,n),l=new ts(.132,22);l.rotateX(-Math.PI/2);const c=new Pe({color:"#8fd0e8",transparent:!0,opacity:.86}),h=new Ft(l,c);h.position.y=.068,e.add(r,o,h),e.position.set(.02,.006,.44),this.feedBowlMesh=e,this.feedGroup.add(e)}}setGait(t,e=1.6){this.gait.amt=Pt(t,0,1),this.gait.speed=Pt(e,0,6),this.gait.amt<=.001&&(this.roamFacingTarget=0)}setIdlePacingEnabled(t){this.idlePacingEnabled=!!t,!t&&(this.idleAct=null,this.asleep=!1,this.dozeDoneThisIdle=!1,this.yawnDoneThisIdle=!1)}setRoamFacing(t){this.roamFacingTarget=Pt(t,-1,1)}setProne(t){this.proneAmt=Pt(t,0,1)}setMuzzle(t){this.muzzleAmt=Pt(t,0,1),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.muzzleMesh&&(this.muzzleMesh.visible=this.muzzleAmt>.001)}ensureMuzzleMesh(){if(this.muzzleMesh)return;const t=this.faceSnoutZ,e=.106,i=.09,n=.092,r=-.062,a=new De(1,20,14),o=a.attributes.position;for(let h=0;h<o.count;h++){const u=o.getZ(h);u<0&&o.setZ(h,u*.55)}a.computeVertexNormals();const l=this.furSystem.createMaterial("PAW"),c=new Ft(a,l);c.renderOrder=10,c.position.set(0,r,this.surfaceZ(0,r)+.024+t-n),c.scale.set(e,i,n),this.muzzleMesh=c,this.headMount.add(c)}setSpecies(t){if(this.species===t)return;this.species=t,this.furSystem.uniforms.uDogMask.value=t==="dog"?1:0,this.furSystem.uniforms.uDogBrow.value=t==="dog"?this.dogTraits.browMask:0,this.dogSitTarget=0,this.dogSitAmt=0,this.dogBarkUntil=-100,this.dogWagUntil=-100,this.dogSniffUntil=-100,this.dogBellyUpTarget=0,this.dogBellyUpAmt=0,this.dogBellyUpUntil=-100,this.dogRollStart=-100,this.dogChaseStart=-100,this.dogShakeStart=-100,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.dogBodyGroup||this.buildDogBody(),this.dogBodyGroup&&(this.dogBodyGroup.visible=t==="dog");const e=this.dogHitMeshes;for(const i of e){const n=this.petMeshes.indexOf(i);t==="dog"?n<0&&this.petMeshes.push(i):n>=0&&this.petMeshes.splice(n,1)}this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.wakeRendering()}setEyesFollowCursor(t){this.eyesFollowCursor=!!t,this.eyesFollowCursor||(this.cursorNdc.set(0,0),this.cursorActiveAt=-100),this.wakeRendering()}setShadowEnabled(t){this.shadowEnabled=!!t,this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&this.peekAmt<.35,this.wakeRendering()}buildCatQuadBody(){const i=new Fe;i.name="catQuadBody";const n=this.furSystem.createMaterial("QUADRUPED"),r=(p,m,y,b=[0,0,0,0],_)=>{const T=m.attributes.position.count;m.setAttribute("rest",m.attributes.position.clone());const w=new Float32Array(T),v=new Float32Array(T*4);for(let U=0;U<T;U++)w[U]=0,v[U*4]=b[0]??0,v[U*4+1]=b[1]??0,v[U*4+2]=b[2]??0,v[U*4+3]=b[3]??0;m.setAttribute("along",new We(w,1)),m.setAttribute("quadPart",new We(v,4));const M=new Ft(m,n);return M.position.set(y[0],y[1],y[2]),_&&M.scale.set(_[0],_[1],_[2]),M.frustumCulled=!1,p.add(M),this.catQuadHits.push(M),M},a=new De(1,40,26);{const p=a.attributes.position,m=.52*.72,y=1*.72;for(let b=0;b<p.count;b++){const _=p.getX(b),T=p.getY(b),w=p.getZ(b),v=(w+1)*.5,M=Math.exp(-(((v-.78)/.3)**2)),U=Math.exp(-(((v-.16)/.28)**2)),F=Math.max(.88,.78+.22*Math.max(M,U*.98)),N=w<0?w*y:w*m;p.setX(b,_*F*.52*.96),p.setY(b,T*F*.44*.96+.94*.96),p.setZ(b,N)}p.needsUpdate=!0,a.computeVertexNormals()}r(i,a,[0,0,0]);const o=new De(1,20,14);r(i,o,[0,1.28,.02],[0,0,0],[.3,.24,.28]);const l=.155,c=(p,m)=>{const b=new Fe;b.position.set(p*(m?.235:.255),.864,m?.2:-.7*.72),i.add(b);const _=.864*.92,T=new Vi(l*.86,l,_,12);T.translate(0,-_/2,0),r(b,T,[0,0,0],[1,0,0,0]);const w=new De(1,14,10);r(b,w,[0,-.02,0],[1,0,0,0],[l*1.35,.22,l*1.4]);const v=new De(1,14,10);r(b,v,[0,-_+.045,.03],[0,1,0,0],[l*1.28,.115,l*1.42]),this.catQuadLegs.push({pivot:b,side:p,front:m,baseY:.864})};for(const p of[-1,1])c(p,!0),c(p,!1);const h=new Fe;h.position.set(0,.9*.96,-.98*.72),i.add(h);const u=[[0,.02,-.02,.09],[0,.16,-.2,.086],[0,.34,-.36,.078],[0,.54,-.4,.07],[0,.72,-.34,.062],[0,.84,-.22,.052]],f=new Si(u.map(([p,m,y])=>new E(p,m,y))),d=u.map(p=>p[3]),g=p=>{const m=p*(d.length-1),y=Math.min(d.length-2,Math.floor(m));return At(d[y],d[y+1],m-y)},x=16;for(let p=0;p<x;p++){const m=p/(x-1),y=f.getPoint(m),b=g(m),_=new De(1,12,9),T=r(h,_,[y.x,y.y,y.z],[0,0,1,m],[b*1.05,b*.98,b*1.05]),w=_.attributes.position.count,v=_.attributes.quadPart,M=_.attributes.along;for(let U=0;U<w;U++)v.setW(U,m),M.setX(U,m);v.needsUpdate=!0,M.needsUpdate=!0,T.renderOrder=1}this.catQuadTailPivot=h,i.visible=!1,this.catRoot.add(i),this.catQuadGroup=i}buildDogBody(){const t=this.dogTraits,e=t.bodyLength,i=t.bodyHeight,n=new Fe;n.name="dogBody";const r=this.furSystem.createMaterial("QUADRUPED"),a=(_,T,w,v=[0,0,0,0],M)=>{const U=T.attributes.position.count;T.setAttribute("rest",T.attributes.position.clone());const P=new Float32Array(U),F=new Float32Array(U*4);for(let G=0;G<U;G++)P[G]=0,F[G*4]=v[0]??0,F[G*4+1]=v[1]??0,F[G*4+2]=v[2]??0,F[G*4+3]=v[3]??0;T.setAttribute("along",new We(P,1)),T.setAttribute("quadPart",new We(F,4));const N=new Ft(T,r);return N.position.set(w[0],w[1],w[2]),M&&N.scale.set(M[0],M[1],M[2]),N.frustumCulled=!1,_.add(N),this.dogHitMeshes.push(N),N},o=new De(1,44,28);{const _=o.attributes.position,T=.5*e,w=1.02*e;for(let v=0;v<_.count;v++){const M=_.getX(v),U=_.getY(v),P=_.getZ(v),F=(P+1)*.5,N=Math.exp(-(((F-.8)/.3)**2)),G=Math.exp(-(((F-.14)/.26)**2)),W=Math.max(.9,.8+.2*Math.max(N,G*.94)),Y=P<0?P*w:P*T;_.setX(v,M*W*.45*i),_.setY(v,U*W*.37*i+.97*i),_.setZ(v,Y)}_.needsUpdate=!0,o.computeVertexNormals()}a(n,o,[0,0,0]);const l=new De(1,22,16);a(n,l,[0,1.32,.03],[0,0,0],[.28,.26,.3]);const c=.145/Math.sqrt(t.legLength),h=(_,T)=>{const w=.95*i,v=new Fe;v.position.set(_*(T?.225:.245),w,T?.27:-.72*e),n.add(v);const M=w*.97*t.legLength,U=new Vi(c*.8,c,M,12);U.translate(0,-M/2,0);const P=a(v,U,[0,0,0],[1,0,0,0]),F=new De(1,16,12);a(v,F,[0,-.05,0],[1,0,0,0],[c*1.55,.3,c*1.6]);const N=new De(1,16,12),G=a(v,N,[0,-M+.05,.045],[0,1,0,0],[c*1.34,.135,c*1.5]);this.dogLegs.push({pivot:v,shin:P,paw:G,side:_,front:T,baseY:w})};for(const _ of[-1,1])h(_,!0),h(_,!1);const u=new Fe,f=-1*e;u.position.set(0,1*i,f),n.add(u);const d=[[0,.02,.02,.105],[0,.14,-.1,.125],[0,.34,-.16,.14],[0,.52,-.1,.13],[0,.62,.06,.11],[0,.58,.2,.085]],g=[[0,-.02,-.02,.1],[0,-.14,-.16,.12],[0,-.34,-.26,.13],[0,-.54,-.24,.115],[0,-.7,-.12,.09]],x=(t.tailStyle==="curl"?d:g).map(([_,T,w,v])=>[_,T*hc,w*hc,v]),p=new Si(x.map(([_,T,w])=>new E(_,T,w))),m=x.map(_=>_[3]),y=_=>{const T=_*(m.length-1),w=Math.min(m.length-2,Math.floor(T));return At(m[w],m[w+1],T-w)},b=t.tailStyle==="curl"?20:16;for(let _=0;_<b;_++){const T=_/(b-1),w=p.getPoint(T),v=y(T)*(.9+.32*t.tailFluff),M=new De(1,14,10),U=a(u,M,[w.x,w.y,w.z],[0,0,1,T],[v*1.12,v*.96,v*(1.12+.22*t.tailFluff)]),P=M.attributes.position.count,F=M.attributes.quadPart,N=M.attributes.along;for(let G=0;G<P;G++)F.setW(G,T),N.setX(G,T);F.needsUpdate=!0,N.needsUpdate=!0,U.renderOrder=1}this.dogTailPivot=u,n.visible=!1,this.catRoot.add(n),this.dogBodyGroup=n}rebuildDogBody(){if(this.dogBodyGroup){for(const e of this.dogHitMeshes){const i=this.petMeshes.indexOf(e);i>=0&&this.petMeshes.splice(i,1)}this.dogHitMeshes.length=0,this.dogBodyGroup.traverse(e=>{const i=e;i.isMesh&&i.geometry&&i.geometry.dispose()}),this.catRoot.remove(this.dogBodyGroup),this.dogBodyGroup=null,this.dogLegs=[],this.dogTailPivot=null}this.buildDogBody();const t=this.dogBodyGroup;if(t&&(t.visible=this.species==="dog"),this.species==="dog")for(const e of this.dogHitMeshes)this.petMeshes.indexOf(e)<0&&this.petMeshes.push(e)}setDogTraits(t){this.dogTraits={...t},this.furSystem.uniforms.uDogBrow.value=this.species==="dog"?t.browMask:0,(this.species==="dog"||this.dogBodyGroup)&&this.rebuildDogBody(),this.lastContourKey="",this.currentSkin&&this.applyContourGeometry(this.currentSkin),this.muzzleMesh&&(this.muzzleMesh.geometry.dispose(),this.muzzleMesh.removeFromParent(),this.muzzleMesh=null),this.muzzleAmt>.001&&this.ensureMuzzleMesh(),this.wakeRendering()}setPeekEdge(t){const e=t==="left"||t==="right"?t:"none",i=this.peekPreviewEdge!=="none";this.peekPreviewEdge="none",e!==this.peekEdge?(this.peekEdge=e,e!=="none"?(this.peekVisualEdge=e,this.isCross=!1,this.annoy=0,this.idleAct=null,this.asleep=!1,this.sPeek.kick(1.4)):(this.sSquash.kick(.95),$t.playSoftLand()),this.wakeRendering()):i&&this.wakeRendering()}setPeekPreview(t){const e=t==="left"||t==="right"?t:"none";e!==this.peekPreviewEdge&&(this.peekPreviewEdge=e,e!=="none"&&(this.peekVisualEdge=e,this.sEars.kick(1.6)),this.wakeRendering())}getPeekEdge(){return this.peekEdge}triggerScruffDemo(t=2.6){this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.scruffDemoUntil=this.elapsed+t,this.sScruff.kick(2.6),this.sScruffSwing.kick(4.2),this.species==="dog"?$t.playVoice("dog-scared-whine",{gain:.45}):$t.playVoice("cat-scared-mew",{gain:.45,rate:.95+Math.random()*.1}),this.wakeRendering()}setDragging(t,e=0){const i=this.isDragging||this.elapsed<this.scruffDemoUntil;this.isDragging=!!t,t?(this.scruffDemoUntil=-100,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.scruffDragVelX=Pt(e,-2.8,2.8),i||(this.resetScruffShakeDetector(),this.sScruff.kick(2.4),this.sScruffSwing.kick((Math.random()<.5?-1:1)*1.9)),this.wakeRendering()):(this.scruffDemoUntil=-100,this.scruffDragVelX=0,this.resetScruffShakeDetector(),i&&this.scruffAmt>.22&&this.onScruffLand(),this.wakeRendering())}updateDragVelocity(t,e=0){if(!this.isDragging)return;const i=Pt(t,-2.8,2.8),n=Pt(e,-2.8,2.8);this.scruffDragVelX=this.scruffDragVelX*.4+i*.6,this.sScruffSwing.kick(-i*2.1),this.privacyMode||this.recordScruffShake(i,n,this.elapsed),this.wakeRendering()}resetScruffShakeDetector(){this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeXTimes=[],this.scruffShakeYDir=0,this.scruffShakeYOpp=0,this.scruffShakeYTimes=[],this.scruffShakeLastAt=-100}recordScruffShake(t,e,i){i-this.scruffShakeLastAt>.7&&(this.scruffShakeXDir=0,this.scruffShakeXOpp=0,this.scruffShakeYDir=0,this.scruffShakeYOpp=0),this.scruffShakeLastAt=i;const n=(o,l,c,h)=>{const u=Math.abs(o);if(u<.08)return{dir:l,opp:c,times:h,triggered:!1};const f=o>0?1:-1;if(l===0){const g=c+u;return g>=.8?{dir:f,opp:0,times:h,triggered:!1}:{dir:0,opp:g,times:h,triggered:!1}}if(f===l)return{dir:l,opp:Math.max(0,c-u*.5),times:h,triggered:!1};const d=c+u;if(d>=1.15){const g=h.length>0?h[h.length-1]:-100,x=h.filter(m=>i-m<=2.4);i-g>=.09&&x.push(i);const p=x.length>=3;return{dir:f,opp:0,times:p?x.slice(-2):x,triggered:p}}return{dir:l,opp:d,times:h,triggered:!1}},r=n(t,this.scruffShakeXDir,this.scruffShakeXOpp,this.scruffShakeXTimes);this.scruffShakeXDir=r.dir,this.scruffShakeXOpp=r.opp,this.scruffShakeXTimes=r.times;const a=n(e,this.scruffShakeYDir,this.scruffShakeYOpp,this.scruffShakeYTimes);this.scruffShakeYDir=a.dir,this.scruffShakeYOpp=a.opp,this.scruffShakeYTimes=a.times,(r.triggered||a.triggered)&&(this.triggerDizzyDemo(3.8),this.onInteractionSync?.({kind:"emotion",emotion:"dizzy",source:"desktop"}))}triggerDizzyDemo(t=3.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.boopUntil=-100,this.boopAmt=0,this.boopCrossEye=0,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+t),this.sRoll.kick((Math.random()<.5?-1:1)*1.45),this.sEars.kick(-1.5),this.elapsed-this.lastDizzySfxAt>2.4&&(this.lastDizzySfxAt=this.elapsed,$t.playDizzy()),this.wakeRendering())}onScruffLand(){this.elapsed<this.dizzyUntil&&(this.dizzyUntil=Math.max(this.dizzyUntil,this.elapsed+2.8)),this.sSquash.kick(1.45),$t.playSoftLand();for(const t of[-1,1])this.spawnFx("dust",new E(this.homePos.x+t*.52,.1,this.homePos.z+.22),new E(t*.48,.26,.14),.15,.42)}triggerBoopDemo(){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.petting=!1,this.petUntil=-100,this.chinUntil=-100,this.chinAmt=0,this.squintAmt=0,this.dozeLidClose=0,this.dizzyUntil=-100,this.dizzyAmt=0,this.yawnAmt=0,this.tailYowlStartAt=-100,this.tailYowlAmt=0,this.tailYowlWidth=1,this.stretchAmt=0,this.groomAmt=0,this.kneadAmt=0,this.resetPetRub(),this.boopStartAt=this.elapsed,this.boopUntil=this.elapsed+1.65,this.boopSneezeFired=!1,this.sSquash.kick(-.55),this.sPitch.kick(-1.1),this.sRoll.kick((Math.random()<.5?-1:1)*1.2),this.sEars.kick(1.8),$t.playBoopSneeze(),this.wakeRendering())}triggerChinScratchDemo(t=2.8){this.privacyMode||(this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.idleAct=null,this.curiousUntil=-100,this.chinUntil=Math.max(this.chinUntil,this.elapsed+t),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.08),this.wakeRendering())}triggerTailPokeDemo(){if(this.privacyMode)return;this.wake("gentle"),this.wakeAt=-100,this.idleAct=null,this.curiousUntil=-100,this.tailPokeTimes=this.tailPokeTimes.filter(e=>this.elapsed-e<6),(this.tailPokeTimes.length===0||this.tailRecoil<.25)&&(this.tailLastPokeCurve=new Si(this.tailCurve.points.map(e=>e.clone()))),this.tailLastPokeAt=this.elapsed,this.tailPokeTimes.push(this.elapsed),this.sTailRecoil.kick(5),this.tailGlanceUntil=this.elapsed+1.55,this.sSquash.kick(-.35),this.sYaw.kick(1.2);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("sparkle",new E(t.x,t.y+.14,t.z+.05),new E(.14,.34,.04),.22,.44),this.tailPokeTimes.length>=3?(this.tailPokeTimes=[],this.tailYowlStartAt=this.elapsed,this.sPitch.kick(-.65),this.species==="dog"?this.triggerBarkDemo(1.6):($t.playTailFlick(!0,()=>{this.tailYowlStartAt=this.elapsed,this.wakeRendering()}),this.triggerCrossDemo(!1))):this.species==="dog"?$t.playVoice("dog-scared-whine",{gain:.35,rate:1.15}):$t.playTailFlick(!1),this.wakeRendering()}hitTestTailCurveInClientSpace(t,e,i,n,r,a=r){if(this.peekAmt>=.5)return!1;this.camera.updateMatrixWorld(!1);const o=10;let l=0,c=0,h=1/0;for(let u=0;u<=o;u++){const f=u/o;t.getPoint(f,this.tmpV1),this.tmpV1.project(this.camera);const d=n.left+(this.tmpV1.x*.5+.5)*n.width,g=n.top+(-this.tmpV1.y*.5+.5)*n.height,x=Math.hypot(e-d,i-g);if(u===o&&x<=a)return!0;if(x<h&&(h=x),u>0){const p=d-l,m=g-c,y=p*p+m*m,b=y>1e-4?Pt(((e-l)*p+(i-c)*m)/y,0,1):0,_=Math.hypot(e-(l+p*b),i-(c+m*b));_<h&&(h=_)}l=d,c=g}return h<=r}hitTestCatZoneAtClientPoint(t,e){const i=this.canvas.getBoundingClientRect();if(i.width<4||i.height<4)return null;const n=(t-i.left)/i.width*2-1,r=-((e-i.top)/i.height*2-1);if(this.raycaster.setFromCamera(new bt(n,r),this.camera),this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,i,36,42)||this.tailLastPokeCurve&&this.elapsed-this.tailLastPokeAt<3&&this.hitTestTailCurveInClientSpace(this.tailLastPokeCurve,t,e,i,42,46)||this.peekAmt<.5&&this.raycaster.intersectObjects(this.tailHitMeshes,!1).length>0)return"tail";const a=this.raycaster.intersectObjects(this.petMeshes,!1);if(a.length===0)return null;this.headMount.updateMatrixWorld(!0);const o=a[0].point.clone();return this.headMount.worldToLocal(o),Math.abs(o.x)<.36&&o.y>-.26&&o.y<.26&&o.z>.02?"nose":Math.abs(o.x)<.38&&o.y<=-.2&&o.y>-.54&&o.z>.04?"chin":o.y>=-.05?"head":"body"}hitTestRegionAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);if(i!=="body")return{zone:i,region:"upper"};const n=this.canvas.getBoundingClientRect();if(n.width<4||n.height<4)return{zone:i,region:"upper"};const r=(t-n.left)/n.width*2-1,a=-((e-n.top)/n.height*2-1);this.raycaster.setFromCamera(new bt(r,a),this.camera);const o=this.raycaster.intersectObjects(this.petMeshes,!1),l=this.species==="dog"&&this.dogBodyGroup?this.dogBodyGroup:this.bodyMesh;this.torsoBox.setFromObject(l);const c=(this.torsoBox.min.y+this.torsoBox.max.y)/2,h=o.length>0?o[0].point.y:c;return{zone:i,region:h<c?"lower":"upper"}}onCatTapAtClientPoint(t,e){const i=this.hitTestCatZoneAtClientPoint(t,e);return!i||this.privacyMode||this.applyRemoteTap(i),i}applyRemoteTap(t){!t||this.privacyMode||(t==="tail"?this.triggerTailPokeDemo():t==="nose"||t==="head"||t==="chin"?this.triggerBoopDemo():t==="body"&&(this.wake("gentle"),this.sSquash.kick(.55),this.wakeRendering()))}applyRemotePet(t,e=0){this.privacyMode||(t==="chin"?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.62),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14)):(this.petting=!0,this.petUntil=Math.max(this.petUntil,this.elapsed+.55),this.petX=Pt(e,-1,1),this.hadHeartyPet=!0),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.wakeRendering())}getHitZoneScreenMarkers(){const t=this.canvas.getBoundingClientRect();if(t.width<4||t.height<4)return[];const e=o=>{const l=o.clone().project(this.camera);return{x:(l.x*.5+.5)*t.width,y:(-l.y*.5+.5)*t.height}};this.headMount.updateMatrixWorld(!0);const i=new E(0,-.03,.5).applyMatrix4(this.headMount.matrixWorld),n=new E(0,-.34,.44).applyMatrix4(this.headMount.matrixWorld),r=new E(0,.28,.36).applyMatrix4(this.headMount.matrixWorld),a=this.tailCurve.points[Math.min(4,this.tailCurve.points.length-1)].clone();return[{zone:"head",...e(r)},{zone:"nose",...e(i)},{zone:"chin",...e(n)},{zone:"tail",...e(a)}]}onGlobalMouseMove(t,e){this.embedded||(this.hasGlobalScreenCursor=!0);const i=Math.hypot(t-this.lastMouseNX,e-this.lastMouseNY),n=this.asleep||this.sleepAmt>.35?.006:.0028;if(i<n)return;this.lastMouseNX=t,this.lastMouseNY=e,this.cursorActiveAt=this.elapsed,this.wake("abrupt");const r=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&r>0&&r<=.14){const a=Math.hypot(t-this.lastSampleX,e-this.lastSampleY);a>.0015&&a<.45&&this.pointerSamples.push({t:this.elapsed,dist:a})}this.lastSampleX=t,this.lastSampleY=e,this.lastSampleT=this.elapsed}resetPetRub(){this.petStrokePrevX=null,this.petStrokePrevY=null,this.petStrokeDirX=0,this.petStrokeDirY=0,this.petStrokeTravel=0,this.petStrokeCount=0}advancePetRub(t,e,i,n){if(this.elapsed-this.petStrokeLastT>.45&&this.resetPetRub(),this.petStrokeLastT=this.elapsed,this.petStrokePrevX===null||this.petStrokePrevY===null)return this.petStrokePrevX=t,this.petStrokePrevY=e,!1;const r=t-this.petStrokePrevX,a=e-this.petStrokePrevY,o=Math.hypot(r,a);if(this.petStrokePrevX=t,this.petStrokePrevY=e,o<i*.08||o>n)return this.petStrokeCount>=1;const l=r/o,c=a/o;return this.petStrokeDirX===0&&this.petStrokeDirY===0?(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):l*this.petStrokeDirX+c*this.petStrokeDirY>.25?(this.petStrokeTravel+=o,this.petStrokeTravel>=i*5.2&&(this.petStrokeCount+=1,this.petStrokeTravel=i)):this.petStrokeTravel>=i?(this.petStrokeCount+=1,this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o):(this.petStrokeDirX=l,this.petStrokeDirY=c,this.petStrokeTravel=o),this.petStrokeCount>=1}onWindowCursor(t,e,i){const n=Math.hypot(t-this.lastCursorRelX,e-this.lastCursorRelY);this.lastCursorRelX=t,this.lastCursorRelY=e,this.cursorOverCat=i;const r=this.peekEdge!=="none"&&i;r!==this.peekHoveredNow&&(this.peekHoveredNow=r,this.wakeRendering()),n>.0015&&(this.cursorNdc.set(Pt(t*2-1,-1.6,1.6),Pt(1-e*2,-1.4,1.4)),this.cursorActiveAt=this.elapsed,this.wakeRendering()),i&&!this.privacyMode&&this.elapsed>=this.boopUntil&&n>.004?this.advancePetRub(t,e,.032,.28)&&(e>=.44&&e<=.62&&t>=.36&&t<=.64?(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.52),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.onInteractionSync?.({kind:"pet",zone:"chin"})):(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Pt(this.cursorNdc.x*2,-1,1),this.hadHeartyPet=!0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0):i||this.resetPetRub()}onPointerMove(t,e,i,n){const r=this.canvas.getBoundingClientRect();if(r.width<4||r.height<4)return!1;const a=(t-r.left)/r.width,o=(e-r.top)/r.height;this.cursorNdc.set(a*2-1,-(o*2-1)),this.cursorActiveAt=this.elapsed,this.wakeRendering();const l=t/1440,c=e/1440,h=this.elapsed-this.lastSampleT;if(this.lastSampleX!==null&&this.lastSampleY!==null&&h>0&&h<=.14){const d=Math.hypot(l-this.lastSampleX,c-this.lastSampleY);d>.0015&&d<.45&&this.pointerSamples.push({t:this.elapsed,dist:d})}this.lastSampleX=l,this.lastSampleY=c,this.lastSampleT=this.elapsed,i&&(this.paws.L.lastActive=this.elapsed);let u=!1,f=!1;if(this.peekHoveredNow=!1,i&&n&&!this.isDragging){this.hitTestTailCurveInClientSpace(this.tailCurve,t,e,r,28,32)&&(u=!0),this.raycaster.setFromCamera(this.cursorNdc,this.camera);const d=this.raycaster.intersectObjects(this.petMeshes,!1);if(d.length>0&&(this.peekAmt>.35||d[0].point.y>=.92)){this.headMount.updateMatrixWorld(!0);const g=d[0].point.clone();this.headMount.worldToLocal(g),this.peekAmt>.35&&(this.peekHoveredNow=!0),Math.abs(g.x)<.36&&g.y<=-.16&&g.y>-.52&&g.z>.04?(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.chinUntil=Math.max(this.chinUntil,this.elapsed+.45),this.nextHeartAt=Math.min(this.nextHeartAt,this.elapsed+.14),this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"chin"}))):(this.peekAmt>.35||d[0].point.y>=1.15)&&(u=!0,f=!0,this.elapsed>=this.boopUntil&&this.advancePetRub(t,e,12,90)&&(this.petting=!0,this.petUntil=this.elapsed+.36,this.petX=Pt(this.cursorNdc.x*2.5,-1,1),this.hadHeartyPet=!0,this.wake("gentle"),this.wakeAt=-100,this.isCross=!1,this.annoy=0,this.onInteractionSync?.({kind:"pet",zone:"head",petX:this.petX})))}}return f||this.resetPetRub(),u}getStateSummary(){const t=this.peekPreviewEdge!=="none",e=!t&&(this.isDragging||this.elapsed<this.scruffDemoUntil||this.scruffAmt>.35);return{mood:this.privacyMode?"隐私防偷窥 🙈":t?this.peekVisualEdge==="left"?"松手贴左边偷看 👀":"松手贴右边偷看 👀":this.dizzyAmt>.15?"被晃晕啦 😵‍💫":e?"被拎起后颈皮 🫳":this.peekAmt>.45?this.peekVisualEdge==="left"?"左侧贴边偷看 👀":"右侧贴边偷看 👀":this.boopAmt>.15?"戳鼻头斗鸡眼 🤧":this.isCross?"生气飞机耳 💢":this.tailGlanceAmt>.25?"被戳尾巴警惕 ⚡":this.chinAmt>.25?"挠下巴超享受 💛":this.sleepAmt>.5?"打瞌睡 Zzz":this.idleAct?.kind==="doze"?"点头钓鱼犯困 😵‍💫":this.idleAct?.kind==="yawn"?"打哈欠 🥱":this.idleAct?.kind==="stretch"?"伸大懒腰 🐱":this.idleAct?.kind==="groom"?"舔爪洗脸 🐾":this.idleAct?.kind==="knead"?"键盘踩奶 🍞":this.idleAct?.kind==="scratch"?"后腿抓痒 🐾":this.elapsed<this.curiousUntil?"好奇大圆瞳 ✨":this.petting?"被摸头呼噜中 💛":"平静待机 3D 🐾",activeIdle:this.idleAct?.kind??null,peekEdge:this.peekEdge,orbitAz:Math.round(this.orbitAzimuthTarget),orbitEl:Math.round(this.orbitElevTarget),collar:this.collarId,style:this.renderStyle}}wakeRendering(){this.idleTimer===null||!this.isIdlePacing||(window.clearTimeout(this.idleTimer),this.idleTimer=null,this.isIdlePacing=!1,this.rafId=requestAnimationFrame(this.renderFrame))}wake(t="gentle"){const e=this.elapsed,i=this.asleep,n=i||this.sleepAmt>=.45||e-this.wakeAt<1.2;this.lastInput=e,this.scruffDemoUntil=-100,this.yawnDoneThisIdle=!1,this.dozeDoneThisIdle=!1,this.wakeRendering(),i&&(this.asleep=!1,this.wakeAt=e,this.sSquash.kick(-1.1)),t==="abrupt"&&n&&!this.privacyMode&&!this.petting&&!this.isCross&&(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null,this.annoy=Math.max(this.annoy,.44),this.lastPoke=e-1.2,this.wakeAt=-100)}pokeAnnoy(t){this.annoy=Math.min(1,this.annoy+t),this.lastPoke=this.elapsed}spawnFx(t,e,i,n,r){const a=new Ir({map:Ua(t),transparent:!0,depthTest:!1}),o=new Aa(a);o.position.copy(e),o.scale.set(n,n,1),o.renderOrder=44,this.scene.add(o),this.fxList.push({sprite:o,kind:t,vel:i,t0:this.elapsed,dur:r,size:n,baseX:e.x})}spawnSlamFx(){this.lastSlam=this.elapsed,this.sSquash.kick(.32);const t=this.tailCurve.points[this.tailCurve.points.length-1];this.spawnFx("bang",new E(t.x,t.y+.08,t.z+.04),new E(0,.08,0),.34,.22);for(const e of[-1,1])this.spawnFx("dust",new E(t.x+e*.07,t.y+.05,t.z+.06),new E(e*.45,.36,.16),.13,.38)}frustumEdgeX(t,e,i){this.tmpMat4.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);const n=this.tmpMat4.elements,r=n[0]-t*n[3];return Math.abs(r)<1e-6?this.camAnchor.x:((t*n[7]-n[4])*e+(t*n[11]-n[8])*i+(t*n[15]-n[12]))/r}update(t){this.elapsed+=t;const e=this.elapsed,i=this.sOrbitAz.step(this.orbitAzimuthTarget,t)*Math.PI/180,n=this.sOrbitEl.step(this.orbitElevTarget,t)*Math.PI/180,r=i*(1-Pt(this.peekAmt,0,1)),a=`${r.toFixed(4)}|${n.toFixed(4)}|${this.camera.aspect.toFixed(4)}|${this.renderScale.toFixed(3)}`;if(a!==this.lastCamKey){this.lastCamKey=a;const R=8.1,at=1.56,Et=Math.tan(this.camera.fov*Math.PI/360),Xt=at/(Et*Math.max(.55,this.camera.aspect)),te=Math.max(R,Xt)/Math.max(.25,this.renderScale);this.camera.position.set(this.camAnchor.x+Math.sin(r)*Math.cos(n)*te,this.camAnchor.y+Math.sin(n)*te,this.camAnchor.z+Math.cos(r)*Math.cos(n)*te),this.camera.lookAt(this.camAnchor),this.camera.view?.enabled&&this.camera.clearViewOffset()}this.strokes=this.strokes.filter(R=>e-R<1);const o=this.strokes.length;this.excite+=(Math.min(1,o/7.5)-this.excite)*Jt(7.5,t);const l=!this.privacyMode&&this.peekPreviewEdge!=="none",c=!this.privacyMode&&!l&&(this.isDragging||e<this.scruffDemoUntil),h=!this.privacyMode&&(l||this.peekEdge!=="none"&&!c),u=l?.9:h?1:0;this.peekAmt=Pt(this.sPeek.step(u,t),0,1.06);const f=Pt(this.peekAmt,0,1),d=h&&(this.peekHoveredNow||this.petting||e<this.chinUntil)||l?1:0;this.peekHover=Pt(this.sPeekHover.step(d,t),0,1),!this.isDragging&&this.scruffDemoUntil>0&&e>=this.scruffDemoUntil&&(this.scruffDemoUntil=-100,this.scruffAmt>.25&&this.onScruffLand()),this.scruffAmt=Pt(this.sScruff.step(c?1:0,t),0,1.12);const g=Pt(this.scruffAmt,0,1),x=c?Pt(-this.scruffDragVelX*1.05+Math.sin(e*3.9)*(e<this.scruffDemoUntil?1.05:.44),-2,2):0;this.scruffSwing=Pt(this.sScruffSwing.step(x,t),-2.2,2.2),this.scruffDragVelX*=Math.exp(-5.5*t);const p=!this.privacyMode&&e<this.dizzyUntil;this.dizzyAmt+=((p?1:0)-this.dizzyAmt)*Jt(p?14:5.5,t),this.dizzyAmt<.004&&!p&&(this.dizzyAmt=0);const m=Pt(this.dizzyAmt,0,1);m>.004&&(this.dizzyPhase=(this.dizzyPhase+t*(7.2+m*3.6+Math.abs(this.scruffSwing)*2.1))%(Math.PI*2),this.dizzyWobblePhase=(this.dizzyWobblePhase+t*4.4)%(Math.PI*2),this.dizzyStarPhase=(this.dizzyStarPhase+t*3.4)%(Math.PI*2));const y=!this.privacyMode&&!c&&e<this.boopUntil,b=y?e-this.boopStartAt:-1;if(this.boopAmt+=((y?1:0)-this.boopAmt)*Jt(y?18:8,t),this.boopAmt<.004&&!y&&(this.boopAmt=0),this.boopCrossEye=y&&b>=0&&b<1.62?Math.sin(Math.min(1,b/.08)*(Math.PI*.5))*(1-Math.max(0,(b-1.18)/.44)):0,y&&b>=.42&&!this.boopSneezeFired){this.boopSneezeFired=!0,this.sSquash.kick(.85),this.sPitch.kick(1.2),this.headMount.updateMatrixWorld(!1);for(const R of[-1,0,1]){const at=this.tmpFxPos.set(R*.08,-.05,.56).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sneeze",at,new E(R*.45,-.1+Math.random()*.12,.42),.16-Math.abs(R)*.03,.38)}}this.boopShake=y&&b>=.42&&b<.84?Math.sin((b-.42)*44)*.2*(1-(b-.42)/.42):0;const _=!this.privacyMode&&!this.isCross&&!c&&!y&&e<this.chinUntil;if(this.chinAmt+=((_?1:0)-this.chinAmt)*Jt(10,t),this.chinAmt<.004&&!_&&(this.chinAmt=0),_&&this.chinAmt>.42&&e>=this.nextHeartAt){this.nextHeartAt=e+.44+Math.random()*.24,this.headMount.updateMatrixWorld(!1);const R=Math.random()<.5?-1:1,at=this.tmpFxPos.set(R*(.42+Math.random()*.14),.06+Math.random()*.12,.26).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("heart",at,new E(R*.08,.44,.02),.22,1.45)}this.tailRecoil=Pt(this.sTailRecoil.step(0,t),0,1.2);const T=!this.privacyMode&&!this.isCross&&!c&&e<this.tailGlanceUntil;this.tailGlanceAmt+=((T?1:0)-this.tailGlanceAmt)*Jt(12,t),this.tailGlanceAmt<.004&&!T&&(this.tailGlanceAmt=0);const w=!this.privacyMode&&!c&&!y&&!p?Gg(e-this.tailYowlStartAt):{open:0,width:1};this.tailYowlAmt+=(w.open-this.tailYowlAmt)*Jt(38,t),this.tailYowlAmt<.004&&w.open<=0&&(this.tailYowlAmt=0),this.tailYowlWidth+=(w.width-this.tailYowlWidth)*Jt(28,t);const v=this.embedded?20:28,M=e-this.lastInput,U=c||p||h||y||_||this.petting||this.gait.amt>.001||this.idleAct!==null&&["doze","yawn","stretch","groom","knead"].includes(this.idleAct.kind);this.idlePacingEnabled&&!this.asleep&&!this.privacyMode&&!U&&M>v&&(this.asleep=!0,this.isCross=!1,this.idleAct=null,this.nextZ=e+.9);const P=this.asleep&&!this.privacyMode&&!c&&!p?1:0;this.sleepAmt+=(P-this.sleepAmt)*Jt(P?1.5:6.5,t),this.sleepAmt<.002&&!P&&(this.sleepAmt=0);const F=e<this.tailRaiseUntil&&!this.privacyMode&&!c&&!this.isCross&&this.sleepAmt<.5?1:0;this.tailRaiseAmt+=(F-this.tailRaiseAmt)*Jt(F?9:4,t),this.tailRaiseAmt<.004&&F===0&&(this.tailRaiseAmt=0),this.privacyClose+=((this.privacyMode?1:0)-this.privacyClose)*Jt(14,t),this.petting&&e>this.petUntil&&(this.petting=!1,this.hadHeartyPet&&(this.petEndedAt=e));const N=this.petting&&!this.privacyMode&&!this.isCross&&!c&&!y&&!p;this.pointerSamples=this.pointerSamples.filter(R=>e-R.t<=.22);const G=this.pointerSamples.reduce((R,at)=>R+at.dist,0)/.22;!this.asleep&&!this.privacyMode&&!this.isCross&&!c&&!y&&!p&&!_&&this.pointerSamples.length>=4&&G>.92&&(this.curiousUntil=Math.max(this.curiousUntil,e+2.2));const W=!this.asleep&&!this.privacyMode&&!this.isCross&&!c&&!y&&!p&&e<this.curiousUntil,Y=Pt(this.sCurious.step(W?1:0,t),0,1);!this.privacyMode&&!this.asleep&&!c?(o>8.5&&this.pokeAnnoy((o-8.5)*.055*t),e-this.lastPoke>2.2&&(this.annoy=Math.max(0,this.annoy-.15*t)),!this.isCross&&this.annoy>=.62?(this.isCross=!0,this.crossSince=e,this.crossHuffDir=this.cursorNdc.x>=0?-1:1,this.thumpPhase=0,this.curiousUntil=-100,this.idleAct=null):this.isCross&&this.annoy<.26&&e-this.crossSince>3.2&&(this.isCross=!1)):(this.isCross=!1,this.annoy=Math.max(0,this.annoy-.35*t));const B=Pt(this.sCross.step(this.isCross?1:0,t),0,1);if(this.idleAct&&e>this.idleAct.t0+this.idleAct.dur&&(this.idleAct=null),!this.idleAct&&!this.asleep&&!this.privacyMode&&!c&&!h&&!y&&!p&&!_&&!N&&!this.isCross&&!W){if(this.hadHeartyPet&&e-this.petEndedAt>1.2&&e-this.petEndedAt<6)this.hadHeartyPet=!1,this.kneadPhase=0,this.idleAct={kind:"knead",t0:e,dur:3.8,side:1},this.nextIdleAct=e+5.6;else if(this.idlePacingEnabled){const R=new Date().getHours(),at=R>=23||R<5,Et=this.embedded?13.5:at?16:20.5,Xt=this.embedded?10:at?11.5:14.5;if(!this.dozeDoneThisIdle&&M>Et&&M<v-1.5)this.dozeDoneThisIdle=!0,this.dozeJoltFired=!1,this.idleAct={kind:"doze",t0:e,dur:3.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.8;else if(!this.yawnDoneThisIdle&&M>Xt&&M<Et)this.yawnDoneThisIdle=!0,this.idleAct={kind:"yawn",t0:e,dur:2.5,side:Math.random()<.5?-1:1},this.nextIdleAct=e+4.2;else if(e>=this.nextIdleAct&&M>2.6){const te=M>7.5?["tilt","ear","slowBlink","look","tail","groom","groom","stretch","knead","yawn"]:["tilt","tilt","ear","slowBlink","look","tail"],Dt=te[Math.floor(Math.random()*te.length)],ie={tilt:1.9,ear:.46,slowBlink:1.45,look:2.1,tail:1.1,doze:3.5,yawn:2.5,stretch:2.7,groom:3.4,knead:3.8,scratch:3.8};this.dozeJoltFired=!1,this.groomSparkleFired=!1,this.kneadPhase=0,this.idleAct={kind:Dt,t0:e,dur:ie[Dt],side:Math.random()<.5?-1:1},this.nextIdleAct=e+ie[Dt]+3.2+Math.random()*4.2,Dt==="yawn"&&$t.playYawn(this.species)}}}const H=this.idleAct,k=H?Pt((e-H.t0)/H.dur,0,1):0,et=H?Wt(0,.25,k)*(1-Wt(.7,1,k)):0;let rt=0,gt=0,Ot=0,J=0,ct=0,mt=0,Rt=0,_t=0,Gt=0,he=0,yt=0,jt=0,ne=0,Vt=0,me=0;if(H&&H.kind==="doze")if(k<.54){const R=k/.54,at=R<.42?Math.sin(R/.42*Math.PI)*.45:Wt(.38,1,R);rt=Math.min(.86,.25+at*.65),gt=at,me=H.side*.14*at}else{this.dozeJoltFired||(this.dozeJoltFired=!0,this.sSquash.kick(-.62),this.sPitch.kick(-1.55),this.sEars.kick(2.4));const R=(k-.54)/.46;rt=R>.72?Math.sin((R-.72)/.28*Math.PI)*.75:0,gt=-.18*(1-Wt(0,.35,R)),me=-H.side*.12*Math.sin(Math.min(1,R/.55)*Math.PI)}else if(H&&H.kind==="yawn")Ot=Wt(.06,.34,k)*(1-Wt(.68,.94,k)),k>.82&&k<.96&&(me=Math.sin((k-.82)*58)*.09*(1-(k-.82)/.14));else if(H&&H.kind==="stretch")J=Wt(.06,.28,k)*(1-Wt(.74,.96,k));else if(H&&H.kind==="groom"){if(ct=Wt(0,.14,k)*(1-Wt(.86,1,k)),k>=.12&&k<.44){const R=(k-.12)/.32*2,at=Math.sin(R%1*Math.PI);mt=at,ne=.16*at,Vt=H.side*.14}else if(k>=.44&&k<.84){const at=(k-.44)/.4*2%1,Et=Math.sin(Wt(.18,.78,at)*Math.PI);H.side<0?Rt=Et:_t=Et,Vt=H.side*(-.12+Math.sin(at*Math.PI)*.18)}else if(k>=.84&&!this.groomSparkleFired){this.groomSparkleFired=!0,this.headMount.updateMatrixWorld(!1);for(const R of[0,1]){const at=this.tmpFxPos.set(H.side*(.44+R*.14),.16-R*.16,.32).applyMatrix4(this.headMount.matrixWorld).clone();this.spawnFx("sparkle",at,new E(H.side*.12,.26,.04),.22-R*.04,.65)}}}else if(H&&H.kind==="knead")Gt=Wt(0,.14,k)*(1-Wt(.84,1,k)),this.kneadPhase+=t*4.4;else if(H&&H.kind==="scratch"){if(he=Wt(0,.12,k)*(1-Wt(.86,1,k)),he>.001&&(this.scratchPhase+=t*11.5),k>=.08&&k<.55){const R=Math.sin(Math.min(1,(k-.08)/.47)*Math.PI);H.side<0?yt=R:jt=R}else if(k>=.55&&k<.92){const R=Math.sin(Math.min(1,(k-.55)/.37)*Math.PI);H.side<0?jt=R:yt=R}}this.dozeLidClose+=(rt-this.dozeLidClose)*Jt(12,t),this.dozeNod+=(gt-this.dozeNod)*Jt(9,t),this.yawnAmt+=(Ot-this.yawnAmt)*Jt(12,t),this.stretchAmt+=(J-this.stretchAmt)*Jt(8,t),this.groomAmt+=(ct-this.groomAmt)*Jt(12,t),this.groomLickAmt+=(mt-this.groomLickAmt)*Jt(18,t),this.groomEarPressL+=(Rt-this.groomEarPressL)*Jt(16,t),this.groomEarPressR+=(_t-this.groomEarPressR)*Jt(16,t),this.kneadAmt+=(Gt-this.kneadAmt)*Jt(9,t),this.scratchAmt+=(he-this.scratchAmt)*Jt(10,t),this.scratchAmtL+=(yt-this.scratchAmtL)*Jt(14,t),this.scratchAmtR+=(jt-this.scratchAmtR)*Jt(14,t);let _e=0,ze=0;if(this.feedItem!=="none"&&e<this.feedUntil+1.6){const R=this.feedUntil-this.feedPhase,at=e-this.feedPhase,Et=R>.001?Pt(at/R,0,1):1;_e=Wt(0,.12,Et)*(1-Wt(.86,1,Et)),Et>.14&&Et<.84&&(ze=1),at>R&&(_e=Math.max(0,1-(at-R)/1.6),ze=0,at>R+1.6&&(this.feedItem="none",this.feedGroup&&(this.feedGroup.visible=!1)))}this.feedAmt+=(_e-this.feedAmt)*Jt(7,t),this.feedLickAmt+=(ze-this.feedLickAmt)*Jt(9,t),this.feedItemAmt+=((this.feedItem!=="none"?1:0)-this.feedItemAmt)*Jt(8,t),this.feedGroup&&(this.feedGroup.visible=this.feedItemAmt>.004,this.feedGroup.scale.setScalar(Math.max(.001,this.feedItemAmt))),this.feedAmt>.001&&(this.feedLickPhase=(this.feedLickPhase+t*9*this.feedAmt)%(Math.PI*2));let re=0;if(this.huntUntil>-100){const R=e-this.huntStartAt,at=this.huntUntil-this.huntStartAt;R<=at?re=Wt(0,.1,R/Math.max(.001,at))*(1-Wt(.88,1,R/Math.max(.001,at))):(re=Math.max(0,1-(R-at)/1),R>at+1&&(this.huntUntil=-100,this.huntGroup&&(this.huntGroup.visible=!1))),re>.001&&(this.huntPhase+=t*2.4);const Et=this.huntPhase%Math.PI;this.huntPounce=Math.max(0,Math.sin(Et)**6)}else this.huntPounce=0;if(this.huntAmt+=(re-this.huntAmt)*Jt(8,t),this.travelAmt+=(this.travelTarget-this.travelAmt)*Jt(8,t),this.friendAmt+=(this.friendTarget-this.friendAmt)*Jt(5,t),this.friendGroup&&(this.friendGroup.visible=this.friendAmt>.004,this.friendGroup.visible)){this.friendBounce+=t*1.8;const R=this.catRoot.position.x+this.friendSide*.86*this.friendAmt,at=this.catRoot.position.z-.1;this.friendGroup.position.set(R,this.catRoot.position.y+Math.abs(Math.sin(this.friendBounce))*.018,at),this.friendGroup.rotation.y=-this.friendSide*.42*this.friendAmt,this.friendGroup.scale.setScalar(Math.max(.001,this.friendAmt)),this.friendHead&&(this.friendHead.rotation.x=Math.sin(this.friendBounce*1.4)*.05*this.friendAmt)}if(this.travelGroup&&(this.travelGroup.visible=this.travelAmt>.004,this.travelGroup.scale.setScalar(Math.max(.001,this.travelAmt))),this.huntGroup&&this.huntMouseMesh){this.huntGroup.visible=this.huntAmt>.004;const R=.6,at=Math.sin(this.huntPhase)*.42,Et=.055+Math.abs(Math.cos(this.huntPhase))*.028;this.huntMouseMesh.position.set(at,Et,R),this.huntMouseMesh.rotation.y=Math.cos(this.huntPhase)>0?.5:-.5,this.huntMouseMesh.scale.setScalar(Math.max(.001,this.huntAmt))}const Qe=(N||this.chinAmt>.25||this.kneadAmt>.3)&&!this.privacyMode&&!this.isCross&&!c&&!y;this.squintAmt+=((Qe?1:0)-this.squintAmt)*Jt(y?32:12,t),this.catShadow.visible=this.shadowEnabled&&this.chromaKeyBg===null&&f<.35;const Zt=1-f,ye=this.gait.amt*Zt;ye>.001&&(this.gait.phase+=t*this.gait.speed*Math.PI*2);const Oe=this.gait.phase,Me=this.proneAmt*Zt;this.applyDogPose(t,Oe,ye,Me),this.applyCatStance(t,Oe,ye,Me);let z=0;g>.08?z=-this.scruffSwing*.19*g:h?z=0:this.kneadAmt>.05&&(z=Math.sin(this.kneadPhase)*.06*this.kneadAmt);const je=g>.1?-.04*g:h?0:Y*.07+this.stretchAmt*.16+this.kneadAmt*.06+(N?-.05:0),Ce=(this.sleepAmt*.2+(N?.06:0)+this.dozeNod*.07-Y*.04-this.yawnAmt*.06-this.stretchAmt*.12-g*.07)*Zt+(N?.025*f:0)+Math.sin(e*2)*.014;this.bend.x=this.sShift.step(z*Zt,t)*Zt,this.bend.z=this.sHunch.step(je*Zt,t)*Zt,this.bend.squash=this.sSquash.step(Ce,t),this.bend.bellySwell=(this.sleepAmt*.095-g*.16-this.stretchAmt*.05)*Zt,ye>.001&&(this.bend.x+=Math.sin(Oe)*.05*ye,this.bend.squash+=Math.sin(Oe*2)*.03*ye),Me>.001&&(this.bend.squash+=Me*.22,this.bend.bellySwell+=Me*.1);const ae=Pt(g*this.scruffSwing*.21,-.38,.38),vt=this.homePos.x+Math.sin(ae)*1.32,Ne=this.homePos.y+g*.08+(1-Math.cos(ae))*.55,Bt=this.homePos.z,kt=this.peekVisualEdge==="left"?-1:1,C=-kt,S=this.camAnchor.y+.08,X=this.homePos.z+.35;if(f>.004){this.camera.updateMatrixWorld(!1);const R=Hi*this.catRoot.scale.y,at=this.peekHover*.12,Et=this.frustumEdgeX(kt,S,X),Xt=kt*1.28,Dt=Et+C*(.34+at)+Math.sin(Xt)*R,ie=S-Math.cos(Xt)*R;this.catRoot.position.set(At(vt,Dt,f),At(Ne,ie,f),At(Bt,X,f)),this.catRoot.rotation.z=At(ae,Xt,f),this.catRoot.updateMatrixWorld(!0)}else this.catRoot.position.set(vt,Ne,Bt),this.catRoot.rotation.z=ae;const lt=this.species==="dog";this.roamFacing+=(this.roamFacingTarget-this.roamFacing)*Jt(9,t),this.roamFacingTarget===0&&Math.abs(this.roamFacing)<.001&&(this.roamFacing=0);const st=Math.PI/2,pt=38*Math.PI/180,xt=this.roamFacing*At(st,pt,this.species==="cat"?this.stanceAmt:0)*Zt,tt=this.species==="cat"?this.stanceAmt:0,it=ye*.75*(1-tt);this.catRoot.rotation.x=lt?Me*-.06:Me*-1.42+it+Math.sin(Oe*2)*.02*ye,this.catRoot.rotation.y=(lt?0:Me*Math.PI)+xt,(ye>.001||Me>.001)&&(this.catRoot.rotation.z+=Math.sin(Oe)*.03*ye*(lt?.4:1),lt||(this.catRoot.position.y+=ye*.28*(1-tt)+Me*.52,this.catRoot.position.z+=ye*.05*(1-tt)-Me*.42),this.catRoot.updateMatrixWorld(!0));const dt=Pt(this.scruffSwing,-1.6,1.6);for(let R=0;R<this.hindPaws.length;R++){const at=this.hindPaws[R],Et=Oe+(R===0?Math.PI:0),Xt=Math.max(0,Math.sin(Et))*ye,te=Math.cos(Et)*ye;at.mesh.visible=f<.3&&!lt&&tt<.35,at.mesh.position.set(at.baseX*(1-g*.28+Me*.3)+g*dt*.04+te*.085,at.baseY-g*.1+Math.abs(dt)*g*.015+Xt*.075,at.baseZ+g*.05-Me*.28+te*.055);const Dt=R===0?this.scratchAmtL:this.scratchAmtR;if(Dt>.001){const ie=Math.sin(this.scratchPhase)*.045*Dt,Ie=-Math.sign(at.baseX)*.26*Dt;at.mesh.position.x+=Ie+ie,at.mesh.position.y+=.3*Dt,at.mesh.position.z+=.1*Dt,at.mesh.position.y+=ie*.5}at.mesh.rotation.x=g*.45+Xt*.55-Dt*1.15,at.mesh.rotation.z=g*dt*.14+Dt*.35*-Math.sign(at.baseX)}const I=Math.tanh(this.cursorNdc.x*1.45),nt=Math.tanh(this.cursorNdc.y*1.35);let Q=I,ft=nt;if(this.eyeGazeMode==="screen"&&this.hasGlobalScreenCursor&&!this.embedded){const R=Pt((this.lastMouseNX-.5)*2,-1,1),at=Pt((.5-this.lastMouseNY)*2,-1,1),Et=Math.tanh(R*1.15),Xt=Math.tanh(at*(at>0?.82:1.05)),te=Math.hypot(this.lastCursorRelX-.5,this.lastCursorRelY-.42),Dt=this.cursorOverCat?1:1-Wt(.38,.82,te);Q=At(Et,I,Dt),ft=At(Xt,nt,Dt)}const L=e-this.cursorActiveAt<2.5;let V=0,j=-.03,ht=0,Z=0,ot=0;if(this.privacyMode?(j=.09,ht=.05):this.asleep?(j=.16,ht=.08):g>.15?(j=-.08,ht=-this.scruffSwing*.1*g,Z=Pt(this.scruffSwing*.45,-.75,.75),ot=.15):this.chinAmt>.2?(this.rub+=t*3.6,j=-.22*this.chinAmt,ht=Math.sin(this.rub)*.11*this.chinAmt):N?(this.rub+=t*4.5,V=this.petX*.16,j=-.1,ht=Math.sin(this.rub)*.14):this.eyesFollowCursor&&L&&W&&(V=Q*(.2+Y*.14),j=-.04-ft*.14,ht=Q*(.05+Y*.13),Z=Q,ot=ft),H){if(H.kind==="tilt"&&(ht+=H.side*.19*et),H.kind==="look"&&(V+=H.side*.22*et,Z=At(Z,H.side*.85,et)),H.kind==="doze"&&(j+=this.dozeNod*.3,ht+=me,k>=.54)){const R=(k-.54)/.46;Z=Math.sin(Math.min(1,R/.65)*Math.PI*2)*.78,ot=.12}H.kind==="yawn"&&(j-=this.yawnAmt*.22,ht+=me),H.kind==="stretch"&&(j-=this.stretchAmt*.16),H.kind==="groom"&&(j+=ne,ht+=Vt),H.kind==="knead"&&(j+=.06*this.kneadAmt,ht+=Math.sin(this.kneadPhase)*.08*this.kneadAmt),H.kind==="scratch"&&(V+=(this.scratchAmtL-this.scratchAmtR)*.26,j+=.04*this.scratchAmt,ht+=Math.sin(this.scratchPhase*.5)*.05*this.scratchAmt)}if(this.travelAmt>.001&&(j+=.12*this.travelAmt,ot-=.2*this.travelAmt),this.huntAmt>.001){const R=Math.sin(this.huntPhase);V+=R*.3*this.huntAmt,j+=(.1+this.huntPounce*.16)*this.huntAmt,ht+=R*.07*this.huntAmt,Z=At(Z,Pt(R*1.25,-1,1),this.huntAmt),ot=At(ot,-.32,this.huntAmt)}if(this.feedAmt>.001){const R=Math.sin(this.feedLickPhase)*.055*this.feedLickAmt;j+=this.feedAmt*.3+R,ot-=this.feedAmt*.55,Z*=1-this.feedAmt*.7}this.tailGlanceAmt>.05&&(V=At(V,.3,this.tailGlanceAmt*.82),Z=At(Z,.9,this.tailGlanceAmt*.85),ot=At(ot,-.32,this.tailGlanceAmt*.6)),B>.05&&(V=At(V,this.crossHuffDir*.2,B*.65),Z=At(Z,this.crossHuffDir*.72,B*.65)),this.tailYowlAmt>.02&&(j-=this.tailYowlAmt*.1);const wt=e-this.wakeAt,ut=wt>=0&&wt<.55?Math.sin(wt*36)*.2*(1-wt/.55):0,Ht=m*(1-g*.55);Ht>.01&&(ht+=Math.sin(this.dizzyWobblePhase)*.2*Ht,V+=Math.cos(this.dizzyWobblePhase*.5)*.14*Ht,j+=(-.04+Math.sin(this.dizzyWobblePhase*2)*.05)*Ht);const ee=this.dizzyUntil-e,Kt=!c&&m>.12&&ee>0&&ee<.42?Math.sin((1-ee/.42)*Math.PI*6)*.24*(ee/.42):0;Me>.001&&(j+=Me*(this.species==="dog"?0:.95)),this.species==="dog"&&(j+=this.dogHeadPitch),this.headRot.pitch=this.sPitch.step(j,t),this.headRot.yaw=this.sYaw.step(V,t),this.headRot.roll=this.sRoll.step(ht,t)+ut+this.boopShake+Kt,this.deformCatBody(),this.placeHeadAndCollar();const Ye=Math.max(this.yawnAmt,this.tailYowlAmt);if(Ye>.04){const R=Math.min(1,Ye);if(this.tailYowlAmt>this.yawnAmt){this.yawnGroup.visible=!1,this.yowlGroup.visible=!0;const Xt=(.48+.54*R)*this.tailYowlWidth,te=.16+.86*R;this.yowlGroup.scale.set(Xt,te,1)}else this.yowlGroup.visible=!1,this.yawnGroup.visible=!0,this.yawnGroup.scale.set(.45+.55*R,.14+.86*R,1);const Et=this.mouthEnabled&&Ye<.09;this.mouthTube.mesh.visible=Et,this.blepMesh.visible=Et&&this.showRestTongue}else this.yawnGroup.visible=!1,this.yowlGroup.visible=!1,this.mouthTube.mesh.visible=this.mouthEnabled,this.blepMesh.visible=this.showRestTongue;if(this.groomLickAmt>.08){this.lickTongueMesh.visible=!0;const R=this.surfaceZ(0,-.112)+.032,at=.4+.65*Math.min(1,this.groomLickAmt);this.lickTongueMesh.position.set(0,-.112,R),this.lickTongueMesh.scale.set(.88*at,1.08*at,1)}else this.lickTongueMesh.visible=!1;this.noseMesh&&(this.noseMesh.position.y=this.noseBaseY+this.boopCrossEye*.018+Math.max(this.yawnAmt,this.tailYowlAmt*.85)*.014);const oi=Pt(this.sHeadset.step(this.headsetOn?1:0,t),0,1.18);if(oi>.015){this.headsetGroup.visible=!0;const R=Math.min(1,oi),at=(1-R)*.42,Et=At(.84,1,R)+Math.max(0,oi-1)*.14;this.headsetGroup.position.set(0,at,0),this.headsetGroup.scale.setScalar(Et);const Xt=.5+.5*Math.sin(e*2.3+this.excite*2),te=.88+.12*Math.sin(e*5.2)+this.excite*.16,Dt=Pt(At(.83,.24,Xt*.58)*te,0,1),ie=Pt(At(.96,.95,Xt*.58)*te,0,1),Ie=Pt(At(.24,.92,Xt*.58)*te,0,1);this.headsetLedMat.color.setRGB(Dt,ie,Ie);const ce=.78+.22*Math.sin(e*3.8);this.headsetMicLedMat.color.setRGB(.22*ce,.97*ce,.82*ce)}else this.headsetGroup.visible=!1;const vn=this.sGazeX.step(Z,t),Ln=this.sGazeY.step(ot,t),zs=.12*this.excite*(1-B)+.16*Y+.14*f*(.4+.6*this.peekHover)-(N?.15:0)-.56*B-.22*g-.28*m-.24*this.yawnAmt-.2*this.stretchAmt-.1*this.sleepAmt,wi=this.sEars.step(zs,t),us=H&&H.kind==="ear"?Math.sin(k*Math.PI*2)*.22:0,Gs=this.currentContour.earShape==="floppy";for(const R of this.ears){const at=H&&H.kind==="ear"&&H.side===R.s?us:0,Et=R.s<0?this.groomEarPressL:this.groomEarPressR,Xt=B*.56+g*.16+Et*.52;Gs?(R.group.rotation.z=-R.s*(R.tilt-Xt*.25-wi*.24+at*.75),R.group.rotation.x=-.02+B*.08+Y*.06,R.group.rotation.y=this.species==="dog"?-R.s*.5:0,R.group.position.set(R.s*(this.earMountX+B*.03),this.earMountY-B*.02-Et*.02,.15)):(R.group.rotation.z=-R.s*(R.tilt+Xt-wi*.28+at),R.group.rotation.x=-.06-B*.14-this.yawnAmt*.16+Y*.1,R.group.position.set(R.s*(this.earMountX+B*.06+g*.02),this.earMountY-B*.045-Et*.035,-.015))}(W||c||y||p)&&e>this.nextBlink-.25&&(this.nextBlink=e+.65);let Ti=0;if(e>=this.nextBlink){const R=e-this.nextBlink;R<.14?Ti=Math.sin(R/.14*Math.PI):this.nextBlink=e+2.8+Math.random()*3.8}H&&H.kind==="slowBlink"&&(Ti=Math.max(Ti,Math.sin(k*Math.PI)));const In=this.dozeLidClose,Hs=Math.min(1,this.yawnAmt*1.45),Vs=Math.min(1,this.stretchAmt*1.25),xn=Math.min(.85,this.groomAmt*.95),ds=y||m>.05,Ji=this.sleepAmt>.45||this.privacyClose>.45,_n=!Ji&&!ds&&(Hs>.48||Vs>.52||this.chinAmt>.36&&Ti<.3),fs=!Ji&&!ds&&!_n&&(this.squintAmt>.38||xn>.48)&&Ti<.3,Ws=!Ji&&!ds&&!_n&&!fs&&Ti>.58,Xs=!Ji&&!_n&&!fs&&!Ws,Ys=this.currentContour.blushAlways?.38:0,A=Math.max(Ys,this.privacyClose>.25?.46*this.privacyClose:this.chinAmt>.22?.58:N?.46:m>.15?.42*m:this.kneadAmt>.25?.36:0);this.blushMat.opacity+=(A-this.blushMat.opacity)*Jt(8,t),this.blushMat.opacity<.004&&A===0&&(this.blushMat.opacity=0);const O=this.blushMat.opacity>.004,$=this.species==="dog",q=this.sleepAmt>.45,K=this.idleAct===null&&this.feedAmt<.02&&this.huntAmt<.02&&this.gait.amt<.02;this.privacyMode||c||p?($t.setPurrIntensity(0),$t.setLoopVoice(null,0)):$?($t.setPurrIntensity(0),q?$t.setLoopVoice(cc("dog","sleep"),this.sleepAmt*.55):e<this.dogWagUntil&&e>=this.dogBarkUntil?$t.setLoopVoice(Zr,.55):M>30&&K?$t.setLoopVoice(Zr,Math.min(.45,(M-30)/30*.45)):$t.setLoopVoice(null,0)):($t.setLoopVoice(null,0),q?($t.setPurrIntensity(0),$t.setLoopVoice(cc("cat","sleep"),this.sleepAmt*.5)):this.chinAmt>.25?$t.setPurrIntensity(this.chinAmt,"chin"):N?$t.setPurrIntensity(.85,"normal"):this.kneadAmt>.25?$t.setPurrIntensity(this.kneadAmt*.72,"knead"):M>30&&K?$t.setPurrIntensity(.4,"idle"):$t.setPurrIntensity(0));const St=this.currentPalette,Lt=Math.max(Y,g*.75,this.boopCrossEye*.65),Mt=St?.eyeCatchlight?1+Lt*.2:Math.min(1.16,Lt*1.25);for(const R of this.eyes)if(R.blush.visible=O,R.mesh.visible=Xs,R.closedArc.visible=Ji||Ws,R.happyArc.visible=_n,R.squintSlit.visible=fs,Xs){const at=m>.05?0:Math.max(Ti*.8,In*.86),Et=this.species==="dog",Xt=this.currentContour.eyeScale,te=Et?1:this.currentContour.eyeAspect,Dt=(Et?.15:.156)*Xt*(1+Y*.06+g*.09+m*.05),ie=Math.max(.018,(Et?.146:.136)*Xt*te*(1+Y*.09+g*.13+m*.08)*(1-at)),Ie=1-this.boopCrossEye*.26,ce=this.currentContour.pupilScale*Xt,Te=this.currentContour.pupilShape;let He,pe;if(Te==="round"){const ps=(.076+Y*.036+g*.03+this.excite*.006)*ce*(1-B*.24)*Ie;He=Pt(ps,.028,Dt-.016),pe=Pt(ps,.028,ie-.008)}else if(Te==="slit")He=Pt((.03+Y*.048+g*.04+this.excite*.004)*ce*(1-B*.35)*Ie,.016,Dt-.018),pe=Pt((.104+Y*.016+g*.018)*ce*te*Ie,.036,ie-.006);else if(Te==="dot"){const ps=(.04+Y*.018+g*.016)*ce*Ie;He=Pt(ps,.018,Dt-.018),pe=Pt(ps,.018,ie-.008)}else He=Pt((.064+Y*.048+g*.036+this.excite*.008)*ce*(1-B*.32)*Ie,.026,Dt-.018),pe=Pt((.094+Y*.02+g*.022)*ce*te*(1-B*.08)*Ie,.034,ie-.008);const Ge=Math.max(.02,Dt-He-.012),de=Math.max(.014,ie-pe-.008),qe=At(vn,-R.s*1,this.boopCrossEye),li=At(Ln,-.5,this.boopCrossEye),di=Pt(qe*Ge,-Ge,Ge),$i=Pt(li*de,-de,de);R.mat.uniforms.uScale.value.set(Dt/this.eyePatchRx,ie/this.eyePatchRy),R.mat.uniforms.uTilt.value=Et?R.s*-.01:R.s*-(.06*(1-g*.8)+this.currentContour.eyeTilt),R.mat.uniforms.uPupilCenter.value.set(di/Dt,$i/ie),R.mat.uniforms.uPupilRad.value.set(He/Dt,pe/ie),R.mat.uniforms.uCross.value=m>.2?0:Math.max(B,this.tailGlanceAmt*.42),R.mat.uniforms.uCurious.value=Math.max(Y,g*.55),R.mat.uniforms.uDizzy.value=m,R.mat.uniforms.uDizzyPhase.value=this.dizzyPhase,R.mat.uniforms.uShineAmt.value=Mt}let Tt=0,Nt=0;if(B>.08){const R=this.thumpPhase;this.thumpPhase+=t*2.55;const at=Math.floor(this.thumpPhase),Et=this.thumpPhase-at,Xt=at%4===3;Xt||(Tt=Et<.58?Wt(0,.58,Et):Et<.72?1-((Et-.58)/.14)**2:0),Nt=Math.sin(this.thumpPhase*Math.PI*.5);const te=at+.72;!Xt&&this.isCross&&R<te&&this.thumpPhase>=te&&this.spawnSlamFx()}this.thumpLift+=(Tt-this.thumpLift)*Jt(38,t),this.thumpLash+=(Nt-this.thumpLash)*Jt(18,t);const qt=At(1,2.5,this.excite)*(1-.75*this.sleepAmt);this.tailPhase=(this.tailPhase+t*qt)%(Math.PI*200);const oe=(1-.7*this.sleepAmt)*(1+.42*Y)+(H&&H.kind==="tail"?1.35*et:0),It=this.tmpTailAttached,le=this.tmpTailLoose,ge=this.tmpTailScratch;this.catRoot.updateMatrixWorld(!1);for(let R=0;R<this.tailRestPts.length;R++){const at=R/(this.tailRestPts.length-1),Et=this.tailCurve.points[R].lerpVectors(this.tailRestPts[R],this.tailSleepPts[R],this.sleepAmt);this.tailRaiseAmt>.01&&(ge.copy(this.tailHappyPts[R]),ge.x+=Math.sin(this.tailPhase*1.9+R*.7)*.025*at*this.tailRaiseAmt,Et.lerp(ge,this.tailRaiseAmt)),this.stretchAmt>.01&&(ge.copy(this.tailStretchPts[R]),ge.x+=Math.sin(e*18)*.05*at*this.stretchAmt,Et.lerp(ge,this.stretchAmt)),g>.01&&(ge.copy(this.tailScruffPts[R]),ge.x+=this.scruffSwing*.48*at*g,Et.lerp(ge,g)),this.tailRecoil>.01&&Et.lerp(this.tailRecoilPts[R],Math.min(1,this.tailRecoil)),B>.01&&(ge.copy(this.tailThumpPts[R]),ge.y+=this.thumpLift*1.02*at**1.4,ge.x-=this.thumpLift*.18*at**2,ge.z+=this.thumpLash*.34*at**1.5,Et.lerp(ge,B)),Et.x+=Math.sin(this.tailPhase*1.5+R*.68)*.045*at*oe,Et.y+=Math.sin(this.tailPhase*1.25+R*.85)*.05*at*at*oe,this.attachLocal(Et,It),le.copy(Et).add(this.catRoot.position),Et.lerpVectors(It,le,Wt(.1,.7,at))}const Re=this.tailFluffy?1.38:1,Ae=f<.5&&this.species==="cat"&&this.stanceAmt<.35;this.tailLimb.fill.mesh.visible=Ae;for(const R of this.tailLimb.caps)R.visible=Ae;Ae&&this.tailLimb.update((R,at)=>this.tailCurve.getPoint(R,at),R=>At(.068,.044,R)*Re*(1-.12*Math.sin(R*Math.PI))),this.headMount.updateMatrixWorld(!1);const ue=Wt(.05,.92,this.privacyClose)*Zt,Ut=(R,at)=>{const Et=this.privacyClose>.05&&f<.25,Xt=!Et&&g>.14&&!this.privacyMode,te=!Et&&!Xt&&f>.22,Dt=!Et&&!Xt&&!te&&H!==null&&H.kind==="groom"&&(H.side<0&&at||H.side>0&&!at)&&this.groomAmt>.08,ie=!Et&&!Xt&&!te&&this.stretchAmt>.1,Ie=!Et&&!Xt&&!te&&this.kneadAmt>.1,ce=!Et&&!Xt&&!te&&this.huntAmt>.1,Te=!Et&&!Xt&&!te&&!Dt&&!ie&&!Ie&&!ce?1:0;R.tuckWeight+=(Te-R.tuckWeight)*Jt(Te?6.5:20,t),this.tmpPawLocal.set(R.side*.24,.16-this.sleepAmt*.06,.54);const He=this.attachLocal(this.tmpPawLocal,this.tmpV3);if(Et){const pe=this.currentContour.eyeSpacing,Ge=this.currentContour.eyeOffsetY,de=R.side*.236*pe,qe=.098-Ge*.085,li=this.surfaceZ(de,qe)+.096,di=0;this.tmpV1.set(de-R.side*di*.35,qe+di,li+di*.25),this.tmpV1.applyMatrix4(this.headMount.matrixWorld),R.pos.lerp(this.tmpV1,Jt(20,t)),R.spring.x.copy(R.pos),R.spring.v.set(0,0,0),R.last.copy(R.pos);return}if(Xt){const pe=dt*.045+Math.sin(e*5.2+R.side*.7)*.02,Ge=Math.abs(dt)*.016+Math.cos(e*4.6+R.side)*.012;this.tmpPawLocal.set(R.side*.31+pe,.46-g*.06+Ge,.6);const de=this.attachLocal(this.tmpPawLocal,this.tmpV1);R.pos.copy(R.spring.step(de,t)),R.last.copy(R.pos);return}if(te){const pe=this.peekVisualEdge==="left"?R.side<0:R.side>0,Ge=Math.sin(e*2.4+(pe?0:Math.PI))*.008,de=S+(pe?.64:-.55)+Ge,qe=X+.34,li=this.frustumEdgeX(kt,de,qe);this.tmpV1.set(li+C*.055,de,qe),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(Dt&&H){const pe=R.side;if(k<.44){const Ge=k>.12?Math.sin((k-.12)/.32*2%1*Math.PI):0;this.tmpV1.set(pe*.16,-.11+Ge*.06,.56)}else{const de=Math.min(1.999,(k-.44)/.4*2)%1;if(de<.35){const qe=de/.35;this.tmpV1.set(pe*At(.16,.44,qe),At(-.1,.36,qe),At(.56,.38,qe))}else{const qe=(de-.35)/.65;this.tmpV1.set(pe*At(.44,.24,qe),At(.36,-.06,qe),At(.38,.56,qe))}}this.tmpV1.applyMatrix4(this.headMount.matrixWorld),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(ie){const pe=this.stretchAmt;this.tmpV1.set(this.homePos.x+R.side*(.28+pe*.26),.18+(1-pe)*.06,this.homePos.z+.54+pe*.62),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(Ie){const pe=this.kneadPhase+(at?0:Math.PI),Ge=Math.max(0,Math.sin(pe)),de=Math.max(0,-Math.sin(pe));this.tmpV1.set(this.homePos.x+R.side*.3,.19+Ge*.14-de*.03,this.homePos.z+.86),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(ce){const pe=Math.sin(this.huntPhase)*.42,Ge=this.huntPounce*(at?pe<0?1:.35:pe>0?1:.35);this.tmpV1.set(pe*this.huntAmt+R.side*.14,.16+Ge*.2,this.homePos.z+.58+Ge*.22),R.pos.copy(R.spring.step(this.tmpV1,t)),R.last.copy(R.pos);return}if(ye>.12){const pe=Oe+(at?Math.PI:0),Ge=Math.max(0,Math.sin(pe))*ye,de=Math.cos(pe)*ye;this.tmpPawLocal.set(R.side*.28,.1+Ge*.12,.52+de*.16);const qe=this.attachLocal(this.tmpPawLocal,this.tmpV1);R.pos.copy(R.spring.step(qe,t)),R.last.copy(R.pos);return}R.pos.copy(R.spring.step(He,t)),R.last.copy(R.pos)};Ut(this.paws.L,!0),Ut(this.paws.R,!1);const be=g*Zt,ve=this.species!=="dog"?this.stanceAmt<.35:f>.02;for(const R of this.arms){R.limb.fill.mesh.visible=ve;for(const de of R.limb.caps)de.visible=ve;R.paw.visible=ve;const at=R.s<0?this.paws.L:this.paws.R;this.attachLocal(R.shoulderLocal,R.shoulder),R.hand.copy(at.pos);const Et=at.tuckWeight,Xt=R.shoulder.distanceTo(R.hand),te=(1-Et*.85)*(1-be*.86),Dt=At(.24,.06,Pt((Xt-.85)/.85,0,1))*(1-Et*.65)*(1-be*.85)*Zt;if(this.tmpArmOff.set(R.s*At(.14*te,.2,ue)*Zt,((-.06-.05*be)*(1-ue)-.04*ue)*Zt+Dt*.32*(1-ue),At(At(.18,.02,Et)*(1-be*.65)+.05*be,.14,ue)*Zt),R.c1.copy(R.shoulder).lerp(R.hand,.36).add(this.tmpArmOff),this.tmpArmOff.set(R.s*At(.05*(1-Et)*(1-be*.85),.1,ue)*Zt,(Dt*.85-.02*be)*(1-ue)*Zt-.07*ue*Zt,At(At(.12,.02,Et)*(1-be*.65)+.03*be,.06,ue)*Zt),R.c2.copy(R.shoulder).lerp(R.hand,.72).add(this.tmpArmOff),f>.004){const de=this.frustumEdgeX(kt,R.hand.y,R.hand.z);this.tmpPeekC1.set(de+kt*.34,R.hand.y,R.hand.z-.02),this.tmpPeekC2.set(de+kt*.12,R.hand.y,R.hand.z),R.c1.lerp(this.tmpPeekC1,f),R.c2.lerp(this.tmpPeekC2,f)}const ie=R.hand.x+R.s*.015*ue,Ie=R.hand.y-.055*ue,ce=R.hand.z-.025*ue;R.limb.update((de,qe)=>{const li=1-de,di=li*li,$i=de*de;qe.set(di*li*R.shoulder.x+3*di*de*R.c1.x+3*li*$i*R.c2.x+$i*de*ie,di*li*R.shoulder.y+3*di*de*R.c1.y+3*li*$i*R.c2.y+$i*de*Ie,di*li*R.shoulder.z+3*di*de*R.c1.z+3*li*$i*R.c2.z+$i*de*ce)},de=>At(.118,At(.082,.094,f),Wt(0,.88,de))*At(1,.76,Et*(1-de*.4))*At(1,.88,be*(1-de*.35))*At(1,.96,f));const Te=At(1,.94,Et);R.paw.position.set(R.hand.x,R.hand.y-.01*Zt*(1-ue)+.028*ue,R.hand.z+.014*Zt*(1-ue)+.024*ue),R.paw.scale.set(At(At(At(.126,.114,be),.102,f),.168,ue)*Te,At(At(At(.08,.094,be),.142,f),.084,ue)*Te,At(At(.118,.112,be),.158,ue)*Te);const He=be*.64,pe=Math.atan2(R.hand.x-R.c2.x,Math.max(.1,R.hand.z-R.c2.z))*.42*Zt*(1-be*.65),Ge=f>.01?kt*Math.PI*.5*f:ae*.72*be;ue>.005?(this.tmpPawQuatBase.setFromEuler(this.tmpPawEuler.set(He,pe,Ge)),this.tmpPawQuatPriv.setFromEuler(this.tmpPawEuler.set(Math.PI*.48,-R.s*.14,Math.PI+R.s*.22)),R.paw.quaternion.copy(this.tmpPawQuatBase).slerp(this.tmpPawQuatPriv,ue)):R.paw.rotation.set(He,pe,Ge)}this.updateScreenEffects(t,e,B,m)}applyCatStance(t,e,i,n){const r=this.species==="cat"&&i>.02&&n<.05?1:0;this.stanceAmt+=(r-this.stanceAmt)*Jt(r>this.stanceAmt?7:9,t),this.stanceAmt<.001&&(this.stanceAmt=0);const a=this.stanceAmt;if(this.stanceHeadDrop=this.species==="cat"?a*.34:0,!this.catQuadGroup){if(r===0)return;this.buildCatQuadBody()}const o=this.catQuadGroup;if(!o)return;const l=a>.002;if(o.visible=l,l){o.position.y=At(-.16,0,a),o.scale.setScalar(At(.94,1,a)),o.rotation.z=Math.sin(e)*.035*a;const h=this.catQuadTailPivot;h&&(h.rotation.y=Math.sin(e*.5)*.22*a,h.rotation.x=Math.sin(e)*.06*a);for(const u of this.catQuadLegs){const f=e+(u.front&&u.side<0||!u.front&&u.side>0?0:Math.PI),d=Math.cos(f)*.62*a,g=Math.max(0,Math.sin(f))*.7*a;u.pivot.rotation.x=u.front?-d:d,u.pivot.position.y=u.baseY+g*.075}}const c=l;for(const h of this.catQuadHits){const u=this.petMeshes.indexOf(h);c?u<0&&this.petMeshes.push(h):u>=0&&this.petMeshes.splice(u,1)}}applyDogPose(t,e,i,n){if(this.species!=="dog"||!this.dogBodyGroup){this.dogSitAmt=0,this.dogBarkAmt=0,this.dogWagAmt=0,this.dogSniffAmt=0,this.dogHeadDrop=0,this.dogHeadPitch=0,this.dogBellyUpAmt=0,this.dogHeadYaw=0,this.dogHeadRoll=0,this.dogHeadOffX=0,this.dogHeadOffY=0,this.dogHeadOffZ=0,this.bodyMesh.position.set(0,0,0),this.bodyMesh.rotation.set(0,0,0);return}const r=this.elapsed,a=r<this.dogBarkUntil?1:0;this.dogBarkAmt+=(a-this.dogBarkAmt)*Jt(a>this.dogBarkAmt?22:7,t);const o=r<this.dogWagUntil?1:0;this.dogWagAmt+=(o-this.dogWagAmt)*Jt(o>this.dogWagAmt?10:4,t);const l=r<this.dogSniffUntil?1:0;this.dogSniffAmt+=(l-this.dogSniffAmt)*Jt(l>this.dogSniffAmt?8:5,t),this.dogSitAmt+=(this.dogSitTarget-this.dogSitAmt)*Jt(6,t);const c=this.dogBarkAmt,h=this.dogWagAmt,u=this.dogSniffAmt,f=this.dogSitAmt,d=n,g=i,x=Pt((r-this.dogRollStart)/this.dogRollDur,0,1),p=Pt((r-this.dogChaseStart)/this.dogChaseDur,0,1),m=Pt((r-this.dogShakeStart)/this.dogShakeDur,0,1),y=x<1?Math.sin(x*Math.PI):0,b=p<1?Math.sin(p*Math.PI):0,_=m<1?Math.sin(m*Math.PI):0,T=r<this.dogBellyUpUntil?1:this.dogBellyUpTarget;this.dogBellyUpAmt+=(T-this.dogBellyUpAmt)*Jt(6,t);const w=this.dogBellyUpAmt,v=x<1?Math.PI*2*Wt(0,1,x):0,M=p<1?Math.PI*4*Wt(0,1,p):0,U=1.3*w-v,P=M+Math.sin(r*42)*.12*_,F=Pt(w+y,0,1);if(this.dogWagPhase+=t*(2+h*7.5+c*4),this.dogTailPivot){const yt=.16+h*.55+c*.3;this.dogTailPivot.rotation.y=Math.sin(this.dogWagPhase)*yt,this.dogTailPivot.rotation.z=Math.sin(this.dogWagPhase*.5)*.1*yt}const N=.95*this.dogTraits.bodyHeight*.97*(1-this.dogTraits.legLength),G=d*.34+N,D=c*Math.abs(Math.sin(r*16))*.03+g*Math.abs(Math.sin(e*2))*.02,W=-.42*f,Y=.95*this.dogTraits.bodyHeight,B=.27,H=Math.cos(W),k=Math.sin(W),et=Y-(Y*H-B*k),rt=B-(Y*k+B*H),gt=.55*this.dogTraits.bodyHeight,Ot=Math.cos(U),J=Math.sin(U),ct=Math.cos(P),mt=Math.sin(P);this.dogBodyGroup.position.set(gt*J*ct,-G+D+et+gt*(1-Ot),rt-gt*J*mt),this.dogBodyGroup.rotation.x=W-d*.1-c*.04*Math.sin(r*16),this.dogBodyGroup.rotation.y=P,this.dogBodyGroup.rotation.z=U,this.bodyMesh.position.set(gt*J*ct,gt-G+D-gt*Ot,-gt*J*mt),this.bodyMesh.rotation.set(0,P,U,"YXZ");const Rt=d*.5;for(const yt of this.dogLegs){const jt=e+(yt.front&&yt.side<0||!yt.front&&yt.side>0?0:Math.PI),ne=Math.cos(jt)*.55*g,Vt=Math.max(0,Math.sin(jt))*.65*g;let me=yt.front?-ne:ne;me+=yt.front?-.05*f-.4*d:.55*f-1.2*d,me+=.45*F+Math.sin(r*26+(yt.front?0:Math.PI)+(yt.side>0?.9:0))*.5*b,yt.pivot.rotation.x=me;let _e=1-.58*d;_e*=1-.42*f*(yt.front?0:1),_e*=1-.35*F,yt.pivot.scale.y=_e,yt.pivot.position.y=yt.baseY-Rt+Vt*.1*(1-d)+(yt.front?0:.06*f),yt.pivot.position.x=yt.side*(yt.front?.225:.245)*(1+d*.08)}const _t=-G-u*.06+c*.02;this.dogHeadDrop+=(_t-this.dogHeadDrop)*Jt(14,t);const Gt=-f*.1-d*.26-c*.22+u*.38;this.dogHeadPitch+=(Gt-this.dogHeadPitch)*Jt(12,t);const he=gt-Hi;this.dogHeadOffX=he*J*ct,this.dogHeadOffY=he*(1-Ot),this.dogHeadOffZ=-he*J*mt,this.dogHeadYaw=P,this.dogHeadRoll=U}updateScreenEffects(t,e,i,n){if(i>.25){this.angerSprite.visible=!0;const r=1+.1*Math.sin(e*14)+(e-this.lastSlam<.22?.16:0);this.headMount.updateMatrixWorld(!1),this.tmpFxPos.set(-.52,.44,.18).applyMatrix4(this.headMount.matrixWorld),this.angerSprite.position.copy(this.tmpFxPos),this.angerSprite.scale.setScalar(.3*r*Wt(.25,.65,i))}else this.angerSprite.visible=!1;if(n>.08&&!this.privacyMode){this.headMount.updateMatrixWorld(!1);const r=Wt(.08,.35,n);for(let a=0;a<this.dizzyStars.length;a++){const o=this.dizzyStars[a],l=this.dizzyStarPhase+a*Math.PI*2/this.dizzyStars.length,c=.5+.5*Math.sin(l);this.tmpFxPos.set(Math.cos(l)*.42,.5+Math.sin(l)*.055,Math.sin(l)*.22).applyMatrix4(this.headMount.matrixWorld),o.visible=!0,o.position.copy(this.tmpFxPos);const h=(.175+c*.065)*(.65+.35*r);o.scale.setScalar(h),o.material.opacity=r*(.56+.44*c),o.material.rotation=this.dizzyStarPhase*1.4+a}}else for(const r of this.dizzyStars)r.visible=!1;if(this.sleepAmt>.65&&e>=this.nextZ){this.nextZ=e+1.35,this.headMount.updateMatrixWorld(!1);const r=this.tmpFxPos.set(.46,.42,.16).applyMatrix4(this.headMount.matrixWorld);this.spawnFx("z",r,new E(.08,.36,0),.22,2.3)}this.updateTransientFx(t,e)}updateTransientFx(t,e){for(let i=this.fxList.length-1;i>=0;i--){const n=this.fxList[i],r=(e-n.t0)/n.dur;if(r>=1){this.scene.remove(n.sprite),n.sprite.material.dispose(),this.fxList.splice(i,1);continue}if(n.sprite.position.addScaledVector(n.vel,t),n.kind==="z"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.2)*.08+r*.14;const a=n.size*(.65+.65*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=Wt(0,.18,r)*(1-Wt(.62,1,r))}else if(n.kind==="heart"){n.sprite.position.x=n.baseX+Math.sin(r*Math.PI*2.8)*.09;const a=Wt(0,.18,r),o=n.size*(.65+.45*a)*(1-r*.15);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a*(1-Wt(.66,1,r))}else if(n.kind==="sparkle"){const a=Math.sin(r*Math.PI),o=n.size*(.45+.75*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=a}else if(n.kind==="sneeze"){n.vel.multiplyScalar(1-Jt(3.5,t));const a=n.size*(.6+.8*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.9}else if(n.kind==="bang"){const a=n.size*(.55+.65*Wt(0,.4,r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-Wt(.35,1,r)}else if(n.kind==="clash"){const a=Math.sin(r*Math.PI),o=n.size*(.65+.55*a);n.sprite.scale.set(o,o,1),n.sprite.material.opacity=Pt(a*1.4,0,1)}else if(n.kind==="sweat"){n.vel.y-=1.6*t;const a=n.size*(.7+.35*(1-r));n.sprite.scale.set(a,a,1),n.sprite.material.opacity=1-Wt(.55,1,r)}else{n.vel.multiplyScalar(1-Jt(3.2,t));const a=n.size*(.8+.9*r);n.sprite.scale.set(a,a,1),n.sprite.material.opacity=(1-r)*.85}}}}const Qg={idle:null,focus:null,happy:null,angry:null,bored:null,curious:null,cry:null};class jg{engine;canvas;species="cat";fleeTimer=null;constructor(t,e){this.canvas=t,this.engine=new $g(t,{embedded:!0}),this.engine.setIdlePacingEnabled(!1),this.engine.setFpsCap(30),this.engine.setEyeGazeMode("screen"),this.applySpecies(e),this.hideDesk()}hideDesk(){const t=this.engine;t.desk?.deskGroup?.removeFromParent?.(),t.nameTag3d?.collarTagRoot?.removeFromParent?.()}start(){this.engine.resize(),this.engine.start()}stop(){this.engine.stop()}resize(){this.engine.resize()}dispose(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.dispose()}isContextLost(){return this.engine.isContextLost()}setPowerSave(t){this.engine.setRenderScale(t?.75:1),this.engine.setDprCap(t?1:1.5)}setTravel(t){this.engine.setTravel(t)}setFacing(t){this.engine.setRoamFacing(t)}setGait(t,e=1.6){this.engine.setGait(t,e)}wakeIfAsleep(){this.engine.getSleepStatus().asleep&&this.engine.triggerWakeDemo()}setFriend(t,e=1,i=!1){this.engine.setFriendPresence(t?1:0,e,i)}applySpecies(t,e=Ng,i=Og){this.species=t,this.engine.setSpecies(t);const n=Fg[i],a={...t==="dog"?n:Ug[e],...Lh[t]},o=Ig(a);this.engine.setCatSkin(o),t==="dog"&&this.engine.setDogTraits(n.dog),this.engine.setMuzzle(t==="dog"?1:0)}setFpsCap(t){this.engine.setFpsCap(t)}setShadow(t){this.engine.setShadowEnabled(t)}setEyeTrack(t){this.engine.setEyesFollowCursor(t)}play(t){t!=="walk"&&t!=="run"&&t!=="lie"&&t!=="travel"&&(this.engine.setGait(0),this.engine.setProne(0),this.engine.setTravel(0)),t!=="sit"&&this.engine.setDogSit(0);const e=this.species==="dog";switch(t){case"groom":e?this.engine.triggerWagDemo():this.engine.triggerGroomDemo();return;case"yawn":this.engine.triggerYawnDemo();return;case"sleep":this.engine.triggerSleepDemo();return;case"scratch":this.engine.triggerScratchDemo();return;case"eat":this.engine.triggerEatFishDemo();return;case"drink":this.engine.triggerDrinkDemo();return;case"hunt":e?this.engine.triggerBarkDemo():this.engine.triggerHuntDemo();return;case"stretch":this.engine.triggerStretchDemo();return;case"knead":e?this.engine.triggerSniffDemo():this.engine.triggerKneadDemo();return;case"bark":this.engine.triggerBarkDemo();return;case"wag":this.engine.triggerWagDemo();return;case"sniff":this.engine.triggerSniffDemo();return;case"bellyUp":e?this.engine.triggerBellyUp():this.engine.triggerWakeDemo();return;case"roll":e?this.engine.triggerRoll():this.engine.triggerWakeDemo();return;case"chase":e?this.engine.triggerTailChase():this.engine.triggerWakeDemo();return;case"shake":e?this.engine.triggerShake():this.engine.triggerWakeDemo();return;case"travel":this.engine.setTravel(1),this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"sit":e?this.engine.setDogSit(1):this.engine.triggerWakeDemo();return;case"lie":this.engine.setProne(1);return;case"walk":this.engine.setProne(0),this.engine.setGait(1,1.6);return;case"run":this.engine.setProne(0),this.engine.setGait(1,3.4);return;default:return}}mood(t){this.engine.setGait(0),this.engine.setProne(0);const e=this.species==="dog";switch(t){case"happy":e?this.engine.triggerWagDemo():this.engine.triggerHappyDemo();return;case"curious":this.engine.triggerCuriousDemo();return;case"angry":e?(this.engine.setDogSit(0),this.engine.triggerBarkDemo()):this.engine.triggerCrossDemo();return;case"cry":this.engine.triggerScruffDemo();return;case"bored":this.engine.triggerDozeDemo();return;default:Qg[t]?.call(this)}}hitTest(t,e){return this.engine.hitTestCatZoneAtClientPoint(t,e)}hitTestRegion(t,e){return this.engine.hitTestRegionAtClientPoint(t,e)}tapZone(t){if(!t)return;const e=t==="nose"?"chin":t;this.engine.applyRemoteTap(e)}petHead(t=1){this.species==="dog"?this.engine.triggerWagDemo(2*t):this.engine.applyRemotePet("head")}headTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerHappyDemo(1.8*t)}headDoubleTap(t=1){this.species==="dog"?this.engine.triggerBarkDemo(1.5*t):this.engine.triggerScruffDemo(2.2*t)}petChin(t=1){this.species==="dog"?this.engine.triggerSniffDemo(2.2*t):this.engine.applyRemotePet("chin")}bodyTap(t=1){this.species==="dog"?this.engine.triggerWagDemo(2.2*t):this.engine.triggerGroomDemo()}bellyTap(t=1){this.species==="dog"?this.engine.triggerBellyUp(2.2*t):this.engine.triggerCrossDemo()}tailTap(t=1){this.species==="dog"?this.engine.triggerTailChase(2.2*t):this.engine.applyRemoteTap("tail")}bodyDoubleTap(t=1){this.species==="dog"?this.engine.triggerRoll(1.6*t):this.flee()}shake(){this.species==="dog"?this.engine.triggerShake():this.engine.triggerWakeDemo()}entranceGreet(){this.engine.triggerGreetDemo()}feed(){this.engine.triggerEatFishDemo()}bath(){this.engine.triggerBathDemo()}petStroke(){this.species==="dog"?this.engine.triggerWagDemo(1.6):this.engine.applyRemotePet("head")}flee(){this.fleeTimer!==null&&(window.clearTimeout(this.fleeTimer),this.fleeTimer=null),this.engine.setProne(0),this.engine.setGait(1,3.4),this.fleeTimer=window.setTimeout(()=>{this.fleeTimer=null,this.engine.setGait(0),this.engine.triggerDizzyDemo(.8)},1200)}setDragging(t){this.engine.setDragging(t)}updateDragVelocity(t,e=0){this.engine.updateDragVelocity(t,e)}setPeekEdge(t){this.engine.setPeekEdge(t)}getPeekEdge(){return this.engine.getPeekEdge()}onWindowCursor(t,e,i){this.engine.onWindowCursor(t,e,i)}summary(){return this.engine.getStateSummary()}get domElement(){return this.canvas}}const tv=8e3;class ev{timer=null;disposed=!1;lastSnapshot={friends:[],onlineCount:0};listeners=new Set;collect;constructor(t){this.collect=t}subscribe(t){return this.listeners.add(t),t(this.lastSnapshot),()=>this.listeners.delete(t)}start(){this.timer!==null||this.disposed||(this.poll(),this.timer=window.setInterval(()=>{document.hidden||this.poll()},tv))}stop(){this.disposed=!0,this.timer!==null&&(window.clearInterval(this.timer),this.timer=null),this.listeners.clear(),Jo("/PetPresence/Leave",{}).catch(()=>{})}async poll(){if(this.disposed)return;const t=this.collect();if(t)try{await Jo("/PetPresence/Report",t);const e=await Th("/PetPresence/Friends");if(this.disposed)return;this.lastSnapshot=e;for(const i of this.listeners)i(e)}catch{}}get snapshot(){return this.lastSnapshot}}var iv=Lo("<div class=desk-pet-fallback role=img>🐾"),nv=Lo("<div class=desk-pet><canvas class=desk-pet-canvas>"),sv=Lo('<div class=desk-pet-menu role=menu><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class=desk-pet-menu-item role=menuitem></button><button type=button class="desk-pet-menu-item danger"role=menuitem>');const dc=300,Na=6,fc=40,rv=450,av=300,ov=200,pc=260,mc=300,lv=42,cv=130,hv=55,Tr=1.6,uv=3.4,dv=320,fv=260,pv=1600,mv=1200,gv=136,vv=118;function gc(){return typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0}function vc(s){return{daze:s.idleDazeMinutes,bored:s.idleBoredMinutes,wander:s.idleWanderMinutes,sleep:s.idleSleepMinutes}}function xc(s){const t=Object.entries(s);let e=Math.random()*t.reduce((i,[,n])=>i+n,0);for(const[i,n]of t)if(e-=n,e<=0)return i;return t[t.length-1][0]}function xv(s,t){const e={squint:1,happy:2,yawn:1};return s==="happy"?e.happy+=2:s==="bored"||s==="cry"?e.yawn+=2:s==="curious"&&(e.squint+=2),t==="gentle"?(e.squint+=2,e.yawn=Math.max(.2,e.yawn-.5)):t==="lively"&&(e.happy+=2,e.yawn=Math.max(.2,e.yawn-.5)),e}function _v(s){return s==="gentle"?{cry:2,angry:.4,flee:.4}:s==="lively"?{cry:.4,angry:2,flee:2}:{cry:1,angry:1,flee:1}}function _c(s){return s==="gentle"?1.2:s==="lively"?.8:1}function Mv(s){let t,e,i=null,n=null,r=null,a=null,o=!0,l="",c=s.settings.scale;function h(L){if(L.placed)return{x:L.x,y:L.y};const V=Math.round(pc*L.scale),j=Math.round(mc*L.scale);return{x:Math.max(0,window.innerWidth-V-L.x),y:Math.max(0,window.innerHeight-j-L.y)}}const[u,f]=Qi(h(s.settings)),[d,g]=Qi(!1),[x,p]=Qi(!1),[m,y]=Qi(!1),[b,_]=Qi(null),[T,w]=Qi(!1),[v,M]=Qi(!1),[U,P]=Qi(null);let F=0,N=0,G=0,D=0,W=!1,Y=0,B=0,H=0,k=null,et=null,rt=null,gt=!1,Ot=0,J=null,ct=null,mt=0,Rt=!1,_t=1,Gt=!0,he=null,yt=null,jt=!1,ne=null,Vt=!1,me=null;function _e(){return{w:Math.round(pc*s.settings.scale),h:Math.round(mc*s.settings.scale)}}function ze(L,V){const{w:j,h:ht}=_e(),Z=Math.max(0,window.innerWidth-j),ot=Math.max(0,window.innerHeight-ht);return{x:Math.min(Z,Math.max(0,L)),y:Math.min(ot,Math.max(0,V))}}function re(L){s.onChange({...s.settings,...L})}function Qe(){return Math.max(0,window.innerWidth-_e().w)}function Zt(){return Math.max(0,window.innerHeight-_e().h)}function ye(L,V){return L>=V-.5?0:V}function Oe(L){vt(),J=L,i?.setGait(1,L.gaitSpeed),ct===null&&(Rt=!1,mt=performance.now(),ct=requestAnimationFrame(Me))}function Me(L){ct=null;const V=J;if(!V)return;const j=Math.min(.05,Math.max(0,(L-mt)/1e3));if(mt=L,L<V.pauseUntil){ct=requestAnimationFrame(Me);return}V.paused&&(V.paused=!1,i?.setGait(1,V.gaitSpeed));const ht=Qe(),Z=Zt(),ot=u(),wt=V.targetX-ot.x,ut=V.targetY-ot.y,Ht=Math.hypot(wt,ut),ee=V.speed*j;if(Ht<=Math.max(.5,ee)){f({x:Math.min(ht,Math.max(0,V.targetX)),y:Math.min(Z,Math.max(0,V.targetY))}),Rt=!0,z(V,L);return}const Kt=Math.min(ht,Math.max(0,ot.x+wt/Ht*ee)),Ye=Math.min(Z,Math.max(0,ot.y+ut/Ht*ee));f({x:Kt,y:Ye}),Rt=!0,Math.abs(wt)>.5&&i?.setFacing(wt>0?1:-1),ct=requestAnimationFrame(Me)}function z(L,V){const j=Qe(),ht=Zt();i?.setGait(0),i?.setFacing(0),L.pauseUntil=V+dv,L.paused=!0,L.kind==="roam"?(_t=ye(L.targetX,j)===0?-1:1,L.targetX=_t>0?j:0,L.targetY=Math.min(ht,Math.max(0,u().y))):Gt?(Gt=!1,L.targetX=ye(L.targetX,j),L.targetY=ht):(L.targetX=ye(L.targetX,j),L.targetY=ht),ct=requestAnimationFrame(Me)}function je(L,V){if(L<=0){ae();return}if(a!==null)return;const j=Qe(),ht=u();if(J?.kind==="roam"){J.speed=L,J.gaitSpeed=V,J.paused||i?.setGait(1,V);return}ht.x>=j-.5?_t=-1:ht.x<=.5&&(_t=1),Oe({kind:"roam",speed:L,gaitSpeed:V,targetX:_t>0?j:0,targetY:ht.y,pauseUntil:0,paused:!1})}function Ce(){if(a!==null)return;const L=Qe(),V=u();Gt=!0,Oe({kind:"travel",speed:hv,gaitSpeed:Tr,targetX:V.x<=L/2?L:0,targetY:Zt(),pauseUntil:0,paused:!1})}function ae(){ct!==null&&(cancelAnimationFrame(ct),ct=null);const L=J;if(J=null,L&&(i?.setGait(0),i?.setFacing(0),L.kind==="travel"&&i?.setTravel(0)),!Rt)return;Rt=!1;const V=u();re({x:V.x,y:V.y})}function vt(){he!==null&&(cancelAnimationFrame(he),he=null)}function Ne(L,V){ae(),vt();const j=u(),ht=performance.now(),Z=ot=>{const wt=Math.min(1,(ot-ht)/fv),ut=wt*wt*(3-2*wt);if(f({x:j.x+(L-j.x)*ut,y:j.y+(V-j.y)*ut}),wt>=1){he=null;return}he=requestAnimationFrame(Z)};he=requestAnimationFrame(Z)}function Bt(){if(!i)return;if(gc()||a!==null){i.play("sit"),n?.start(),a===null&&i.entranceGreet();return}const L=-Math.min(160,Math.max(70,u().y+40)),V=.62,j=performance.now();jt=!0,w(!0),_({scale:V,dy:L}),i.setGait(1,Tr);const ht=Z=>{if(yt=null,!jt)return;const ot=Math.min(1,(Z-j)/pv),wt=ot*ot*(3-2*ot);if(_({scale:V+(1-V)*wt,dy:L*(1-wt)}),ot<1){yt=requestAnimationFrame(ht);return}kt()};yt=requestAnimationFrame(ht)}function kt(){jt&&(jt=!1,yt!==null&&(cancelAnimationFrame(yt),yt=null),_(null),w(!1),i?.setGait(0),i?.setFacing(0),n?.start(),i?.entranceGreet())}function C(){if(Vt)return;if(Vt=!0,P(null),ae(),i?.wakeIfAsleep(),gc()){re({visible:!1});return}i?.setGait(1,Tr);const L=-Math.min(180,Math.max(80,u().y+40)),V=.45,j=performance.now();M(!0),_({scale:1,dy:0,opacity:1});const ht=Z=>{ne=null;const ot=Math.min(1,(Z-j)/mv),wt=ot*ot*(3-2*ot);if(_({scale:1+(V-1)*wt,dy:L*wt,opacity:1-wt}),ot<1){ne=requestAnimationFrame(ht);return}re({visible:!1})};ne=requestAnimationFrame(ht)}function S(L){if(!s.settings.pointerInteract||(L.preventDefault(),L.stopPropagation(),T()||v()))return;const V=Math.max(0,Math.min(L.clientX,window.innerWidth-gv)),j=Math.max(0,Math.min(L.clientY,window.innerHeight-vv));P({x:V,y:j})}function X(L){if(P(null),L==="exit"){C();return}ae(),n?.recordActivity(L==="feed"?"happy":void 0),L==="feed"?i?.feed():i?.bath()}function lt(L){if(!i)return;if(!s.settings.showFriends){i.setFriend(!1);return}const V=L.friends[0];if(!V){i.setFriend(!1);return}const{w:j}=_e(),Z=u().x+j/2>window.innerWidth/2?-1:1;i.setFriend(!0,Z,V.species==="dog")}function st(){me||(me=new ev(()=>({species:s.settings.species,scale:s.settings.scale,x:Math.round(u().x),y:Math.round(u().y),mood:n?.mood??"idle",action:n?.action??"sit"})),me.subscribe(L=>lt(L)),me.start())}function pt(){me?.stop(),me=null,i?.setFriend(!1)}Eh(()=>{if(!t)return;i=new jg(t,s.settings.species),n=new Gh({play:Kt=>{if(!Vt){if(s.settings.powerSave&&(Kt==="walk"||Kt==="run"||Kt==="travel")){ae(),i?.play("sit");return}i?.play(Kt),Kt==="walk"?je(lv*s.settings.scale,Tr):Kt==="run"?je(cv*s.settings.scale,uv):Kt==="travel"?Ce():ae()}},mood:Kt=>{Vt||(i?.mood(Kt),ae())}},Math.random,{autoBehavior:s.settings.autoBehavior,behaviorRate:s.settings.behaviorRate,syncAgentMood:s.settings.syncAgentMood,idleMinutes:vc(s.settings),species:s.settings.species}),$t.setEnabled(s.settings.sound),$t.setMasterVolume(s.settings.volume),$t.setIdlePurrEnabled(!0),i.setPowerSave(s.settings.powerSave),i.setFpsCap(s.settings.fpsCap),i.setShadow(s.settings.showShadow),i.setEyeTrack(s.settings.eyeTrack),i.applySpecies(s.settings.species,s.settings.catBreed,s.settings.dogBreed),l=`${s.settings.species}|${s.settings.catBreed}|${s.settings.dogBreed}`,s.settings.edge!=="none"&&s.settings.edgeDock&&(a=s.settings.edge,i.setPeekEdge(a)),s.settings.showFriends&&st(),requestAnimationFrame(()=>{i?.start(),p(!0),Bt()}),s.settings.placed||re({placed:!0,x:u().x,y:u().y}),r=window.setInterval(()=>{Vt||d()||s.settings.powerSave&&(document.hidden||!o)||n?.tick()},1e3);const L=()=>{document.hidden?i?.stop():(!s.settings.powerSave||o)&&i?.start()};document.addEventListener("visibilitychange",L);const V=()=>{o=!1,s.settings.powerSave&&i?.stop(),P(null)},j=()=>{o=!0,document.hidden||i?.start()};window.addEventListener("blur",V),window.addEventListener("focus",j);const ht=()=>{if(i?.resize(),d()||Vt)return;const Kt=ze(u().x,u().y);if(!(Kt.x===u().x&&Kt.y===u().y)){if(T()||v()){f(Kt);return}Ne(Kt.x,Kt.y),re({x:Kt.x,y:Kt.y})}};window.addEventListener("resize",ht);const Z=()=>P(null),ot=Kt=>{Kt.key==="Escape"&&P(null)};window.addEventListener("pointerdown",Z),window.addEventListener("keydown",ot);const wt=Kt=>{Kt.preventDefault(),y(!0),i?.stop()},ut=()=>{y(!1),i?.resize(),!document.hidden&&(o||!s.settings.powerSave)&&i?.start()};t.addEventListener("webglcontextlost",wt,!1),t.addEventListener("webglcontextrestored",ut,!1);const Ht=Kt=>{if(!i||!t)return;const Ye=t.getBoundingClientRect(),oi=(Kt.clientX-Ye.left)/Math.max(1,Ye.width),vn=(Kt.clientY-Ye.top)/Math.max(1,Ye.height),Ln=oi>=0&&oi<=1&&vn>=0&&vn<=1;i.onWindowCursor(oi,vn,Ln)};window.addEventListener("pointermove",Ht);const ee=Kt=>{if(!i||!s.settings.pointerInteract||!s.settings.touchPet)return;Kt.preventDefault();const Ye=performance.now();Ye-Ot<ov||(Ot=Ye,i.wakeIfAsleep(),i.petStroke(),n?.recordActivity("happy"))};e?.addEventListener("wheel",ee,{passive:!1}),$o(()=>{document.removeEventListener("visibilitychange",L),window.removeEventListener("blur",V),window.removeEventListener("focus",j),window.removeEventListener("resize",ht),window.removeEventListener("pointerdown",Z),window.removeEventListener("keydown",ot),t?.removeEventListener("webglcontextlost",wt,!1),t?.removeEventListener("webglcontextrestored",ut,!1),window.removeEventListener("pointermove",Ht),e?.removeEventListener("wheel",ee),r!==null&&window.clearInterval(r),k!==null&&window.clearTimeout(k),tt(),ct!==null&&cancelAnimationFrame(ct),ct=null,he!==null&&cancelAnimationFrame(he),he=null,jt=!1,yt!==null&&cancelAnimationFrame(yt),yt=null,ne!==null&&cancelAnimationFrame(ne),ne=null,me?.stop(),me=null,i?.dispose(),i=null,n=null})}),Fa(()=>{const L=s.sessionId;if(!L)return;const V=Nh(L),j=Uh(ht=>n?.onAgent(ht));$o(()=>{j(),V()})}),Fa(()=>{const L=s.settings;if(!x())return;$t.setEnabled(L.sound),$t.setMasterVolume(L.volume),i?.setPowerSave(L.powerSave),L.powerSave?(document.hidden||!o)&&i?.stop():document.hidden||i?.start(),i?.setFpsCap(L.fpsCap),i?.setShadow(L.showShadow),i?.setEyeTrack(L.eyeTrack);const V=`${L.species}|${L.catBreed}|${L.dogBreed}`;if(V!==l&&(l=V,i?.applySpecies(L.species,L.catBreed,L.dogBreed)),n?.updateOptions({autoBehavior:L.autoBehavior,behaviorRate:L.behaviorRate,syncAgentMood:L.syncAgentMood,idleMinutes:vc(L),species:L.species}),L.showFriends?st():pt(),!L.edgeDock&&a!==null&&(a=null,i?.setPeekEdge("none"),re({edge:"none"})),L.scale!==c){c=L.scale;const j=Ch(()=>ze(u().x,u().y));(j.x!==u().x||j.y!==u().y)&&(Ne(j.x,j.y),re({x:j.x,y:j.y})),requestAnimationFrame(()=>i?.resize())}});function xt(L,V){!s.settings.pointerInteract||!s.settings.touchPet||i?.hitTest(L,V)&&(tt(),gt=!0,i.petStroke(),n?.recordActivity("happy"),rt=window.setInterval(()=>{gt&&i?.petStroke()},av*_c(s.settings.temperament)))}function tt(){gt=!1,rt!==null&&(window.clearInterval(rt),rt=null),et!==null&&(window.clearTimeout(et),et=null)}function it(L){if(!e||L.button!==0)return;L.preventDefault(),e.setPointerCapture(L.pointerId),vt(),i?.wakeIfAsleep(),n?.recordActivity(),F=L.clientX,N=L.clientY;const V=u();if(G=V.x,D=V.y,W=!1,tt(),s.settings.pointerInteract&&s.settings.touchPet){const j=L.clientX,ht=L.clientY;et=window.setTimeout(()=>{et=null,!W&&xt(j,ht)},rv)}}function dt(L){if(!e||!e.hasPointerCapture(L.pointerId))return;const V=L.clientX-F,j=L.clientY-N;if(!W&&Math.hypot(V,j)>Na&&tt(),!W&&!s.settings.lockPosition&&Math.hypot(V,j)>Na&&(W=!0,a!==null&&(a=null,i?.setPeekEdge("none"),re({edge:"none"})),g(!0),i?.setDragging(!0),ae(),vt()),!W)return;const ht=ze(G+V,D+j);f(ht),i?.updateDragVelocity(s.settings.dragPhysics?V:V*.2)}function I(L){if(!e||L.button!==0&&L.type!=="pointercancel")return;e.releasePointerCapture?.(L.pointerId);const V=gt;if(tt(),W){g(!1),i?.setDragging(!1),s.settings.dragPhysics&&(i?.shake(),$t.playSoftLand()),nt();return}V||Q(L.clientX,L.clientY)}function nt(){const L=u(),{w:V}=_e(),j=s.settings.edgeDock&&L.x<=fc,ht=s.settings.edgeDock&&L.x+V>=window.innerWidth-fc;let Z="none",ot=L.x;if(j?(Z="left",ot=0):ht&&(Z="right",ot=Math.max(0,window.innerWidth-V)),Z!=="none"){const wt={x:ot,y:L.y};f(wt),a=Z,i?.setPeekEdge(Z),re({x:wt.x,y:wt.y,edge:Z})}else a=null,i?.setPeekEdge("none"),re({x:L.x,y:L.y,edge:"none"})}function Q(L,V){if(!s.settings.pointerInteract)return;const j=s.settings,ht=j.species==="dog",Z=_c(j.temperament),ot=performance.now(),wt=ot-Y<=dc&&Math.hypot(L-B,V-H)<=Na,ut=()=>i?.hitTestRegion(L,V)??null;if(wt){k!==null&&(window.clearTimeout(k),k=null),Y=0;const ee=ut()?.zone??null;if(!ee||ee==="tail"&&!j.tailPrank)return;if(ee==="head"){if(ht){i?.headDoubleTap(Z),n?.recordActivity("angry");return}const Kt=xc(_v(j.temperament));Kt==="cry"?(i?.headDoubleTap(Z),n?.recordActivity("cry")):Kt==="angry"?(i?.mood("angry"),n?.recordActivity("angry")):(i?.flee(),n?.recordActivity());return}if(ee==="body"){ht||$t.playHiss(),i?.bodyDoubleTap(Z),n?.recordActivity(ht?"happy":"angry");return}n?.recordActivity("angry");return}Y=ot,B=L,H=V,k!==null&&window.clearTimeout(k),k=window.setTimeout(()=>{k=null;const Ht=ut();if(Ht?.zone&&!(Ht.zone==="tail"&&!j.tailPrank))switch(Ht.zone){case"head":{const ee=xc(xv(n?.mood??"idle",j.temperament));ee==="squint"?(i?.petHead(Z),n?.recordActivity("happy")):ee==="happy"?(i?.headTap(Z),n?.recordActivity("happy")):(i?.play("yawn"),n?.recordActivity("bored"));return}case"nose":i?.tapZone("nose"),n?.recordActivity("curious");return;case"chin":i?.petChin(Z),n?.recordActivity("happy");return;case"tail":i?.tailTap(Z),n?.recordActivity(ht?"curious":"angry");return;case"body":default:Ht.region==="lower"?(i?.bellyTap(Z),n?.recordActivity(ht?"happy":"angry")):(i?.bodyTap(Z),n?.recordActivity("happy"));return}},dc)}const ft=()=>_e();return[(()=>{var L=nv(),V=L.firstChild;L.$$contextmenu=S,L.addEventListener("pointercancel",I),L.$$pointerup=I,L.$$pointermove=dt,L.$$pointerdown=it;var j=e;typeof j=="function"?tl(j,L):e=L;var ht=t;return typeof ht=="function"?tl(ht,V):t=V,qs(L,Qo(jo,{get when(){return m()},get children(){var Z=iv();return Qr(()=>Rh(Z,"aria-label",Zs("settings.tab.deskPet"))),Z}}),null),Qr(Z=>{var ot=!!d(),wt=!!x(),ut=!!T(),Ht=!!v(),ee=`${ft().w}px`,Kt=`${ft().h}px`,Ye=`translate3d(${u().x}px, ${u().y+(b()?.dy??0)}px, 0) scale(${b()?.scale??1})`,oi=b()?.opacity;return ot!==Z.e&&L.classList.toggle("dragging",Z.e=ot),wt!==Z.t&&L.classList.toggle("loaded",Z.t=wt),ut!==Z.a&&L.classList.toggle("entering",Z.a=ut),Ht!==Z.o&&L.classList.toggle("exiting",Z.o=Ht),ee!==Z.i&&Un(L,"width",Z.i=ee),Kt!==Z.n&&Un(L,"height",Z.n=Kt),Ye!==Z.s&&Un(L,"transform",Z.s=Ye),oi!==Z.h&&Un(L,"opacity",Z.h=oi),Z},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0,h:void 0}),L})(),Qo(jo,{get when(){return U()},children:L=>(()=>{var V=sv(),j=V.firstChild,ht=j.nextSibling,Z=ht.nextSibling;return V.$$contextmenu=ot=>{ot.preventDefault(),ot.stopPropagation()},V.$$pointerdown=ot=>ot.stopPropagation(),j.$$click=()=>X("feed"),qs(j,()=>Zs("settings.deskPet.menu.feed")),ht.$$click=()=>X("bath"),qs(ht,()=>Zs("settings.deskPet.menu.bath")),Z.$$click=()=>X("exit"),qs(Z,()=>Zs("settings.deskPet.menu.exit")),Qr(ot=>{var wt=`${L().x}px`,ut=`${L().y}px`;return wt!==ot.e&&Un(V,"left",ot.e=wt),ut!==ot.t&&Un(V,"top",ot.t=ut),ot},{e:void 0,t:void 0}),V})()})]}function Sv(){return Ph()}Dh(["pointerdown","pointermove","pointerup","contextmenu","click"]);export{Mv as DeskPet,wv as SCALE_MAX,Tv as SCALE_MIN,Sv as readDeskPetSettings,Ev as saveSettings};
