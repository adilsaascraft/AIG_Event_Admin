"use client";
import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export default function DynamicForm({ schema, onSubmit }: any) {
  const [state, setState] = React.useState(() => {
    const initial: any = {};
    schema.forEach((f: any) => (initial[f.id] = f.value ?? (f.type === 'checkbox' ? !!f.value : '')));
    return initial;
  });

  function handleChange(id: string, value: any) {
    setState((s: any) => ({ ...s, [id]: value }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(state);
      }}
      className="space-y-3"
    >
      {schema.map((f: any) => {
        switch (f.type) {
          case 'input':
            return (
              <div key={f.id}>
                <Label className="mb-1">{f.label}</Label>
                <Input placeholder={f.placeholder} value={state[f.id]} onChange={(e) => handleChange(f.id, e.target.value)} />
              </div>
            );
          case 'textarea':
            return (
              <div key={f.id}>
                <Label className="mb-1">{f.label}</Label>
                <Textarea placeholder={f.placeholder} value={state[f.id]} onChange={(e) => handleChange(f.id, e.target.value)} />
              </div>
            );
          case 'checkbox':
            return (
              <div key={f.id} className="flex items-center gap-2">
                <Checkbox checked={!!state[f.id]} onCheckedChange={(v) => handleChange(f.id, v)} />
                <Label>{f.label}</Label>
              </div>
            );
          case 'select':
            return (
              <div key={f.id}>
                <Label className="mb-1">{f.label}</Label>
                <Select onValueChange={(v) => handleChange(f.id, v)} defaultValue={state[f.id] || ''}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select</SelectItem>
                    {f.options?.map((o: any, idx: number) => (
                      <SelectItem key={idx} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          case 'radio':
            return (
              <div key={f.id}>
                <Label className="mb-1">{f.label}</Label>
                <div className="flex gap-3">
                  {f.options?.map((o: any, idx: number) => (
                    <label key={idx} className="flex items-center gap-2">
                      <input type="radio" name={f.id} value={o} checked={state[f.id] === o} onChange={() => handleChange(f.id, o)} />
                      <span>{o}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          case 'date':
            return (
              <div key={f.id}>
                <Label className="mb-1">{f.label}</Label>
                <Input type="date" value={state[f.id]} onChange={(e) => handleChange(f.id, e.target.value)} />
              </div>
            );
          default:
            return null;
        }
      })}

      <div>
        <Button type="submit">Submit</Button>
      </div>
    </form>
  );
}
