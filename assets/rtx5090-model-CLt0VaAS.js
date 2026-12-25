function e(e,t,n,r){let i=1/Math.tan(e*.5),a=1/(n-r),o=new Float32Array(16);return o[0]=i/t,o[5]=i,o[10]=(r+n)*a,o[11]=-1,o[14]=2*r*n*a,o}function t(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++){let i=t[r*4],a=t[r*4+1],o=t[r*4+2],s=t[r*4+3];n[r*4]=e[0]*i+e[4]*a+e[8]*o+e[12]*s,n[r*4+1]=e[1]*i+e[5]*a+e[9]*o+e[13]*s,n[r*4+2]=e[2]*i+e[6]*a+e[10]*o+e[14]*s,n[r*4+3]=e[3]*i+e[7]*a+e[11]*o+e[15]*s}return n}function n(e,t,n,r,i,a,o){let s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i),d=Math.cos(a),f=Math.sin(a),p=l*d*o,m=(d*c*u-s*f)*o,h=(s*d*u+c*f)*o,g=l*f*o,_=(s*d+c*u*f)*o,v=(s*u*f-d*c)*o,y=-u*o,b=l*c*o,x=s*l*o;return new Float32Array([p,g,y,0,m,_,b,0,h,v,x,0,e,t,n,1])}var r=[-1.68,0,1.68],i=.448,a=.815;function o(e,t,n){let r=Math.hypot(e,t,n)||1;return[e/r,t/r,n/r]}function s(){let e=[],t=(t,n,r,i,a=1)=>{e.push(t[0],t[1],t[2],n[0],n[1],n[2],r[0],r[1],i,a)},n=(e,n,r,i,a,o,s,c,l,u,d=1,f=1,p=1)=>{t(e,i,s,u,d),t(n,a,c,u,f),t(r,o,l,u,p)},r=(e,n,r,i,a,o,s,c,l,u,d=1,f=1,p=1,m=1)=>{t(e,a,o,u,d),t(n,a,s,u,f),t(r,a,c,u,p),t(e,a,o,u,d),t(r,a,c,u,p),t(i,a,l,u,m)};return{verts:e,pushV:t,addTri:n,addQuad:r,addBox:(e,t,n,i,a,o,s)=>{let c=e-i*.5,l=e+i*.5,u=t-a*.5,d=t+a*.5,f=n-o*.5,p=n+o*.5,m=s.mat??0,h=s.ao??1,g=s.topUv??[0,0,1,1];r([c,d,p],[l,d,p],[l,d,f],[c,d,f],[0,1,0],[g[0],g[1]],[g[2],g[1]],[g[2],g[3]],[g[0],g[3]],s.topMat??m,h,h,h,h);let _=s.bottomUv??[0,0,1,1];r([c,u,f],[l,u,f],[l,u,p],[c,u,p],[0,-1,0],[_[0],_[1]],[_[2],_[1]],[_[2],_[3]],[_[0],_[3]],s.bottomMat??m,h*.82,h*.82,h*.82,h*.82);let v=s.frontUv??[0,0,1,1];r([c,u,p],[l,u,p],[l,d,p],[c,d,p],[0,0,1],[v[0],v[1]],[v[2],v[1]],[v[2],v[3]],[v[0],v[3]],s.frontMat??m,h*.86,h*.86,h,h);let y=s.backUv??[0,0,1,1];r([l,u,f],[c,u,f],[c,d,f],[l,d,f],[0,0,-1],[y[0],y[1]],[y[2],y[1]],[y[2],y[3]],[y[0],y[3]],s.backMat??m,h*.88,h*.88,h,h);let b=s.rightUv??[0,0,1,1];r([l,u,p],[l,u,f],[l,d,f],[l,d,p],[1,0,0],[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]],s.rightMat??m,h*.88,h*.88,h,h);let x=s.leftUv??[0,0,1,1];r([c,u,f],[c,u,p],[c,d,p],[c,d,f],[-1,0,0],[x[0],x[1]],[x[2],x[1]],[x[2],x[3]],[x[0],x[3]],s.leftMat??m,h*.88,h*.88,h,h)},addCylinderY:(e,n,r,i,a,o,s,c,l=1,u)=>{let d=c??s,f=u?u[0]:0,p=u?u[1]:0,m=u?u[2]:1,h=u?u[3]:1,g=(f+m)*.5,_=(p+h)*.5,v=(m-f)*.5,y=(h-p)*.5;for(let c=0;c<o;c++){let u=c/o*Math.PI*2,f=(c+1)/o*Math.PI*2,p=Math.cos(u),m=Math.sin(u),h=Math.cos(f),b=Math.sin(f),x=e+p*a,S=i+m*a,C=e+h*a,w=i+b*a;t([e,r,i],[0,1,0],[g,_],d,l),t([C,r,w],[0,1,0],[g+h*v,_-b*y],d,l),t([x,r,S],[0,1,0],[g+p*v,_-m*y],d,l),t([x,n,S],[p,0,m],[0,0],s,l*.82),t([C,n,w],[h,0,b],[1,0],s,l*.82),t([C,r,w],[h,0,b],[1,1],s,l),t([x,n,S],[p,0,m],[0,0],s,l*.82),t([C,r,w],[h,0,b],[1,1],s,l),t([x,r,S],[p,0,m],[0,1],s,l)}},addRingY:(e,n,r,i,a,o,s,c,l=1,u=.25)=>{let d=Math.sqrt(Math.max(.01,1-u*u));for(let f=0;f<s;f++){let p=f/s*Math.PI*2,m=(f+1)/s*Math.PI*2,h=Math.cos(p),g=Math.sin(p),_=Math.cos(m),v=Math.sin(m),y=e+h*o,b=i+g*o,x=e+_*o,S=i+v*o,C=e+h*a,w=i+g*a,T=e+_*a,E=i+v*a,D=[h*u,d,g*u],O=[_*u,d,v*u];t([C,r,w],D,[0,0],c,l),t([y,r,b],D,[1,0],c,l),t([x,r,S],O,[1,1],c,l),t([C,r,w],D,[0,0],c,l),t([x,r,S],O,[1,1],c,l),t([T,r,E],O,[0,1],c,l),t([y,n,b],[h,0,g],[0,0],c,l*.78),t([x,n,S],[_,0,v],[1,0],c,l*.78),t([x,r,S],[_,0,v],[1,1],c,l),t([y,n,b],[h,0,g],[0,0],c,l*.78),t([x,r,S],[_,0,v],[1,1],c,l),t([y,r,b],[h,0,g],[0,1],c,l),t([T,n,E],[-_,0,-v],[0,0],c,l*.42),t([C,n,w],[-h,0,-g],[1,0],c,l*.42),t([C,r,w],[-h,0,-g],[1,1],c,l*.88),t([T,n,E],[-_,0,-v],[0,0],c,l*.42),t([C,r,w],[-h,0,-g],[1,1],c,l*.88),t([T,r,E],[-_,0,-v],[0,1],c,l*.88)}},addBevelStripX:(e,t,n,i,a,o,s)=>{let c=Math.hypot(a,o)||1,l=a/c,u=o/c,d=[e,n,i+o],f=[t,n,i+o],p=[t,n+a,i],m=[e,n+a,i];o>0?r(d,f,p,m,[0,l,u],[0,0],[1,0],[1,1],[0,1],s):r(m,p,f,d,[0,l,u],[0,0],[1,0],[1,1],[0,1],s)},addBeveledPolygonY:(e,n,i,a,s,c,l,u,d=1)=>{let f=e.length;if(f<3)return;let p=0,m=0;for(let t of e)p+=t[0],m+=t[1];p/=f,m/=f;let h=0;for(let t=0;t<f;t++){let n=e[t],r=e[(t+1)%f];h+=n[0]*r[1]-r[0]*n[1]}let g=h>0?[...e].reverse():e,_=i-s,v=g.map(([e,t])=>{let n=e-p,r=t-m,i=Math.hypot(n,r)||1,o=Math.min(a,i*.45);return[e-n/i*o,t-r/i*o]}),y=u??c;for(let e=0;e<f;e++){let n=v[e],r=v[(e+1)%f];t([p,i,m],[0,1,0],[.5,.5],c,d),t([n[0],i,n[1]],[0,1,0],[0,0],c,d),t([r[0],i,r[1]],[0,1,0],[1,1],c,d)}for(let e=0;e<f;e++){let t=g[e],c=g[(e+1)%f],u=v[e],p=v[(e+1)%f],m=c[0]-t[0],h=c[1]-t[1],b=Math.hypot(m,h)||1,x=-h/b,S=m/b;r([t[0],n,t[1]],[c[0],n,c[1]],[c[0],_,c[1]],[t[0],_,t[1]],[x,0,S],[0,0],[1,0],[1,1],[0,1],l,d*.78,d*.78,d*.96,d*.96);let C=o(x*s,a,S*s);r([t[0],_,t[1]],[c[0],_,c[1]],[p[0],i,p[1]],[u[0],i,u[1]],C,[0,0],[1,0],[1,1],[0,1],y,d*.95,d*.95,d,d)}},addRotatedBoxY:(e,t,n,i,a,s,c,l,u,d=1)=>{let f=Math.cos(c),p=Math.sin(c),m=f,h=p,g=-p,_=f,v=i*.5,y=s*.5,b=a*.5,x=t-b,S=t+b,C=(t,r,i)=>[e+m*t+g*r,i,n+h*t+_*r],w=u??l;r(C(-v,y,S),C(v,y,S),C(v,-y,S),C(-v,-y,S),[0,1,0],[0,1],[1,1],[1,0],[0,0],w,d,d,d,d),r(C(-v,y,x),C(v,y,x),C(v,y,S),C(-v,y,S),o(g,.25,_),[0,0],[1,0],[1,1],[0,1],l,d*.82,d*.82,d,d),r(C(v,-y,x),C(-v,-y,x),C(-v,-y,S),C(v,-y,S),o(-g,.25,-_),[0,0],[1,0],[1,1],[0,1],l,d*.82,d*.82,d,d),r(C(v,y,x),C(v,-y,x),C(v,-y,S),C(v,y,S),o(m,.25,h),[0,0],[1,0],[1,1],[0,1],l,d*.82,d*.82,d,d),r(C(-v,-y,x),C(-v,y,x),C(-v,y,S),C(-v,-y,S),o(-m,.25,-h),[0,0],[1,0],[1,1],[0,1],l,d*.82,d*.82,d,d)}}}function c(e){let t=s();e?.(`substrate`,t.verts.length/10),t.addBox(0,.02,0,1.94,.08,1.4,{mat:0,topMat:3,topUv:[.01,.01,.365,.365]}),t.addBox(0,.048,.71,1.98,.048,.045,{mat:1}),t.addBox(0,.048,-.71,1.98,.048,.045,{mat:1}),t.addBox(-.98,.048,0,.045,.048,1.44,{mat:1}),t.addBox(.98,.048,0,.045,.048,1.44,{mat:1}),e?.(`screws`,t.verts.length/10);for(let[e,n]of[[-.86,-.59],[.86,-.59],[-.86,.59],[.86,.59]])t.addCylinderY(e,.05,.086,n,.072,16,1,1,.9),t.addCylinderY(e,.086,.116,n,.054,6,1,22);[{x:-.66,z:-.45,mat:6,w:.24,d:.22},{x:-.66,z:-.15,mat:5,w:.24,d:.22},{x:-.66,z:.15,mat:5,w:.24,d:.22},{x:-.66,z:.45,mat:7,w:.24,d:.22},{x:.66,z:-.45,mat:6,w:.24,d:.22},{x:.66,z:-.15,mat:5,w:.24,d:.22},{x:.66,z:.15,mat:5,w:.24,d:.22},{x:.66,z:.45,mat:7,w:.24,d:.22},{x:-.22,z:-.52,mat:6,w:.28,d:.19},{x:.22,z:-.52,mat:7,w:.28,d:.19},{x:-.22,z:.52,mat:7,w:.28,d:.19},{x:.22,z:.52,mat:6,w:.28,d:.19}].forEach((n,r)=>{e?.(`memory-${r%6}`,t.verts.length/10),t.addBox(n.x,.064,n.z,n.w+.018,.016,n.d+.018,{mat:8,ao:.65}),t.addBox(n.x,.1,n.z,n.w,.056,n.d,{mat:10,topMat:n.mat,topUv:[.382,.506,.68,.744]})}),e?.(`die`,t.verts.length/10),t.addBox(0,.068,.395,.87,.036,.042,{mat:1,ao:.84}),t.addBox(0,.068,-.395,.87,.036,.042,{mat:1,ao:.84}),t.addBox(-.415,.068,0,.042,.036,.75,{mat:1,ao:.84}),t.addBox(.415,.068,0,.042,.036,.75,{mat:1,ao:.84}),t.addBox(0,.072,0,.785,.028,.745,{mat:10,ao:.6}),t.addBox(0,.114,0,.735,.056,.695,{mat:0,topMat:4,topUv:[.008,.382,.368,.992]}),e?.(`substrate`,t.verts.length/10);let n=(e,n)=>{t.addBox(e,.07,n,.032,.02,.022,{mat:34}),t.addBox(e-.018,.07,n,.008,.021,.023,{mat:1}),t.addBox(e+.018,.07,n,.008,.021,.023,{mat:1})},r=(e,n)=>{t.addBox(e,.07,n,.022,.02,.032,{mat:34}),t.addBox(e,.07,n-.018,.023,.021,.008,{mat:1}),t.addBox(e,.07,n+.018,.023,.021,.008,{mat:1})};for(let e=0;e<10;e++){let t=-.34+e*.075;n(t,-.345),n(t,.345)}for(let e=0;e<8;e++){let t=-.28+e*.08;r(-.465,t),r(.465,t)}for(let e=0;e<8;e++){let t=-.42+e*.12;r(-.87,t),r(.87,t)}return t.addBox(0,-.028,0,1.66,.016,1.14,{mat:8}),new Float32Array(t.verts)}function l(e){let t=s();e?.(`pcb`,t.verts.length/10),t.addBox(-.68,-.15,.02,3.52,.14,1.88,{mat:10,topMat:10}),t.addBox(-.32,-.078,0,2.28,.008,1.66,{mat:10,topMat:3,topUv:[.01,.01,.365,.365]}),t.addBox(1.76,-.15,-.88,1.4,.12,.14,{mat:19}),t.addBox(1.76,-.15,.9,1.4,.12,.14,{mat:19}),t.addBox(2.41,-.15,.01,.12,.12,1.88,{mat:19});let n=-.32;t.addBox(n,-.058,.765,2.22,.046,.068,{mat:1,ao:.78}),t.addBox(n,-.058,-.765,2.22,.046,.068,{mat:1,ao:.78}),t.addBox(-1.395,-.058,0,.068,.046,1.6,{mat:1,ao:.78}),t.addBox(.7549999999999999,-.058,0,.068,.046,1.6,{mat:1,ao:.78}),t.addBox(n,-.072,.72,2.08,.014,.016,{mat:8}),t.addBox(n,-.072,-.72,2.08,.014,.016,{mat:8}),t.addBox(-1.345,-.072,0,.016,.014,1.46,{mat:8}),t.addBox(.7049999999999998,-.072,0,.016,.014,1.46,{mat:8});for(let e=0;e<8;e++){let n=-.7+e*.2;t.addBox(-1.56,-.055,n,.09,.032,.11,{mat:10}),t.addBox(-1.76,-.02,n,.16,.11,.15,{mat:2,topMat:19}),t.addCylinderY(-2.01,-.075,.038,n,.068,18,19,1,.92),t.addBox(.8599999999999999,-.055,n,.09,.032,.11,{mat:10}),t.addBox(1.0599999999999998,-.02,n,.16,.11,.15,{mat:2,topMat:19}),t.addCylinderY(1.3,-.075,.038,n,.068,18,19,1,.92)}t.addBox(-2.05,-.05,-.86,.16,.05,.09,{mat:1}),t.addBox(-2.07,-.02,-.86,.05,.04,.05,{mat:10}),t.addBox(.92,-.04,.84,.22,.07,.09,{mat:10});for(let e=0;e<4;e++)t.addBox(.85+e*.045,-.01,.84,.014,.05,.014,{mat:8});t.addBox(.16,-.01,-.84,.44,.15,.24,{mat:10,topMat:2});for(let e=0;e<6;e++)t.addBox(-.01+e*.066,.015,-.962,.028,.028,.025,{mat:8}),t.addBox(-.01+e*.066,-.035,-.962,.028,.028,.025,{mat:8});let r=-.155;t.addBox(-1.74,r,1.045,.24,.044,.17,{mat:10});for(let e=0;e<4;e++)t.addBox(-1.82+e*.054,r,1.072,.032,.056,.115,{mat:8});t.addBox(-.96,r,1.045,1.18,.044,.17,{mat:10});for(let e=0;e<19;e++)t.addBox(-1.5+e*.06,r,1.072,.035,.056,.115,{mat:8});t.addBox(-.27,r,1.02,.18,.048,.11,{mat:10}),t.addBox(-.2,r,1.08,.09,.048,.06,{mat:10}),e?.(`backplate`,t.verts.length/10),t.addBox(-.74,-.235,0,3.52,.044,1.98,{mat:19,bottomMat:32,bottomUv:[.382,.008,.992,.242]}),t.addBox(1.78,-.235,-.84,1.56,.044,.3,{mat:19}),t.addBox(1.78,-.235,.84,1.56,.044,.3,{mat:19}),t.addBox(2.44,-.235,0,.24,.044,1.42,{mat:19});for(let e=0;e<4;e++)t.addRotatedBoxY(1.28+e*.29,-.235,0,1.24,.03,.046,.72,19,19,.9);t.addBox(-.32,-.266,0,.96,.02,.96,{mat:1});for(let[e,n]of[[-.72,-.4],[.08,-.4],[-.72,.4],[.08,.4]])t.addCylinderY(e,-.294,-.26,n,.046,6,1,22);e?.(`bracket`,t.verts.length/10),t.addBox(-2.608,.11,0,.044,.72,1.98,{mat:19,leftMat:15,leftUv:[.02,.02,.48,.48]});for(let e of[-.6,-.2,.2,.6])t.addBox(-2.638,-.06,e,.024,.11,.27,{mat:19,leftMat:10}),t.addBox(-2.646,-.118,e,.024,.015,.285,{mat:19}),t.addBox(-2.646,-.002,e,.024,.015,.285,{mat:19}),t.addBox(-2.646,-.06,e-.138,.024,.11,.015,{mat:19}),t.addBox(-2.646,-.06,e+.138,.024,.11,.015,{mat:19});return t.addBox(-2.695,.11,-.96,.18,.64,.044,{mat:19}),t.addBox(-2.608,.04,1.11,.042,.2,.26,{mat:19}),t.addBox(-2.608,.26,1.09,.042,.15,.22,{mat:19}),new Float32Array(t.verts)}function u(e,t,n,r,i,a=.044){for(let o=0;o<12;o++){let s=o/12*Math.PI*2,c=(o+1)/12*Math.PI*2,l=[0,Math.cos(s),Math.sin(s)],u=[0,Math.cos(c),Math.sin(c)],d=[t,r+l[1]*a,i+l[2]*a],f=[t,r+u[1]*a,i+u[2]*a],p=[n,d[1],d[2]],m=[n,f[1],f[2]];e.pushV(d,l,[0,0],21,.92),e.pushV(f,u,[0,1],21,.92),e.pushV(m,u,[1,1],21,.92),e.pushV(d,l,[0,0],21,.92),e.pushV(m,u,[1,1],21,.92),e.pushV(p,l,[1,0],21,.92)}}function d(e,t,n){let i=[{cx:r[0],xMin:-2.565,xMax:-.84,zMin:-.995,zMax:.995},{cx:r[1],xMin:-.84,xMax:.84,zMin:-.995,zMax:.995},{cx:r[2],xMin:.84,xMax:2.565,zMin:-.995,zMax:.995}],o=(e,t,n,r,i,a)=>{let o=Math.cos(t),s=Math.sin(t),c=1/0,l=1/0;o>1e-6?c=(r-e)/o:o<-1e-6&&(c=(n-e)/o),s>1e-6?l=a/s:s<-1e-6&&(l=i/s);let u=Math.min(c,l);return[e+o*u,s*u]};for(let r of i)for(let i=0;i<64;i++){let s=i/64*Math.PI*2,c=(i+1)/64*Math.PI*2,l=Math.cos(s),u=Math.sin(s),d=Math.cos(c),f=Math.sin(c),p=r.cx+l*a,m=u*a,h=r.cx+d*a,g=f*a,[_,v]=o(r.cx,s,r.xMin,r.xMax,r.zMin,r.zMax),[y,b]=o(r.cx,c,r.xMin,r.xMax,r.zMin,r.zMax);e.addQuad([p,n,m],[_,n,v],[y,n,b],[h,n,g],[0,1,0],[(p+2.5)/5,(m+1.05)/2.1],[(_+2.5)/5,(v+1.05)/2.1],[(y+2.5)/5,(b+1.05)/2.1],[(h+2.5)/5,(g+1.05)/2.1],24,.86,1,1,.86),e.pushV([h,t,g],[-d,0,-f],[0,0],10,.35),e.pushV([p,t,m],[-l,0,-u],[1,0],10,.35),e.pushV([p,n,m],[-l,0,-u],[1,1],10,.82),e.pushV([h,t,g],[-d,0,-f],[0,0],10,.35),e.pushV([p,n,m],[-l,0,-u],[1,1],10,.82),e.pushV([h,n,g],[-d,0,-f],[0,1],10,.82)}}function f(e){let t=s();e?.(`core`,t.verts.length/10),t.addBox(-.32,.04,0,1.72,.14,1.32,{mat:21,ao:.72}),t.addBox(0,.25,0,4.92,.04,1.72,{mat:2,topMat:35,ao:.42});for(let[e,n]of[[.28,-.56],[.28,-.2],[.28,.2],[.28,.56],[.08,-.4],[.08,.4]])u(t,-2.44,2.46,e,n,.042);for(let n=0;n<120;n++){let r=Math.floor(n/20);e?.(`fins-${r}`,t.verts.length/10);let i=-2.48+n/119*4.96,a=i>-1.25&&i<.65?.06:.02,o=.372-a;t.addBox(i,a+o*.5,0,.018,o,1.84,{mat:33,topMat:33,ao:.85})}e?.(`hood`,t.verts.length/10),d(t,.32,.46);for(let e of r)t.addRingY(e,.455,.488,0,a,.855,64,26,.96,.28),t.addRingY(e,.478,.494,0,.8069999999999999,.829,64,26,.98,.34);t.addBeveledPolygonY([[-2.58,-1.01],[-.98,-1.01],[-1.32,-.78],[-2.26,-.62],[-2.58,-.32]],.442,.514,.048,.028,25,19,25,1),t.addBeveledPolygonY([[-2.58,.32],[-2.26,.64],[-1.36,.82],[-1.24,1.01],[-2.58,1.01]],.442,.514,.048,.028,25,19,25,1),t.addBeveledPolygonY([[1.24,-1.01],[2.58,-1.01],[2.58,-.3],[2.26,-.64],[1.36,-.82]],.442,.516,.052,.03,25,19,25,1),t.addBeveledPolygonY([[.98,1.01],[2.58,1.01],[2.58,.32],[2.26,.62],[1.32,.78]],.442,.514,.048,.028,25,19,25,1),t.addBeveledPolygonY([[-1.14,-1.002],[-.9,-1.008],[1.18,-1.008],[1.32,-1.002],[.94,-.85],[-.68,-.85]],.442,.506,.036,.02,26,10,26,1),t.addBeveledPolygonY([[-1.32,1.002],[-1.18,1.008],[.9,1.008],[1.14,1.002],[.68,.85],[-.94,.85]],.442,.506,.036,.02,26,10,26,1),t.addBeveledPolygonY([[-1.14,-.96],[-.52,-.84],[-.84,-.64],[-1.2,-.78]],.442,.5,.026,.018,26,10,19,.96),t.addBeveledPolygonY([[.52,.84],[1.14,.96],[1.2,.78],[.84,.64]],.442,.5,.026,.018,26,10,19,.96);let n=-.68,i=-Math.sin(n),c=Math.cos(n);for(let e of[{cx:.83,cz:-.73,sign:1},{cx:-.83,cz:.73,sign:-1}]){t.addRotatedBoxY(e.cx,.472,e.cz,.58,.034,.33,n,10,26,.85);for(let r of[{k:-1,len:.44},{k:0,len:.52},{k:1,len:.42}]){let a=e.cx+i*r.k*.102,o=e.cz+c*r.k*.102;t.addRotatedBoxY(a,.494,o,r.len+.022,.018,.064,n,10,10,.9),t.addRotatedBoxY(a,.504,o,r.len,.02,.048,n,27,27,1)}}t.addBox(-1.38,.28,-1.018,2.38,.28,.044,{mat:26}),t.addBox(1.5,.28,-1.018,2.12,.28,.044,{mat:25});let l=o(0,.88,-.47);t.addBox(-1.14,.514,-.95,1.8,.016,.2,{mat:26}),t.addQuad([-2.04,.538,-.85],[-.24,.538,-.85],[-.24,.52,-1.046],[-2.04,.52,-1.046],l,[.384,.758],[.66,.758],[.66,.992],[.384,.992],31,1,1,1,1),t.addBox(1.5,.514,-.95,1.8,.016,.2,{mat:25}),t.addQuad([.6,.538,-.85],[2.4,.538,-.85],[2.4,.52,-1.046],[.6,.52,-1.046],l,[.71,.758],[.992,.758],[.992,.992],[.71,.992],31,1,1,1,1),t.addBox(.18,.39,-1.01,.7,.14,.056,{mat:10,ao:.55}),t.addBox(-1.92,.29,1.018,1.3,.24,.042,{mat:25}),t.addBox(0,.29,1.018,2.54,.24,.042,{mat:26}),t.addBox(1.92,.29,1.018,1.3,.24,.042,{mat:25}),t.addBevelStripX(-2.57,-1.27,.41,1.018,.032,.02,25),t.addBevelStripX(-1.27,1.27,.41,1.018,.032,.02,26),t.addBevelStripX(1.27,2.57,.41,1.018,.032,.02,25),t.addBox(0,.08,.99,5.06,.14,.046,{mat:10}),e?.(`exhaust`,t.verts.length/10),t.addBox(2.575,.18,0,.062,.54,2.02,{mat:25,rightMat:25}),t.addQuad([2.605,.46,1.01],[2.605,.46,-1.01],[2.565,.514,-1.01],[2.565,.514,1.01],o(.68,.73,0),[0,0],[1,0],[1,1],[0,1],25,1,1,1,1),t.addBox(2.61,.19,0,.02,.38,.38,{mat:10}),t.addQuad([2.622,.37,.18],[2.622,.01,.18],[2.622,.01,-.18],[2.622,.37,-.18],[1,0,0],[.695,.508],[.992,.508],[.992,.742],[.695,.742],28,1,1,1,1),t.addBox(2.61,-.15,0,.028,.18,1.66,{mat:10});for(let e of[-.52,0,.52])t.addBox(2.628,-.15,e,.01,.06,.06,{mat:19}),t.addBox(2.634,-.15,e,.008,.032,.032,{mat:10});return new Float32Array(t.verts)}function p(e){let t=s(),n=e?29:30,r=e?[.384,.258,.68,.492]:[.695,.258,.992,.492];t.addCylinderY(0,-.055,.032,0,.232,36,10,n,1,r),t.addRingY(0,.018,.035,0,.216,.236,36,e?1:19,1,.28),t.addRingY(0,-.036,.022,0,.772,.798,60,18,.94,.22);let i=[.226,.312,.408,.506,.604,.696,.778],a=[0,.09,.21,.34,.48,.62,.76],c=[.54,.59,.62,.6,.56,.5,.44],l=[.022,.026,.029,.029,.026,.022,.018],u=[.006,.01,.013,.013,.01,.007,.004],d=[-.036,-.039,-.041,-.04,-.036,-.032,-.028],f=(e,t,n)=>[Math.cos(t)*e,n,Math.sin(t)*e],p=(e,t,n=1)=>{let r=-Math.sin(e),i=Math.cos(e);return o(n*r*t,n*.9,n*i*t)};for(let e=0;e<7;e++){let n=e/7*Math.PI*2;for(let e=0;e<i.length-1;e++){let r=i[e],o=i[e+1],s=n+a[e],m=n+a[e+1],h=c[e],g=c[e+1],_=e/(i.length-1),v=(e+1)/(i.length-1),y=.64+_*.34,b=.64+v*.34,x=f(r,s-h*.5,l[e]),S=f(r,s,u[e]),C=f(r,s+h*.5,d[e]),w=f(o,m-g*.5,l[e+1]),T=f(o,m,u[e+1]),E=f(o,m+g*.5,d[e+1]),D=p(s,.24,1),O=p(s,.38,1),k=p(s,.52,1),A=p(m,.24,1),j=p(m,.38,1),M=p(m,.52,1),N=p(s,.24,-1),P=p(s,.38,-1),F=p(s,.52,-1),I=p(m,.24,-1),L=p(m,.38,-1),R=p(m,.52,-1);t.addTri(S,T,w,O,j,A,[_,.5],[v,.5],[v,1],18,y,b,b),t.addTri(S,w,x,O,A,D,[_,.5],[v,1],[_,1],18,y,b,y),t.addTri(C,E,T,k,M,j,[_,0],[v,0],[v,.5],18,y*.85,b*.88,b),t.addTri(C,T,S,k,j,O,[_,0],[v,.5],[_,.5],18,y*.85,b,y);let z=[x[0],x[1]-.012,x[2]],B=[w[0],w[1]-.012,w[2]],V=[S[0],S[1]-.012,S[2]],H=[T[0],T[1]-.012,T[2]],U=[C[0],C[1]-.01,C[2]],W=[E[0],E[1]-.01,E[2]],G=p(s,.45,1),K=p(m,.45,1),q=p(s,.55,1),J=p(m,.55,1);t.addTri(z,B,w,G,K,K,[_,.8],[v,.8],[v,1],18,.78,.88,.96),t.addTri(z,w,x,G,K,G,[_,.8],[v,1],[_,1],18,.78,.96,.88),t.addTri(W,U,C,J,q,q,[v,0],[_,0],[_,.2],18,.6,.55,.68),t.addTri(W,C,E,J,q,J,[v,0],[_,.2],[v,.2],18,.6,.68,.72),t.addTri(z,B,H,N,I,L,[_,1],[v,1],[v,.5],18,.52,.62,.62),t.addTri(z,H,V,N,L,P,[_,1],[v,.5],[_,.5],18,.52,.62,.52),t.addTri(V,H,W,P,L,R,[_,.5],[v,.5],[v,0],18,.52,.62,.62),t.addTri(V,W,U,P,R,F,[_,.5],[v,0],[_,0],18,.52,.62,.52)}}return new Float32Array(t.verts)}function m(e,t,n,r,i,a){e.save(),e.translate(t,n);let o=r/100;e.scale(o,o),e.fillStyle=i,e.strokeStyle=i,e.lineCap=`round`,e.lineJoin=`round`,e.beginPath(),e.moveTo(8,-68),e.bezierCurveTo(-24,-66,-42,-46,-34,-22),e.bezierCurveTo(-26,-2,-4,4,14,16),e.bezierCurveTo(36,30,34,58,4,68),e.bezierCurveTo(-26,76,-54,54,-52,24),e.bezierCurveTo(-50,10,-40,2,-28,6),e.bezierCurveTo(-34,18,-32,38,-14,46),e.bezierCurveTo(6,54,16,38,4,28),e.bezierCurveTo(-18,12,-52,2,-54,-28),e.bezierCurveTo(-56,-62,-22,-82,16,-78),e.lineTo(36,-86),e.lineTo(24,-68),e.lineTo(48,-60),e.lineTo(32,-46),e.lineTo(44,-36),e.lineTo(14,-40),e.bezierCurveTo(4,-42,-8,-46,-6,-56),e.bezierCurveTo(-4,-62,4,-66,8,-68),e.closePath(),e.fill(),e.beginPath(),e.moveTo(10,-28),e.lineTo(66,-48),e.lineTo(44,-22),e.lineTo(74,-20),e.lineTo(46,-2),e.lineTo(66,8),e.lineTo(24,6),e.closePath(),e.fill(),e.beginPath(),e.moveTo(-48,30),e.lineTo(-74,44),e.lineTo(-54,16),e.closePath(),e.fill(),a&&(e.fillStyle=a,e.beginPath(),e.arc(16,-58,5.5,0,Math.PI*2),e.fill()),e.restore()}function h(){let e=document.createElement(`canvas`);e.width=2048,e.height=2048;let t=e.getContext(`2d`);t.fillStyle=`#07090f`,t.fillRect(0,0,2048,2048),t.save(),t.beginPath(),t.rect(0,0,768,1280),t.clip();let n=t.createLinearGradient(0,0,768,1280);n.addColorStop(0,`#101624`),n.addColorStop(.28,`#070b14`),n.addColorStop(.54,`#04060c`),n.addColorStop(.8,`#0b1220`),n.addColorStop(1,`#162034`),t.fillStyle=n,t.fillRect(0,0,768,1280),t.strokeStyle=`rgba(130, 160, 210, 0.10)`,t.lineWidth=1.5;for(let e=24;e<744;e+=24)t.beginPath(),t.moveTo(e,24),t.lineTo(e,1256),t.stroke();for(let e=24;e<1256;e+=24)t.beginPath(),t.moveTo(24,e),t.lineTo(744,e),t.stroke();t.fillStyle=`rgba(95, 130, 195, 0.065)`;for(let e=0;e<6;e++)for(let n=0;n<4;n++)t.fillRect(48+n*174,72+e*190,142,152);t.strokeStyle=`rgba(195, 212, 238, 0.28)`,t.lineWidth=3,t.strokeRect(18,18,732,1244),t.textAlign=`center`,t.textBaseline=`middle`,t.fillStyle=`rgba(218, 226, 238, 0.72)`,t.font=`700 32px 'Orbitron', 'Inter', sans-serif`,t.fillText(`NVIDIA`,384,488),t.fillStyle=`rgba(232, 238, 248, 0.84)`,t.font=`800 54px 'Inter', Arial, sans-serif`,t.fillText(`GB202-300-A1`,384,578),t.fillStyle=`rgba(188, 202, 224, 0.68)`,t.font=`700 34px ui-monospace, SFMono-Regular, monospace`,t.fillText(`RTX 5090 · 750mm²`,384,658),t.fillStyle=`rgba(176, 190, 214, 0.56)`,t.font=`600 24px ui-monospace, monospace`,t.fillText(`TSMC 4NP · TAIWAN · 2504A1`,384,736),t.fillStyle=`rgba(210, 222, 240, 0.58)`;for(let e=0;e<7;e++)for(let n=0;n<7;n++)(e===0||n===0||(e*7+n*3)%2==0)&&t.fillRect(62+n*11,1096+e*11,9,9);t.restore(),t.save(),t.beginPath(),t.rect(0,1280,768,768),t.clip(),t.fillStyle=`#081310`,t.fillRect(0,1280,768,768),t.strokeStyle=`rgba(38, 108, 86, 0.14)`,t.lineWidth=1.5;for(let e=0;e<768;e+=16)t.beginPath(),t.moveTo(e,1280),t.lineTo(e,2048),t.moveTo(0,1280+e),t.lineTo(768,1280+e),t.stroke();t.strokeStyle=`rgba(176, 146, 86, 0.34)`,t.lineWidth=2;for(let e of[1420,1664,1908])for(let n=-36;n<=36;n+=10)t.beginPath(),t.moveTo(36,e+n),t.lineTo(732,e+n),t.stroke();for(let e=-130;e<=130;e+=22)t.beginPath(),t.moveTo(384+e,1300),t.lineTo(384+e,2028),t.stroke();t.fillStyle=`#c9a458`;for(let e=0;e<16;e++)t.beginPath(),t.arc(44+e*45,1310,4.2,0,Math.PI*2),t.arc(44+e*45,2018,4.2,0,Math.PI*2),t.fill();t.restore(),t.save(),t.beginPath(),t.rect(768,0,1280,512),t.clip();let r=t.createLinearGradient(768,0,1400,512);r.addColorStop(0,`#0b0d13`),r.addColorStop(.5,`#06070a`),r.addColorStop(1,`#0d1017`),t.fillStyle=r,t.fillRect(768,0,640,512),t.fillStyle=`rgba(180, 210, 255, 0.45)`,t.fillRect(790,446,580,10),t.save(),t.translate(1088,252),t.scale(.24,1.15),t.shadowColor=`rgba(220, 235, 255, 0.65)`,t.shadowBlur=16,m(t,-420,0,125,`#f2f6ff`,`#48b8ff`),t.fillStyle=`#ffffff`,t.font=`italic 900 220px 'Orbitron', Arial, sans-serif`,t.textAlign=`left`,t.textBaseline=`middle`,t.fillText(`MSI`,-210,10),t.restore();let i=t.createLinearGradient(1408,0,2048,512);i.addColorStop(0,`#12151b`),i.addColorStop(.5,`#191d25`),i.addColorStop(1,`#12151b`),t.fillStyle=i,t.fillRect(1408,0,640,512),t.save(),t.translate(1736,256),t.scale(.27,1.25),t.font=`800 215px 'Inter', Arial, sans-serif`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillStyle=`#f4f7fc`,t.fillText(`GEFORCE RTX`,0,0),t.restore(),t.restore(),t.save(),t.beginPath(),t.rect(768,512,640,512),t.clip();let a=t.createLinearGradient(768,512,1408,1024);a.addColorStop(0,`#15171c`),a.addColorStop(.5,`#0d0f13`),a.addColorStop(1,`#17191f`),t.fillStyle=a,t.fillRect(768,512,640,512),t.strokeStyle=`rgba(180, 186, 198, 0.16)`,t.lineWidth=4,t.strokeRect(784,528,608,480),t.fillStyle=`rgba(175, 185, 200, 0.42)`,t.beginPath(),t.arc(848,592,20,0,Math.PI*2),t.fill(),t.textAlign=`center`,t.textBaseline=`middle`,t.fillStyle=`rgba(218, 224, 234, 0.72)`,t.font=`800 58px 'Inter', Arial, sans-serif`,t.fillText(`SAMSUNG`,1088,668),t.fillStyle=`rgba(190, 198, 212, 0.60)`,t.font=`700 44px ui-monospace, monospace`,t.fillText(`K4VAF325ZC`,1088,760),t.fillStyle=`rgba(170, 180, 198, 0.52)`,t.font=`700 36px ui-monospace, monospace`,t.fillText(`GDDR7 · 28G`,1088,846),t.restore(),t.save(),t.beginPath(),t.rect(1408,512,640,512),t.clip(),t.fillStyle=`#0b0d13`,t.fillRect(1408,512,640,512);let o=1728,s=e=>{t.beginPath(),t.moveTo(o,768-205*e),t.bezierCurveTo(o+150*e,768-195*e,o+198*e,768-110*e,o+180*e,768+10*e),t.bezierCurveTo(o+162*e,768+125*e,o+70*e,768+195*e,o,768+218*e),t.bezierCurveTo(o-70*e,768+195*e,o-162*e,768+125*e,o-180*e,768+10*e),t.bezierCurveTo(o-198*e,768-110*e,o-150*e,768-195*e,o,768-205*e),t.closePath()},c=t.createLinearGradient(1538,578,1918,958);c.addColorStop(0,`#00e5ff`),c.addColorStop(.5,`#4f7dff`),c.addColorStop(1,`#98c8ff`),t.save(),s(1),t.fillStyle=`#080a10`,t.fill(),t.shadowColor=`#38b6ff`,t.shadowBlur=32,t.strokeStyle=c,t.lineWidth=22,t.stroke(),t.strokeStyle=`#ffffff`,t.lineWidth=6,t.stroke(),t.restore(),m(t,o,772,134,`#e6eeff`,`#00f0ff`),t.restore(),t.save(),t.beginPath(),t.rect(768,1024,640,512),t.clip();let l=1088,u=1280,d=t.createRadialGradient(1038,1230,20,l,u,250);d.addColorStop(0,`#ffffff`),d.addColorStop(.55,`#e2e7f0`),d.addColorStop(.85,`#b8c0cf`),d.addColorStop(1,`#828c9c`),t.fillStyle=d,t.fillRect(768,1024,640,512),t.strokeStyle=`rgba(40, 48, 64, 0.14)`,t.lineWidth=2.5;for(let e=40;e<245;e+=16)t.beginPath(),t.arc(l,u,e,0,Math.PI*2),t.stroke();t.strokeStyle=`#181b22`,t.lineWidth=14,t.beginPath(),t.arc(l,u,212,0,Math.PI*2),t.stroke(),m(t,l,1284,152,`#11141b`,`#ffffff`),t.restore(),t.save(),t.beginPath(),t.rect(1408,1024,640,512),t.clip();let f=1728,p=1280,h=t.createRadialGradient(1688,1240,15,f,p,250);h.addColorStop(0,`#242a38`),h.addColorStop(.55,`#11151e`),h.addColorStop(1,`#07090e`),t.fillStyle=h,t.fillRect(1408,1024,640,512),t.strokeStyle=`rgba(180, 210, 240, 0.12)`,t.lineWidth=2.5;for(let e=36;e<245;e+=14)t.beginPath(),t.arc(f,p,e,0,Math.PI*2),t.stroke();t.strokeStyle=`rgba(162, 218, 248, 0.52)`,t.lineWidth=10,t.beginPath(),t.arc(f,p,212,0,Math.PI*2),t.stroke(),t.save(),t.shadowColor=`rgba(0, 224, 255, 0.65)`,t.shadowBlur=18,m(t,f,1284,150,`#9be8ff`,`#ffffff`),t.restore(),t.restore(),t.save(),t.beginPath(),t.rect(768,1536,1280,512),t.clip();let g=t.createLinearGradient(768,1536,2048,2048);g.addColorStop(0,`#1c2028`),g.addColorStop(.45,`#11141a`),g.addColorStop(.75,`#222732`),g.addColorStop(1,`#141820`),t.fillStyle=g,t.fillRect(768,1536,1280,512),t.strokeStyle=`rgba(255, 255, 255, 0.045)`,t.lineWidth=2;for(let e=1544;e<2044;e+=8)t.beginPath(),t.moveTo(768,e),t.lineTo(2048,e),t.stroke();return t.strokeStyle=`rgba(165, 190, 230, 0.25)`,t.lineWidth=6,t.beginPath(),t.moveTo(820,1980),t.lineTo(1180,1600),t.lineTo(1980,1600),t.stroke(),m(t,1020,1790,118,`rgba(216, 228, 248, 0.78)`),t.fillStyle=`rgba(232, 238, 248, 0.86)`,t.font=`900 72px 'Orbitron', Arial, sans-serif`,t.textAlign=`left`,t.textBaseline=`middle`,t.fillText(`GEFORCE RTX 5090`,1185,1756),t.fillStyle=`rgba(130, 190, 255, 0.65)`,t.font=`700 38px 'Orbitron', Arial, sans-serif`,t.fillText(`MSI GAMING TRIO · TRI FROZR 4`,1185,1848),t.restore(),e}var g=`
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
attribute float aMat;
attribute float aAo;

uniform mat4 uProj;
uniform mat4 uModel;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vMat;
varying float vAo;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vLocalPos = aPos;
  vWorldNormal = normalize(mat3(uModel) * aNormal);
  vUv = aUv;
  vMat = aMat;
  vAo = aAo;
  gl_Position = uProj * wp;
}
`,_=`
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vMat;
varying float vAo;

uniform sampler2D uTex;
uniform vec3 uCamPos;
uniform float uTime;
uniform float uEnter;
uniform float uDissolve;
uniform float uPowerGlow;
uniform float uLaserX;

const float PI = 3.14159265359;

// Pure Commercial Studio HDRI Cyclorama (neutral silver/white softboxes + crisp blue-white edge contrast, ZERO pink cast!)
vec3 studioEnv(vec3 R, float rough) {
  float upGrad    = smoothstep(-0.35, 0.92, R.y);
  float frontFill = smoothstep(-0.20, 0.88, R.z);

  float stripA = smoothstep(0.66 - rough * 0.24, 0.98, dot(R, normalize(vec3(-0.44, 0.82, 0.36))));
  float stripB = smoothstep(0.70 - rough * 0.24, 0.98, dot(R, normalize(vec3(0.64, 0.56, 0.52))));
  float stripC = smoothstep(0.75 - rough * 0.20, 0.98, dot(R, normalize(vec3(0.04, 0.24, 0.97))));
  float rimCool = smoothstep(0.48, 0.96, dot(R, normalize(vec3(-0.80, -0.18, 0.56))));

  vec3 col = mix(vec3(0.070, 0.075, 0.084), vec3(0.38, 0.40, 0.43), upGrad);
  col += vec3(0.24, 0.25, 0.27) * frontFill;
  col += vec3(0.99, 0.99, 1.00) * stripA * (1.65 - rough * 0.75);
  col += vec3(0.95, 0.97, 1.00) * stripB * (1.28 - rough * 0.58);
  col += vec3(0.97, 0.98, 1.00) * stripC * (0.72 - rough * 0.36);
  col += vec3(0.32, 0.62, 0.98) * rimCool * 0.28;
  return col;
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lightCol, vec3 albedo, float metallic, float rough) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);

  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  float a = rough * rough;
  float a2 = a * a;
  float denom = (NdotH * NdotH * (a2 - 1.0) + 1.0);
  float D = a2 / (PI * denom * denom + 0.0001);

  float k = (rough + 1.0) * (rough + 1.0) / 8.0;
  float G = (NdotV / (NdotV * (1.0 - k) + k)) * (NdotL / (NdotL * (1.0 - k) + k));

  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);

  vec3 spec = (D * G * F) / (4.0 * NdotV * NdotL + 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedo / PI + spec) * lightCol * NdotL;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Authentic Photo 1/2/3 MSI Mystic Light Blue-Indigo Gradient (deep cobalt blue -> royal indigo -> electric cyan-blue)
vec3 mysticRgb(float phase) {
  float t = fract(phase);
  vec3 cRoyal = vec3(0.06, 0.28, 1.00);
  vec3 cIndi  = vec3(0.32, 0.22, 1.00);
  vec3 cIce   = vec3(0.18, 0.64, 1.00);
  if (t < 0.40) return mix(cRoyal, cIndi, t / 0.40);
  if (t < 0.75) return mix(cIndi, cIce, (t - 0.40) / 0.35);
  return mix(cIce, cRoyal, (t - 0.75) / 0.25);
}

// Very subtle dark-blue rim light ONLY within 0.28 units of the 2 Dragon Claw slots
vec3 clawBounceGlow(vec3 lp) {
  float d1 = length((lp.xz - vec2( 0.83, -0.73)) * vec2(1.0, 1.15));
  float d2 = length((lp.xz - vec2(-0.83,  0.73)) * vec2(1.0, 1.15));
  float g1 = exp(-d1 * d1 * 18.0);
  float g2 = exp(-d2 * d2 * 18.0);
  return vec3(0.10, 0.32, 1.00) * (g1 + g2) * 0.14 * smoothstep(0.38, 0.52, lp.y);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  int mid = int(floor(vMat + 0.5));
  float ao = vAo;

  vec3 albedo = vec3(0.036, 0.042, 0.056);
  float metallic = 0.86;
  float rough = 0.28;
  vec3 emissive = vec3(0.0);

  if (mid == 1) {
    // Diamond-cut brushed silver-chrome aluminum (bevels, rings, screws)
    albedo = vec3(0.76, 0.80, 0.87);
    metallic = 0.96;
    rough = 0.14;
  } else if (mid == 2) {
    // Dark anodized gunmetal cavity / VRM choke
    albedo = vec3(0.065, 0.076, 0.102);
    metallic = 0.84;
    rough = 0.32;
  } else if (mid == 3) {
    // Organic Emerald-Obsidian BGA Substrate with subtle copper/gold micro-traces (NO neon glow!)
    vec3 t = texture2D(uTex, vUv).rgb;
    float weave = sin(vLocalPos.x * 220.0) * sin(vLocalPos.z * 220.0) * 0.008;
    albedo = t * 0.94 + weave;
    metallic = 0.24;
    rough = 0.34;
  } else if (mid == 4) {
    // Mirror-Polished Bare Silicon Die (GB202-300-A1): dark crystalline obsidian mirror + subtle thin-film wafer sheen
    vec3 t = texture2D(uTex, vUv).rgb;
    albedo = t * 0.62;
    metallic = 0.88;
    rough = 0.05;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.05, 0.38, 0.72) + fres * 0.85));
    float laserMark = smoothstep(0.55, 0.92, max(t.r, max(t.g, t.b)));
    // Subtle physical laser-engraved catchlight (not a glowing display!)
    emissive = vec3(0.75, 0.82, 0.94) * laserMark * 0.06 + irid * fres * 0.22;
  } else if (mid == 5 || mid == 6 || mid == 7) {
    // Real Matte-Charcoal Molded Epoxy GDDR7 ICs with micro-beadblast texture & laser markings
    vec3 t = texture2D(uTex, vUv).rgb;
    float micro = (hash21(floor(vLocalPos.xz * 260.0)) - 0.5) * 0.010;
    albedo = t * 0.96 + micro;
    metallic = 0.06;
    rough = 0.36;
  } else if (mid == 34) {
    // Tan-Amber MLCC Ceramic Micro-Capacitor Body
    albedo = vec3(0.56, 0.38, 0.20);
    metallic = 0.08;
    rough = 0.32;
  } else if (mid == 8) {
    // Satin Gold PCIe 5.0 x16 Edge Fingers & SMD Contacts
    albedo = vec3(0.92, 0.73, 0.29);
    metallic = 0.97;
    rough = 0.17;
  } else if (mid == 9) {
    // Electric Cyan-Blue Telemetry Fiber
    albedo = vec3(0.54, 0.88, 1.0);
    metallic = 0.15;
    rough = 0.12;
    float pulse = 0.82 + 0.18 * sin(uTime * 6.5);
    emissive = vec3(0.08, 0.76, 1.0) * (0.58 + uPowerGlow * 0.72) * pulse;
  } else if (mid == 10) {
    // Velvety Matte Obsidian-Black Chassis / Fan Well Inner Wall
    float micro = (hash21(floor(vLocalPos.xz * 140.0)) - 0.5) * 0.012;
    albedo = vec3(0.016, 0.018, 0.024) + micro * 0.3;
    metallic = 0.22;
    rough = 0.54 + micro;
  } else if (mid == 15) {
    // Perforated Brushed Stainless-Steel Triple-Slot PCIe I/O Bracket
    vec2 cell = fract(vUv * vec2(12.0, 20.0));
    float hole = step(0.24, cell.x) * step(cell.x, 0.76) * step(0.24, cell.y) * step(cell.y, 0.76);
    float inVent = step(0.14, vUv.x) * step(vUv.x, 0.86) * step(0.18, vUv.y) * step(vUv.y, 0.82);
    float darkSlot = hole * inVent;
    albedo = mix(vec3(0.42, 0.44, 0.48), vec3(0.012, 0.014, 0.018), darkSlot);
    metallic = mix(0.92, 0.15, darkSlot);
    rough = mix(0.22, 0.75, darkSlot);
  } else if (mid == 18) {
    // Authentic Dark Satin-Graphite STORMFORCE Polymer Fan Blades (smooth 3D sculpted shading, NOT flat black!)
    float tipStriation = smoothstep(0.55, 0.95, vUv.x) * sin(vUv.y * 36.0) * 0.0022;
    albedo = vec3(0.016, 0.018, 0.022) + tipStriation;
    metallic = 0.04;
    rough = 0.24;
    ao *= 0.82;
  } else if (mid == 19) {
    // Dark Anodized Brushed Gunmetal Structural Frame
    float grain = sin(vLocalPos.x * 180.0 + sin(vLocalPos.z * 48.0)) * 0.004;
    albedo = vec3(0.055, 0.062, 0.072) + grain;
    metallic = 0.80;
    rough = 0.26 + grain * 2.5;
  } else if (mid == 21) {
    // Glossy Nickel-Plated Copper Core Heatpipes & Coldplate
    float brush = (hash21(floor(vec2(vLocalPos.x * 150.0, vUv.y * 70.0))) - 0.5) * 0.028;
    albedo = vec3(0.58, 0.57, 0.55) + brush;
    metallic = 0.95;
    rough = 0.18 + brush;
  } else if (mid == 22) {
    // Machined Torx Hex Screw Head
    vec2 recess = abs(vUv - 0.5);
    float slots = min(max(recess.x - 0.27, recess.y - 0.063), max(recess.y - 0.27, recess.x - 0.063));
    float drive = 1.0 - smoothstep(0.0, 0.022, slots);
    albedo = mix(vec3(0.46, 0.50, 0.56), vec3(0.036, 0.040, 0.048), drive);
    metallic = mix(0.92, 0.25, drive);
    rough = mix(0.24, 0.62, drive);
  } else if (mid == 24) {
    // MSI Gaming Trio Multi-Zone Circular-Cutout Shroud Base Deck!
    float dL = length(vLocalPos.xz - vec2(-1.68, 0.0));
    float dC = length(vLocalPos.xz - vec2( 0.00, 0.0));
    float dR = length(vLocalPos.xz - vec2( 1.68, 0.0));
    float dMin = min(dL, min(dC, dR));
    float fanSeamAo = smoothstep(0.815, 0.92, dMin);
    ao *= mix(0.48, 1.0, fanSeamAo);

    float outerMask = smoothstep(1.22, 1.62, abs(vLocalPos.x)) * smoothstep(0.32, 0.68, abs(vLocalPos.z));
    float micro = (hash21(floor(vLocalPos.xz * 260.0)) - 0.5) * 0.004;
    albedo = mix(vec3(0.011, 0.012, 0.015), vec3(0.095, 0.104, 0.118) + micro, outerMask);
    metallic = mix(0.24, 0.88, outerMask);
    rough = mix(0.24, 0.21, outerMask);
    emissive += clawBounceGlow(vLocalPos) * (0.65 + outerMask * 0.55);
  } else if (mid == 25) {
    // High-Contrast Anisotropic Brushed Titanium-Gunmetal Corner Armor Plates (Photo 3 HDR depth!)
    float micro = (hash21(floor(vLocalPos.xz * 280.0)) - 0.5) * 0.004;
    // Subtle curved bevel highlight bias so large corner facets have realistic studio light roll-off
    N = normalize(N + vec3(vLocalPos.x * 0.045, 0.0, vLocalPos.z * 0.065));
    float cornerSheen = smoothstep(1.3, 2.52, abs(vLocalPos.x)) * 0.04;
    albedo = vec3(0.105, 0.114, 0.128) + vec3(cornerSheen) + micro;
    metallic = 0.90;
    rough = 0.20 + micro * 2.0;
    emissive += clawBounceGlow(vLocalPos) * 0.60;
  } else if (mid == 26) {
    // Glossy Injection-Molded Satin-Obsidian Center Crown & Fan Cowls
    albedo = vec3(0.006, 0.007, 0.009);
    metallic = 0.18;
    rough = 0.14;
    emissive += clawBounceGlow(vLocalPos) * 0.55;
  } else if (mid == 27) {
    // ICONIC MSI MYSTIC LIGHT 3-STRIPE FROSTED RGB DRAGON CLAW BARS (Smooth pill-shaped glowing light-pipes!)
    float uTip = abs(vUv.x - 0.5) * 2.0;
    float vEdge = abs(vUv.y - 0.5) * 2.0;
    float pill = smoothstep(1.02, 0.72, uTip + vEdge * vEdge * 0.22);
    float coreHot = smoothstep(1.0, 0.18, vEdge);

    float phase = vUv.x * 0.55 + (vLocalPos.x > 0.0 ? 0.05 : 0.38) + uTime * 0.10;
    vec3 rgb = mysticRgb(phase);
    vec3 vividCore = mix(rgb * 0.80, rgb * 1.25 + vec3(0.04, 0.08, 0.20), coreHot * 0.52);

    float breathe = 0.94 + 0.06 * sin(uTime * 3.0 + vLocalPos.x * 2.0);
    albedo = mix(vec3(0.012, 0.014, 0.018), vividCore * 0.35, pill);
    metallic = 0.04;
    rough = 0.20;
    emissive = vividCore * (0.88 + coreHot * 0.45) * pill * breathe;
  } else if (mid == 28) {
    // Right Endcap Glowing Ice-Blue MSI Dragon Shield Emblem (Exact Images 2 & 3!)
    vec3 t = texture2D(uTex, vUv).rgb;
    albedo = t * 0.85;
    metallic = 0.35;
    rough = 0.16;
    float sat = max(t.r, max(t.g, t.b)) - min(t.r, min(t.g, t.b));
    float lum = dot(t, vec3(0.299, 0.587, 0.114));
    vec3 shiftRgb = mysticRgb(atan(vUv.y - 0.625, vUv.x - 0.844) / 6.2831 + uTime * 0.14);
    emissive = mix(t, shiftRgb * 1.10, 0.35) * smoothstep(0.18, 0.65, sat) * (1.25 + uPowerGlow * 0.65)
             + t * smoothstep(0.65, 0.95, lum) * 0.45;
  } else if (mid == 29) {
    // CENTER FAN BRUSHED PLATINUM-SILVER MEDALLION + BLACK DRAGON (Pure metallic sheen, NO glowing sticker look!)
    vec3 t = texture2D(uTex, vUv).rgb;
    vec2 p = vec2((vUv.x - 0.532) / 0.296, (vUv.y - 0.375) / 0.234);
    float ang = atan(p.y, p.x);
    float bowtie = pow(abs(cos(ang * 2.0 - 0.6)), 3.0);
    albedo = t * (0.86 + bowtie * 0.16);
    metallic = 0.90;
    rough = 0.17 - bowtie * 0.05;
  } else if (mid == 30) {
    // LEFT & RIGHT FANS OBSIDIAN-CHROME MEDALLION + CYAN-SILVER DRAGON
    vec3 t = texture2D(uTex, vUv).rgb;
    vec2 p = vec2((vUv.x - 0.844) / 0.296, (vUv.y - 0.375) / 0.234);
    float ang = atan(p.y, p.x);
    float bowtie = pow(abs(cos(ang * 2.0 - 0.6)), 3.0);
    albedo = t * 0.88 + vec3(0.06, 0.07, 0.09) * bowtie;
    metallic = 0.88;
    rough = 0.19 - bowtie * 0.05;
    float cyanGlow = smoothstep(0.45, 0.88, t.b);
    emissive = t * cyanGlow * 0.14;
  } else if (mid == 31) {
    // Top Spine Fascia ("MSI Dragon + MSI" & "GEFORCE RTX", Exact Image 2!)
    vec3 t = texture2D(uTex, vUv).rgb;
    albedo = t * 0.90;
    metallic = 0.34;
    rough = 0.24;
    float bright = smoothstep(0.55, 0.92, max(t.r, max(t.g, t.b)));
    float sat = max(t.r, max(t.g, t.b)) - min(t.r, min(t.g, t.b));
    emissive = t * bright * (0.76 + uPowerGlow * 0.55) + t * smoothstep(0.25, 0.70, sat) * 0.95;
  } else if (mid == 32) {
    // Ventilated Brushed Gunmetal-Black Metal Backplate
    vec3 t = texture2D(uTex, vUv).rgb;
    float grain = sin(vLocalPos.z * 210.0) * 0.010;
    albedo = t * 0.94 + grain;
    metallic = 0.82;
    rough = 0.27;
    emissive = t * smoothstep(0.72, 0.96, t.r) * 0.12;
  } else if (mid == 33) {
    // Deep Recessed Steel-Aluminum TRI FROZR 4 Heatsink Cooling Fins (moody depth inside fan tunnels!)
    float depthAo = smoothstep(-0.08, 0.42, vLocalPos.y);
    ao *= mix(0.16, 0.44, depthAo);
    albedo = vec3(0.16, 0.175, 0.20);
    metallic = 0.90;
    rough = 0.30;
  } else if (mid == 35) {
    // Dense Micro-Fin Aluminum Radiator Stack Texture behind the 3D fins
    float finStripe = 0.5 + 0.5 * sin(vLocalPos.x * 185.0);
    albedo = mix(vec3(0.025, 0.028, 0.034), vec3(0.11, 0.12, 0.14), finStripe);
    metallic = 0.82;
    rough = 0.38;
    ao *= 0.32;
  }

  // Commercial Product-Photography 3-Point Studio Lighting
  float sweep = sin(uTime * 0.95 - 0.3);
  vec3 L1 = normalize(vec3(-2.6 + sweep * 1.8, 4.8, 3.6)); // Crisp cool-white overhead key softbox
  vec3 L2 = normalize(vec3( 3.6, 2.2, 3.8));               // Bright silver-white right fill light
  vec3 L3 = normalize(vec3(-2.0, -2.0, 3.6));              // Subtle silhouette rim light

  vec3 color = vec3(0.0);
  color += evalLight(N, V, L1, vec3(2.35, 2.38, 2.45), albedo, metallic, rough);
  color += evalLight(N, V, L2, vec3(1.38, 1.40, 1.46), albedo, metallic, rough);
  color += evalLight(N, V, L3, vec3(0.32, 0.48, 0.85), albedo, metallic, rough);

  // Wrap-around Studio HDRI Reflection + Contact AO
  vec3 R = reflect(-V, N);
  float NdotV = max(dot(N, V), 0.0);
  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  if (mid == 18) F0 = vec3(0.026);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);
  vec3 envSpec = studioEnv(R, rough) * F * (1.0 - rough * 0.42);
  vec3 ambientDiff = albedo * vec3(0.14, 0.15, 0.17) * (1.0 - metallic);

  color = (color + envSpec + ambientDiff) * ao + emissive;

  // Sculpted linear studio softbox sheen rolling across metallic bevels as the card rotates!
  float softboxOffset = (R.y - 0.46 - sweep * 0.10) * 8.5;
  float softbox = exp(-softboxOffset * softboxOffset) * smoothstep(-0.48, 0.74, R.z);
  float rim = pow(1.0 - NdotV, 3.2);
  color += vec3(0.88, 0.93, 1.00) * softbox * F0 * (1.0 - rough) * 0.58;
  color += vec3(0.16, 0.40, 0.88) * rim * smoothstep(-0.55, 0.7, -N.x) * 0.24 * ao;

  if (mid == 18) {
    // Dark satin polymer fan blades: preserve smooth curved 3D highlights without washing out to light grey!
    color *= 0.48;
  }

  // Beat 5: Razor-sharp 3D Holographic Ice-Blue Diagnostic Laser Scan Plane
  if (uLaserX > -10.0) {
    float dLaser = abs(vWorldPos.x - uLaserX);
    float coreLine = smoothstep(0.075, 0.0, dLaser);
    float haloLine = 1.0 - smoothstep(0.0, 0.35, dLaser);
    color += vec3(0.10, 0.92, 1.0) * (coreLine * 2.4 + haloLine * 0.52) + vec3(0.95, 0.98, 1.0) * coreLine * 0.9;
  }

  // Holographic Materialize (uEnter) & Buttermax Chromatic Dissolve (uDissolve)
  float alpha = 1.0;
  vec2 cell = floor(gl_FragCoord.xy / 7.0);
  float cellNoise = hash21(cell);

  if (uEnter < 0.999) {
    float edge = (vWorldPos.x + 2.8) / 5.6 + (cellNoise - 0.5) * 0.22;
    float reveal = smoothstep(edge - 0.16, edge + 0.04, uEnter * 1.24);
    float rimE = smoothstep(0.12, 0.0, abs(uEnter * 1.24 - edge));
    color += vec3(0.12, 0.88, 1.0) * rimE * 2.0;
    alpha *= reveal;
  }

  if (uDissolve > 0.001) {
    float radial = length(vWorldPos.xy) * 0.30 + cellNoise * 0.30;
    float cut = smoothstep(uDissolve * 1.38 - 0.24, uDissolve * 1.38 + 0.02, radial);
    float rimD = smoothstep(0.18, 0.0, abs(radial - uDissolve * 1.38));
    vec3 prism = vec3(
      smoothstep(0.16, 0.0, abs(radial - uDissolve * 1.38 - 0.04)),
      smoothstep(0.16, 0.0, abs(radial - uDissolve * 1.38)),
      smoothstep(0.16, 0.0, abs(radial - uDissolve * 1.38 + 0.04))
    );
    color += prism * vec3(0.45, 0.82, 1.0) * 2.4 + vec3(0.84, 0.90, 1.0) * rimD;
    alpha *= cut * (1.0 - smoothstep(0.65, 1.0, uDissolve));
  }

  if (alpha < 0.01) discard;

  // ACES Filmic Tone Mapping + sRGB Gamma
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

  gl_FragColor = vec4(color * alpha, alpha);
}
`;export{p as a,f as c,e as d,n as f,g as i,h as l,i as n,c as o,_ as r,l as s,r as t,t as u};