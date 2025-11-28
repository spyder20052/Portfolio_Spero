import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronRight, ChevronLeft, MapPin, Code, Layers, Mail, Github, Linkedin, ExternalLink, Cpu, Globe, Database, Power, ArrowRight } from 'lucide-react';

/**
 * UTILITIES & HOOKS
 */

const useScrambleText = (text, active = true, speed = 30) => {
  const [displayText, setDisplayText] = useState('');
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&";

  useEffect(() => {
    if (!active) {
        setDisplayText(text);
        return;
    }
    
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return text[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );

      if (iteration >= text.length) {
        clearInterval(interval);
      }
      iteration += 1 / 3;
    }, speed);

    return () => clearInterval(interval);
  }, [text, active]);

  return displayText;
};

// Hook pour suivre la souris (pour l'effet parallaxe)
const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateMousePosition = (ev) => {
      // Normaliser entre -1 et 1
      setMousePosition({ 
        x: (ev.clientX / window.innerWidth) * 2 - 1, 
        y: (ev.clientY / window.innerHeight) * 2 - 1 
      });
    };
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  return mousePosition;
};

/**
 * VISUAL COMPONENTS
 */

const ObsidianFloor = ({ isLanding }) => (
  <div className={`absolute bottom-0 left-0 w-full h-1/2 overflow-hidden pointer-events-none z-0 transform-gpu perspective-1000 transition-all duration-[2000ms] ease-out ${isLanding ? 'opacity-100 scale-100 rotate-x-0' : 'opacity-0 scale-150 translate-y-20'}`}>
    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1D33]/40 to-transparent opacity-50 blur-xl" />
    <div 
      className="absolute inset-0 w-full h-full opacity-20"
      style={{
        backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(10, 255, 239, .3) 25%, rgba(10, 255, 239, .3) 26%, transparent 27%, transparent 74%, rgba(10, 255, 239, .3) 75%, rgba(10, 255, 239, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(10, 255, 239, .3) 25%, rgba(10, 255, 239, .3) 26%, transparent 27%, transparent 74%, rgba(10, 255, 239, .3) 75%, rgba(10, 255, 239, .3) 76%, transparent 77%, transparent)',
        backgroundSize: '100px 100px',
        transform: 'rotateX(60deg) scale(2)',
        transformOrigin: 'bottom center',
        maskImage: 'linear-gradient(to top, black, transparent 80%)'
      }}
    />
  </div>
);

