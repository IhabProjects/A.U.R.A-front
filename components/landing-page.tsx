"use client"

import { motion } from "framer-motion"
import { ArrowRight, Terminal, GitBranch, Clock, Brain, Zap, Shield, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LandingPageProps {
  onEnter: () => void
  onViewDocs: () => void
  isTransitioning: boolean
}

export function LandingPage({ onEnter, onViewDocs, isTransitioning }: LandingPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-mono overflow-x-hidden"
    >
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#0a0a0a]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2"
          >
            <Terminal className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
            <span className="text-base md:text-lg font-semibold">AURA</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Button
              onClick={onEnter}
              disabled={isTransitioning}
              className="bg-white text-[#0a0a0a] hover:bg-[#e0e0e0] transition-all duration-300 text-sm md:text-base px-4 md:px-6 h-9 md:h-10 touch-manipulation"
            >
              <span className="hidden md:inline">{isTransitioning ? "Initializing..." : "Start Logging"}</span>
              <span className="md:hidden">{isTransitioning ? "Loading..." : "Start"}</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 md:pt-32 pb-12 md:pb-20 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-block px-3 py-1 mb-4 md:mb-6 border border-[#4ade80] text-[#4ade80] text-xs md:text-sm">
              Enterprise-Grade Life Logging
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-bold mb-4 md:mb-6 leading-tight">
              AI-driven system for
              <br />
              <span className="text-[#4ade80]">capturing everything</span>
            </h1>
            <p className="text-base md:text-xl lg:text-2xl text-[#808080] mb-8 md:mb-12 leading-relaxed px-4">
              Build your second brain with event sourcing, task management,
              <br className="hidden md:block" />
              and graph-based knowledge networks.
            </p>
            <div className="flex flex-col gap-3 md:gap-4 px-4">
              <Button
                onClick={onEnter}
                disabled={isTransitioning}
                size="lg"
                className="w-full md:w-auto bg-white text-[#0a0a0a] hover:bg-[#e0e0e0] text-base md:text-lg px-6 md:px-8 py-5 md:py-6 touch-manipulation"
              >
                {isTransitioning ? "Initializing..." : "Start Logging"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={onViewDocs}
                size="lg"
                variant="outline"
                className="w-full md:w-auto border-[#1a1a1a] hover:border-[#4ade80] hover:text-[#4ade80] text-base md:text-lg px-6 md:px-8 py-5 md:py-6 bg-transparent touch-manipulation"
              >
                View Documentation
              </Button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 md:mt-32 grid grid-cols-2 md:grid-cols-4 gap-px bg-[#1a1a1a]"
          >
            {[
              { value: "100%", label: "Event-sourced", icon: GitBranch },
              { value: "Real-time", label: "Graph viz", icon: Brain },
              { value: "0ms", label: "Capture", icon: Clock },
              { value: "∞", label: "Knowledge", icon: Terminal },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-[#0a0a0a] p-4 md:p-8 border border-[#1a1a1a] hover:border-[#4ade80] transition-colors duration-300 group"
              >
                <stat.icon className="w-5 md:w-6 h-5 md:h-6 mb-2 md:mb-4 text-[#606060] group-hover:text-[#4ade80] transition-colors" />
                <div className="text-2xl md:text-4xl font-bold mb-1 md:mb-2 text-[#4ade80]">{stat.value}</div>
                <div className="text-[10px] md:text-sm text-[#808080]">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 border-t border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Built for serious
              <br />
              <span className="text-[#4ade80]">knowledge workers.</span>
            </h2>
            <p className="text-xl text-[#808080] max-w-2xl">
              AURA combines journaling, task management, and event sourcing into a unified system.
              <br />
              Every action is recorded. Every thought is linked.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1a1a1a]">
            {[
              {
                title: "Terminal Interface",
                description:
                  "Distraction-free writing environment with command-based workflow. Intuitive help system guides you.",
                command: "/task Create quarterly review",
                icon: Terminal,
              },
              {
                title: "Event Sourcing",
                description:
                  "Append-only event log tracks every change. Time-travel through your work history with perfect fidelity.",
                command: "TASK_CREATED → ACTIVITY_STARTED",
                icon: GitBranch,
              },
              {
                title: "Knowledge Graph",
                description:
                  "Bidirectional links create a network of connected ideas. Visualize relationships with physics.",
                command: "[[linked-thought]] → Graph Node",
                icon: Brain,
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#0a0a0a] p-8 border border-[#1a1a1a] hover:border-[#4ade80] transition-all duration-300 group"
              >
                <feature.icon className="w-8 h-8 mb-4 text-[#4ade80] opacity-80" />
                <h3 className="text-2xl font-bold mb-4 group-hover:text-[#4ade80] transition-colors">
                  {feature.title}
                </h3>
                <p className="text-[#808080] mb-6 leading-relaxed">{feature.description}</p>
                <div className="bg-[#0f0f0f] border border-[#1a1a1a] p-3 font-mono text-sm text-[#4ade80]">
                  <span className="text-[#606060]">$</span> {feature.command}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 border-t border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-[#4ade80]">Easy to start.</span>
              <br />
              Powerful to master.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Guided Onboarding",
                description: "Interactive tour walks you through every feature. Start logging in 60 seconds.",
              },
              {
                icon: Shield,
                title: "Always Available Help",
                description: "Contextual hints and command reference panel. Never feel lost.",
              },
              {
                icon: TrendingUp,
                title: "Progressive Complexity",
                description: "Start simple with writing. Add commands, tasks, and graphs as you grow.",
              },
            ].map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="bg-[#0f0f0f] border border-[#1a1a1a] p-8 hover:border-[#2a2a2a] transition-colors"
              >
                <benefit.icon className="w-10 h-10 mb-4 text-[#4ade80]" />
                <h3 className="text-xl font-bold mb-3 text-[#e0e0e0]">{benefit.title}</h3>
                <p className="text-[#808080] leading-relaxed">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 border-t border-[#1a1a1a]">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Start logging your life.
            <br />
            <span className="text-[#4ade80]">Build your second brain.</span>
          </h2>
          <p className="text-xl text-[#808080] mb-12">
            No setup required. No credit card. Just pure, focused productivity.
          </p>
          <Button
            onClick={onEnter}
            disabled={isTransitioning}
            size="lg"
            className="bg-white text-[#0a0a0a] hover:bg-[#e0e0e0] text-lg px-12 py-8 text-xl"
          >
            {isTransitioning ? "Initializing..." : "Launch Console"}
            <ArrowRight className="w-6 h-6 ml-3" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#4ade80]" />
            <span className="text-sm text-[#606060]">AURA Terminal System v1.0.0</span>
          </div>
          <div className="text-sm text-[#606060]">Enterprise-grade event sourcing for knowledge workers</div>
        </div>
      </footer>
    </motion.div>
  )
}
