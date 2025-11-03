import React, { useState } from "react";
import { Mail, Phone, MapPin, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { showSuccess, showError } from "@/utils/toast";
import { supabase } from "@/integrations/supabase/supabase";
import AnimateIn from "@/components/AnimateIn"; // Import AnimateIn

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  subject: z.string().min(5, { message: "Subject must be at least 5 characters." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const ContactUs = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    
    try {
      // Invoke the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: values,
        method: 'POST',
      });

      if (error) {
        throw new Error(error.message);
      }
      
      // Check for application-level errors returned by the function
      if (data && data.error) {
        throw new Error(data.error);
      }

      showSuccess("Your message has been sent successfully!");
      form.reset();
      
    } catch (error) {
      console.error("Contact form submission failed:", error);
      showError("Failed to send message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    { icon: Mail, title: "Email Support", description: "Send us an email for general inquiries. We usually respond within 24 hours.", detail: "support@forexacademy.com", delay: 0 },
    { icon: Phone, title: "Phone", description: "Call our support line during business hours (Mon-Fri, 9am-5pm).", detail: "+1 (555) 123-4567", delay: 150 },
    { icon: MapPin, title: "Office Location", description: "Visit our main office (by appointment only).", detail: "123 Trading Street, Financial District, Earth", delay: 300 },
  ];

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold tracking-tight text-foreground mb-3">
          Let's <span className="text-primary">Connect</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          We are here to answer your questions about our courses and services. Reach out to us anytime.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Contact Info Cards (Left Column) */}
        <div className="lg:col-span-1 space-y-6">
          {contactInfo.map((item) => (
            <AnimateIn key={item.title} delay={item.delay}>
              <Card className="shadow-lg border-l-4 border-primary/70 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                <CardHeader className="flex flex-row items-center space-x-4">
                  <div className="p-2 rounded-full bg-primary/10">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                  <p className="font-semibold mt-3 text-primary">{item.detail}</p>
                </CardContent>
              </Card>
            </AnimateIn>
          ))}
        </div>

        {/* Contact Form (Right Column) */}
        <AnimateIn delay={450} className="lg:col-span-2">
          <Card className="p-8 shadow-xl">
            <CardTitle className="mb-6 text-3xl font-bold">Send us a message</CardTitle>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your full name" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="you@example.com" type="email" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="Course Inquiry, Support Request, etc." {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="How can we help you?" rows={6} {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-12 text-lg" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Send Message
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </Card>
        </AnimateIn>
      </div>
    </div>
  );
};

export default ContactUs;