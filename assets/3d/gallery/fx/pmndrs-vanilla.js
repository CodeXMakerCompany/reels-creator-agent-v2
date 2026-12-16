import*as Ne from"three";function Qt(o,e,t){e.traverse(r=>{r.material&&(Array.isArray(r.material)?r.material.forEach(i=>{o.properties.remove(i),i.dispose()}):(o.properties.remove(r.material),r.material.dispose()))}),o.info.programs.length=0,o.compile(e,t)}var Kt=({focus:o=0,size:e=25,samples:t=10}={})=>{let r=Ne.ShaderChunk.shadowmap_pars_fragment;return Ne.ShaderChunk.shadowmap_pars_fragment=Ne.ShaderChunk.shadowmap_pars_fragment.replace("#ifdef USE_SHADOWMAP",`#ifdef USE_SHADOWMAP

    #define PENUMBRA_FILTER_SIZE float(${e})
    #define RGB_NOISE_FUNCTION(uv) (randRGB(uv))
    vec3 randRGB(vec2 uv) {
      return vec3(
        fract(sin(dot(uv, vec2(12.75613, 38.12123))) * 13234.76575),
        fract(sin(dot(uv, vec2(19.45531, 58.46547))) * 43678.23431),
        fract(sin(dot(uv, vec2(23.67817, 78.23121))) * 93567.23423)
      );
    }
    
    vec3 lowPassRandRGB(vec2 uv) {
      // 3x3 convolution (average)
      // can be implemented as separable with an extra buffer for a total of 6 samples instead of 9
      vec3 result = vec3(0);
      result += RGB_NOISE_FUNCTION(uv + vec2(-1.0, -1.0));
      result += RGB_NOISE_FUNCTION(uv + vec2(-1.0,  0.0));
      result += RGB_NOISE_FUNCTION(uv + vec2(-1.0, +1.0));
      result += RGB_NOISE_FUNCTION(uv + vec2( 0.0, -1.0));
      result += RGB_NOISE_FUNCTION(uv + vec2( 0.0,  0.0));
      result += RGB_NOISE_FUNCTION(uv + vec2( 0.0, +1.0));
      result += RGB_NOISE_FUNCTION(uv + vec2(+1.0, -1.0));
      result += RGB_NOISE_FUNCTION(uv + vec2(+1.0,  0.0));
      result += RGB_NOISE_FUNCTION(uv + vec2(+1.0, +1.0));
      result *= 0.111111111; // 1.0 / 9.0
      return result;
    }
    vec3 highPassRandRGB(vec2 uv) {
      // by subtracting the low-pass signal from the original signal, we're being left with the high-pass signal
      // hp(x) = x - lp(x)
      return RGB_NOISE_FUNCTION(uv) - lowPassRandRGB(uv) + 0.5;
    }
    
    
    vec2 vogelDiskSample(int sampleIndex, int sampleCount, float angle) {
      const float goldenAngle = 2.399963f; // radians
      float r = sqrt(float(sampleIndex) + 0.5f) / sqrt(float(sampleCount));
      float theta = float(sampleIndex) * goldenAngle + angle;
      float sine = sin(theta);
      float cosine = cos(theta);
      return vec2(cosine, sine) * r;
    }
    float penumbraSize( const in float zReceiver, const in float zBlocker ) { // Parallel plane estimation
      return (zReceiver - zBlocker) / zBlocker;
    }
    float findBlocker(sampler2D shadowMap, vec2 uv, float compare, float angle) {
      float texelSize = 1.0 / float(textureSize(shadowMap, 0).x);
      float blockerDepthSum = float(${o});
      float blockers = 0.0;
    
      int j = 0;
      vec2 offset = vec2(0.);
      float depth = 0.;
    
      #pragma unroll_loop_start
      for(int i = 0; i < ${t}; i ++) {
        offset = (vogelDiskSample(j, ${t}, angle) * texelSize) * 2.0 * PENUMBRA_FILTER_SIZE;
        depth = unpackRGBAToDepth( texture2D( shadowMap, uv + offset));
        if (depth < compare) {
          blockerDepthSum += depth;
          blockers++;
        }
        j++;
      }
      #pragma unroll_loop_end
    
      if (blockers > 0.0) {
        return blockerDepthSum / blockers;
      }
      return -1.0;
    }
            
    float vogelFilter(sampler2D shadowMap, vec2 uv, float zReceiver, float filterRadius, float angle) {
      float texelSize = 1.0 / float(textureSize(shadowMap, 0).x);
      float shadow = 0.0f;
      int j = 0;
      vec2 vogelSample = vec2(0.0);
      vec2 offset = vec2(0.0);
      #pragma unroll_loop_start
      for (int i = 0; i < ${t}; i++) {
        vogelSample = vogelDiskSample(j, ${t}, angle) * texelSize;
        offset = vogelSample * (1.0 + filterRadius * float(${e}));
        shadow += step( zReceiver, unpackRGBAToDepth( texture2D( shadowMap, uv + offset ) ) );
        j++;
      }
      #pragma unroll_loop_end
      return shadow * 1.0 / ${t}.0;
    }
    
    float PCSS (sampler2D shadowMap, vec4 coords) {
      vec2 uv = coords.xy;
      float zReceiver = coords.z; // Assumed to be eye-space z in this code
      float angle = highPassRandRGB(gl_FragCoord.xy).r * PI2;
      float avgBlockerDepth = findBlocker(shadowMap, uv, zReceiver, angle);
      if (avgBlockerDepth == -1.0) {
        return 1.0;
      }
      float penumbraRatio = penumbraSize(zReceiver, avgBlockerDepth);
      return vogelFilter(shadowMap, uv, zReceiver, 1.25 * penumbraRatio, angle);
    }`).replace("#if defined( SHADOWMAP_TYPE_PCF )",`
return mix( 1.0, PCSS(shadowMap, shadowCoord), shadowIntensity );
#if defined( SHADOWMAP_TYPE_PCF )`),(i,n,l)=>{Ne.ShaderChunk.shadowmap_pars_fragment=r,Qt(i,n,l)}};import*as R from"three";import*as De from"three";function J(o,e,t,r){let i=Object.entries(o);class n extends De.ShaderMaterial{static key=De.MathUtils.generateUUID();constructor(s){super({uniforms:i.reduce((g,[a,u])=>{let v=De.UniformsUtils.clone({[a]:{value:u}});return{...g,...v}},{}),vertexShader:e,fragmentShader:t});for(let[g]of i)Object.defineProperty(this,g,{get:()=>this.uniforms[g].value,set:a=>this.uniforms[g].value=a});Object.assign(this,s),r?.(this)}}return n}import{BufferGeometry as Jt,Float32BufferAttribute as Rt,OrthographicCamera as er,Mesh as tr}from"three";var rr=new er(-1,1,1,-1,0,1),rt=class extends Jt{constructor(){super(),this.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Rt([0,2,0,0,2,0],2))}},or=new rt,$e=class{constructor(e){this._mesh=new tr(or,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,rr)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};import*as me from"three";function He(o=1024,e=1024,t){var r=o,i=e,n=t||{};let{samples:l=0,depth:s,...g}=n,a=s??n.depthBuffer;var u=new me.WebGLRenderTarget(r,i,{minFilter:me.LinearFilter,magFilter:me.LinearFilter,type:me.HalfFloatType,...g});return a&&(u.depthTexture=new me.DepthTexture(r,i,me.FloatType)),u.samples=l,u}var ir=o=>o?.isVector3;function Mt(o=R.FrontSide){let e={value:new R.Matrix4};return Object.assign(new R.MeshNormalMaterial({side:o}),{viewMatrix:e,onBeforeCompile:t=>{t.uniforms.viewMatrix=e,t.fragmentShader=`vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
           return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
         }
`+t.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
           normal = inverseTransformDirection( normal, viewMatrix );
`)}})}var At=J({causticsTexture:null,causticsTextureB:null,color:new R.Color,lightProjMatrix:new R.Matrix4,lightViewMatrix:new R.Matrix4},`varying vec3 vWorldPosition;   
   void main() {
     gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
     vec4 worldPosition = modelMatrix * vec4(position, 1.);
     vWorldPosition = worldPosition.xyz;
   }`,`varying vec3 vWorldPosition;
  uniform vec3 color;
  uniform sampler2D causticsTexture; 
  uniform sampler2D causticsTextureB; 
  uniform mat4 lightProjMatrix;
  uniform mat4 lightViewMatrix;
   void main() {
    // Apply caustics  
    vec4 lightSpacePos = lightProjMatrix * lightViewMatrix * vec4(vWorldPosition, 1.0);
    lightSpacePos.xyz /= lightSpacePos.w;
    lightSpacePos.xyz = lightSpacePos.xyz * 0.5 + 0.5; 
    vec3 front = texture2D(causticsTexture, lightSpacePos.xy).rgb;
    vec3 back = texture2D(causticsTextureB, lightSpacePos.xy).rgb;
    gl_FragColor = vec4((front + back) * color, 1.0);
    #include <tonemapping_fragment>
    #include <${parseInt(R.REVISION.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
   }`),St=J({cameraMatrixWorld:new R.Matrix4,cameraProjectionMatrixInv:new R.Matrix4,normalTexture:null,depthTexture:null,lightDir:new R.Vector3(0,1,0),lightPlaneNormal:new R.Vector3(0,1,0),lightPlaneConstant:0,near:.1,far:100,modelMatrix:new R.Matrix4,worldRadius:1/40,ior:1.1,bounces:0,resolution:1024,size:10,intensity:.5},`
  varying vec2 vUv;
  void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`,`  
  uniform mat4 cameraMatrixWorld;
  uniform mat4 cameraProjectionMatrixInv;
  uniform vec3 lightDir;
  uniform vec3 lightPlaneNormal;
  uniform float lightPlaneConstant;
  uniform float near;
  uniform float far;
  uniform float time;
  uniform float worldRadius;
  uniform float resolution;
  uniform float size;
  uniform float intensity;
  uniform float ior;
  precision highp isampler2D;
  precision highp usampler2D;
  uniform sampler2D normalTexture;
  uniform sampler2D depthTexture;
  uniform float bounces;
  varying vec2 vUv;
  vec3 WorldPosFromDepth(float depth, vec2 coord) {
    float z = depth * 2.0 - 1.0;
    vec4 clipSpacePosition = vec4(coord * 2.0 - 1.0, z, 1.0);
    vec4 viewSpacePosition = cameraProjectionMatrixInv * clipSpacePosition;
    // Perspective division
    viewSpacePosition /= viewSpacePosition.w;
    vec4 worldSpacePosition = cameraMatrixWorld * viewSpacePosition;
    return worldSpacePosition.xyz;
  }                  
  float sdPlane( vec3 p, vec3 n, float h ) {
    // n must be normalized
    return dot(p,n) + h;
  }
  float planeIntersect( vec3 ro, vec3 rd, vec4 p ) {
    return -(dot(ro,p.xyz)+p.w)/dot(rd,p.xyz);
  }
  vec3 totalInternalReflection(vec3 ro, vec3 rd, vec3 pos, vec3 normal, float ior, out vec3 rayOrigin, out vec3 rayDirection) {
    rayOrigin = ro;
    rayDirection = rd;
    rayDirection = refract(rayDirection, normal, 1.0 / ior);
    rayOrigin = pos + rayDirection * 0.1;
    return rayDirection;
  }
  void main() {
    // Each sample consists of random offset in the x and y direction
    float caustic = 0.0;
    float causticTexelSize = (1.0 / resolution) * size * 2.0;
    float texelsNeeded = worldRadius / causticTexelSize;
    float sampleRadius = texelsNeeded / resolution;
    float sum = 0.0;
    if (texture2D(depthTexture, vUv).x == 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    vec2 offset1 = vec2(-0.5, -0.5);//vec2(rand() - 0.5, rand() - 0.5);
    vec2 offset2 = vec2(-0.5, 0.5);//vec2(rand() - 0.5, rand() - 0.5);
    vec2 offset3 = vec2(0.5, 0.5);//vec2(rand() - 0.5, rand() - 0.5);
    vec2 offset4 = vec2(0.5, -0.5);//vec2(rand() - 0.5, rand() - 0.5);
    vec2 uv1 = vUv + offset1 * sampleRadius;
    vec2 uv2 = vUv + offset2 * sampleRadius;
    vec2 uv3 = vUv + offset3 * sampleRadius;
    vec2 uv4 = vUv + offset4 * sampleRadius;
    vec3 normal1 = texture2D(normalTexture, uv1, -10.0).rgb * 2.0 - 1.0;
    vec3 normal2 = texture2D(normalTexture, uv2, -10.0).rgb * 2.0 - 1.0;
    vec3 normal3 = texture2D(normalTexture, uv3, -10.0).rgb * 2.0 - 1.0;
    vec3 normal4 = texture2D(normalTexture, uv4, -10.0).rgb * 2.0 - 1.0;
    float depth1 = texture2D(depthTexture, uv1, -10.0).x;
    float depth2 = texture2D(depthTexture, uv2, -10.0).x;
    float depth3 = texture2D(depthTexture, uv3, -10.0).x;
    float depth4 = texture2D(depthTexture, uv4, -10.0).x;
    // Sanity check the depths
    if (depth1 == 1.0 || depth2 == 1.0 || depth3 == 1.0 || depth4 == 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    vec3 pos1 = WorldPosFromDepth(depth1, uv1);
    vec3 pos2 = WorldPosFromDepth(depth2, uv2);
    vec3 pos3 = WorldPosFromDepth(depth3, uv3);
    vec3 pos4 = WorldPosFromDepth(depth4, uv4);
    vec3 originPos1 = WorldPosFromDepth(0.0, uv1);
    vec3 originPos2 = WorldPosFromDepth(0.0, uv2);
    vec3 originPos3 = WorldPosFromDepth(0.0, uv3);
    vec3 originPos4 = WorldPosFromDepth(0.0, uv4);
    vec3 endPos1, endPos2, endPos3, endPos4;
    vec3 endDir1, endDir2, endDir3, endDir4;
    totalInternalReflection(originPos1, lightDir, pos1, normal1, ior, endPos1, endDir1);
    totalInternalReflection(originPos2, lightDir, pos2, normal2, ior, endPos2, endDir2);
    totalInternalReflection(originPos3, lightDir, pos3, normal3, ior, endPos3, endDir3);
    totalInternalReflection(originPos4, lightDir, pos4, normal4, ior, endPos4, endDir4);
    float lightPosArea = length(cross(originPos2 - originPos1, originPos3 - originPos1)) + length(cross(originPos3 - originPos1, originPos4 - originPos1));
    float t1 = planeIntersect(endPos1, endDir1, vec4(lightPlaneNormal, lightPlaneConstant));
    float t2 = planeIntersect(endPos2, endDir2, vec4(lightPlaneNormal, lightPlaneConstant));
    float t3 = planeIntersect(endPos3, endDir3, vec4(lightPlaneNormal, lightPlaneConstant));
    float t4 = planeIntersect(endPos4, endDir4, vec4(lightPlaneNormal, lightPlaneConstant));
    vec3 finalPos1 = endPos1 + endDir1 * t1;
    vec3 finalPos2 = endPos2 + endDir2 * t2;
    vec3 finalPos3 = endPos3 + endDir3 * t3;
    vec3 finalPos4 = endPos4 + endDir4 * t4;
    float finalArea = length(cross(finalPos2 - finalPos1, finalPos3 - finalPos1)) + length(cross(finalPos3 - finalPos1, finalPos4 - finalPos1));
    caustic += intensity * (lightPosArea / finalArea);
    // Calculate the area of the triangle in light spaces
    gl_FragColor = vec4(vec3(max(caustic, 0.0)), 1.0);
  }`),_t={depthBuffer:!0,minFilter:R.LinearFilter,magFilter:R.LinearFilter,type:R.UnsignedByteType},ot={minFilter:R.LinearMipmapLinearFilter,magFilter:R.LinearFilter,type:R.FloatType,generateMipmaps:!0};function Pt(o){let e=Mt(),t=Mt(R.BackSide),r=new St,i=new $e(r),n=0,l=new R.Vector3,s=new R.Frustum,g=new R.Matrix4,a=new R.Plane,u=new R.Vector3,v=new R.Vector3,c=new R.Box3,m=new R.Vector3,y=[],E=[],h=[],w=[],f=new R.Vector3;for(let d=0;d<8;d++)y.push(new R.Vector3),E.push(new R.Vector3),h.push(new R.Vector3),w.push(new R.Vector3);return function(p){let{params:x,helper:S,camera:T,plane:P,normalTarget:M,normalTargetB:b,causticsTarget:H,causticsTargetB:D,scene:U,group:N}=o();if(x.frames===1/0||x.frames&&n++<x.frames){var Q;ir(x.lightSource)?u.copy(x.lightSource).normalize():x.lightSource&&u.copy(N.worldToLocal(x.lightSource.getWorldPosition(l)).normalize()),v.copy(u).multiplyScalar(-1),(Q=U.parent)==null||Q.matrixWorld.identity(),c.setFromObject(U,!0),y[0].set(c.min.x,c.min.y,c.min.z),y[1].set(c.min.x,c.min.y,c.max.z),y[2].set(c.min.x,c.max.y,c.min.z),y[3].set(c.min.x,c.max.y,c.max.z),y[4].set(c.max.x,c.min.y,c.min.z),y[5].set(c.max.x,c.min.y,c.max.z),y[6].set(c.max.x,c.max.y,c.min.z),y[7].set(c.max.x,c.max.y,c.max.z);for(let F=0;F<8;F++)E[F].copy(y[F]);c.getCenter(m),y.map(F=>F.sub(m));let oe=a.set(v,0);y.map((F,q)=>oe.projectPoint(F,h[q]));let ae=h.reduce((F,q)=>F.add(q),l.set(0,0,0)).divideScalar(h.length),Y=h.map(F=>F.distanceTo(ae)).reduce((F,q)=>Math.max(F,q)),k=y.map(F=>F.dot(u)).reduce((F,q)=>Math.max(F,q));T.position.copy(f.copy(u).multiplyScalar(k).add(m)),T.lookAt(U.localToWorld(m));let K=g.lookAt(T.position,m,l.set(0,1,0));if(T.left=-Y,T.right=Y,T.top=Y,T.bottom=-Y,x.near&&(T.near=x.near),x.far)T.far=x.far;else{let F=l.set(0,Y,0).applyMatrix4(K),q=(T.position.y+F.y)/u.y;T.far=q}T.updateProjectionMatrix(),T.updateMatrixWorld();let X=E.map((F,q)=>F.add(w[q].copy(u).multiplyScalar(-F.y/u.y))),ne=X.reduce((F,q)=>F.add(q),l.set(0,0,0)).divideScalar(X.length),ue=2*X.map(F=>Math.hypot(F.x-ne.x,F.z-ne.z)).reduce((F,q)=>Math.max(F,q));P.scale.setScalar(ue),P.position.copy(ne),S!=null&&S.parent&&S.update(),t.viewMatrix.value=e.viewMatrix.value=T.matrixWorldInverse;let se=s.setFromProjectionMatrix(g.multiplyMatrices(T.projectionMatrix,T.matrixWorldInverse)).planes[4];r.cameraMatrixWorld=T.matrixWorld,r.cameraProjectionMatrixInv=T.projectionMatrixInverse,r.lightDir=v,r.lightPlaneNormal=se.normal,r.lightPlaneConstant=se.constant,r.near=T.near,r.far=T.far,x.resolution&&(r.resolution=x.resolution),r.size=Y,x.intensity&&(r.intensity=x.intensity),x.worldRadius&&(r.worldRadius=x.worldRadius),U.visible=!0,p.setRenderTarget(M),p.clear(),U.overrideMaterial=e,p.render(U,T),p.setRenderTarget(b),p.clear(),x.backside&&(U.overrideMaterial=t,p.render(U,T)),U.overrideMaterial=null,x.ior&&(r.ior=x.ior),P.material.lightProjMatrix=T.projectionMatrix,P.material.lightViewMatrix=T.matrixWorldInverse,r.normalTexture=M.texture,r.depthTexture=M.depthTexture,p.setRenderTarget(H),p.clear(),i.render(p),x.backsideIOR&&(r.ior=x.backsideIOR),r.normalTexture=b.texture,r.depthTexture=b.depthTexture,p.setRenderTarget(D),p.clear(),x.backside&&i.render(p),p.setRenderTarget(null),x.causticsOnly&&(U.visible=!1)}}}var nr=(o,{frames:e=1,causticsOnly:t=!1,ior:r=1.1,backside:i=!1,backsideIOR:n=1.1,worldRadius:l=.3125,color:s=new R.Color("white"),intensity:g=.05,resolution:a=2024,lightSource:u=new R.Vector3(1,1,1),near:v=.1,far:c=0}={})=>{let m={frames:e,ior:r,color:s,causticsOnly:t,backside:i,backsideIOR:n,worldRadius:l,intensity:g,resolution:a,lightSource:u,near:v,far:c},y=new R.Group;y.name="caustics_group";let E=new R.OrthographicCamera,h=new R.Scene;h.name="caustics_scene";let w=o,f=new R.CameraHelper(E);f.name="caustics_helper";let d=m.resolution,p=He(d,d,_t),x=He(d,d,_t);o.extensions.get("OES_texture_float_linear")||(console.warn("Caustics: OES_texture_float_linear extension is not supported, using HalfFloatType instead."),ot.type=R.HalfFloatType);let S=He(d,d,ot),T=He(d,d,ot),P=new R.Mesh(new R.PlaneGeometry(1,1),new At({transparent:!0,color:m.color,causticsTexture:S.texture,causticsTextureB:T.texture,blending:R.CustomBlending,blendSrc:R.OneFactor,blendDst:R.SrcAlphaFactor,depthWrite:!1}));P.name="caustics_plane",P.rotation.x=-Math.PI/2,P.renderOrder=2,y.add(h,P),y.updateWorldMatrix(!1,!0);let M=Pt(()=>({params:m,scene:h,group:y,camera:E,plane:P,normalTarget:p,normalTargetB:x,causticsTarget:S,causticsTargetB:T,helper:f}));return{scene:h,group:y,helper:f,params:m,update:M.bind({},w),normalTarget:p,normalTargetB:x,causticsTarget:S,causticsTargetB:T}};import*as le from"three";var it=J({},"void main() { }","void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); discard;  }");function ar(o){return o.isLight}function sr(o){return!!o.geometry}var lr=J({color:new le.Color(0),blend:2,alphaTest:.75,opacity:0,map:null},`varying vec2 vUv;
   void main() {
     gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
     vUv = uv;
   }`,`varying vec2 vUv;
   uniform sampler2D map;
   uniform vec3 color;
   uniform float opacity;
   uniform float alphaTest;
   uniform float blend;
   void main() {
     vec4 sampledDiffuseColor = texture2D(map, vUv);
     gl_FragColor = vec4(color * sampledDiffuseColor.r * blend, max(0.0, (1.0 - (sampledDiffuseColor.r + sampledDiffuseColor.g + sampledDiffuseColor.b) / alphaTest)) * opacity);
     #include <tonemapping_fragment>
     #include <${parseInt(le.REVISION.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
   }`),nt=class{constructor(e,t,r=1024){this.renderer=e,this.res=r,this.scene=t,this.buffer1Active=!1,this.lights=[],this.meshes=[],this.object=null,this.clearColor=new le.Color,this.clearAlpha=0;let i=/(Android|iPad|iPhone|iPod)/g.test(navigator.userAgent)?le.HalfFloatType:le.FloatType;this.progressiveLightMap1=new le.WebGLRenderTarget(this.res,this.res,{type:i}),this.progressiveLightMap2=new le.WebGLRenderTarget(this.res,this.res,{type:i}),this.discardMat=new it,this.targetMat=new le.MeshLambertMaterial({fog:!1}),this.previousShadowMap={value:this.progressiveLightMap1.texture},this.averagingWindow={value:100},this.targetMat.onBeforeCompile=n=>{n.vertexShader=`varying vec2 vUv;
`+n.vertexShader.slice(0,-1)+"vUv = uv; gl_Position = vec4((uv - 0.5) * 2.0, 1.0, 1.0); }";let l=n.fragmentShader.indexOf("void main() {");n.fragmentShader=`varying vec2 vUv;
`+n.fragmentShader.slice(0,l)+`uniform sampler2D previousShadowMap;
	uniform float averagingWindow;
`+n.fragmentShader.slice(l-1,-1)+`
vec3 texelOld = texture2D(previousShadowMap, vUv).rgb;
        gl_FragColor.rgb = mix(texelOld, gl_FragColor.rgb, 1.0/ averagingWindow);
      }`,n.uniforms.previousShadowMap=this.previousShadowMap,n.uniforms.averagingWindow=this.averagingWindow}}clear(){this.renderer.getClearColor(this.clearColor),this.clearAlpha=this.renderer.getClearAlpha(),this.renderer.setClearColor("black",1),this.renderer.setRenderTarget(this.progressiveLightMap1),this.renderer.clear(),this.renderer.setRenderTarget(this.progressiveLightMap2),this.renderer.clear(),this.renderer.setRenderTarget(null),this.renderer.setClearColor(this.clearColor,this.clearAlpha),this.lights=[],this.meshes=[],this.scene.traverse(e=>{sr(e)?this.meshes.push({object:e,material:e.material}):ar(e)&&this.lights.push({object:e,intensity:e.intensity})})}prepare(){this.lights.forEach(e=>e.object.intensity=0),this.meshes.forEach(e=>e.object.material=this.discardMat)}finish(){this.lights.forEach(e=>e.object.intensity=e.intensity),this.meshes.forEach(e=>e.object.material=e.material)}configure(e){this.object=e}update(e,t=100){if(!this.object)return;this.averagingWindow.value=t,this.object.material=this.targetMat;let r=this.buffer1Active?this.progressiveLightMap1:this.progressiveLightMap2,i=this.buffer1Active?this.progressiveLightMap2:this.progressiveLightMap1,n=this.scene.background;this.scene.background=null,this.renderer.setRenderTarget(r),this.previousShadowMap.value=i.texture,this.buffer1Active=!this.buffer1Active,this.renderer.render(this.scene,e),this.renderer.setRenderTarget(null),this.scene.background=n}};import{Group as Ut,PlaneGeometry as cr,InstancedBufferAttribute as Ct,DynamicDrawUsage as Dt,InstancedMesh as ur,Quaternion as lt,Vector3 as Te,MeshLambertMaterial as fr,Color as Ht,Matrix4 as It,REVISION as mr}from"three";var Ye=(o,e)=>{"updateRanges"in o?o.updateRanges[0]=e:o.updateRange=e};var dr="https://rawcdn.githack.com/pmndrs/drei-assets/9225a9f1fbd449d9411125c2f419b843d0308c9f/cloud.png",Ft=new It,Ze=new Te,Qe=new lt,zt=new Te,Bt=new lt,Oe=new Te,hr=o=>class extends o{constructor(){super();let e=parseInt(mr.replace(/\D+/g,""))>=154?"opaque_fragment":"output_fragment";this.onBeforeCompile=t=>{t.vertexShader=`attribute float cloudOpacity;
               varying float vOpacity;
              `+t.vertexShader.replace("#include <fog_vertex>",`#include <fog_vertex>
                 vOpacity = cloudOpacity;
                `),t.fragmentShader=`varying float vOpacity;
              `+t.fragmentShader.replace(`#include <${e}>`,`#include <${e}>
                 gl_FragColor = vec4(outgoingLight, diffuseColor.a * vOpacity);
                `)}}},at=class extends Ut{constructor({limit:e=200,range:t,material:r=fr,texture:i,frustumCulled:n=!0}={}){super(),this.name="Clouds",this.ref=this;let l=this,s=new cr(1,1),g=new Float32Array(Array.from({length:e},()=>1)),a=new Float32Array(Array.from({length:e},()=>[1,1,1]).flat()),u=new Ct(g,1);u.setUsage(Dt),s.setAttribute("cloudOpacity",u);let v=hr(r),c=new v;c.map=i,c.transparent=!0,c.depthWrite=!1,c.needsUpdate=!0,this.cloudMaterial=c,this.instance=new ur(s,c,e);let m=this.instance;m.matrixAutoUpdate=!1,m.frustumCulled=n,m.instanceColor=new Ct(a,3),m.instanceColor.setUsage(Dt),l.add(m);let y=[],E=()=>{let T=y.length,P=0;for(let M=0;M<this.ref.children.length;M++){let b=this.ref.children[M];b.cloudStateArray&&(P+=b.cloudStateArray.length)}if(T===P)return y;y.length=0;for(let M=0;M<this.ref.children.length;M++){let b=this.ref.children[M];b.cloudStateArray&&y.push(...b.cloudStateArray)}return h(),y},h=()=>{let T=Math.min(e,t!==void 0?t:e,y.length);m.count=T,Ye(m.instanceMatrix,{offset:0,count:T*16}),m.instanceColor&&Ye(m.instanceColor,{offset:0,count:T*3}),Ye(m.geometry.attributes.cloudOpacity,{offset:0,count:T})},w=0,f=0,d,p=new lt,x=new Te(0,0,1),S=new Te;this.update=(T,P,M)=>{w=P,Ft.copy(m.matrixWorld).invert(),T.matrixWorld.decompose(zt,Bt,Oe);let b=E();for(f=0;f<b.length;f++)d=b[f],d.ref.matrixWorld.decompose(Ze,Qe,Oe),Ze.add(S.copy(d.position).applyQuaternion(Qe).multiply(Oe)),Qe.copy(Bt).multiply(p.setFromAxisAngle(x,d.rotation+=M*d.rotationFactor)),Oe.multiplyScalar(d.volume+(1+Math.sin(w*d.density*d.speed))/2*d.growth),d.matrix.compose(Ze,Qe,Oe).premultiply(Ft),d.dist=Ze.distanceTo(zt);for(b.sort((H,D)=>D.dist-H.dist),f=0;f<b.length;f++)d=b[f],g[f]=d.opacity*(d.dist<d.fade-1?d.dist/d.fade:1),m.setMatrixAt(f,d.matrix),m.setColorAt(f,d.color);m.geometry.attributes.cloudOpacity.needsUpdate=!0,m.instanceMatrix.needsUpdate=!0,m.instanceColor&&(m.instanceColor.needsUpdate=!0)}}},pr=0,st=class extends Ut{constructor({opacity:e=1,speed:t=0,bounds:r=new Te().fromArray([5,1,1]),segments:i=20,color:n=new Ht("#ffffff"),fade:l=10,volume:s=6,smallestVolume:g=.25,distribute:a=null,growth:u=4,concentrate:v="inside",seed:c=Math.random()}={}){super(),this.name="cloud_"+pr++,this.seed=c,this.segments=i,this.bounds=r,this.concentrate=v,this.volume=s,this.smallestVolume=g,this.distribute=a,this.growth=u,this.speed=t,this.fade=l,this.opacity=e,this.color=n,this.ref=this,this.cloudStateArray=[],this.updateCloud()}updateCloudStateArray(){if(this.cloudStateArray.length===this.segments)return;let{segments:e,uuid:t}=this;if(this.cloudStateArray.length>this.segments)this.cloudStateArray.splice(0,this.cloudStateArray.length-this.segments);else for(let r=this.cloudStateArray.length;r<e;r++)this.cloudStateArray.push({segments:e,bounds:new Te(1,1,1),position:new Te,uuid:t,index:r,ref:this,dist:0,matrix:new It,volume:0,length:0,speed:0,growth:0,opacity:1,fade:0,density:0,rotation:r*(Math.PI/e),rotationFactor:0,color:new Ht})}updateCloud(){let{volume:e,color:t,speed:r,growth:i,opacity:n,fade:l,bounds:s,seed:g,cloudStateArray:a,distribute:u,segments:v,concentrate:c,smallestVolume:m}=this;this.updateCloudStateArray();let y=0;function E(){let h=Math.sin(g+y)*1e4;return y++,h-Math.floor(h)}a.forEach((h,w)=>{h.segments=v,h.volume=e,h.color=t,h.speed=r,h.growth=i,h.opacity=n,h.fade=l,h.bounds.copy(s),h.density=Math.max(.5,E()),h.rotationFactor=Math.max(.2,.5*E())*r;let f=u?.(h,w);if(f||v>1){var d;h.position.copy(h.bounds).multiply((d=f?.point)!==null&&d!==void 0?d:{x:E()*2-1,y:E()*2-1,z:E()*2-1})}let p=Math.abs(h.position.x),x=Math.abs(h.position.y),S=Math.abs(h.position.z),T=Math.max(p,x,S);h.length=1,p===T&&(h.length-=p/h.bounds.x),x===T&&(h.length-=x/h.bounds.y),S===T&&(h.length-=S/h.bounds.z),h.volume=(f?.volume!==void 0?f.volume:Math.max(Math.max(0,m),c==="random"?E():c==="inside"?h.length:1-h.length))*e})}};import*as Ke from"three";import{BufferAttribute as vr,BufferGeometry as Fo,Float32BufferAttribute as zo,InstancedBufferAttribute as Bo,InterleavedBuffer as Uo,InterleavedBufferAttribute as Io,MathUtils as ko,TriangleFanDrawMode as Vo,TriangleStripDrawMode as Go,TrianglesDrawMode as No,Vector3 as Oo}from"three";function kt(o,e=Math.PI/3){let t=o.index?o.toNonIndexed():o,r=t.attributes.position,i=r.count,n;if(r.isBufferAttribute===!0&&r.itemSize===3&&r.normalized===!1)n=r.array;else{n=new Float64Array(i*3);for(let p=0;p<i;p++)n[3*p+0]=r.getX(p),n[3*p+1]=r.getY(p),n[3*p+2]=r.getZ(p)}let l=Math.cos(e),s=(1+1e-10)*100,g=i/3,a=new Float64Array(g*3);for(let p=0;p<g;p++){let x=9*p,S=n[x+0],T=n[x+1],P=n[x+2],M=n[x+3],b=n[x+4],H=n[x+5],D=n[x+6],U=n[x+7],N=n[x+8],Q=D-M,oe=U-b,ae=N-H,Y=S-M,k=T-b,K=P-H,X=oe*K-ae*k,ne=ae*Y-Q*K,ue=Q*k-oe*Y,se=1/(Math.sqrt(X*X+ne*ne+ue*ue)||1);a[3*p+0]=X*se,a[3*p+1]=ne*se,a[3*p+2]=ue*se}let u=new Int32Array(i),v=new Float64Array(i*3),c=1;for(;c<i*2;)c<<=1;let m=c-1,y=new Int32Array(c),E=0;for(let p=0;p<i;p++){let x=3*p,S=Math.trunc(n[x+0]*s),T=Math.trunc(n[x+1]*s),P=Math.trunc(n[x+2]*s),M=(Math.imul(S,73856093)^Math.imul(T,19349663)^Math.imul(P,83492791))&m;for(;;){let b=y[M];if(b===0){let D=3*E;v[D+0]=S,v[D+1]=T,v[D+2]=P,y[M]=E+1,u[p]=E++;break}let H=3*(b-1);if(v[H+0]===S&&v[H+1]===T&&v[H+2]===P){u[p]=b-1;break}M=M+1&m}}let h=new Int32Array(E+1);for(let p=0;p<i;p++)h[u[p]+1]++;for(let p=0;p<E;p++)h[p+1]+=h[p];let w=new Int32Array(i),f=h.slice(0,E);for(let p=0;p<g;p++){let x=3*p;w[f[u[x+0]]++]=p,w[f[u[x+1]]++]=p,w[f[u[x+2]]++]=p}let d=new Float32Array(i*3);for(let p=0;p<g;p++){let x=3*p,S=a[x+0],T=a[x+1],P=a[x+2];for(let M=0;M<3;M++){let b=x+M,H=u[b],D=0,U=0,N=0;for(let oe=h[H],ae=h[H+1];oe<ae;oe++){let Y=3*w[oe],k=a[Y+0],K=a[Y+1],X=a[Y+2];S*k+T*K+P*X>l&&(D+=k,U+=K,N+=X)}let Q=1/(Math.sqrt(D*D+U*U+N*N)||1);d[3*b+0]=D*Q,d[3*b+1]=U*Q,d[3*b+2]=N*Q}}return t.setAttribute("normal",new vr(d,3,!1)),t}var Fe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let r,i,n,l=.5*(Math.sqrt(3)-1),s=(e+t)*l,g=Math.floor(e+s),a=Math.floor(t+s),u=(3-Math.sqrt(3))/6,v=(g+a)*u,c=g-v,m=a-v,y=e-c,E=t-m,h,w;y>E?(h=1,w=0):(h=0,w=1);let f=y-h+u,d=E-w+u,p=y-1+2*u,x=E-1+2*u,S=g&255,T=a&255,P=this.perm[S+this.perm[T]]%12,M=this.perm[S+h+this.perm[T+w]]%12,b=this.perm[S+1+this.perm[T+1]]%12,H=.5-y*y-E*E;H<0?r=0:(H*=H,r=H*H*this._dot(this.grad3[P],y,E));let D=.5-f*f-d*d;D<0?i=0:(D*=D,i=D*D*this._dot(this.grad3[M],f,d));let U=.5-p*p-x*x;return U<0?n=0:(U*=U,n=U*U*this._dot(this.grad3[b],p,x)),70*(r+i+n)}noise3d(e,t,r){let i,n,l,s,a=(e+t+r)*.3333333333333333,u=Math.floor(e+a),v=Math.floor(t+a),c=Math.floor(r+a),m=1/6,y=(u+v+c)*m,E=u-y,h=v-y,w=c-y,f=e-E,d=t-h,p=r-w,x,S,T,P,M,b;f>=d?d>=p?(x=1,S=0,T=0,P=1,M=1,b=0):f>=p?(x=1,S=0,T=0,P=1,M=0,b=1):(x=0,S=0,T=1,P=1,M=0,b=1):d<p?(x=0,S=0,T=1,P=0,M=1,b=1):f<p?(x=0,S=1,T=0,P=0,M=1,b=1):(x=0,S=1,T=0,P=1,M=1,b=0);let H=f-x+m,D=d-S+m,U=p-T+m,N=f-P+2*m,Q=d-M+2*m,oe=p-b+2*m,ae=f-1+3*m,Y=d-1+3*m,k=p-1+3*m,K=u&255,X=v&255,ne=c&255,ue=this.perm[K+this.perm[X+this.perm[ne]]]%12,se=this.perm[K+x+this.perm[X+S+this.perm[ne+T]]]%12,F=this.perm[K+P+this.perm[X+M+this.perm[ne+b]]]%12,q=this.perm[K+1+this.perm[X+1+this.perm[ne+1]]]%12,de=.6-f*f-d*d-p*p;de<0?i=0:(de*=de,i=de*de*this._dot3(this.grad3[ue],f,d,p));let he=.6-H*H-D*D-U*U;he<0?n=0:(he*=he,n=he*he*this._dot3(this.grad3[se],H,D,U));let fe=.6-N*N-Q*Q-oe*oe;fe<0?l=0:(fe*=fe,l=fe*fe*this._dot3(this.grad3[F],N,Q,oe));let pe=.6-ae*ae-Y*Y-k*k;return pe<0?s=0:(pe*=pe,s=pe*pe*this._dot3(this.grad3[q],ae,Y,k)),32*(i+n+l+s)}noise4d(e,t,r,i){let n=this.grad4,l=this.simplex,s=this.perm,g=(Math.sqrt(5)-1)/4,a=(5-Math.sqrt(5))/20,u,v,c,m,y,E=(e+t+r+i)*g,h=Math.floor(e+E),w=Math.floor(t+E),f=Math.floor(r+E),d=Math.floor(i+E),p=(h+w+f+d)*a,x=h-p,S=w-p,T=f-p,P=d-p,M=e-x,b=t-S,H=r-T,D=i-P,U=M>b?32:0,N=M>H?16:0,Q=b>H?8:0,oe=M>D?4:0,ae=b>D?2:0,Y=H>D?1:0,k=U+N+Q+oe+ae+Y,K=l[k][0]>=3?1:0,X=l[k][1]>=3?1:0,ne=l[k][2]>=3?1:0,ue=l[k][3]>=3?1:0,se=l[k][0]>=2?1:0,F=l[k][1]>=2?1:0,q=l[k][2]>=2?1:0,de=l[k][3]>=2?1:0,he=l[k][0]>=1?1:0,fe=l[k][1]>=1?1:0,pe=l[k][2]>=1?1:0,Xe=l[k][3]>=1?1:0,ze=M-K+a,Be=b-X+a,Ce=H-ne+a,C=D-ue+a,B=M-se+2*a,j=b-F+2*a,G=H-q+2*a,$=D-de+2*a,ie=M-he+3*a,L=b-fe+3*a,ge=H-pe+3*a,xe=D-Xe+3*a,Me=M-1+4*a,_e=b-1+4*a,Ae=H-1+4*a,ye=D-1+4*a,Se=h&255,we=w&255,Pe=f&255,Ee=d&255,qe=s[Se+s[we+s[Pe+s[Ee]]]]%32,qt=s[Se+K+s[we+X+s[Pe+ne+s[Ee+ue]]]]%32,$t=s[Se+se+s[we+F+s[Pe+q+s[Ee+de]]]]%32,Yt=s[Se+he+s[we+fe+s[Pe+pe+s[Ee+Xe]]]]%32,Zt=s[Se+1+s[we+1+s[Pe+1+s[Ee+1]]]]%32,Ue=.6-M*M-b*b-H*H-D*D;Ue<0?u=0:(Ue*=Ue,u=Ue*Ue*this._dot4(n[qe],M,b,H,D));let Ie=.6-ze*ze-Be*Be-Ce*Ce-C*C;Ie<0?v=0:(Ie*=Ie,v=Ie*Ie*this._dot4(n[qt],ze,Be,Ce,C));let ke=.6-B*B-j*j-G*G-$*$;ke<0?c=0:(ke*=ke,c=ke*ke*this._dot4(n[$t],B,j,G,$));let Ve=.6-ie*ie-L*L-ge*ge-xe*xe;Ve<0?m=0:(Ve*=Ve,m=Ve*Ve*this._dot4(n[Yt],ie,L,ge,xe));let Ge=.6-Me*Me-_e*_e-Ae*Ae-ye*ye;return Ge<0?y=0:(Ge*=Ge,y=Ge*Ge*this._dot4(n[Zt],Me,_e,Ae,ye)),27*(u+v+c+m+y)}_dot(e,t,r){return e[0]*t+e[1]*r}_dot3(e,t,r,i){return e[0]*t+e[1]*r+e[2]*i}_dot4(e,t,r,i,n){return e[0]*t+e[1]*r+e[2]*i+e[3]*n}};var ct=class{constructor(e){this.object=e,this.initialRotation=new Ke.Euler().copy(this.object.rotation),this.intensity=1,this.decay=!1,this.decayRate=.65,this.maxYaw=.1,this.maxPitch=.1,this.maxRoll=.1,this.yawFrequency=.1,this.pitchFrequency=.1,this.rollFrequency=.1,this.yawNoise=new Fe,this.pitchNoise=new Fe,this.rollNoise=new Fe}updateInitialRotation(){this.initialRotation.copy(this.object.rotation)}update(e,t){let r=Math.pow(this.intensity,2),i=this.maxYaw*r*this.yawNoise.noise(t*this.yawFrequency,1),n=this.maxPitch*r*this.pitchNoise.noise(t*this.pitchFrequency,1),l=this.maxRoll*r*this.rollNoise.noise(t*this.rollFrequency,1);this.object.rotation.set(this.initialRotation.x+n,this.initialRotation.y+i,this.initialRotation.z+l),this.decay&&this.intensity>0&&(this.intensity-=this.decayRate*e,this.intensity=Ke.MathUtils.clamp(this.intensity,0,1))}};import*as O from"three";import{REVISION as gr}from"three";var xr=()=>parseInt(gr.replace(/\D+/g,"")),be=xr();var ut=class extends O.ShaderMaterial{constructor(){super({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexShader:`
        uniform float pixelRatio;
        uniform float time;
        attribute float size;  
        attribute float speed;  
        attribute float opacity;
        attribute vec3 noise;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          modelPosition.y += sin(time * speed + modelPosition.x * noise.x * 100.0) * 0.2;
          modelPosition.z += cos(time * speed + modelPosition.x * noise.y * 100.0) * 0.2;
          modelPosition.x += cos(time * speed + modelPosition.x * noise.z * 100.0) * 0.2;
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectionPostion = projectionMatrix * viewPosition;
          gl_Position = projectionPostion;
          gl_PointSize = size * 25. * pixelRatio;
          gl_PointSize *= (1.0 / - viewPosition.z);
          vColor = color;
          vOpacity = opacity;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        varying float vOpacity;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          float strength = 0.05 / distanceToCenter - 0.1;
          gl_FragColor = vec4(vColor, strength * vOpacity);
          #include <tonemapping_fragment>
          #include <${be>=154?"colorspace_fragment":"encodings_fragment"}>
        }
      `})}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}get pixelRatio(){return this.uniforms.pixelRatio.value}set pixelRatio(e){this.uniforms.pixelRatio.value=e}},Vt=o=>o&&o.constructor===Float32Array,yr=o=>[o.r,o.g,o.b],Gt=o=>o instanceof O.Vector2||o instanceof O.Vector3||o instanceof O.Vector4,Nt=o=>Array.isArray(o)?o:Gt(o)?o.toArray():[o,o,o];function je(o,e,t){if(e!==void 0){if(Vt(e))return e;if(e instanceof O.Color){let r=Array.from({length:o*3},()=>yr(e)).flat();return Float32Array.from(r)}else if(Gt(e)||Array.isArray(e)){let r=Array.from({length:o*3},()=>Nt(e)).flat();return Float32Array.from(r)}return Float32Array.from({length:o},()=>e)}return Float32Array.from({length:o},t)}var ft=class extends O.Points{constructor({noise:e=1,count:t=100,speed:r=1,opacity:i=1,scale:n=1,size:l,color:s}={}){super(new O.BufferGeometry,new ut);let g=this.material;g.transparent=!0,g.depthWrite=!1,this.rebuildAttributes({count:t,size:l,opacity:i,speed:r,scale:n,noise:e,color:s})}setPixelRatio(e){let t=this.material;t.pixelRatio=e}rebuildAttributes({noise:e=1,count:t=100,speed:r=1,opacity:i=1,scale:n=1,size:l,color:s}={}){let g=Nt(n),a=Float32Array.from(Array.from({length:t},()=>g.map(O.MathUtils.randFloatSpread)).flat()),u=je(t,l,Math.random),v=je(t,i),c=je(t,r),m=je(t*3,e),y=je(s===void 0?t*3:t,Vt(s)?s:new O.Color(s),()=>1);this.geometry.setAttribute("position",new O.BufferAttribute(a,3)),this.geometry.setAttribute("size",new O.BufferAttribute(u,1)),this.geometry.setAttribute("opacity",new O.BufferAttribute(v,1)),this.geometry.setAttribute("speed",new O.BufferAttribute(c,1)),this.geometry.setAttribute("color",new O.BufferAttribute(y,3)),this.geometry.setAttribute("noise",new O.BufferAttribute(m,3))}update(e){this.material.time=e}};import*as ee from"three";var mt=class extends ee.ShaderMaterial{constructor(){super({uniforms:{time:{value:0},fade:{value:1}},vertexShader:`
      uniform float time;
      attribute float size;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 0.5);
        gl_PointSize = size * (30.0 / -mvPosition.z) * (3.0 + sin(time + 100.0));
        gl_Position = projectionMatrix * mvPosition;
      }`,fragmentShader:`
      uniform sampler2D pointTexture;
      uniform float fade;
      varying vec3 vColor;
      void main() {
        float opacity = 1.0;
        if (fade == 1.0) {
          float d = distance(gl_PointCoord, vec2(0.5, 0.5));
          opacity = 1.0 / (1.0 + exp(16.0 * (d - 0.25)));
        }
        gl_FragColor = vec4(vColor, opacity);

        #include <tonemapping_fragment>
	      #include <${be>=154?"colorspace_fragment":"encodings_fragment"}>
      }`})}},wr=o=>new ee.Vector3().setFromSpherical(new ee.Spherical(o,Math.acos(1-Math.random()*2),Math.random()*2*Math.PI)),dt=class extends ee.Points{constructor({radius:e=100,depth:t=50,count:r=5e3,saturation:i=0,factor:n=4,fade:l=!1,speed:s=1}={}){super(new ee.BufferGeometry,new mt),this.speed=s;let g=this.material;g.blending=ee.AdditiveBlending,g.uniforms.fade.value=l,g.depthWrite=!1,g.transparent=!0,g.vertexColors=!0,g.needsUpdate=!0,this.rebuildAttributes({radius:e,depth:t,count:r,saturation:i,factor:n,fade:l})}rebuildAttributes({radius:e=100,depth:t=50,count:r=5e3,saturation:i=0,factor:n=4,fade:l=!1,speed:s=1}){this.speed=s;let g=this.material;g.uniforms.fade.value=l;let a=[],u=[],v=Array.from({length:r},()=>(.5+.5*Math.random())*n),c=new ee.Color,m=e+t,y=t/r;for(let E=0;E<r;E++)m-=y*Math.random(),a.push(...wr(m).toArray()),c.setHSL(E/r,i,.9),u.push(c.r,c.g,c.b);this.geometry.setAttribute("position",new ee.BufferAttribute(new Float32Array(a),3)),this.geometry.setAttribute("color",new ee.BufferAttribute(new Float32Array(u),3)),this.geometry.setAttribute("size",new ee.BufferAttribute(new Float32Array(v),1))}update(e){let t=this.material;t.uniforms.time.value=e*this.speed}};import*as W from"three";var Er=({startFrame:o,endFrame:e,fps:t,frameName:r,textureDataURL:i,textureImageURL:n,loop:l,numberOfFrames:s,autoPlay:g,animationNames:a,onStart:u,onEnd:v,onLoopEnd:c,onFrame:m,play:y,pause:E,flipX:h,alphaTest:w,asSprite:f})=>{let d={frames:[],meta:{version:"1.0",size:{w:1,h:1},scale:"1"}},p=!1,x=new W.Texture,S=new W.SpriteMaterial({toneMapped:!1,transparent:!0,map:x,alphaTest:w??0}),T=new W.MeshBasicMaterial({toneMapped:!1,side:W.DoubleSide,map:x,transparent:!0,alphaTest:w??0}),P=new W.Sprite(S),M=new W.Mesh(new W.PlaneGeometry(1,1),T),b=S,H=P,D=new W.Group;D.add(H);let U=window.performance.now(),N=o||0,Q=r||"",oe=1e3/(t||30),ae=C=>{x=C,b&&(b.map=C)},Y=new W.Vector3(1,1,1),k=C=>{Y.copy(C)},K=h?-1:1,X=f??!0;(C=>{X=C,X?(b=S,H=P,D.add(P),D.remove(M)):(b=T,H=M,D.remove(P),D.add(M))})(X);async function ue(C,B,j){let G=new W.TextureLoader,$=fetch(C).then(L=>L.json()),ie=new Promise(L=>{G.load(B,L)});await Promise.all([$,ie]).then(L=>{j(L[0],L[1])})}let se=(C,B)=>{let j=B/C;return H.scale.set(1,j,1),H.scale},F=async()=>{if(i&&n)await ue(i,n,fe);else if(n){let B=await new W.TextureLoader().loadAsync(n);fe(null,B)}},q=C=>{r=C,Q!==r&&r&&(N=0,Q=r)},de=()=>{E=!0},he=()=>{y=!0,E=!1},fe=(C,B)=>{if(C===null){if(B&&s){let j=B.image.width,G=B.image.height,$=j/s,ie=G;if(d={frames:[],meta:{version:"1.0",size:{w:j,h:G},scale:"1"}},parseInt($.toString(),10)===$)for(let L=0;L<s;L++)d.frames.push({frame:{x:L*$,y:0,w:$,h:ie},rotated:!1,trimmed:!1,spriteSourceSize:{x:0,y:0,w:$,h:ie},sourceSize:{w:$,h:G}})}}else if(B){d=C,d.frames=Array.isArray(C.frames)?C.frames:pe();let{w:j,h:G}=Ce(C.frames).sourceSize,$=se(j,G);k($),b&&(b.map=B)}B.premultiplyAlpha=!1,ae(B),Xe()},pe=()=>{let C={},B=d,j=a;if(j)for(let G=0;G<j.length;G++){C[j[G]]=[];for(let $ in B.frames){let ie=B.frames[$],L=ie.frame,ge=L.x,xe=L.y,Me=L.w,_e=L.h,Ae=ie.sourceSize.w,ye=ie.sourceSize.h;typeof $=="string"&&$.toLowerCase().indexOf(j[G].toLowerCase())!==-1&&C[j[G]].push({x:ge,y:xe,w:Me,h:_e,frame:L,sourceSize:{w:Ae,h:ye}})}}return C},Xe=()=>{if(!(d&&b.map))return;let{meta:{size:C},frames:B}=d,{w:j,h:G}=Array.isArray(B)?B[0].sourceSize:r?B[r]?B[r][0].sourceSize:{w:0,h:0}:{w:0,h:0};b.map.wrapS=b.map.wrapT=W.RepeatWrapping,b.map.center.set(0,0),b.map.repeat.set(1*K/(C.w/j),1/(C.h/G));let ie=1/((C.h-1)/G);b.map.offset.x=0,b.map.offset.y=1-ie,u&&u({currentFrameName:r,currentFrame:N})},ze=()=>{if(!(d&&b.map))return;let C=window.performance.now(),B=C-U,{meta:{size:j},frames:G}=d,{w:$,h:ie}=Ce(G).sourceSize,L=Array.isArray(G)?G:r?G[r]:[],ge=0,xe=0,Me=e||L.length-1;if(N>Me&&(N=l?o??0:0,l?c?.({currentFrameName:r,currentFrame:N}):(v?.({currentFrameName:r,currentFrame:N}),p=!0),!l)||B<=oe)return;U=C-B%oe,se($,ie);let _e=(j.w-1)/$,Ae=(j.h-1)/ie,{frame:{x:ye,y:Se},sourceSize:{w:we,h:Pe}}=L[N],Ee=1/_e,qe=1/Ae;ge=K>0?Ee*(ye/we):Ee*(ye/we)-b.map.repeat.x,xe=Math.abs(1-qe)-qe*(Se/Pe),b.map.offset.x=ge,b.map.offset.y=xe,N+=1},Be=()=>{var C,B;!((C=d)!=null&&C.frames)||!((B=b)!=null&&B.map)||E||!p&&(g||y)&&(ze(),m&&m({currentFrameName:Q,currentFrame:N}))},Ce=C=>{if(Array.isArray(C))return C[0];if(typeof C=="object"&&C!==null){let B=Object.keys(C);return C[B[0]][0]}else return{w:0,h:0}};return{group:D,init:F,update:Be,playAnimation:he,pauseAnimation:de,setFrameName:q}};import*as te from"three";var Tr=J({screenspace:!1,color:new te.Color("black"),opacity:1,thickness:.05,size:new te.Vector2},`
   #include <common>
   #include <morphtarget_pars_vertex>
   #include <skinning_pars_vertex>
   uniform float thickness;
   uniform float screenspace;
   uniform vec2 size;
   void main() {
     #if defined (USE_SKINNING)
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
     vec4 tNormal = vec4(normal, 0.0);
     vec4 tPosition = vec4(transformed, 1.0);
     #ifdef USE_INSTANCING
       tNormal = instanceMatrix * tNormal;
       tPosition = instanceMatrix * tPosition;
     #endif
     if (screenspace == 0.0) {
       vec3 newPosition = tPosition.xyz + tNormal.xyz * thickness;
       gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0); 
     } else {
       vec4 clipPosition = projectionMatrix * modelViewMatrix * tPosition;
       vec4 clipNormal = projectionMatrix * modelViewMatrix * tNormal;
       vec2 offset = normalize(clipNormal.xy) * thickness / size * clipPosition.w * 2.0;
       clipPosition.xy += offset;
       gl_Position = clipPosition;
     }
   }`,`
   uniform vec3 color;
   uniform float opacity;
   void main(){
     gl_FragColor = vec4(color, opacity);
     #include <tonemapping_fragment>
     #include <${parseInt(te.REVISION.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
   }`);function br({color:o=new te.Color("black"),opacity:e=1,transparent:t=!1,screenspace:r=!1,toneMapped:i=!0,polygonOffset:n=!1,polygonOffsetFactor:l=0,renderOrder:s=0,thickness:g=.05,angle:a=Math.PI,gl:u}={}){let v=new te.Group,c={color:o,opacity:e,transparent:t,screenspace:r,toneMapped:i,polygonOffset:n,polygonOffsetFactor:l,renderOrder:s,thickness:g,angle:a};function m(E){let h=v.parent;if(v.clear(),h&&h.geometry){let w,f=new Tr({side:te.BackSide});h.skeleton?(w=new te.SkinnedMesh,w.material=f,w.bind(h.skeleton,h.bindMatrix),v.add(w)):h.isInstancedMesh?(w=new te.InstancedMesh(h.geometry,f,h.count),w.instanceMatrix=h.instanceMatrix,v.add(w)):(w=new te.Mesh,w.material=f,v.add(w)),w.geometry=E?kt(h.geometry,E):h.geometry}}function y(E){c={...c,...E};let h=v.children[0];if(h){let{transparent:w,thickness:f,color:d,opacity:p,screenspace:x,toneMapped:S,polygonOffset:T,polygonOffsetFactor:P,renderOrder:M}=c,b=new te.Vector2;!u&&c.screenspace&&console.warn('Outlines: "screenspace" requires a WebGLRenderer instance to calculate the outline size'),u&&u.getSize(b),Object.assign(h.material,{transparent:w,thickness:f,color:d,opacity:p,size:b,screenspace:x,toneMapped:S,polygonOffset:T,polygonOffsetFactor:P}),M!==void 0&&(h.renderOrder=M)}}return{group:v,updateProps(E){var h;let w=(h=E.angle)!==null&&h!==void 0?h:c.angle;w!==c.angle&&m(w),y(E)},generate(){m(c.angle),y(c)}}}import*as Ot from"three";var Rr=({follow:o=!0,lockX:e=!1,lockY:t=!1,lockZ:r=!1}={})=>{let i=new Ot.Group,n={follow:o,lockX:e,lockY:t,lockZ:r};function l(s){let{follow:g,lockX:a,lockY:u,lockZ:v}=n;if(!g)return;let c=i.rotation.clone();s.getWorldQuaternion(i.quaternion),a&&(i.rotation.x=c.x),u&&(i.rotation.y=c.y),v&&(i.rotation.z=c.z)}return{group:i,update:l,updateProps(s){Object.assign(n,s)}}};import*as A from"three";var Mr=J({alphaTest:0,viewport:new A.Vector2(1980,1080),focal:1e3,centerAndScaleTexture:null,covAndColorTexture:null},`
    precision highp sampler2D;
    precision highp usampler2D;
    out vec4 vColor;
    out vec3 vPosition;
    uniform vec2 resolution;
    uniform vec2 viewport;
    uniform float focal;
    attribute uint splatIndex;
    uniform sampler2D centerAndScaleTexture;
    uniform usampler2D covAndColorTexture;    

    vec2 unpackInt16(in uint value) {
      int v = int(value);
      int v0 = v >> 16;
      int v1 = (v & 0xFFFF);
      if((v & 0x8000) != 0)
        v1 |= 0xFFFF0000;
      return vec2(float(v1), float(v0));
    }

    void main () {
      ivec2 texSize = textureSize(centerAndScaleTexture, 0);
      ivec2 texPos = ivec2(splatIndex%uint(texSize.x), splatIndex/uint(texSize.x));
      vec4 centerAndScaleData = texelFetch(centerAndScaleTexture, texPos, 0);
      vec4 center = vec4(centerAndScaleData.xyz, 1);
      vec4 camspace = modelViewMatrix * center;
      vec4 pos2d = projectionMatrix * camspace;

      float bounds = 1.2 * pos2d.w;
      if (pos2d.z < -pos2d.w || pos2d.x < -bounds || pos2d.x > bounds
        || pos2d.y < -bounds || pos2d.y > bounds) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        return;
      }

      uvec4 covAndColorData = texelFetch(covAndColorTexture, texPos, 0);
      vec2 cov3D_M11_M12 = unpackInt16(covAndColorData.x) * centerAndScaleData.w;
      vec2 cov3D_M13_M22 = unpackInt16(covAndColorData.y) * centerAndScaleData.w;
      vec2 cov3D_M23_M33 = unpackInt16(covAndColorData.z) * centerAndScaleData.w;
      mat3 Vrk = mat3(
        cov3D_M11_M12.x, cov3D_M11_M12.y, cov3D_M13_M22.x,
        cov3D_M11_M12.y, cov3D_M13_M22.y, cov3D_M23_M33.x,
        cov3D_M13_M22.x, cov3D_M23_M33.x, cov3D_M23_M33.y
      );

      mat3 J = mat3(
        focal / camspace.z, 0., -(focal * camspace.x) / (camspace.z * camspace.z),
        0., focal / camspace.z, -(focal * camspace.y) / (camspace.z * camspace.z),
        0., 0., 0.
      );

      mat3 W = transpose(mat3(modelViewMatrix));
      mat3 T = W * J;
      mat3 cov = transpose(T) * Vrk * T;
      vec2 vCenter = vec2(pos2d) / pos2d.w;
      float diagonal1 = cov[0][0] + 0.3;
      float offDiagonal = cov[0][1];
      float diagonal2 = cov[1][1] + 0.3;
      float mid = 0.5 * (diagonal1 + diagonal2);
      float radius = length(vec2((diagonal1 - diagonal2) / 2.0, offDiagonal));
      float lambda1 = mid + radius;
      float lambda2 = max(mid - radius, 0.1);
      vec2 diagonalVector = normalize(vec2(offDiagonal, lambda1 - diagonal1));
      vec2 v1 = min(sqrt(2.0 * lambda1), 1024.0) * diagonalVector;
      vec2 v2 = min(sqrt(2.0 * lambda2), 1024.0) * vec2(diagonalVector.y, -diagonalVector.x);
      uint colorUint = covAndColorData.w;
      vColor = vec4(
        float(colorUint & uint(0xFF)) / 255.0,
        float((colorUint >> uint(8)) & uint(0xFF)) / 255.0,
        float((colorUint >> uint(16)) & uint(0xFF)) / 255.0,
        float(colorUint >> uint(24)) / 255.0
      );
      vPosition = position;

      gl_Position = vec4(
        vCenter 
          + position.x * v2 / viewport * 2.0 
          + position.y * v1 / viewport * 2.0, pos2d.z / pos2d.w, 1.0);
    }
    `,`
    #include <alphatest_pars_fragment>
    #include <alphahash_pars_fragment>
    in vec4 vColor;
    in vec3 vPosition;
    void main () {
      float A = -dot(vPosition.xy, vPosition.xy);
      if (A < -4.0) discard;
      float B = exp(A) * vColor.a;
      vec4 diffuseColor = vec4(vColor.rgb, B);
      #include <alphatest_fragment>
      #include <alphahash_fragment>
      gl_FragColor = diffuseColor;
      #include <tonemapping_fragment>
      #include <${parseInt(A.REVISION.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
    }
  `);function _r(o){let e=null,t=0;function r(i,n=!1){let l=e.length/16,s=-1e-4,g=-1/0,a=1/0,u=new Float32Array(l),v=new Int32Array(u.buffer),c=new Int32Array(l),m=0;for(let f=0;f<l;f++){let d=i[0]*e[f*16+12]+i[1]*e[f*16+13]+i[2]*e[f*16+14]+i[3];(n||d<0&&e[f*16+15]>s*d)&&(u[m]=d,c[m]=f,m++,d>g&&(g=d),d<a&&(a=d))}let y=(256*256-1)/(g-a),E=new Uint32Array(256*256);for(let f=0;f<m;f++)v[f]=(u[f]-a)*y|0,E[v[f]]++;let h=new Uint32Array(256*256);for(let f=1;f<256*256;f++)h[f]=h[f-1]+E[f-1];let w=new Uint32Array(m);for(let f=0;f<m;f++)w[h[v[f]]++]=c[f];return w}o.onmessage=i=>{if(i.data.method=="push"){t===0&&(e=new Float32Array(i.data.length));let n=new Float32Array(i.data.matrices);e.set(n,t),t+=n.length}else if(i.data.method=="sort"&&e!==null){let n=r(new Float32Array(i.data.view),i.data.hashed);o.postMessage({indices:n,key:i.data.key},[n.buffer])}}}var ht=class extends A.Loader{constructor(e,t=25e3){super(),this.gl=e,this.chunkSize=t}async loadAsync(e,t,r){return new Promise(i=>this.load(e,i,t,r))}load(e,t,r,i){let n={gl:this.gl,url:this.manager.resolveURL(e),worker:new Worker(URL.createObjectURL(new Blob(["(",_r.toString(),")(self)"],{type:"application/javascript"}))),manager:this.manager,update:(l,s,g)=>Pr(s,n,l,g),connect:l=>Cr(n,l),loading:!1,loaded:!1,loadedVertexCount:0,chunkSize:this.chunkSize,totalDownloadBytes:0,numVertices:0,rowLength:32,maxVertexes:0,bufferTextureWidth:0,bufferTextureHeight:0,stream:null,centerAndScaleData:null,covAndColorData:null,covAndColorTexture:null,centerAndScaleTexture:null,onProgress:r};Ar(n).then(t).catch(l=>{i?.(l),n.manager.itemError(n.url)})}};async function Ar(o){o.manager.itemStart(o.url);let e=await fetch(o.url);if(e.body===null)throw"Failed to fetch file";let t=e.headers.get("Content-Length"),r=t?parseInt(t):void 0;if(r==null)throw"Failed to get content length";o.stream=e.body.getReader(),o.totalDownloadBytes=r,o.numVertices=Math.floor(o.totalDownloadBytes/o.rowLength);let i=o.gl.getContext(),n=i.getParameter(i.MAX_TEXTURE_SIZE);return o.maxVertexes=n*n,o.numVertices>o.maxVertexes&&(o.numVertices=o.maxVertexes),o.bufferTextureWidth=n,o.bufferTextureHeight=Math.floor((o.numVertices-1)/n)+1,o.centerAndScaleData=new Float32Array(o.bufferTextureWidth*o.bufferTextureHeight*4),o.covAndColorData=new Uint32Array(o.bufferTextureWidth*o.bufferTextureHeight*4),o.centerAndScaleTexture=new A.DataTexture(o.centerAndScaleData,o.bufferTextureWidth,o.bufferTextureHeight,A.RGBAFormat,A.FloatType),o.centerAndScaleTexture.needsUpdate=!0,o.covAndColorTexture=new A.DataTexture(o.covAndColorData,o.bufferTextureWidth,o.bufferTextureHeight,A.RGBAIntegerFormat,A.UnsignedIntType),o.covAndColorTexture.internalFormat="RGBA32UI",o.covAndColorTexture.needsUpdate=!0,o}async function Sr(o){o.loading=!0;let e=0,t=0,r=[],i=0,n=o.totalDownloadBytes!==0;for(;;)try{let{value:l,done:s}=await o.stream.read();if(s)break;if(e+=l.length,o.totalDownloadBytes!=null){let a=e/o.totalDownloadBytes*100;if(o.onProgress&&a-i>1){let u=new ProgressEvent("progress",{lengthComputable:n,loaded:e,total:o.totalDownloadBytes});o.onProgress(u),i=a}}r.push(l);let g=e-t;if(o.totalDownloadBytes!=null&&g>o.rowLength*o.chunkSize){let a=Math.floor(g/o.rowLength),u=new Uint8Array(g),v=0;for(let y of r)u.set(y,v),v+=y.length;if(r.length=0,g>a*o.rowLength){let y=new Uint8Array(g-a*o.rowLength);y.set(u.subarray(g-y.length,g),0),r.push(y)}let c=new Uint8Array(a*o.rowLength);c.set(u.subarray(0,c.byteLength),0);let m=jt(o,c.buffer,a);if(o.worker.postMessage({method:"push",src:o.url,length:o.numVertices*16,matrices:m.buffer},[m.buffer]),t+=a*o.rowLength,o.onProgress){let y=new ProgressEvent("progress",{lengthComputable:n,loaded:o.totalDownloadBytes,total:o.totalDownloadBytes});o.onProgress(y)}}}catch(l){console.error(l);break}if(e-t>0){let l=new Uint8Array(r.reduce((u,v)=>u+v.length,0)),s=0;for(let u of r)l.set(u,s),s+=u.length;let g=Math.floor(l.byteLength/o.rowLength),a=jt(o,l.buffer,g);o.worker.postMessage({method:"push",src:o.url,length:g*16,matrices:a.buffer},[a.buffer])}o.loaded=!0,o.manager.itemEnd(o.url)}function Pr(o,e,t,r){if(o.updateMatrixWorld(),e.gl.getCurrentViewport(t.viewport),t.material.viewport.x=t.viewport.z,t.material.viewport.y=t.viewport.w,t.material.focal=t.viewport.w/2*Math.abs(o.projectionMatrix.elements[5]),t.ready){if(r&&t.sorted)return;t.ready=!1;let i=new Float32Array([t.modelViewMatrix.elements[2],-t.modelViewMatrix.elements[6],t.modelViewMatrix.elements[10],t.modelViewMatrix.elements[14]]);e.worker.postMessage({method:"sort",src:e.url,key:t.uuid,view:i.buffer,hashed:r},[i.buffer]),r&&e.loaded&&(t.sorted=!0)}}function Cr(o,e){o.loading||Sr(o),e.ready=!1,e.pm=new A.Matrix4,e.vm1=new A.Matrix4,e.vm2=new A.Matrix4,e.viewport=new A.Vector4;let t=new Uint32Array(o.bufferTextureWidth*o.bufferTextureHeight),r=new A.InstancedBufferAttribute(t,1,!1);r.setUsage(A.DynamicDrawUsage);let i=e.geometry=new A.InstancedBufferGeometry,n=new Float32Array(18),l=new A.BufferAttribute(n,3);i.setAttribute("position",l),l.setXYZ(2,-2,2,0),l.setXYZ(1,2,2,0),l.setXYZ(0,-2,-2,0),l.setXYZ(5,-2,-2,0),l.setXYZ(4,2,2,0),l.setXYZ(3,2,-2,0),l.needsUpdate=!0,i.setAttribute("splatIndex",r),i.instanceCount=1;function s(a){if(e&&a.data.key===e.uuid){let u=new Uint32Array(a.data.indices);i.attributes.splatIndex.set(u),i.attributes.splatIndex.needsUpdate=!0,i.instanceCount=u.length,e.ready=!0}}o.worker.addEventListener("message",s);async function g(){for(;;){let a=o.gl.properties.get(o.centerAndScaleTexture),u=o.gl.properties.get(o.covAndColorTexture);if(a!=null&&a.__webglTexture&&u!=null&&u.__webglTexture&&o.loadedVertexCount>0)break;await new Promise(v=>setTimeout(v,10))}e.ready=!0}return g(),()=>o.worker.removeEventListener("message",s)}function jt(o,e,t){let r=o.gl.getContext();if(o.loadedVertexCount+t>o.maxVertexes&&(t=o.maxVertexes-o.loadedVertexCount),t<=0)throw"Failed to parse file";let i=new Uint8Array(e),n=new Float32Array(e),l=new Float32Array(t*16),s=new Uint8Array(o.covAndColorData.buffer),g=new Int16Array(o.covAndColorData.buffer);for(let a=0;a<t;a++){let u=new A.Quaternion(-(i[32*a+28+1]-128)/128,(i[32*a+28+2]-128)/128,(i[32*a+28+3]-128)/128,-(i[32*a+28+0]-128)/128);u.invert();let v=new A.Vector3(n[8*a+0],n[8*a+1],-n[8*a+2]),c=new A.Vector3(n[8*a+3+0],n[8*a+3+1],n[8*a+3+2]),m=new A.Matrix4;m.makeRotationFromQuaternion(u),m.transpose(),m.scale(c);let y=m.clone();m.transpose(),m.premultiply(y),m.setPosition(v);let E=[0,1,2,5,6,10],h=0;for(let d=0;d<E.length;d++)Math.abs(m.elements[E[d]])>h&&(h=Math.abs(m.elements[E[d]]));let w=o.loadedVertexCount*4+a*4;o.centerAndScaleData[w+0]=v.x,o.centerAndScaleData[w+1]=-v.y,o.centerAndScaleData[w+2]=v.z,o.centerAndScaleData[w+3]=h/32767,w=o.loadedVertexCount*8+a*4*2;for(let d=0;d<E.length;d++)g[w+d]=m.elements[E[d]]*32767/h;w=o.loadedVertexCount*16+(a*4+3)*4;let f=new A.Color(i[32*a+24+0]/255,i[32*a+24+1]/255,i[32*a+24+2]/255);f.convertSRGBToLinear(),s[w+0]=f.r*255,s[w+1]=f.g*255,s[w+2]=f.b*255,s[w+3]=i[32*a+24+3],m.elements[15]=Math.max(c.x,c.y,c.z)*i[32*a+24+3]/255;for(let d=0;d<16;d++)l[a*16+d]=m.elements[d]}for(;t>0;){let a=0,u=0,v=o.loadedVertexCount%o.bufferTextureWidth,c=Math.floor(o.loadedVertexCount/o.bufferTextureWidth);o.loadedVertexCount%o.bufferTextureWidth!=0?(a=Math.min(o.bufferTextureWidth,v+t)-v,u=1):Math.floor(t/o.bufferTextureWidth)>0?(a=o.bufferTextureWidth,u=Math.floor(t/o.bufferTextureWidth)):(a=t%o.bufferTextureWidth,u=1);let m=o.gl.properties.get(o.centerAndScaleTexture);r.bindTexture(r.TEXTURE_2D,m.__webglTexture),r.texSubImage2D(r.TEXTURE_2D,0,v,c,a,u,r.RGBA,r.FLOAT,o.centerAndScaleData,o.loadedVertexCount*4);let y=o.gl.properties.get(o.covAndColorTexture);r.bindTexture(r.TEXTURE_2D,y.__webglTexture),r.texSubImage2D(r.TEXTURE_2D,0,v,c,a,u,r.RGBA_INTEGER,r.UNSIGNED_INT,o.covAndColorData,o.loadedVertexCount*4),o.gl.resetState(),o.loadedVertexCount+=a*u,t-=a*u}return l}var pt=class extends A.Mesh{constructor(e,t,{toneMapped:r=!1,alphaTest:i=0,alphaHash:n=!1}={}){super(),this.frustumCulled=!1,this.onBeforeRender=()=>e.update(this,t,n),this.material=new Mr,Object.assign(this.material,{transparent:!n,depthTest:!0,alphaTest:n?0:i,centerAndScaleTexture:e.centerAndScaleTexture,covAndColorTexture:e.covAndColorTexture,depthWrite:n?!0:i>0,blending:n?A.NormalBlending:A.CustomBlending,blendSrcAlpha:A.OneFactor,alphaHash:!!n,toneMapped:r}),e.connect(this)}};import*as re from"three";import*as z from"three";var Dr=Object.defineProperty,Hr=(o,e,t)=>e in o?Dr(o,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):o[e]=t,I=(o,e,t)=>(Hr(o,typeof e!="symbol"?e+"":e,t),t);function vt(o,e,t,r,i){let n;if(o=o.subarray||o.slice?o:o.buffer,t=t.subarray||t.slice?t:t.buffer,o=e?o.subarray?o.subarray(e,i&&e+i):o.slice(e,i&&e+i):o,t.set)t.set(o,r);else for(n=0;n<o.length;n++)t[n+r]=o[n];return t}function Fr(o){return o instanceof Float32Array?o:o instanceof z.BufferGeometry?o.getAttribute("position").array:o.map(e=>{let t=Array.isArray(e);return e instanceof z.Vector3?[e.x,e.y,e.z]:e instanceof z.Vector2?[e.x,e.y,0]:t&&e.length===3?[e[0],e[1],e[2]]:t&&e.length===2?[e[0],e[1],0]:e}).flat()}var Je=class extends z.BufferGeometry{constructor(){super(),I(this,"type","MeshLine"),I(this,"isMeshLine",!0),I(this,"positions",[]),I(this,"previous",[]),I(this,"next",[]),I(this,"side",[]),I(this,"width",[]),I(this,"indices_array",[]),I(this,"uvs",[]),I(this,"counters",[]),I(this,"widthCallback",null),I(this,"_attributes"),I(this,"_points",[]),I(this,"points"),I(this,"matrixWorld",new z.Matrix4),Object.defineProperties(this,{points:{enumerable:!0,get(){return this._points},set(e){this.setPoints(e,this.widthCallback)}}})}setMatrixWorld(e){this.matrixWorld=e}setPoints(e,t){if(e=Fr(e),this._points=e,this.widthCallback=t??null,this.positions=[],this.counters=[],e.length&&e[0]instanceof z.Vector3)for(let r=0;r<e.length;r++){let i=e[r],n=r/(e.length-1);this.positions.push(i.x,i.y,i.z),this.positions.push(i.x,i.y,i.z),this.counters.push(n),this.counters.push(n)}else for(let r=0;r<e.length;r+=3){let i=r/(e.length-1);this.positions.push(e[r],e[r+1],e[r+2]),this.positions.push(e[r],e[r+1],e[r+2]),this.counters.push(i),this.counters.push(i)}this.process()}compareV3(e,t){let r=e*6,i=t*6;return this.positions[r]===this.positions[i]&&this.positions[r+1]===this.positions[i+1]&&this.positions[r+2]===this.positions[i+2]}copyV3(e){let t=e*6;return[this.positions[t],this.positions[t+1],this.positions[t+2]]}process(){let e=this.positions.length/6;this.previous=[],this.next=[],this.side=[],this.width=[],this.indices_array=[],this.uvs=[];let t,r;this.compareV3(0,e-1)?r=this.copyV3(e-2):r=this.copyV3(0),this.previous.push(r[0],r[1],r[2]),this.previous.push(r[0],r[1],r[2]);for(let i=0;i<e;i++){if(this.side.push(1),this.side.push(-1),this.widthCallback?t=this.widthCallback(i/(e-1)):t=1,this.width.push(t),this.width.push(t),this.uvs.push(i/(e-1),0),this.uvs.push(i/(e-1),1),i<e-1){r=this.copyV3(i),this.previous.push(r[0],r[1],r[2]),this.previous.push(r[0],r[1],r[2]);let n=i*2;this.indices_array.push(n,n+1,n+2),this.indices_array.push(n+2,n+1,n+3)}i>0&&(r=this.copyV3(i),this.next.push(r[0],r[1],r[2]),this.next.push(r[0],r[1],r[2]))}this.compareV3(e-1,0)?r=this.copyV3(1):r=this.copyV3(e-1),this.next.push(r[0],r[1],r[2]),this.next.push(r[0],r[1],r[2]),!this._attributes||this._attributes.position.count!==this.counters.length?this._attributes={position:new z.BufferAttribute(new Float32Array(this.positions),3),previous:new z.BufferAttribute(new Float32Array(this.previous),3),next:new z.BufferAttribute(new Float32Array(this.next),3),side:new z.BufferAttribute(new Float32Array(this.side),1),width:new z.BufferAttribute(new Float32Array(this.width),1),uv:new z.BufferAttribute(new Float32Array(this.uvs),2),index:new z.BufferAttribute(new Uint16Array(this.indices_array),1),counters:new z.BufferAttribute(new Float32Array(this.counters),1)}:(this._attributes.position.copyArray(new Float32Array(this.positions)),this._attributes.position.needsUpdate=!0,this._attributes.previous.copyArray(new Float32Array(this.previous)),this._attributes.previous.needsUpdate=!0,this._attributes.next.copyArray(new Float32Array(this.next)),this._attributes.next.needsUpdate=!0,this._attributes.side.copyArray(new Float32Array(this.side)),this._attributes.side.needsUpdate=!0,this._attributes.width.copyArray(new Float32Array(this.width)),this._attributes.width.needsUpdate=!0,this._attributes.uv.copyArray(new Float32Array(this.uvs)),this._attributes.uv.needsUpdate=!0,this._attributes.index.copyArray(new Uint16Array(this.indices_array)),this._attributes.index.needsUpdate=!0),this.setAttribute("position",this._attributes.position),this.setAttribute("previous",this._attributes.previous),this.setAttribute("next",this._attributes.next),this.setAttribute("side",this._attributes.side),this.setAttribute("width",this._attributes.width),this.setAttribute("uv",this._attributes.uv),this.setAttribute("counters",this._attributes.counters),this.setAttribute("position",this._attributes.position),this.setAttribute("previous",this._attributes.previous),this.setAttribute("next",this._attributes.next),this.setAttribute("side",this._attributes.side),this.setAttribute("width",this._attributes.width),this.setAttribute("uv",this._attributes.uv),this.setAttribute("counters",this._attributes.counters),this.setIndex(this._attributes.index),this.computeBoundingSphere(),this.computeBoundingBox()}advance({x:e,y:t,z:r}){let i=this._attributes.position.array,n=this._attributes.previous.array,l=this._attributes.next.array,s=i.length;vt(i,0,n,0,s),vt(i,6,i,0,s-6),i[s-6]=e,i[s-5]=t,i[s-4]=r,i[s-3]=e,i[s-2]=t,i[s-1]=r,vt(i,6,l,0,s-6),l[s-6]=e,l[s-5]=t,l[s-4]=r,l[s-3]=e,l[s-2]=t,l[s-1]=r,this._attributes.position.needsUpdate=!0,this._attributes.previous.needsUpdate=!0,this._attributes.next.needsUpdate=!0}},zr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  #include <fog_pars_vertex>
  #include <clipping_planes_pars_vertex>

  attribute vec3 previous;
  attribute vec3 next;
  attribute float side;
  attribute float width;
  attribute float counters;
  
  uniform vec2 resolution;
  uniform float lineWidth;
  uniform vec3 color;
  uniform float opacity;
  uniform float sizeAttenuation;
  
  varying vec2 vUV;
  varying vec4 vColor;
  varying float vCounters;
  
  vec2 fix(vec4 i, float aspect) {
    vec2 res = i.xy / i.w;
    res.x *= aspect;
    return res;
  }
  
  void main() {
    float aspect = resolution.x / resolution.y;
    vColor = vec4(color, opacity);
    vUV = uv;
    vCounters = counters;
  
    mat4 m = projectionMatrix * modelViewMatrix;
    vec4 finalPosition = m * vec4(position, 1.0) * aspect;
    vec4 prevPos = m * vec4(previous, 1.0);
    vec4 nextPos = m * vec4(next, 1.0);
  
    vec2 currentP = fix(finalPosition, aspect);
    vec2 prevP = fix(prevPos, aspect);
    vec2 nextP = fix(nextPos, aspect);
  
    float w = lineWidth * width;
  
    vec2 dir;
    if (nextP == currentP) dir = normalize(currentP - prevP);
    else if (prevP == currentP) dir = normalize(nextP - currentP);
    else {
      vec2 dir1 = normalize(currentP - prevP);
      vec2 dir2 = normalize(nextP - currentP);
      dir = normalize(dir1 + dir2);
  
      vec2 perp = vec2(-dir1.y, dir1.x);
      vec2 miter = vec2(-dir.y, dir.x);
      //w = clamp(w / dot(miter, perp), 0., 4. * lineWidth * width);
    }
  
    //vec2 normal = (cross(vec3(dir, 0.), vec3(0., 0., 1.))).xy;
    vec4 normal = vec4(-dir.y, dir.x, 0., 1.);
    normal.xy *= .5 * w;
    //normal *= projectionMatrix;
    if (sizeAttenuation == 0.) {
      normal.xy *= finalPosition.w;
      normal.xy /= (vec4(resolution, 0., 1.) * projectionMatrix).xy * aspect;
    }
  
    finalPosition.xy += normal.xy * side;
    gl_Position = finalPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    #include <clipping_planes_vertex>
    #include <fog_vertex>
  }
`,Br=parseInt(z.REVISION.replace(/\D+/g,"")),Ur=Br>=154?"colorspace_fragment":"encodings_fragment",Ir=`
  #include <fog_pars_fragment>
  #include <logdepthbuf_pars_fragment>
  #include <clipping_planes_pars_fragment>
  
  uniform sampler2D map;
  uniform sampler2D alphaMap;
  uniform float useGradient;
  uniform float useMap;
  uniform float useAlphaMap;
  uniform float useDash;
  uniform float dashArray;
  uniform float dashOffset;
  uniform float dashRatio;
  uniform float visibility;
  uniform float alphaTest;
  uniform vec2 repeat;
  uniform vec3 gradient[2];
  
  varying vec2 vUV;
  varying vec4 vColor;
  varying float vCounters;
  
  void main() {
    #include <logdepthbuf_fragment>
    vec4 diffuseColor = vColor;
    if (useGradient == 1.) diffuseColor = vec4(mix(gradient[0], gradient[1], vCounters), 1.0);
    if (useMap == 1.) diffuseColor *= texture2D(map, vUV * repeat);
    if (useAlphaMap == 1.) diffuseColor.a *= texture2D(alphaMap, vUV * repeat).a;
    if (diffuseColor.a < alphaTest) discard;
    if (useDash == 1.) diffuseColor.a *= ceil(mod(vCounters + dashOffset, dashArray) - (dashArray * dashRatio));
    diffuseColor.a *= step(vCounters, visibility);
    #include <clipping_planes_fragment>
    gl_FragColor = diffuseColor;     
    #include <fog_fragment>
    #include <tonemapping_fragment>
    #include <${Ur}>
  }
`,Le=class extends z.ShaderMaterial{constructor(e){super({uniforms:{...z.UniformsLib.fog,lineWidth:{value:1},map:{value:null},useMap:{value:0},alphaMap:{value:null},useAlphaMap:{value:0},color:{value:new z.Color(16777215)},gradient:{value:[new z.Color(16711680),new z.Color(65280)]},opacity:{value:1},resolution:{value:new z.Vector2(1,1)},sizeAttenuation:{value:1},dashArray:{value:0},dashOffset:{value:0},dashRatio:{value:.5},useDash:{value:0},useGradient:{value:0},visibility:{value:1},alphaTest:{value:0},repeat:{value:new z.Vector2(1,1)}},vertexShader:zr,fragmentShader:Ir}),I(this,"lineWidth"),I(this,"map"),I(this,"useMap"),I(this,"alphaMap"),I(this,"useAlphaMap"),I(this,"color"),I(this,"gradient"),I(this,"resolution"),I(this,"sizeAttenuation"),I(this,"dashArray"),I(this,"dashOffset"),I(this,"dashRatio"),I(this,"useDash"),I(this,"useGradient"),I(this,"visibility"),I(this,"repeat"),this.type="MeshLineMaterial",Object.defineProperties(this,{lineWidth:{enumerable:!0,get(){return this.uniforms.lineWidth.value},set(t){this.uniforms.lineWidth.value=t}},map:{enumerable:!0,get(){return this.uniforms.map.value},set(t){this.uniforms.map.value=t}},useMap:{enumerable:!0,get(){return this.uniforms.useMap.value},set(t){this.uniforms.useMap.value=t}},alphaMap:{enumerable:!0,get(){return this.uniforms.alphaMap.value},set(t){this.uniforms.alphaMap.value=t}},useAlphaMap:{enumerable:!0,get(){return this.uniforms.useAlphaMap.value},set(t){this.uniforms.useAlphaMap.value=t}},color:{enumerable:!0,get(){return this.uniforms.color.value},set(t){this.uniforms.color.value=t}},gradient:{enumerable:!0,get(){return this.uniforms.gradient.value},set(t){this.uniforms.gradient.value=t}},opacity:{enumerable:!0,get(){return this.uniforms.opacity.value},set(t){this.uniforms.opacity.value=t}},resolution:{enumerable:!0,get(){return this.uniforms.resolution.value},set(t){this.uniforms.resolution.value.copy(t)}},sizeAttenuation:{enumerable:!0,get(){return this.uniforms.sizeAttenuation.value},set(t){this.uniforms.sizeAttenuation.value=t}},dashArray:{enumerable:!0,get(){return this.uniforms.dashArray.value},set(t){this.uniforms.dashArray.value=t,this.useDash=t!==0?1:0}},dashOffset:{enumerable:!0,get(){return this.uniforms.dashOffset.value},set(t){this.uniforms.dashOffset.value=t}},dashRatio:{enumerable:!0,get(){return this.uniforms.dashRatio.value},set(t){this.uniforms.dashRatio.value=t}},useDash:{enumerable:!0,get(){return this.uniforms.useDash.value},set(t){this.uniforms.useDash.value=t}},useGradient:{enumerable:!0,get(){return this.uniforms.useGradient.value},set(t){this.uniforms.useGradient.value=t}},visibility:{enumerable:!0,get(){return this.uniforms.visibility.value},set(t){this.uniforms.visibility.value=t}},alphaTest:{enumerable:!0,get(){return this.uniforms.alphaTest.value},set(t){this.uniforms.alphaTest.value=t}},repeat:{enumerable:!0,get(){return this.uniforms.repeat.value},set(t){this.uniforms.repeat.value.copy(t)}}}),this.setValues(e)}copy(e){return super.copy(e),this.lineWidth=e.lineWidth,this.map=e.map,this.useMap=e.useMap,this.alphaMap=e.alphaMap,this.useAlphaMap=e.useAlphaMap,this.color.copy(e.color),this.gradient=e.gradient,this.opacity=e.opacity,this.resolution.copy(e.resolution),this.sizeAttenuation=e.sizeAttenuation,this.dashArray=e.dashArray,this.dashOffset=e.dashOffset,this.dashRatio=e.dashRatio,this.useDash=e.useDash,this.useGradient=e.useGradient,this.visibility=e.visibility,this.alphaTest=e.alphaTest,this.repeat.copy(e.repeat),this}};var ve={width:.2,length:1,decay:1,local:!1,stride:0,interval:1,instanceCount:10,color:new re.Color(16777215),attenuation:o=>o},kr=(o,e=1)=>(o.set(o.subarray(e)),o.fill(-1/0,-e),o),gt=class extends re.Group{constructor(e){if(super(),!e.target)throw new Error("Trail requires a target object to follow.");let t=e.geometry||new Je,r=e.material||new Le({lineWidth:.1,sizeAttenuation:1,resolution:new re.Vector2(1,1)}),i;if(e.geometry){let n=new re.InstancedMesh(t,r,e.instanceCount||ve.instanceCount);n.frustumCulled=!1,n.instanceMatrix.setUsage(re.DynamicDrawUsage),i=n}else i=new re.Mesh(t,r);this.trailParams={width:e.width||ve.width,length:e.length||ve.length,decay:e.decay||ve.decay,local:e.local||ve.local,stride:e.stride||ve.stride,interval:e.interval||ve.interval,instanceCount:e.instanceCount||ve.instanceCount,color:e.color||ve.color,attenuation:e.attenuation||ve.attenuation,target:e.target},this.trailData={isUsingCustomGeometry:!!e.geometry,points:new Float32Array,geometry:t,material:r,mesh:i},this.trailTemp={frameCount:0,worldPosition:new re.Vector3,prevPosition:new re.Vector3,tempObj:new re.Object3D,positionArray:[0,0,0]},this.rebuildTrail(e)}rebuildTrail(e){let{trailParams:t,trailData:r,trailTemp:i}=this,n=Object.fromEntries(Object.entries(e).filter(([c,m])=>m!==void 0));Object.assign(t,n);let{length:l,width:s,color:g,target:a,instanceCount:u}=t,v=l*10*3;if(a.getWorldPosition(i.worldPosition),r.points.length!==v&&(r.points=Float32Array.from({length:v},(c,m)=>i.worldPosition.getComponent(m%3))),g&&"color"in r.material&&r.material.color.set(g),r.isUsingCustomGeometry){let c=r.mesh;c.count!==u&&(c.removeFromParent(),c.dispose(),r.mesh=new re.InstancedMesh(r.geometry,r.material,u),this.updateInstances())}else r.material instanceof Le&&(r.material.lineWidth=.1*s);this.trailData.mesh.parent||this.add(this.trailData.mesh)}updateSize(e,t){let r=this.trailData.material;r&&r.uniforms&&r.uniforms.resolution&&r.uniforms.resolution.value.set(e,t)}updateTrailPoints(e){let t=this.trailParams,r=this.trailData.points,i=this.trailTemp,n=!1,{local:l,decay:s,stride:g}=t;if(i.frameCount===0){let a;l?a=e.position:(e.getWorldPosition(i.worldPosition),a=i.worldPosition);let u=1*s;for(let v=0;v<u;v++)a.distanceTo(i.prevPosition)<g||(kr(r,3),a.toArray(i.positionArray),r.set(i.positionArray,r.length-3));i.prevPosition.copy(a),n=!0}return i.frameCount++,i.frameCount=i.frameCount%t.interval,n}updateLineMesh(){let e=this.trailData.points,t=this.trailParams.attenuation;this.trailData.geometry.setPoints(e,t)}updateInstances(){let e=this.trailData.mesh,t=this.trailTemp.tempObj,r=this.trailParams,i=this.trailData.points,n=r.width,l=i.length/3,s=e.count,g=1/s;for(let a=0;a<s;a++){let u=Math.floor(a*g*l)*3,v=i[u],c=i[u+1],m=i[u+2];t.position.set(v,c,m),t.scale.setScalar(a/s*n),t.updateMatrixWorld(),e.setMatrixAt(a,t.matrixWorld)}e.instanceMatrix.needsUpdate=!0}update(){if(!this.parent)return;let e=this.trailParams.target;this.updateTrailPoints(e)&&(this.trailData.isUsingCustomGeometry?this.updateInstances():this.updateLineMesh())}};import*as Z from"three";var Vr=J({cellSize:.5,sectionSize:1,fadeDistance:100,fadeStrength:1,cellThickness:.5,sectionThickness:1,cellColor:new Z.Color,sectionColor:new Z.Color,infiniteGrid:!1,followCamera:!1,worldCamProjPosition:new Z.Vector3,worldPlanePosition:new Z.Vector3},`
      varying vec3 localPosition;
      varying vec4 worldPosition;
  
      uniform vec3 worldCamProjPosition;
      uniform vec3 worldPlanePosition;
      uniform float fadeDistance;
      uniform bool infiniteGrid;
      uniform bool followCamera;
  
      void main() {
        localPosition = position.xzy;
        if (infiniteGrid) localPosition *= 1.0 + fadeDistance;
        
        worldPosition = modelMatrix * vec4(localPosition, 1.0);
        if (followCamera) {
          worldPosition.xyz += (worldCamProjPosition - worldPlanePosition);
          localPosition = (inverse(modelMatrix) * worldPosition).xyz;
        }
  
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,`
      varying vec3 localPosition;
      varying vec4 worldPosition;
  
      uniform vec3 worldCamProjPosition;
      uniform float cellSize;
      uniform float sectionSize;
      uniform vec3 cellColor;
      uniform vec3 sectionColor;
      uniform float fadeDistance;
      uniform float fadeStrength;
      uniform float cellThickness;
      uniform float sectionThickness;
  
      float getGrid(float size, float thickness) {
        vec2 r = localPosition.xz / size;
        vec2 grid = abs(fract(r - 0.5) - 0.5) / fwidth(r);
        float line = min(grid.x, grid.y) + 1.0 - thickness;
        return 1.0 - min(line, 1.0);
      }
  
      void main() {
        float g1 = getGrid(cellSize, cellThickness);
        float g2 = getGrid(sectionSize, sectionThickness);
  
        float dist = distance(worldCamProjPosition, worldPosition.xyz);
        float d = 1.0 - min(dist / fadeDistance, 1.0);
        vec3 color = mix(cellColor, sectionColor, min(1.0, sectionThickness * g2));
  
        gl_FragColor = vec4(color, (g1 + g2) * pow(d, fadeStrength));
        gl_FragColor.a = mix(0.75 * gl_FragColor.a, gl_FragColor.a, g2);
        if (gl_FragColor.a <= 0.0) discard;
  
        #include <tonemapping_fragment>
        #include <${parseInt(Z.REVISION.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
      }
    `),Gr=({args:o=[1,1],cellColor:e=new Z.Color("#000000"),sectionColor:t=new Z.Color("#2080ff"),cellSize:r=.5,sectionSize:i=1,followCamera:n=!1,infiniteGrid:l=!1,fadeDistance:s=100,fadeStrength:g=1,cellThickness:a=.5,sectionThickness:u=1,side:v=Z.BackSide}={})=>{let c={cellSize:r,sectionSize:i,cellColor:e,sectionColor:t,cellThickness:a,sectionThickness:u},m={fadeDistance:s,fadeStrength:g,infiniteGrid:l,followCamera:n},y=new Vr({transparent:!0,side:v,...c,...m}),E=new Z.PlaneGeometry(o[0],o[1]),h=new Z.Mesh(E,y);h.frustumCulled=!1;let w=new Z.Plane,f=new Z.Vector3(0,1,0),d=new Z.Vector3(0,0,0);return{mesh:h,update:x=>{if(!h.parent)return;w.setFromNormalAndCoplanarPoint(f,d).applyMatrix4(h.matrixWorld);let S=h.material,T=S.uniforms.worldCamProjPosition,P=S.uniforms.worldPlanePosition;w.projectPoint(x.position,T.value),P.value.set(0,0,0).applyMatrix4(h.matrixWorld)}}};import*as _ from"three";import{OrthographicCamera as Nr,PlaneGeometry as Or,Mesh as jr}from"three";var Re=class{camera=new Nr(-1,1,1,-1,0,1);geometry=new Or(2,2);constructor(e){this.mesh=new jr(this.geometry,e)}get material(){return this.mesh.material}set material(e){this.mesh.material=e}dispose(){this.mesh.geometry.dispose()}render(e){e.render(this.mesh,this.camera)}};var Lr=J({blur:0,map:null,sdf:null,size:0,resolution:new _.Vector2},`varying vec2 vUv;
   void main() {
     gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
     vUv = uv;
   }`,`uniform sampler2D sdf;
   uniform sampler2D map;
   uniform float blur;
   uniform float size;
   uniform float time;
   uniform vec2 resolution;
   varying vec2 vUv;
   #include <packing>
   void main() {
     vec2 uv = gl_FragCoord.xy / resolution.xy;
     vec4 t = texture2D(map, uv);
     float k = blur;
     float d = texture2D(sdf, vUv).r/size;
     float alpha = 1.0 - smoothstep(0.0, 1.0, clamp(d/k + 1.0, 0.0, 1.0));
     gl_FragColor = vec4(t.rgb, blur == 0.0 ? t.a : t.a * alpha);
     #include <tonemapping_fragment>
     #include <${be>=154?"colorspace_fragment":"encodings_fragment"}>
   }`),Wr=(o,e,t)=>{let r=new _.WebGLRenderTarget(o,e,{minFilter:_.LinearMipmapLinearFilter,magFilter:_.LinearFilter,type:_.FloatType,format:_.RedFormat,generateMipmaps:!0}),i=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter}),n=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter}),l=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter}),s=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter}),g=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter,type:_.FloatType,format:_.RedFormat}),a=new _.WebGLRenderTarget(o,e,{minFilter:_.NearestFilter,magFilter:_.NearestFilter,type:_.FloatType,format:_.RedFormat}),u=new Re(new _.ShaderMaterial({uniforms:{tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        uniform sampler2D tex;
        varying vec2 vUv;
        #include <packing>
        void main() {
          gl_FragColor = pack2HalfToRGBA(vUv * (round(texture2D(tex, vUv).x)));
        }`})),v=new Re(new _.ShaderMaterial({uniforms:{tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        uniform sampler2D tex;
        varying vec2 vUv;
        #include <packing>
        void main() {
          gl_FragColor = pack2HalfToRGBA(vUv * (1.0 - round(texture2D(tex, vUv).x)));
        }`})),c=new Re(new _.ShaderMaterial({uniforms:{tex:{value:null},offset:{value:0},level:{value:0},maxSteps:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D tex;
        uniform float offset;
        uniform float level;
        uniform float maxSteps;
        #include <packing>
        void main() {
          float closestDist = 9999999.9;
          vec2 closestPos = vec2(0.0);
          for (float x = -1.0; x <= 1.0; x += 1.0) {
            for (float y = -1.0; y <= 1.0; y += 1.0) {
              vec2 voffset = vUv;
              voffset += vec2(x, y) * vec2(${1/o}, ${1/e}) * offset;
              vec2 pos = unpackRGBATo2Half(texture2D(tex, voffset));
              float dist = distance(pos.xy, vUv);
              if(pos.x != 0.0 && pos.y != 0.0 && dist < closestDist) {
                closestDist = dist;
                closestPos = pos;
              }
            }
          }
          gl_FragColor = pack2HalfToRGBA(closestPos);
        }`})),m=new Re(new _.ShaderMaterial({uniforms:{tex:{value:null},size:{value:new _.Vector2(o,e)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D tex;
        uniform vec2 size;
        #include <packing>
        void main() {
          gl_FragColor = vec4(distance(size * unpackRGBATo2Half(texture2D(tex, vUv)), size * vUv), 0.0, 0.0, 0.0);
        }`})),y=new Re(new _.ShaderMaterial({uniforms:{inside:{value:a.texture},outside:{value:g.texture},tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D inside;
        uniform sampler2D outside;
        uniform sampler2D tex;
        #include <packing>
        void main() {
          float i = texture2D(inside, vUv).x;
          float o =texture2D(outside, vUv).x;
          if (texture2D(tex, vUv).x == 0.0) {
            gl_FragColor = vec4(o, 0.0, 0.0, 0.0);
          } else {
            gl_FragColor = vec4(-i, 0.0, 0.0, 0.0);
          }
        }`}));return E=>{let h=r;E.minFilter=_.NearestFilter,E.magFilter=_.NearestFilter,u.material.uniforms.tex.value=E,t.setRenderTarget(i),u.render(t);let w=Math.ceil(Math.log(Math.max(o,e))/Math.log(2)),f=i,d=null;for(let p=0;p<w;p++){let x=Math.pow(2,w-p-1);d=f===i?l:i,c.material.uniforms.level.value=p,c.material.uniforms.maxSteps.value=w,c.material.uniforms.offset.value=x,c.material.uniforms.tex.value=f.texture,t.setRenderTarget(d),c.render(t),f=d}t.setRenderTarget(g),m.material.uniforms.tex.value=d.texture,m.render(t),v.material.uniforms.tex.value=E,t.setRenderTarget(n),v.render(t),f=n;for(let p=0;p<w;p++){let x=Math.pow(2,w-p-1);d=f===n?s:n,c.material.uniforms.level.value=p,c.material.uniforms.maxSteps.value=w,c.material.uniforms.offset.value=x,c.material.uniforms.tex.value=f.texture,t.setRenderTarget(d),c.render(t),f=d}return t.setRenderTarget(a),m.material.uniforms.tex.value=d.texture,m.render(t),t.setRenderTarget(h),y.material.uniforms.tex.value=E,y.render(t),t.setRenderTarget(null),h}},Xr=(o,e,t)=>{let r=new _.WebGLRenderTarget(e,e),i=o.material,n=new _.Mesh(o.geometry,new _.MeshBasicMaterial),l=new _.Box3().setFromBufferAttribute(n.geometry.attributes.position),s=new _.OrthographicCamera(l.min.x*(1+2/e),l.max.x*(1+2/e),l.max.y*(1+2/e),l.min.y*(1+2/e),.1,1e3);s.position.set(0,0,1),s.lookAt(0,0,0),t.setRenderTarget(r),t.render(n,s);let a=Wr(e,e,t)(r.texture),u=new Float32Array(e*e);t.readRenderTargetPixels(a,0,0,e,e,u);let v=1/0;for(let c=0;c<u.length;c++)u[c]<v&&(v=u[c]);v=-v,i.size=v,i.sdf=a.texture,t.setRenderTarget(null)};import*as V from"three";var xt=class{constructor({resolution:e=896,segments:t=64,zoom:r=0}={}){this.resolution=e,this.segments=t,this.zoom=r,this.renderTarget=this.createRenderTarget(e);let i=new V.SphereGeometry(1,t,t),n=new V.MeshBasicMaterial({envMap:this.renderTarget.texture});this.sphereMesh=new V.Mesh(i,n),this.orthoCamera=new V.OrthographicCamera,this.cubeCamera=new V.CubeCamera(.1,1e3,this.renderTarget),this.temp={t:new V.Vector3,r:new V.Quaternion,s:new V.Vector3,e:new V.Euler(0,Math.PI,0),sphere:new V.Sphere,normal:new V.Vector3,normalMatrix:new V.Matrix3},this.onResize(100,100)}createRenderTarget(e){let t=new V.WebGLCubeRenderTarget(e,{stencilBuffer:!0,depthBuffer:!0,generateMipmaps:!0,flipY:!0,type:V.HalfFloatType});return t.texture.isRenderTargetTexture=!1,t}updateResolution(e){e!==this.renderTarget.width&&(this.renderTarget.dispose(),this.renderTarget=this.createRenderTarget(e),this.cubeCamera.renderTarget=this.renderTarget,this.sphereMesh.material.envMap=this.renderTarget.texture,this.sphereMesh.material.needsUpdate=!0)}onResize(e,t){let r=e,i=t;this.orthoCamera.position.set(0,0,100),this.orthoCamera.zoom=100,this.orthoCamera.left=r/-2,this.orthoCamera.right=r/2,this.orthoCamera.top=i/2,this.orthoCamera.bottom=i/-2,this.orthoCamera.updateProjectionMatrix();let n=Math.sqrt(r*r+i*i)/100*(.5+this.zoom/2);this.sphereMesh.scale.setScalar(n),this.temp.sphere.radius=n}computeRaycastRayDirection(e,t){let{orthoCamera:r,temp:i,cubeCamera:n}=this,{normal:l,normalMatrix:s,sphere:g}=i;if(e.setFromCamera(t,r),e.ray.intersectSphere(g,l))l.normalize();else return;s.getNormalMatrix(n.matrixWorld),n.getWorldPosition(e.ray.origin),e.ray.direction.set(0,0,1).reflect(l),e.ray.direction.x*=-1,e.ray.direction.applyNormalMatrix(s).multiplyScalar(-1)}render(e,t,r){r.matrixWorld.decompose(this.temp.t,this.temp.r,this.temp.s),this.cubeCamera.position.copy(this.temp.t),this.cubeCamera.quaternion.setFromEuler(this.temp.e).premultiply(this.temp.r),this.cubeCamera.update(e,t),e.render(this.sphereMesh,this.orthoCamera)}};import*as et from"three";var yt=class extends et.MeshPhysicalMaterial{constructor({samples:e=6,transmissionSampler:t=!1,chromaticAberration:r=.05,transmission:i=0,_transmission:n=1,transmissionMap:l=null,roughness:s=0,thickness:g=0,thicknessMap:a=null,attenuationDistance:u=1/0,attenuationColor:v=new et.Color("white"),anisotropicBlur:c=.1,time:m=0,distortion:y=0,distortionScale:E=.5,temporalDistortion:h=0,buffer:w=null}={}){super(),this.uniforms={chromaticAberration:{value:r},transmission:{value:i},_transmission:{value:n},transmissionMap:{value:l},roughness:{value:s},thickness:{value:g},thicknessMap:{value:a},attenuationDistance:{value:u},attenuationColor:{value:v},anisotropicBlur:{value:c},time:{value:m},distortion:{value:y},distortionScale:{value:E},temporalDistortion:{value:h},buffer:{value:w}},this.onBeforeCompile=f=>{f.uniforms={...f.uniforms,...this.uniforms},t?f.defines.USE_SAMPLER="":f.defines.USE_TRANSMISSION="",f.fragmentShader=`
      uniform float chromaticAberration;         
      uniform float anisotropicBlur;      
      uniform float time;
      uniform float distortion;
      uniform float distortionScale;
      uniform float temporalDistortion;
      uniform sampler2D buffer;

      vec3 random3(vec3 c) {
        float j = 4096.0*sin(dot(c,vec3(17.0, 59.4, 15.0)));
        vec3 r;
        r.z = fract(512.0*j);
        j *= .125;
        r.x = fract(512.0*j);
        j *= .125;
        r.y = fract(512.0*j);
        return r-0.5;
      }

      uint hash( uint x ) {
        x += ( x << 10u );
        x ^= ( x >>  6u );
        x += ( x <<  3u );
        x ^= ( x >> 11u );
        x += ( x << 15u );
        return x;
      }

      // Compound versions of the hashing algorithm I whipped together.
      uint hash( uvec2 v ) { return hash( v.x ^ hash(v.y)                         ); }
      uint hash( uvec3 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z)             ); }
      uint hash( uvec4 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z) ^ hash(v.w) ); }

      // Construct a float with half-open range [0:1] using low 23 bits.
      // All zeroes yields 0.0, all ones yields the next smallest representable value below 1.0.
      float floatConstruct( uint m ) {
        const uint ieeeMantissa = 0x007FFFFFu; // binary32 mantissa bitmask
        const uint ieeeOne      = 0x3F800000u; // 1.0 in IEEE binary32
        m &= ieeeMantissa;                     // Keep only mantissa bits (fractional part)
        m |= ieeeOne;                          // Add fractional part to 1.0
        float  f = uintBitsToFloat( m );       // Range [1:2]
        return f - 1.0;                        // Range [0:1]
      }

      // Pseudo-random value in half-open range [0:1].
      float randomBase( float x ) { return floatConstruct(hash(floatBitsToUint(x))); }
      float randomBase( vec2  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec3  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec4  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float rand(float seed) {
        float result = randomBase(vec3(gl_FragCoord.xy, seed));
        return result;
      }

      const float F3 =  0.3333333;
      const float G3 =  0.1666667;

      float snoise(vec3 p) {
        vec3 s = floor(p + dot(p, vec3(F3)));
        vec3 x = p - s + dot(s, vec3(G3));
        vec3 e = step(vec3(0.0), x - x.yzx);
        vec3 i1 = e*(1.0 - e.zxy);
        vec3 i2 = 1.0 - e.zxy*(1.0 - e);
        vec3 x1 = x - i1 + G3;
        vec3 x2 = x - i2 + 2.0*G3;
        vec3 x3 = x - 1.0 + 3.0*G3;
        vec4 w, d;
        w.x = dot(x, x);
        w.y = dot(x1, x1);
        w.z = dot(x2, x2);
        w.w = dot(x3, x3);
        w = max(0.6 - w, 0.0);
        d.x = dot(random3(s), x);
        d.y = dot(random3(s + i1), x1);
        d.z = dot(random3(s + i2), x2);
        d.w = dot(random3(s + 1.0), x3);
        w *= w;
        w *= w;
        d *= w;
        return dot(d, vec4(52.0));
      }

      float snoiseFractal(vec3 m) {
        return 0.5333333* snoise(m)
              +0.2666667* snoise(2.0*m)
              +0.1333333* snoise(4.0*m)
              +0.0666667* snoise(8.0*m);
      }
`+f.fragmentShader,f.fragmentShader=f.fragmentShader.replace("#include <transmission_pars_fragment>",`
        #ifdef USE_TRANSMISSION
          // Transmission code is based on glTF-Sampler-Viewer
          // https://github.com/KhronosGroup/glTF-Sample-Viewer
          uniform float _transmission;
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
          vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
            // Direction of refracted light.
            vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
            // Compute rotation-independant scaling of the model matrix.
            vec3 modelScale;
            modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
            modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
            modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
            // The thickness is specified in local space.
            return normalize( refractionVector ) * thickness * modelScale;
          }
          float applyIorToRoughness( const in float roughness, const in float ior ) {
            // Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and
            // an IOR of 1.5 results in the default amount of microfacet refraction.
            return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
          }
          vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
            float framebufferLod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );            
            #ifdef USE_SAMPLER
              #ifdef texture2DLodEXT
                return texture2DLodEXT(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #else
                return texture2D(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #endif
            #else
              return texture2D(buffer, fragCoord.xy);
            #endif
          }
          vec3 applyVolumeAttenuation( const in vec3 radiance, const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
            if ( isinf( attenuationDistance ) ) {
              // Attenuation distance is +\u221E, i.e. the transmitted color is not attenuated at all.
              return radiance;
            } else {
              // Compute light attenuation using Beer's law.
              vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
              vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance ); // Beer's law
              return transmittance * radiance;
            }
          }
          vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
            const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
            const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
            const in vec3 attenuationColor, const in float attenuationDistance ) {
            vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
            vec3 refractedRayExit = position + transmissionRay;
            // Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
            vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
            vec2 refractionCoords = ndcPos.xy / ndcPos.w;
            refractionCoords += 1.0;
            refractionCoords /= 2.0;
            // Sample framebuffer to get pixel the refracted ray hits.
            vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
            vec3 attenuatedColor = applyVolumeAttenuation( transmittedLight.rgb, length( transmissionRay ), attenuationColor, attenuationDistance );
            // Get the specular component.
            vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
            return vec4( ( 1.0 - F ) * attenuatedColor * diffuseColor, transmittedLight.a );
          }
        #endif
`),f.fragmentShader=f.fragmentShader.replace("#include <transmission_fragment>",`  
        // Improve the refraction to use the world pos
        material.transmission = _transmission;
        material.transmissionAlpha = 1.0;
        material.thickness = thickness;
        material.attenuationDistance = attenuationDistance;
        material.attenuationColor = attenuationColor;
        #ifdef USE_TRANSMISSIONMAP
          material.transmission *= texture2D( transmissionMap, vUv ).r;
        #endif
        #ifdef USE_THICKNESSMAP
          material.thickness *= texture2D( thicknessMap, vUv ).g;
        #endif
        
        vec3 pos = vWorldPosition;
        float runningSeed = 0.0;
        vec3 v = normalize( cameraPosition - pos );
        vec3 n = inverseTransformDirection( normal, viewMatrix );
        vec3 transmission = vec3(0.0);
        float transmissionR, transmissionB, transmissionG;
        float randomCoords = rand(runningSeed++);
        float thickness_smear = thickness * max(pow(roughnessFactor, 0.33), anisotropicBlur);
        vec3 distortionNormal = vec3(0.0);
        vec3 temporalOffset = vec3(time, -time, -time) * temporalDistortion;
        if (distortion > 0.0) {
          distortionNormal = distortion * vec3(snoiseFractal(vec3((pos * distortionScale + temporalOffset))), snoiseFractal(vec3(pos.zxy * distortionScale - temporalOffset)), snoiseFractal(vec3(pos.yxz * distortionScale + temporalOffset)));
        }
        for (float i = 0.0; i < ${e}.0; i ++) {
          vec3 sampleNorm = normalize(n + roughnessFactor * roughnessFactor * 2.0 * normalize(vec3(rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5)) * pow(rand(runningSeed++), 0.33) + distortionNormal);
          transmissionR = getIBLVolumeRefraction(
            sampleNorm, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
            pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness  + thickness_smear * (i + randomCoords) / float(${e}),
            material.attenuationColor, material.attenuationDistance
          ).r;
          transmissionG = getIBLVolumeRefraction(
            sampleNorm, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
            pos, modelMatrix, viewMatrix, projectionMatrix, material.ior  * (1.0 + chromaticAberration * (i + randomCoords) / float(${e})) , material.thickness + thickness_smear * (i + randomCoords) / float(${e}),
            material.attenuationColor, material.attenuationDistance
          ).g;
          transmissionB = getIBLVolumeRefraction(
            sampleNorm, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
            pos, modelMatrix, viewMatrix, projectionMatrix, material.ior * (1.0 + 2.0 * chromaticAberration * (i + randomCoords) / float(${e})), material.thickness + thickness_smear * (i + randomCoords) / float(${e}),
            material.attenuationColor, material.attenuationDistance
          ).b;
          transmission.r += transmissionR;
          transmission.g += transmissionG;
          transmission.b += transmissionB;
        }
        transmission /= ${e}.0;
        totalDiffuse = mix( totalDiffuse, transmission.rgb, material.transmission );
`)},Object.keys(this.uniforms).forEach(f=>Object.defineProperty(this,f,{get:()=>this.uniforms[f].value,set:d=>this.uniforms[f].value=d}))}};import{UniformsUtils as qr,UniformsLib as $r,Vector3 as Yr,Color as Zr,Vector2 as Qr}from"three";var Kr=J({depth:null,opacity:1,attenuation:2.5,anglePower:12,spotPosition:new Yr(0,0,0),lightColor:new Zr("white"),cameraNear:0,cameraFar:1,resolution:new Qr(0,0),transparent:!0,depthWrite:!1},`
  varying vec3 vNormal;
  varying float vViewZ;
  varying float vIntensity;
  uniform vec3 spotPosition;
  uniform float attenuation;

  #include <fog_pars_vertex>
  #include <common>
  #include <logdepthbuf_pars_vertex>
  
  void main() {
  	#include <begin_vertex>
    #include <project_vertex>
    #include <fog_vertex>

    // compute intensity
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1);
    vec4 viewPosition = viewMatrix * worldPosition;
    vViewZ = viewPosition.z;

    vIntensity = 1.0 - saturate(distance(worldPosition.xyz, spotPosition) / attenuation);

    gl_Position = projectionMatrix * viewPosition;

    #include <logdepthbuf_vertex>
  }`,`
  varying vec3 vNormal;
  varying float vViewZ;
  varying float vIntensity;

  uniform vec3 lightColor;
  uniform float anglePower;
  uniform sampler2D depth;
  uniform vec2 resolution;
  uniform float cameraNear;
  uniform float cameraFar;
  uniform float opacity;

  #include <fog_pars_fragment>
  #include <packing>
  #include <logdepthbuf_pars_fragment>

  float readDepth(sampler2D depthSampler, vec2 uv) {
    float fragCoordZ = texture(depthSampler, uv).r;

    // https://github.com/mrdoob/three.js/issues/23072
    #ifdef USE_LOGDEPTHBUF
      float viewZ = 1.0 - exp2(fragCoordZ * log(cameraFar + 1.0) / log(2.0));
    #else
      float viewZ = perspectiveDepthToViewZ(fragCoordZ, cameraNear, cameraFar);
    #endif

    return viewZ;
  }

 void main() {
    #include <logdepthbuf_fragment>

    vec3 normal = vec3(vNormal.x, vNormal.y, abs(vNormal.z));
    float angleIntensity = pow(dot(normal, vec3(0, 0, 1)), anglePower);
    float intensity = vIntensity * angleIntensity;

    // fades when z is close to sampled depth, meaning the cone is intersecting existing geometry
    bool isSoft = resolution[0] > 0.0 && resolution[1] > 0.0;
    if (isSoft) {
      vec2 uv = gl_FragCoord.xy / resolution;
      intensity *= smoothstep(0.0, 1.0, vViewZ - readDepth(depth, uv));
    }

    gl_FragColor = vec4(lightColor, intensity * opacity);

    #include <tonemapping_fragment>
    #include <${be>=154?"colorspace_fragment":"encodings_fragment"}>
    #include <fog_fragment>
  }`,o=>{Object.assign(o.uniforms,qr.merge([$r.fog]))});import{WebGLRenderTarget as ro,LinearFilter as Lt,HalfFloatType as oo,Vector2 as io,Scene as no,Camera as ao,BufferGeometry as so,BufferAttribute as Wt,Mesh as lo}from"three";import{ShaderMaterial as Jr,Uniform as ce,Vector2 as tt,REVISION as eo,NoBlending as to}from"three";var We=class extends Jr{constructor(e=new tt){super({uniforms:{inputBuffer:new ce(null),depthBuffer:new ce(null),resolution:new ce(new tt),texelSize:new ce(new tt),halfTexelSize:new ce(new tt),kernel:new ce(0),scale:new ce(1),cameraNear:new ce(0),cameraFar:new ce(1),minDepthThreshold:new ce(0),maxDepthThreshold:new ce(1),depthScale:new ce(0),depthToBlurRatioBias:new ce(.25)},fragmentShader:`#include <common>
        #include <dithering_pars_fragment>      
        uniform sampler2D inputBuffer;
        uniform sampler2D depthBuffer;
        uniform float cameraNear;
        uniform float cameraFar;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          float depthFactor = 0.0;
          
          #ifdef USE_DEPTH
            vec4 depth = texture2D(depthBuffer, vUv);
            depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
            depthFactor *= depthScale;
            depthFactor = max(0.0, min(1.0, depthFactor + 0.25));
          #endif
          
          vec4 sum = texture2D(inputBuffer, mix(vUv0, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv1, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv2, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv3, vUv, depthFactor));
          gl_FragColor = sum * 0.25 ;

          #include <dithering_fragment>
          #include <tonemapping_fragment>
          #include <${parseInt(eo.replace(/\D+/g,""))>=154?"colorspace_fragment":"encodings_fragment"}>
        }`,vertexShader:`uniform vec2 texelSize;
        uniform vec2 halfTexelSize;
        uniform float kernel;
        uniform float scale;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          vec2 uv = position.xy * 0.5 + 0.5;
          vUv = uv;

          vec2 dUv = (texelSize * vec2(kernel) + halfTexelSize) * scale;
          vUv0 = vec2(uv.x - dUv.x, uv.y + dUv.y);
          vUv1 = vec2(uv.x + dUv.x, uv.y + dUv.y);
          vUv2 = vec2(uv.x + dUv.x, uv.y - dUv.y);
          vUv3 = vec2(uv.x - dUv.x, uv.y - dUv.y);

          gl_Position = vec4(position.xy, 1.0, 1.0);
        }`,blending:to,depthWrite:!1,depthTest:!1}),this.toneMapped=!1,this.setTexelSize(e.x,e.y),this.kernel=new Float32Array([0,1,2,2,3])}setTexelSize(e,t){this.uniforms.texelSize.value.set(e,t),this.uniforms.halfTexelSize.value.set(e,t).multiplyScalar(.5)}setResolution(e){this.uniforms.resolution.value.copy(e)}};var wt=class{renderToScreen=!1;constructor({gl:e,resolution:t,width:r=500,height:i=500,minDepthThreshold:n=0,maxDepthThreshold:l=1,depthScale:s=0,depthToBlurRatioBias:g=.25}){this.renderTargetA=new ro(t,t,{minFilter:Lt,magFilter:Lt,stencilBuffer:!1,depthBuffer:!1,type:oo}),this.renderTargetB=this.renderTargetA.clone(),this.convolutionMaterial=new We,this.convolutionMaterial.setTexelSize(1/r,1/i),this.convolutionMaterial.setResolution(new io(r,i)),this.scene=new no,this.camera=new ao,this.convolutionMaterial.uniforms.minDepthThreshold.value=n,this.convolutionMaterial.uniforms.maxDepthThreshold.value=l,this.convolutionMaterial.uniforms.depthScale.value=s,this.convolutionMaterial.uniforms.depthToBlurRatioBias.value=g,this.convolutionMaterial.defines.USE_DEPTH=s>0;let a=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),u=new Float32Array([0,0,2,0,0,2]),v=new so;v.setAttribute("position",new Wt(a,3)),v.setAttribute("uv",new Wt(u,2)),this.screen=new lo(v,this.convolutionMaterial),this.screen.frustumCulled=!1,this.scene.add(this.screen)}render(e,t,r){let i=this.scene,n=this.camera,l=this.renderTargetA,s=this.renderTargetB,g=this.convolutionMaterial,a=g.uniforms;a.depthBuffer.value=t.depthTexture;let u=g.kernel,v=t,c,m,y;for(m=0,y=u.length-1;m<y;++m)c=(m&1)===0?l:s,a.kernel.value=u[m],a.inputBuffer.value=v.texture,e.setRenderTarget(c),e.render(i,n),v=c;a.kernel.value=u[m],a.inputBuffer.value=v.texture,e.setRenderTarget(this.renderToScreen?null:r),e.render(i,n)}};import{MeshStandardMaterial as co}from"three";var Et=class extends co{_tDepth={value:null};_distortionMap={value:null};_tDiffuse={value:null};_tDiffuseBlur={value:null};_textureMatrix={value:null};_hasBlur={value:!1};_mirror={value:0};_mixBlur={value:0};_blurStrength={value:.5};_minDepthThreshold={value:.9};_maxDepthThreshold={value:1};_depthScale={value:0};_depthToBlurRatioBias={value:.25};_distortion={value:1};_mixContrast={value:1};constructor(e={}){super(),this._tDepth={value:null},this._distortionMap={value:null},this._tDiffuse={value:null},this._tDiffuseBlur={value:null},this._textureMatrix={value:null},this._hasBlur={value:!1},this._mirror={value:0},this._mixBlur={value:0},this._blurStrength={value:.5},this._minDepthThreshold={value:.9},this._maxDepthThreshold={value:1},this._depthScale={value:0},this._depthToBlurRatioBias={value:.25},this._distortion={value:1},this._mixContrast={value:1},this.setValues(e)}onBeforeCompile(e){var t;(t=e.defines)!=null&&t.USE_UV||(e.defines.USE_UV=""),e.uniforms.hasBlur=this._hasBlur,e.uniforms.tDiffuse=this._tDiffuse,e.uniforms.tDepth=this._tDepth,e.uniforms.distortionMap=this._distortionMap,e.uniforms.tDiffuseBlur=this._tDiffuseBlur,e.uniforms.textureMatrix=this._textureMatrix,e.uniforms.mirror=this._mirror,e.uniforms.mixBlur=this._mixBlur,e.uniforms.mixStrength=this._blurStrength,e.uniforms.minDepthThreshold=this._minDepthThreshold,e.uniforms.maxDepthThreshold=this._maxDepthThreshold,e.uniforms.depthScale=this._depthScale,e.uniforms.depthToBlurRatioBias=this._depthToBlurRatioBias,e.uniforms.distortion=this._distortion,e.uniforms.mixContrast=this._mixContrast,e.vertexShader=`
        uniform mat4 textureMatrix;
        varying vec4 my_vUv;
      ${e.vertexShader}`,e.vertexShader=e.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
        my_vUv = textureMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );`),e.fragmentShader=`
        uniform sampler2D tDiffuse;
        uniform sampler2D tDiffuseBlur;
        uniform sampler2D tDepth;
        uniform sampler2D distortionMap;
        uniform float distortion;
        uniform float cameraNear;
			  uniform float cameraFar;
        uniform bool hasBlur;
        uniform float mixBlur;
        uniform float mirror;
        uniform float mixStrength;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float mixContrast;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec4 my_vUv;
        ${e.fragmentShader}`,e.fragmentShader=e.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>

      float distortionFactor = 0.0;
      #ifdef USE_DISTORTION
        distortionFactor = texture2D(distortionMap, vUv).r * distortion;
      #endif

      vec4 new_vUv = my_vUv;
      new_vUv.x += distortionFactor;
      new_vUv.y += distortionFactor;

      vec4 base = texture2DProj(tDiffuse, new_vUv);
      vec4 blur = texture2DProj(tDiffuseBlur, new_vUv);

      vec4 merge = base;

      #ifdef USE_NORMALMAP
        vec2 normal_uv = vec2(0.0);
        vec4 normalColor = texture2D(normalMap, vUv * normalScale);
        vec3 my_normal = normalize( vec3( normalColor.r * 2.0 - 1.0, normalColor.b,  normalColor.g * 2.0 - 1.0 ) );
        vec3 coord = new_vUv.xyz / new_vUv.w;
        normal_uv = coord.xy + coord.z * my_normal.xz * 0.05;
        vec4 base_normal = texture2D(tDiffuse, normal_uv);
        vec4 blur_normal = texture2D(tDiffuseBlur, normal_uv);
        merge = base_normal;
        blur = blur_normal;
      #endif

      float depthFactor = 0.0001;
      float blurFactor = 0.0;

      #ifdef USE_DEPTH
        vec4 depth = texture2DProj(tDepth, new_vUv);
        depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
        depthFactor *= depthScale;
        depthFactor = max(0.0001, min(1.0, depthFactor));

        #ifdef USE_BLUR
          blur = blur * min(1.0, depthFactor + depthToBlurRatioBias);
          merge = merge * min(1.0, depthFactor + 0.5);
        #else
          merge = merge * depthFactor;
        #endif

      #endif

      float reflectorRoughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 reflectorTexelRoughness = texture2D( roughnessMap, vUv );
        reflectorRoughnessFactor *= reflectorTexelRoughness.g;
      #endif

      #ifdef USE_BLUR
        blurFactor = min(1.0, mixBlur * reflectorRoughnessFactor);
        merge = mix(merge, blur, blurFactor);
      #endif

      vec4 newMerge = vec4(0.0, 0.0, 0.0, 1.0);
      newMerge.r = (merge.r - 0.5) * mixContrast + 0.5;
      newMerge.g = (merge.g - 0.5) * mixContrast + 0.5;
      newMerge.b = (merge.b - 0.5) * mixContrast + 0.5;

      diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);
      `)}get tDiffuse(){return this._tDiffuse.value}set tDiffuse(e){this._tDiffuse.value=e}get tDepth(){return this._tDepth.value}set tDepth(e){this._tDepth.value=e}get distortionMap(){return this._distortionMap.value}set distortionMap(e){this._distortionMap.value=e}get tDiffuseBlur(){return this._tDiffuseBlur.value}set tDiffuseBlur(e){this._tDiffuseBlur.value=e}get textureMatrix(){return this._textureMatrix.value}set textureMatrix(e){this._textureMatrix.value=e}get hasBlur(){return this._hasBlur.value}set hasBlur(e){this._hasBlur.value=e}get mirror(){return this._mirror.value}set mirror(e){this._mirror.value=e}get mixBlur(){return this._mixBlur.value}set mixBlur(e){this._mixBlur.value=e}get mixStrength(){return this._blurStrength.value}set mixStrength(e){this._blurStrength.value=e}get minDepthThreshold(){return this._minDepthThreshold.value}set minDepthThreshold(e){this._minDepthThreshold.value=e}get maxDepthThreshold(){return this._maxDepthThreshold.value}set maxDepthThreshold(e){this._maxDepthThreshold.value=e}get depthScale(){return this._depthScale.value}set depthScale(e){this._depthScale.value=e}get depthToBlurRatioBias(){return this._depthToBlurRatioBias.value}set depthToBlurRatioBias(e){this._depthToBlurRatioBias.value=e}get distortion(){return this._distortion.value}set distortion(e){this._distortion.value=e}get mixContrast(){return this._mixContrast.value}set mixContrast(e){this._mixContrast.value=e}};import{MeshPhysicalMaterial as uo}from"three";var Xt=`#define GLSLIFY 1
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}float snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;var Tt=class extends uo{constructor({time:e=0,distort:t=.4,radius:r=1,...i}={}){super(i),this.setValues(i),this._time={value:e},this._distort={value:t},this._radius={value:r}}onBeforeCompile(e){e.uniforms.time=this._time,e.uniforms.radius=this._radius,e.uniforms.distort=this._distort,e.vertexShader=`
      uniform float time;
      uniform float radius;
      uniform float distort;
      ${Xt}
      ${e.vertexShader}
    `,e.vertexShader=e.vertexShader.replace("#include <begin_vertex>",`
        float updateTime = time / 50.0;
        float noise = snoise(vec3(position / 2.0 + updateTime * 5.0));
        vec3 transformed = vec3(position * (noise * pow(distort, 2.0) + radius));
        `)}get time(){return this._time.value}set time(e){this._time.value=e}get distort(){return this._distort.value}set distort(e){this._distort.value=e}get radius(){return this._radius.value}set radius(e){this._radius.value=e}};import{MeshStandardMaterial as fo}from"three";var bt=class extends fo{constructor({time:e=0,factor:t=1,...r}={}){super(r),this.setValues(r),this._time={value:e},this._factor={value:t}}onBeforeCompile(e){e.uniforms.time=this._time,e.uniforms.factor=this._factor,e.vertexShader=`
      uniform float time;
      uniform float factor;
      ${e.vertexShader}
    `,e.vertexShader=e.vertexShader.replace("#include <begin_vertex>",`float theta = sin( time + position.y ) / 2.0 * factor;
        float c = cos( theta );
        float s = sin( theta );
        mat3 m = mat3( c, 0, s, 0, 1, 0, -s, 0, c );
        vec3 transformed = vec3( position ) * m;
        vNormal = vNormal * m;`)}get time(){return this._time.value}set time(e){this._time.value=e}get factor(){return this._factor.value}set factor(e){this._factor.value=e}};export{Rr as Billboard,wt as BlurPass,dr as CLOUD_URL,ct as CameraShake,nr as Caustics,St as CausticsMaterial,At as CausticsProjectionMaterial,st as Cloud,at as Clouds,We as ConvolutionMaterial,xt as Fisheye,Gr as Grid,it as MeshDiscardMaterial,Tt as MeshDistortMaterial,Lr as MeshPortalMaterial,Et as MeshReflectorMaterial,yt as MeshTransmissionMaterial,bt as MeshWobbleMaterial,br as Outlines,nt as ProgressiveLightMap,lr as SoftShadowMaterial,ft as Sparkles,pt as Splat,ht as SplatLoader,Kr as SpotLightMaterial,Er as SpriteAnimator,dt as Stars,gt as Trail,Pt as createCausticsUpdate,Xr as meshPortalMaterialApplySDF,Kt as pcss,J as shaderMaterial,He as useFBO};
