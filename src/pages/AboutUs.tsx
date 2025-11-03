import React from "react";
import { Users, Target, Lightbulb, TrendingUp, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AnimateIn from "@/components/AnimateIn"; // New import

const AboutUs = () => {
  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="text-center mb-16">
        <h1 className="text-5xl font-bold tracking-tight text-foreground mb-4">
          Our Commitment to <span className="text-primary">Excellence</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Forex Academy is dedicated to providing world-class, practical Forex trading education built on integrity and discipline.
        </p>
      </header>

      {/* Mission Section */}
      <AnimateIn>
        <section className="mb-16">
          <Card className="p-8 shadow-xl border-l-4 border-primary">
            <div className="flex flex-col md:flex-row items-start md:space-x-8">
              <Target className="w-12 h-12 text-primary mb-4 md:mb-0 flex-shrink-0" />
              <div>
                <h2 className="text-3xl font-semibold mb-3">Our Vision & Mission</h2>
                <p className="text-lg text-muted-foreground">
                  We aim to demystify the Forex market, turning complex concepts into actionable strategies. We believe that disciplined knowledge is the key to consistent profitability. Our curriculum is designed by professional traders with decades of combined experience, ensuring you receive practical, real-world guidance.
                </p>
              </div>
            </div>
          </Card>
        </section>
      </AnimateIn>

      {/* Core Values */}
      <section className="mb-16">
        <h2 className="text-4xl font-bold text-center mb-12 text-foreground">Our Core Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <AnimateIn delay={0}>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center">
                <div className="p-3 rounded-full bg-primary/10 mb-4">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-semibold">Integrity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">We commit to honest and transparent teaching, focusing on realistic expectations rather than hype.</p>
              </CardContent>
            </Card>
          </AnimateIn>
          <AnimateIn delay={150}>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center">
                <div className="p-3 rounded-full bg-primary/10 mb-4">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-semibold">Excellence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">We continuously update our courses to reflect current market conditions and best practices.</p>
              </CardContent>
            </Card>
          </AnimateIn>
          <AnimateIn delay={300}>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center">
                <div className="p-3 rounded-full bg-primary/10 mb-4">
                  <Lightbulb className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-semibold">Discipline</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">We emphasize the importance of trading psychology and strict risk management protocols.</p>
              </CardContent>
            </Card>
          </AnimateIn>
        </div>
      </section>
      
      {/* Team Placeholder */}
      <AnimateIn threshold={0.5}>
        <section className="text-center p-10 bg-secondary/50 rounded-xl">
          <h2 className="text-3xl font-bold mb-4">Meet Our Expert Traders</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto mb-6">
            Our instructors are seasoned professionals dedicated to your success. (Placeholder for team photos/bios)
          </p>
          <Users className="w-12 h-12 text-primary mx-auto" />
        </section>
      </AnimateIn>
    </div>
  );
};

export default AboutUs;