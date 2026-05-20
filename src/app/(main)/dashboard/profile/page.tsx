"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Calendar,
    Globe,
    Facebook,
    Instagram,
    Camera,
    Save,
    Award,
    Users,
    MessageCircle,
    Lock,
    KeyRound,
    Eye,
    EyeOff,
} from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { useGetProfileQuery, useUpdateProfileMutation, useChangePasswordMutation } from "@/features/profile/profileApi";
import { baseURL } from "@/utils/BaseURL";

const inputClassName =
    "border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500 focus-visible:ring-emerald-500/30 rounded-xl";

export default function ProfilePage() {
    const { data: response, isLoading, isError } = useGetProfileQuery({});


    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

    const profileData = response?.data;

    // Form states
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");

    // Avatar upload states
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    // Password reset states
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Sync profile data once fetched
    useEffect(() => {
        if (profileData) {
            setFullName(profileData.fullName || "");
            setPhone(profileData.phone || "");

            // Handle address and fallback to location
            if (typeof profileData.address === "string") {
                setAddress(profileData.address);
            } else if (typeof profileData.location === "string") {
                setAddress(profileData.location);
            } else {
                setAddress("");
            }

            // Normalize Windows backslash paths from API to forward slashes
            const rawProfile = profileData.profile || "";
            setAvatarPreview(rawProfile ? rawProfile.replace(/\\/g, "/") : null);
        }
    }, [profileData]);

    // Handle local avatar preview
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!fullName.trim()) {
            toast.error("Full Name is required.");
            return;
        }

        try {
            // Build FormData payload for file uploads
            const formData = new FormData();
            formData.append("fullName", fullName.trim());
            formData.append("phone", phone.trim());
            formData.append("address", address.trim());
            formData.append("location", address.trim()); // Send to location as well for robust API support

            if (avatarFile) {
                formData.append("profile", avatarFile);
            }

            const res = await updateProfile(formData).unwrap();
            toast.success(res?.message || "Profile updated successfully!");
        } catch (err: any) {
            console.error(err);
            toast.error(err?.data?.message || "Failed to update profile details.");
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!oldPassword.trim()) {
            toast.error("Current password is required.");
            return;
        }
        if (!newPassword.trim()) {
            toast.error("New password is required.");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        try {
            const res = await changePassword({
                oldPassword: oldPassword.trim(),
                newPassword: newPassword.trim(),
            }).unwrap();
            toast.success(res?.message || "Password updated successfully!");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err: any) {
            console.error(err);
            toast.error(err?.data?.message || "Failed to change password.");
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6 py-6 max-w-5xl mx-auto">
                <Skeleton className="h-40 w-full bg-emerald-900/10 rounded-3xl" />
                <Skeleton className="h-96 w-full bg-emerald-900/10 rounded-3xl" />
            </div>
        );
    }

    if (isError || !profileData) {
        return (
            <div className="py-12 text-center text-red-400 font-medium max-w-lg mx-auto bg-red-950/10 border border-red-900/50 rounded-2xl">
                Failed to fetch profile settings. Please try reloading the page.
            </div>
        );
    }

    return (
        <div className="w-full py-6 pb-12 max-w-5xl space-y-6">
            {/* Profile Cover & Header card */}
            <Card className="overflow-hidden border-2 border-emerald-900/50 bg-emerald-950/40 rounded-3xl relative shadow-xl p-0">
                {/* Deep emerald glass cover photo layer */}
                <div className="h-32 w-full bg-gradient-to-r from-emerald-950 via-emerald-900/80 to-emerald-950 border-b border-emerald-900/30" />

                <CardContent className="p-6 pt-0 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-16">
                        {/* Interactive Profile Picture Frame */}
                        <div
                            className="relative group size-28 rounded-full border-4 border-emerald-950 bg-emerald-900 overflow-hidden shadow-2xl cursor-pointer hover:border-emerald-500/80 transition-all duration-300 flex-shrink-0"
                            onClick={triggerFileInput}
                            title="Change Profile Photo"
                        >
                            {avatarPreview ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={avatarPreview.startsWith("http") || avatarPreview.startsWith("blob:") ? avatarPreview : `${baseURL}/${avatarPreview}`}
                                    alt="Profile Avatar"
                                    className="size-full object-cover group-hover:scale-105 transition duration-300"
                                />
                            ) : (
                                <div className="size-full flex items-center justify-center bg-gradient-to-br from-emerald-900 to-emerald-950">
                                    <User className="size-12 text-zinc-400" />
                                </div>
                            )}
                            {/* Camera Hover overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[10px] font-bold text-zinc-200 gap-1 transition duration-200">
                                <Camera className="size-4 text-emerald-400" />
                                <span>EDIT PHOTO</span>
                            </div>
                        </div>
                        {/* Invisible File Input */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            accept="image/*"
                            className="hidden"
                        />

                        {/* Visual Metadata details */}
                        <div className="text-center sm:text-left space-y-1">
                            <h2 className="text-2xl font-bold text-white leading-tight flex items-center gap-2 justify-center sm:justify-start">
                                {profileData.fullName}
                                <span className="inline-flex rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase font-bold px-2 py-0.5 tracking-wider">
                                    {profileData.role === "super_admin" ? "Super Admin" : profileData.role}
                                </span>
                            </h2>
                            <p className="text-xs text-zinc-400 font-medium font-mono">@{profileData.username}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Main Form content */}
            <div className="w-full max-w-5xl space-y-6">
                {/* Personal Settings Card */}
                <Card className="border-2 border-emerald-900/50 bg-emerald-950/40 rounded-3xl shadow-lg overflow-hidden">
                    <CardContent className="p-6 md:p-8">
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="space-y-5 animate-in fade-in duration-200">
                                <h3 className="text-lg font-bold text-white border-b border-emerald-900/30 pb-2">
                                    Personal Settings
                                </h3>

                                {/* Grids */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Full Name */}
                                    <div className="space-y-2">
                                        <Label htmlFor="fullname" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <User className="size-3.5 text-emerald-400" />
                                            Full Name
                                        </Label>
                                        <Input
                                            id="fullname"
                                            type="text"
                                            placeholder="Enter full name"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className={inputClassName}
                                            disabled={isUpdating}
                                        />
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <Phone className="size-3.5 text-emerald-400" />
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="text"
                                            placeholder="e.g., 1234567890"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className={inputClassName}
                                            disabled={isUpdating}
                                        />
                                    </div>

                                    {/* Address */}
                                    <div className="space-y-2 sm:col-span-2">
                                        <Label htmlFor="address" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <MapPin className="size-3.5 text-emerald-400" />
                                            Address
                                        </Label>
                                        <Input
                                            id="address"
                                            type="text"
                                            placeholder="Enter address"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className={inputClassName}
                                            disabled={isUpdating}
                                        />
                                    </div>

                                    {/* Email (Disabled) */}
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                                            <Mail className="size-3.5 text-zinc-500" />
                                            Email Address (Read-only)
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={profileData.email}
                                            className={cn(inputClassName, "opacity-60 cursor-not-allowed")}
                                            disabled
                                        />
                                    </div>

                                    {/* Account Role (Disabled) */}
                                    <div className="space-y-2">
                                        <Label htmlFor="role" className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                                            <Award className="size-3.5 text-zinc-500" />
                                            Role Level (Read-only)
                                        </Label>
                                        <Input
                                            id="role"
                                            type="text"
                                            value={profileData.role === "super_admin" ? "Super Admin" : profileData.role}
                                            className={cn(inputClassName, "opacity-60 cursor-not-allowed uppercase font-semibold")}
                                            disabled
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Form Save Button */}
                            <div className="border-t border-emerald-900/30 pt-4 flex justify-end">
                                <Button
                                    type="submit"
                                    className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-6 py-2.5 shadow-lg shadow-emerald-950/20 active:scale-95 transition duration-150"
                                    disabled={isUpdating}
                                >
                                    <Save className="size-4" />
                                    {isUpdating ? "Saving Profile..." : "Save Profile"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Password Settings Card */}
                <Card className="border-2 border-emerald-900/50 bg-emerald-950/40 rounded-3xl shadow-lg overflow-hidden">
                    <CardContent className="p-6 md:p-8">
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div className="space-y-5 animate-in fade-in duration-200">
                                <h3 className="text-lg font-bold text-white border-b border-emerald-900/30 pb-2">
                                    Security Settings
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {/* Current Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="oldPassword" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <Lock className="size-3.5 text-emerald-400" />
                                            Current Password
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="oldPassword"
                                                type={showOldPassword ? "text" : "password"}
                                                placeholder="••••••••"
                                                value={oldPassword}
                                                onChange={(e) => setOldPassword(e.target.value)}
                                                className={cn(inputClassName, "pr-10")}
                                                disabled={isChangingPassword}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowOldPassword(!showOldPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-emerald-400 focus:outline-none transition-colors duration-200"
                                            >
                                                {showOldPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* New Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="newPassword" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <KeyRound className="size-3.5 text-emerald-400" />
                                            New Password
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="newPassword"
                                                type={showNewPassword ? "text" : "password"}
                                                placeholder="••••••••"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className={cn(inputClassName, "pr-10")}
                                                disabled={isChangingPassword}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-emerald-400 focus:outline-none transition-colors duration-200"
                                            >
                                                {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword" className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <KeyRound className="size-3.5 text-emerald-400" />
                                            Confirm New Password
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="confirmPassword"
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="••••••••"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className={cn(inputClassName, "pr-10")}
                                                disabled={isChangingPassword}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-emerald-400 focus:outline-none transition-colors duration-200"
                                            >
                                                {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Password Form Button */}
                            <div className="border-t border-emerald-900/30 pt-4 flex justify-end">
                                <Button
                                    type="submit"
                                    className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-6 py-2.5 shadow-lg shadow-emerald-950/20 active:scale-95 transition duration-150"
                                    disabled={isChangingPassword}
                                >
                                    <Save className="size-4" />
                                    {isChangingPassword ? "Updating Password..." : "Update Password"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}