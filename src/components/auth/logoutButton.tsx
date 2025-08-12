"use client";

import { useRouter } from "next/navigation";
import { Button, ButtonProps } from "@/components/ui/button";

import { Icons } from "./iconsOauth";
import { toast } from "sonner";
import { useTransition } from "react";
import { LogOut } from "lucide-react";

interface LogoutButtonProps extends ButtonProps {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  showIcon?: boolean;
  redirectTo?: string;
}
export function LogoutButton({
  variant = "ghost",
  showIcon = true,
  redirectTo = "/auth/sign-in",
  className,
  ...props
}: LogoutButtonProps) {
  const router = useRouter();
  const [isLoading, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      try {
        // Show success toast
        toast("Logged out", {
          description: "You've been successfully logged out",
        });

        // Redirect to sign in page
        router.push(redirectTo);
      } catch (error) {
        console.error(error);
        toast("Error", {
          description: "Something went wrong. Please try again.",
        });
      }
    });
  };

  return (
    <Button
      variant={variant}
      onClick={handleLogout}
      disabled={isLoading}
      className={className}
      {...props}
    >
      {isLoading ? (
        <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
      ) : showIcon ? (
        <LogOut className="mr-2 h-4 w-4" />
      ) : null}
      Logout
    </Button>
  );
}
