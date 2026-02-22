"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Contact } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/glass-card";
import { Trash2, Plus, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";


export function SafetyProfileForm() {
    const router = useRouter();
    const { user, setUserProfile, addContact, removeContact } = useAppStore();
    const [userName, setUserName] = useState(user.name);
    const [userPhone, setUserPhone] = useState(user.phone);

    const [newContactName, setNewContactName] = useState("");
    const [newContactPhone, setNewContactPhone] = useState("");

    const handleAddContact = () => {
        if (!newContactName.trim() || !newContactPhone.trim()) return;

        const newContact: Contact = {
            id: crypto.randomUUID(),
            name: newContactName,
            phone: newContactPhone,
        };

        addContact(newContact);
        setNewContactName("");
        setNewContactPhone("");
    };

    const handleSave = () => {
        setUserProfile({ name: userName, phone: userPhone });
        // Redirect to dashboard
        router.push("/dashboard");
    };

    const isFormValid =
        userName.trim().length > 0 &&
        userPhone.trim().length > 0 &&
        user.contacts.length >= 2;

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-blue-500/20 text-blue-400 mb-4">
                    <ShieldCheck size={32} />
                </div>
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                    Setup Your Safety Profile
                </h1>
                <p className="text-slate-400">
                    We need your details and emergency contacts to keep you safe.
                </p>
            </div>

            <GlassCard className="space-y-6">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold flex items-center text-white">
                        <User className="mr-2 text-blue-400" size={20} />
                        Your Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Full Name"
                            placeholder="e.g. Jane Doe"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                        />
                        <Input
                            label="Phone Number"
                            placeholder="e.g. 9876543210"
                            value={userPhone}
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, "");
                                if (val.length <= 10) setUserPhone(val);
                            }}
                        />
                    </div>
                </div>

                <div className="border-t border-white/10 my-6" />

                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-white">Emergency Contacts</h2>
                        <span className={user.contacts.length >= 2 ? "text-emerald-400 text-sm" : "text-amber-400 text-sm"}>
                            {user.contacts.length}/2 Required
                        </span>
                    </div>

                    {/* Contact List */}
                    <div className="space-y-3">
                        {user.contacts.map((contact) => (
                            <div key={contact.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                                <div>
                                    <p className="font-medium text-white">{contact.name}</p>
                                    <p className="text-sm text-slate-400">{contact.phone}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeContact(contact.id)}
                                    className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                                >
                                    <Trash2 size={18} />
                                </Button>
                            </div>
                        ))}

                        {user.contacts.length === 0 && (
                            <p className="text-center text-slate-500 py-4 italic">No contacts added yet.</p>
                        )}
                    </div>

                    {/* Add Contact Form */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end bg-black/20 p-4 rounded-lg border border-white/5">
                        <div className="md:col-span-2">
                            <Input
                                placeholder="Name"
                                value={newContactName}
                                onChange={(e) => setNewContactName(e.target.value)}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Input
                                placeholder="Phone"
                                value={newContactPhone}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    if (val.length <= 10) setNewContactPhone(val);
                                }}
                            />
                        </div>
                        <Button
                            onClick={handleAddContact}
                            disabled={!newContactName || !newContactPhone}
                            className="md:col-span-1"
                            variant="secondary"
                        >
                            <Plus size={18} />
                        </Button>
                    </div>
                </div>

                <div className="pt-4">
                    <Button
                        className="w-full"
                        size="lg"
                        onClick={handleSave}
                        disabled={!isFormValid}
                    >
                        Save & Continue
                    </Button>
                </div>
            </GlassCard>
        </div>
    );
}
