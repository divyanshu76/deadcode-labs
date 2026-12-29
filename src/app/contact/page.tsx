"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ClayIcon } from "@/components/ui/ClayIcon";
import { QuoteOnWhatsApp } from "@/components/ui/QuoteOnWhatsApp";
import { BUDGET_OPTIONS, MAIN_WHATSAPP } from "@/data/business";

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  return (
    <div className="tone-dusty bg-[linear-gradient(to_bottom_in_oklab,var(--dusty)_70%,var(--ivory))] pb-28 pt-36 md:pt-48">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 items-start gap-12 lg:gap-20">
          
          {/* Left Column */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="display mb-6 text-[length:clamp(44px,6.2vw,92px)]">
                Let&apos;s build <br className="hidden md:block" /> something useful.
              </h1>
              <p className="mb-12 max-w-md text-[17px] leading-relaxed text-ink-soft md:text-lg">
                Whether you need a completely new digital product or an overhaul of your existing systems, we&apos;re ready to engineer it.
              </p>

              <div className="space-y-8">
                <div>
                  <h2 className="mb-1 text-[15px] text-ink-soft">Email</h2>
                  <a href="mailto:contact@deadcode.space" className="title text-[21px] underline-offset-4 hover:underline">
                    contact@deadcode.space
                  </a>
                </div>
                
                <div>
                  <h2 className="mb-1 text-[15px] text-ink-soft">WhatsApp</h2>
                  <a href={MAIN_WHATSAPP.url} target="_blank" rel="noopener noreferrer" className="title text-[21px] underline-offset-4 hover:underline">
                    {MAIN_WHATSAPP.label}
                  </a>
                </div>

                <div>
                  <h2 className="mb-1 text-[15px] text-ink-soft">Custom quotations</h2>
                  <p className="max-w-md text-[17px] leading-relaxed">Message us on WhatsApp for custom, international, AI, SaaS and enterprise work.</p>
                  <QuoteOnWhatsApp className="mt-4" />
                </div>
                
                <div>
                  <h2 className="mb-1 text-[15px] text-ink-soft">Location</h2>
                  <p className="title text-[21px]">Mirzapur, India</p>
                  <p className="mt-1 text-[15px] text-ink-soft">Online &amp; remote — working with clients in India and internationally.</p>
                </div>
                
                <div>
                  <h2 className="mb-1 text-[15px] text-ink-soft">Availability</h2>
                  <div className="flex items-center space-x-2">
                    <span className="h-3 w-3 rounded-full bg-plum motion-safe:animate-pulse" aria-hidden="true" />
                    <p className="title text-[21px]">Currently accepting selected projects</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column (Form) */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {!isSubmitted ? (
                <motion.form 
                  key="form"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const name = formData.get("name");
                    const email = formData.get("email");
                    const company = formData.get("company");
                    const type = formData.get("type");
                    const budget = formData.get("budget");
                    const desc = formData.get("description");
                    
                    const subject = `New Project Inquiry: ${type || 'General'}`;
                    const body = `Name: ${name}\nEmail: ${email}\nCompany: ${company}\nType: ${type}\nBudget: ${budget}\n\nDescription:\n${desc}`;
                    
                    window.location.href = `mailto:contact@deadcode.space?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                    setIsSubmitted(true);
                  }}
                  className="tone-ivory clay space-y-6 rounded-[34px] p-6 sm:p-8 md:rounded-[44px] md:p-11"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-[15px] font-medium">Name</label>
                      <input required name="name" type="text" id="name" className="clay-input min-h-[52px] w-full px-4 py-3 text-base" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-[15px] font-medium">Email</label>
                      <input required name="email" type="email" id="email" className="clay-input min-h-[52px] w-full px-4 py-3 text-base" placeholder="john@company.com" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="company" className="text-[15px] font-medium">Company</label>
                    <input type="text" name="company" id="company" className="clay-input min-h-[52px] w-full px-4 py-3 text-base" placeholder="Company Name" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="type" className="text-[15px] font-medium">Project Type</label>
                      <select required name="type" id="type" className="clay-input min-h-[52px] w-full px-4 py-3 text-base">
                        <option value="">Select type...</option>
                        <option value="website">Website</option>
                        <option value="ecommerce">E-commerce</option>
                        <option value="webapp">Web App / SaaS</option>
                        <option value="automation">AI / Automation</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="budget" className="text-[15px] font-medium">Budget Range</label>
                      <select required name="budget" id="budget" className="clay-input min-h-[52px] w-full px-4 py-3 text-base">
                        <option value="">Select budget...</option>
                        {BUDGET_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="description" className="text-[15px] font-medium">Project Description</label>
                    <textarea required name="description" id="description" rows={5} className="clay-input min-h-[52px] w-full px-4 py-3 text-base resize-none" placeholder="Tell us what you're trying to achieve..."></textarea>
                  </div>

                  <Button type="submit" size="lg" className="w-full group">
                    Send Project Inquiry 
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="tone-ivory clay flex h-full min-h-[500px] flex-col items-center justify-center rounded-[44px] p-8 text-center md:p-12"
                  role="status"
                >
                  <ClayIcon name="brief" size={220} className="mb-6 h-[150px] w-[150px]" />
                  <h2 className="title mb-4 text-[28px] md:text-[34px]">Your email is ready to send.</h2>
                  <p className="text-[17px] leading-relaxed text-ink-soft">
                    We&apos;ve opened it in your email app with your brief filled in. Press send there and it reaches us. If nothing opened, write to{" "}
                    <a href="mailto:contact@deadcode.space" className="font-semibold text-accent underline underline-offset-4">contact@deadcode.space</a> or{" "}
                    <Link href="/start-a-project" className="font-semibold text-accent underline underline-offset-4">use our project form</Link>.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
        </div>
      </Container>
    </div>
  );
}
