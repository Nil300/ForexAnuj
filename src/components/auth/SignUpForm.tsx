import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/supabase';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { showError, showSuccess } from '@/utils/toast';
import { Loader2, Mail, Lock } from 'lucide-react';
import PhoneInputWithCountry from '@/components/PhoneInputWithCountry';

// Relaxing the regex slightly since the component handles the dial code prefix
const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|\([0-9]{3}\))[-\s\.]?(\d{4,6})$/
);

const signupFormSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  // The phone number now includes the dial code, so we validate the overall format
  phone_number: z.string().min(10, { message: "Phone number is required." }),
});

type SignupFormValues = z.infer<typeof signupFormSchema>;

interface SignUpFormProps {
  onSwitchToLogin: () => void;
}

const SignUpForm: React.FC<SignUpFormProps> = ({ onSwitchToLogin }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      email: "",
      password: "",
      phone_number: "",
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setIsSubmitting(true);
    
    // Basic validation check for phone number format before submitting to Supabase
    if (!phoneRegex.test(values.phone_number)) {
        showError("Please enter a valid phone number including the country code.");
        setIsSubmitting(false);
        return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          phone_number: values.phone_number, // Pass phone number to raw_user_meta_data
        }
      }
    });

    if (error) {
      showError(error.message);
    } else if (data.user && data.session) {
      // Successful sign up and immediate sign in (handled by SessionContextProvider)
    } else if (data.user && !data.session) {
      // Email confirmation required
      showSuccess('Success! Please check your email to confirm your account before logging in.');
      navigate('/login'); // Navigate back to login page after successful signup requiring confirmation
    }
    setIsSubmitting(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="you@example.com" 
                    type="email" 
                    className="pl-10"
                    {...field} 
                    disabled={isSubmitting}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number (for Telegram Community)</FormLabel>
              <FormControl>
                <PhoneInputWithCountry 
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="••••••••" 
                    type="password" 
                    className="pl-10"
                    {...field} 
                    disabled={isSubmitting}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Sign Up"
          )}
        </Button>
      </form>
      <div className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <button type="button" onClick={onSwitchToLogin} className="text-primary hover:underline">
          Sign In
        </button>
      </div>
    </Form>
  );
};

export default SignUpForm;