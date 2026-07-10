import React from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-dark-800/80 backdrop-blur-xl border-t border-gray-800/50 py-8">
      <div className="max-w-[1920px] mx-auto px-6">
        {/* Positioning Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <Quote className="w-8 h-8 text-neon-blue/50" />
          </div>
          <blockquote className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            "This system demonstrates how future{' '}
            <span className="text-neon-blue font-semibold">5G and 6G networks</span>{' '}
            can be autonomously managed using a digital twin that{' '}
            <span className="text-neon-green">predicts failures</span>,{' '}
            <span className="text-purple-400">simulates decisions</span>, and{' '}
            <span className="text-neon-amber">executes corrective actions</span>{' '}
            with minimal human intervention."
          </blockquote>
        </motion.div>
        
        {/* What This Is */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-dark-700/30 rounded-xl p-5 border border-neon-green/20">
            <h4 className="text-neon-green font-semibold mb-3 text-sm uppercase tracking-wide">
              What This Is
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                Self-operating network control system prototype
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                Digital twin-based autonomous management
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                Predictive, adaptive, intelligent operations
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                Future-ready for 6G evolution
              </li>
            </ul>
          </div>
          
          <div className="bg-dark-700/30 rounded-xl p-5 border border-neon-red/20">
            <h4 className="text-neon-red font-semibold mb-3 text-sm uppercase tracking-wide">
              What This Is Not
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-red rounded-full" />
                Not a monitoring dashboard
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-red rounded-full" />
                Not a static analytics page
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-red rounded-full" />
                Not a telecom theory demo
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-red rounded-full" />
                Not passive observation
              </li>
            </ul>
          </div>
        </div>
        
        {/* Technical Standards */}
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          {['O-RAN Alliance', '3GPP R16/R17', 'ETSI NFV', 'Kubernetes', 'Prometheus', 'Service Mesh'].map((tech) => (
            <span 
              key={tech}
              className="px-3 py-1 bg-dark-700/50 rounded-full text-xs text-gray-500 border border-gray-700/50"
            >
              {tech}
            </span>
          ))}
        </div>
        
        {/* Copyright */}
        <div className="text-center text-xs text-gray-600">
          <p>Autonomous 5G Network Digital Twin • Control Plane Prototype</p>
          <p className="mt-1">Built for next-generation network operations</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
