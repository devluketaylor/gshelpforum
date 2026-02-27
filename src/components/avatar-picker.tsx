"use client";

import * as React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AvatarPicker({
                                 value,
                                 onChange,
                             }: {
    value: File | null;
    onChange: (file: File | null) => void;
}) {
    const [preview, setPreview] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (!value) {
            setPreview(null);
            return;
        }
        const url = URL.createObjectURL(value);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [value]);

    return (
        <div className="flex items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-full border bg-muted">
                {preview ? (
                    <Image src={preview} alt="Avatar preview" width={56} height={56} className="h-full w-full object-cover" />
                ) : (
                    <div className="h-full w-full" />
                )}
            </div>

            <div className="space-y-2">
                <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                />
                {value && (
                    <Button type="button" variant="ghost" className="h-8 px-2" onClick={() => onChange(null)}>
                        Remove
                    </Button>
                )}
            </div>
        </div>
    );
}