const VolumetricLight = ({ color = "bg-cyan-500", opacity = "opacity-20", isLanding = true }) => (
  <div className={`absolute inset-0 pointer-events-none overflow-hidden z-10 transition-all duration-[2500ms] ease-out ${isLanding ? 'opacity-100' : 'opacity-0 scale-110'}`}>
    <div className={`absolute top-[-20%] left-1/2 -translate-x-1/2 w-[600px] h-[800px] ${color} ${opacity} blur-[100px] rounded-full mix-blend-screen`} />
    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
  </div>
);

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    const particles = Array.from({ length: 50 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2,
      speedY: Math.random() * 0.5 + 0.1,
      opacity: Math.random() * 0.5
    }));

    let animationId;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      
      particles.forEach(p => {
        p.y -= p.speedY;
        if (p.y < 0) p.y = height;
        
        ctx.fillStyle = `rgba(10, 255, 239, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animationId = requestAnimationFrame(render);
    };
    render();
    
    return () => cancelAnimationFrame(animationId);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-50" />;
};

/**
 * 3D WIREFRAME AVATAR
 */
const HolographicAvatar = ({ mouseX, mouseY }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = canvas.width = 400;
    let height = canvas.height = 400;
    const cx = width / 2;
    const cy = height / 2;

    let vertices = [
      {x: 0, y: -100, z: 0}, {x: 80, y: -40, z: 80}, {x: -80, y: -40, z: 80},
      {x: -80, y: -40, z: -80}, {x: 80, y: -40, z: -80}, {x: 0, y: 100, z: 0},
      {x: 60, y: 20, z: 60}, {x: -60, y: 20, z: 60}, {x: -60, y: 20, z: -60}, {x: 60, y: 20, z: -60}
    ];

    let edges = [
      [0,1], [0,2], [0,3], [0,4], [1,5], [2,5], [3,5], [4,5],
      [1,2], [2,3], [3,4], [4,1], [6,7], [7,8], [8,9], [9,6],
      [1,6], [2,7], [3,8], [4,9], [5,6], [5,7], [5,8], [5,9]
    ];

    let angleY = 0;
    let angleX = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      angleY += 0.005 + (mouseX * 0.02);
      angleX = mouseY * 0.5;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      ctx.strokeStyle = '#0AFFEF';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      
      const projected = vertices.map(v => {
        let x = v.x * cosY - v.z * sinY;
        let z = v.z * cosY + v.x * sinY;
        let y = v.y * cosX - z * sinX;
        z = z * cosX + v.y * sinX;

        const scale = 300 / (300 + z);
        return {
          x: x * scale + cx,
          y: y * scale + cy,
          s: scale
        };
      });

      ctx.beginPath();
      edges.forEach(edge => {
        const p1 = projected[edge[0]];
        const p2 = projected[edge[1]];
        const alpha = (p1.s + p2.s) / 2 * 0.4;
        ctx.globalAlpha = alpha;
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      });
      ctx.stroke();

      projected.forEach(p => {
        if(Math.random() > 0.92) { 
            ctx.fillStyle = '#D3F6FF';
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [mouseX, mouseY]);

  return <canvas ref={canvasRef} className="w-[300px] h-[300px] md:w-[400px] md:h-[400px] mix-blend-screen" />;
};

/**
 * INTRO & ROOMS
 */

const IntroSequence = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  
  useEffect(() => {
    const timers = [];
    timers.push(setTimeout(() => setStep(1), 500));
    timers.push(setTimeout(() => setStep(2), 1500));
    timers.push(setTimeout(() => setStep(3), 2500));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center font-mono select-none">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />
      
      {step >= 0 && (
         <div className="flex flex-col items-center gap-4">
            <div className={`text-cyan-500/50 text-[10px] tracking-[0.5em] transition-opacity duration-500 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
               SYSTEM_BOOT_SEQUENCE_V.2.0
            </div>
            
            <h1 className={`text-4xl md:text-7xl font-bold text-white tracking-tighter mix-blend-difference transition-all duration-1000 transform ${step >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              LE MUSÉE DU FUTUR
            </h1>
            
            <div className={`h-[1px] bg-cyan-500 transition-all duration-1000 ${step >= 2 ? 'w-24 opacity-100' : 'w-0 opacity-0'}`} />
            
            <p className={`text-white/40 text-sm tracking-widest transition-opacity duration-1000 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
               ARCHIVE: SPERO KOUTON
            </p>
         </div>
      )}

      {step >= 3 && (
        <div className="mt-16 animate-fadeIn">
          <button 
            onClick={onComplete}
            className="group relative px-8 py-4 bg-transparent overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-500 transition-all group-hover:w-full group-hover:h-full" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-500 transition-all group-hover:w-full group-hover:h-full" />
            
            <div className="relative z-10 flex items-center gap-3">
               <Power className="w-4 h-4 text-cyan-500 animate-pulse" />
               <span className="text-cyan-400 tracking-[0.2em] text-xs font-bold group-hover:text-white transition-colors">
                 INITIALISER L'EXPÉRIENCE
               </span>
            </div>
            <div className="absolute inset-0 bg-cyan-500/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
          </button>
        </div>
      )}
    </div>
  );
};


