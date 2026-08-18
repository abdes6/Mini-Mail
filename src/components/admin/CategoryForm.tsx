"use client";

import { useActionState } from "react";
import { createCategory } from "@/actions/admin";
import type { AdminFormState } from "@/actions/admin";
import { Input, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function CategoryForm() {
  const [state, formAction] = useActionState<AdminFormState, FormData>(createCategory, {});

  return (
    <form action={formAction} className="flex items-end gap-3">
      <div className="flex-1">
        <Label htmlFor="name">新分类名</Label>
        <Input id="name" name="name" required placeholder="例如：数码" />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.name[0]}</p>
        )}
        {state.error && <p className="mt-1 text-sm text-red-600">{state.error}</p>}
      </div>
      <SubmitButton>添加分类</SubmitButton>
    </form>
  );
}
