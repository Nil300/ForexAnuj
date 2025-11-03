import React from 'react';
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useProfile, useUpdateProfile, Profile } from '@/hooks/use-profile'; // Import Profile type
import { useSession } from './auth/SessionContextProvider';
import PhoneInputWithCountry from '@/components/PhoneInputWithCountry';

// Relaxing the regex slightly since the component handles the dial code prefix
const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|\([0-9]{3}\))[-\s\.]?(\d{4,6})$/
);

const profileFormSchema = z.object({
  first_name: z.string().min(2, { message: "First name must be at least 2 characters." }).optional().or(z.literal('')),
  last_name: z.string().min(2, { message: "Last name must be at least 2 characters." }).optional().or(z.literal('')),
  phone_number: z.string()
    .min(10, { message: "Phone number is required." })
    .refine((val) => phoneRegex.test(val), {
      message: "Invalid phone number format.",
    }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const ProfileForm: React.FC = () => {
  const { user } = useSession();
  // Explicitly type the data returned from useProfile
  const { data: profile, isLoading: isProfileLoading } = useProfile() as { data: Profile | undefined, isLoading: boolean };
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      first_name: profile?.first_name || "",
      last_name: profile?.last_name || "",
      phone_number: profile?.phone_number || "",
    },
    values: {
      first_name: profile?.first_name || "",
      last_name: profile?.last_name || "",
      phone_number: profile?.phone_number || "",
    },
    mode: "onChange",
  });

  const onSubmit = (values: ProfileFormValues) => {
    if (!user) return;

    updateProfile({
      id: user.id,
      first_name: values.first_name || null,
      last_name: values.last_name || null,
      phone_number: values.phone_number || null,
    });
  };

  if (isProfileLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Loading profile data...</p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="first_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>First Name</FormLabel>
              <FormControl>
                <Input placeholder="John" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="last_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Last Name</FormLabel>
              <FormControl>
                <Input placeholder="Doe" {...field} />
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
              <FormLabel>Phone Number (for Telegram)</FormLabel>
              <FormControl>
                <PhoneInputWithCountry 
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending || !form.formState.isDirty}>
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Save Profile"
          )}
        </Button>
      </form>
    </Form>
  );
};

export default ProfileForm;