const RoomArrival = ({ isActive }) => {
  const title = useScrambleText("SPERO KOUTON", isActive);
  const subtitle = useScrambleText("ARCHITECTE NUMÉRIQUE // FULL STACK", isActive, 50);
  const { x, y } = useMousePosition();

  return (
    <div 
      className={`flex flex-col items-center justify-center h-full relative z-20 transition-all duration-1000 delay-500 perspective-1000 ${isActive ? 'opacity-100 translate-y-0 filter-none' : 'opacity-0 translate-y-10 blur-sm'}`}
    >
       <div 
         className="relative flex flex-col items-center transition-transform duration-100 ease-out will-change-transform"
         style={{ transform: `rotateY(${x * 5}deg) rotateX(${-y * 5}deg)` }}
       >
        <div className="relative mb-8 group">
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-32 h-60 bg-gradient-to-b from-cyan-500/20 to-transparent blur-2xl transform origin-top -rotate-12 pointer-events-none"></div>
          <div className="relative z-10">
              <div className="absolute inset-0 bg-cyan-500/10 blur-3xl rounded-full group-hover:bg-cyan-500/20 transition-all duration-500 animate-pulse-slow"></div>
              <HolographicAvatar mouseX={x} mouseY={y} />
          </div>
        </div>
        
        <h1 className="text-5xl md:text-8xl font-bold text-white tracking-widest font-mono text-center relative mb-4">
          <span className="absolute -inset-1 blur-sm text-cyan-500 opacity-50 animate-pulse">{title}</span>
          <span className="relative drop-shadow-[0_0_15px_rgba(10,255,239,0.8)] mix-blend-screen">{title}</span>
        </h1>
        
        <div className="mt-4 flex items-center gap-6">
          <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-cyan-500"></div>
          <div className="relative group cursor-default">
             <p className="text-[#D3F6FF] font-light tracking-[0.2em] text-sm md:text-base font-sans uppercase group-hover:text-white transition-colors">
               {subtitle}
             </p>
             <div className="absolute -bottom-1 left-0 w-full h-[1px] bg-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
          </div>
          <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-cyan-500"></div>
        </div>

        <div 
          className="mt-16 p-6 border border-cyan-500/30 bg-[#0A1D33]/40 backdrop-blur-md max-w-lg text-center text-gray-300 text-sm leading-relaxed relative overflow-hidden group hover:border-cyan-500/60 transition-colors"
          style={{ transform: `translateZ(20px)` }}
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 shadow-[0_0_10px_#0AFFEF]"></div>
          <p className="relative z-10">
            "Bienvenue dans l'archive. Je conçois des expériences web monolithiques et des systèmes robustes. 
            Chaque ligne de code est une brique de l'édifice."
          </p>
          <div className="absolute -right-4 -bottom-4 text-[100px] opacity-5 font-black text-cyan-500 rotate-12 pointer-events-none group-hover:rotate-0 transition-transform duration-700">01</div>
        </div>
      </div>
    </div>
  );
};

const SkillBlock = ({ icon: Icon, title, level, active }) => (
  <div className={`relative group p-6 border border-white/10 bg-gradient-to-b from-[#0A1D33]/80 to-black/80 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:border-cyan-500/50 ${active ? 'opacity-100 scale-100' : 'opacity-50 scale-95 blur-sm'}`}>
    <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-500/50 hidden group-hover:block animate-scan"></div>
    <div className="flex items-center justify-between mb-4">
      <Icon className="text-cyan-400 w-8 h-8 drop-shadow-[0_0_8px_rgba(10,255,239,0.6)]" />
      <span className="text-xs font-mono text-cyan-500/70">[SYNC: {level}%]</span>
    </div>
    <h3 className="text-xl text-white font-mono mb-2">{title}</h3>
    <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-cyan-400 shadow-[0_0_10px_#0AFFEF] transition-all duration-1000" style={{ width: active ? `${level}%` : '0%' }}></div>
    </div>
  </div>
);

const RoomArsenal = ({ isActive }) => {
  return (
    <div className={`w-full max-w-5xl px-6 h-full flex flex-col justify-center relative z-20 transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-white tracking-widest uppercase font-mono mb-2 glow-text">Secteur 02 : Arsenal</h2>
        <p className="text-cyan-500/60 text-sm tracking-[0.3em]">UNITÉS DE TRAITEMENT & STACK TECHNIQUE</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1000">
        <SkillBlock icon={Code} title="FRONTEND" level={95} active={isActive} />
        <SkillBlock icon={Database} title="BACKEND" level={88} active={isActive} />
        <SkillBlock icon={Layers} title="ARCHITECTURE" level={92} active={isActive} />
        <SkillBlock icon={Cpu} title="DEVOPS" level={75} active={isActive} />
        <SkillBlock icon={Globe} title="WEB3" level={60} active={isActive} />
        <SkillBlock icon={ExternalLink} title="DESIGN" level={80} active={isActive} />
      </div>
    </div>
  );
};

// SALLE 03 : GALERIE IMMERSIVE V2
const ProjectHologram = ({ project, status }) => {
  // status: 'active', 'left', 'right'
  
  let transformClasses = '';
  let opacityClasses = '';
  let zIndex = '';
  
  switch(status) {
    case 'active':
      transformClasses = 'scale-110 translate-x-0 rotate-y-0 translate-z-20';
      opacityClasses = 'opacity-100 grayscale-0';
      zIndex = 'z-40';
      break;
    case 'left':
      transformClasses = 'scale-90 -translate-x-full rotate-y-[25deg] -translate-z-20 blur-[2px]';
      opacityClasses = 'opacity-40 grayscale hover:opacity-60 cursor-pointer';
      zIndex = 'z-20';
      break;
    case 'right':
      transformClasses = 'scale-90 translate-x-full rotate-y-[-25deg] -translate-z-20 blur-[2px]';
      opacityClasses = 'opacity-40 grayscale hover:opacity-60 cursor-pointer';
      zIndex = 'z-20';
      break;
    default:
      transformClasses = 'scale-0';
  }

  return (
    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[500px] transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${transformClasses} ${opacityClasses} ${zIndex}`}>
      {/* 3D Depth Card Container */}
      <div className="relative group">
         {/* Top Projector Beam (Only Active) */}
         {status === 'active' && (
           <div className="absolute bottom-full left-0 w-full h-[50vh] bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none transform origin-bottom perspective-1000 rotate-x-12 mix-blend-screen animate-pulse-slow"></div>
         )}
         
         {/* Holographic Border */}
         <div className={`absolute -inset-[3px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent transition-opacity duration-500 ${status === 'active' ? 'opacity-100 animate-pulse' : 'opacity-0'}`} />
         
         {/* Main Content Card */}
         <div className="relative h-[60vh] md:h-[50vh] bg-[#050B14] border border-white/10 overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(10,255,239,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(10,255,239,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <span className={`text-[120px] font-black text-white/5 absolute -top-10 left-0 leading-none select-none transition-transform duration-1000 ${status === 'active' ? 'translate-y-0' : '-translate-y-10'}`}>
                {project.id}
              </span>
              
              <div className="relative z-10">
                 <div className={`w-24 h-24 mx-auto rounded-full border-2 border-dashed ${status === 'active' ? 'border-cyan-400 animate-spin-slow shadow-[0_0_20px_rgba(10,255,239,0.3)]' : 'border-gray-700'} flex items-center justify-center mb-8 bg-black/50 backdrop-blur-sm`}>
                    <project.icon className={`w-10 h-10 ${status === 'active' ? 'text-cyan-400' : 'text-gray-500'}`} />
                 </div>
                 
                 <h3 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-white tracking-tight">{project.title}</h3>
                 
                 <div className={`overflow-hidden transition-all duration-500 ${status === 'active' ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <p className="text-cyan-200/80 font-mono text-sm leading-relaxed max-w-sm mx-auto border-l-2 border-cyan-500/30 pl-4 text-left">
                      {project.desc}
                    </p>
                    
                    <div className="mt-6 flex justify-center gap-4">
                      <button className="px-4 py-1 border border-cyan-500/50 text-cyan-400 text-xs hover:bg-cyan-500 hover:text-black transition-colors uppercase font-mono tracking-wider">[ VIEW ]</button>
                      <button className="px-4 py-1 border border-white/20 text-white/60 text-xs hover:border-white transition-colors uppercase font-mono tracking-wider">[ CODE ]</button>
                    </div>
                 </div>
              </div>
            </div>

            {/* Scanlines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 bg-[length:100%_4px,6px_100%] pointer-events-none"></div>
         </div>
      </div>
    </div>
  );
};

const RoomGallery = ({ isActive }) => {
  const [focusIndex, setFocusIndex] = useState(1);
  const projects = [
    { id: "01", title: "Cyber-Commerce", desc: "Architecture Headless Shopify + Next.js. Performance 100/100. Shader backgrounds.", icon: Layers, tech: "REACT / WEBGL / SHOPIFY" },
    { id: "02", title: "SaaS Nebula", desc: "Analytique temps réel avec D3.js et WebSockets. Interface de commande.", icon: Database, tech: "NODE / D3 / SOCKET.IO" },
    { id: "03", title: "AI Core", desc: "Interface générative connectée à l'API Stable Diffusion. Processing on edge.", icon: Cpu, tech: "PYTHON / FASTAPI / TENSORFLOW" },
  ];
  
  // Fonctions de navigation conservées si besoin pour extension future, mais UI supprimée
  const handleNext = () => setFocusIndex((prev) => (prev + 1) % projects.length);
  const handlePrev = () => setFocusIndex((prev) => (prev - 1 + projects.length) % projects.length);

  return (
    <div className={`w-full h-full relative z-20 overflow-hidden transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
       
       {/* Background Tech Specs (Decor) */}
       <div className="absolute top-1/4 left-10 text-cyan-900/40 font-mono text-xs hidden md:block select-none">
          <p>PROJECT_ID: {projects[focusIndex].id}</p>
          <p>SECURE_CONN: TRUE</p>
          <p>RENDER_ENGINE: V.4.0</p>
          <div className="h-32 w-[1px] bg-cyan-900/40 mt-4"></div>
       </div>

       <div className="absolute bottom-1/4 right-10 text-cyan-900/40 font-mono text-4xl font-bold hidden md:block select-none text-right">
          <p>{projects[focusIndex].tech}</p>
          <p className="text-xs font-normal mt-2 tracking-[1em] opacity-50">STACK ARCHITECTURE</p>
       </div>

       <div className="absolute top-10 w-full text-center z-30">
        <h2 className="text-2xl font-bold text-white tracking-widest uppercase font-mono mb-2">Secteur 03 : La Galerie</h2>
      </div>

      {/* 3D Carousel Container */}
      <div className="absolute inset-0 flex items-center justify-center perspective-[2000px]">
         {projects.map((project, index) => {
           let status = 'hidden';
           if (index === focusIndex) status = 'active';
           else if (index === (focusIndex - 1 + projects.length) % projects.length) status = 'left';
           else if (index === (focusIndex + 1) % projects.length) status = 'right';
           
           return (
             <div key={project.id} onClick={() => setFocusIndex(index)}>
               <ProjectHologram project={project} status={status} />
             </div>
           );
         })}
      </div>
    </div>
  );
};

const RoomTransmission = ({ isActive }) => {
  return (
    <div className={`w-full max-w-2xl px-6 h-full flex flex-col items-center justify-center relative z-20 transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
      <h2 className="text-4xl font-bold text-white mb-8 tracking-tighter mix-blend-difference">TRANSMISSION</h2>
      <form className="w-full space-y-8 bg-black/40 p-8 border border-white/5 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-2 bg-cyan-400 shadow-[0_0_10px_#0AFFEF]"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 bg-cyan-400 shadow-[0_0_10px_#0AFFEF]"></div>
        
        <div className="group relative">
          <input type="text" placeholder=" " className="block w-full bg-transparent border-b border-white/20 text-cyan-100 py-2 px-1 focus:outline-none focus:border-cyan-400 transition-colors peer" />
          <label className="absolute left-1 top-2 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-cyan-400 peer-not-placeholder-shown:-top-4 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-cyan-400">IDENTIFIANT</label>
        </div>
        <div className="group relative">
          <input type="email" placeholder=" " className="block w-full bg-transparent border-b border-white/20 text-cyan-100 py-2 px-1 focus:outline-none focus:border-cyan-400 transition-colors peer" />
          <label className="absolute left-1 top-2 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-cyan-400 peer-not-placeholder-shown:-top-4 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-cyan-400">FRÉQUENCE (EMAIL)</label>
        </div>
        <div className="group relative">
          <textarea placeholder=" " rows="3" className="block w-full bg-transparent border-b border-white/20 text-cyan-100 py-2 px-1 focus:outline-none focus:border-cyan-400 transition-colors peer resize-none"></textarea>
          <label className="absolute left-1 top-2 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-cyan-400 peer-not-placeholder-shown:-top-4 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-cyan-400">DONNÉES ENCRYPTÉES</label>
        </div>
        <button type="button" className="w-full py-4 bg-cyan-500/10 border border-cyan-500 text-cyan-400 font-mono tracking-[0.2em] hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_30px_rgba(10,255,239,0.4)] transition-all duration-300 group relative overflow-hidden">
          <span className="relative z-10 text-lg">[ INITIALISER L'ENVOI ]</span>
          <div className="absolute inset-0 bg-cyan-400/20 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
        </button>
      </form>
      <div className="mt-12 flex gap-8">
        <a href="#" className="text-white/40 hover:text-cyan-400 transition-colors"><Github className="w-6 h-6" /></a>
        <a href="#" className="text-white/40 hover:text-cyan-400 transition-colors"><Linkedin className="w-6 h-6" /></a>
        <a href="#" className="text-white/40 hover:text-cyan-400 transition-colors"><Mail className="w-6 h-6" /></a>
      </div>
    </div>
  );
};

const MiniMap = ({ current, total }) => (
  <div className="fixed bottom-8 right-8 z-50 flex gap-2">
    {Array.from({ length: total }).map((_, i) => (
      <div 
        key={i}
        className={`w-3 h-3 border border-cyan-500/30 transition-all duration-500 ${current === i ? 'bg-cyan-500 shadow-[0_0_10px_#0AFFEF]' : 'bg-transparent'}`}
      />
    ))}
  </div>
);

const ArianeThread = ({ progress }) => (
  <div className="fixed bottom-0 left-0 w-full h-[2px] bg-[#0A1D33] z-40">
    <div className="h-full bg-cyan-500 shadow-[0_0_15px_#0AFFEF] transition-all duration-1000 ease-in-out" style={{ width: `${progress}%` }} />
  </div>
);

export default function Portfolio() {
  const [introFinished, setIntroFinished] = useState(false);
  const [flash, setFlash] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const totalRooms = 4;

  const handleEnterMuseum = () => {
    setFlash(true);
    setTimeout(() => {
        setIntroFinished(true);
        setFlash(false);
    }, 200);
  };

  const changeRoom = (direction) => {
    if (isTransitioning || !introFinished) return;
    let nextRoom = currentRoom + direction;
    if (nextRoom < 0) nextRoom = 0;
    if (nextRoom >= totalRooms) nextRoom = totalRooms - 1;
    
    if (nextRoom !== currentRoom) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentRoom(nextRoom);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 800);
      }, 1000);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!introFinished) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') changeRoom(1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') changeRoom(-1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentRoom, isTransitioning, introFinished]);

  return (
    <div className="w-screen h-screen bg-[#00010D] overflow-hidden font-sans text-white selection:bg-cyan-500 selection:text-black relative">
      <style>{`
        @keyframes scan { 0% { top: 0%; opacity: 0; } 50% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        .animate-scan { animation: scan 2s linear infinite; }
        .glow-text { text-shadow: 0 0 10px rgba(10, 255, 239, 0.5); }
        .animate-fadeIn { animation: fadeIn 1s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {!introFinished && <IntroSequence onComplete={handleEnterMuseum} />}
      <div className={`fixed inset-0 bg-white z-[200] pointer-events-none transition-opacity duration-500 ease-out ${flash ? 'opacity-100' : 'opacity-0'}`} />

      {/* BACKGROUND EFFECTS */}
      <VolumetricLight isLanding={introFinished} />
      <ObsidianFloor isLanding={introFinished} />
      <ParticleBackground />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#00010D_120%)] pointer-events-none z-10" />

      {/* TRANSITION OVERLAY */}
      <div className={`fixed inset-0 bg-black z-[60] transition-transform duration-700 ease-in-out ${isTransitioning ? 'translate-y-0' : '-translate-y-full'}`}>
         <div className="flex items-center justify-center h-full">
            <div className="text-cyan-900 font-mono animate-pulse">[ CHARGEMENT DU SECTEUR {currentRoom + 1} ]</div>
         </div>
      </div>

      <header className={`fixed top-8 left-8 z-50 flex items-center gap-4 mix-blend-difference transition-all duration-1000 delay-1000 ${introFinished ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
        <div className="w-10 h-10 border border-white/20 flex items-center justify-center">
          <span className="font-bold text-xl">S</span>
        </div>
        <div className="hidden md:block">
          <p className="text-xs text-white/50 tracking-[0.3em] font-mono">MUSÉE DU FUTUR</p>
          <p className="text-sm font-bold tracking-widest">SPERO KOUTON</p>
        </div>
      </header>

      {/* Main Navigation (Visible Everywhere) */}
      <button 
        onClick={() => changeRoom(-1)} 
        disabled={currentRoom === 0} 
        className={`fixed left-4 top-1/2 -translate-y-1/2 z-[60] p-4 rounded-full bg-black/20 backdrop-blur-sm transition-all duration-300 ${currentRoom === 0 || !introFinished ? 'opacity-0 pointer-events-none' : 'opacity-50 hover:opacity-100 hover:scale-110 hover:bg-black/50'}`}
      >
        <ChevronLeft size={48} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
      </button>

      <button 
        onClick={() => changeRoom(1)} 
        disabled={currentRoom === totalRooms - 1} 
        className={`fixed right-4 top-1/2 -translate-y-1/2 z-[60] p-4 rounded-full bg-black/20 backdrop-blur-sm transition-all duration-300 ${currentRoom === totalRooms - 1 || !introFinished ? 'opacity-0 pointer-events-none' : 'opacity-50 hover:opacity-100 hover:scale-110 hover:bg-black/50'}`}
      >
        <ChevronRight size={48} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
      </button>

      <main className={`w-full h-full relative z-20 flex items-center justify-center pt-20 pb-20 transition-all duration-1000 ${introFinished ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
        {currentRoom === 0 && <RoomArrival isActive={!isTransitioning && introFinished} />}
        {currentRoom === 1 && <RoomArsenal isActive={!isTransitioning} />}
        {currentRoom === 2 && <RoomGallery isActive={!isTransitioning} />}
        {currentRoom === 3 && <RoomTransmission isActive={!isTransitioning} />}
      </main>

      {introFinished && (
        <>
            <MiniMap current={currentRoom} total={totalRooms} />
            <ArianeThread progress={((currentRoom + 1) / totalRooms) * 100} />
            <div className="fixed bottom-8 left-8 z-50 text-[10px] text-white/30 font-mono hidden md:block animate-fadeIn">
                <p>COORDINATES: 45.4215 N, 75.6972 W</p>
                <p>SYSTEM STATUS: STABLE</p>
            </div>
        </>
      )}
    </div>
  );
}