import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Award, Plus, Trash2, X, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getBeltProgression, addBeltEntry, updateBeltEntry, deleteBeltEntry, BeltEntry } from "@/lib/storage";
import { BELT_OPTIONS, BELT_HEX, STRIPE_OPTIONS } from "@/lib/constants";
import { BeltBadge } from "@/components/BeltBadge";
import { format } from "date-fns";

const beltEntrySchema = z.object({
  belt: z.string().min(1, "Belt is required"),
  stripes: z.coerce.number().min(0).max(4),
  dateAchieved: z.string().min(1, "Date is required"),
  academy: z.string().optional(),
  notes: z.string().optional(),
});

type BeltEntryForm = z.infer<typeof beltEntrySchema>;

const BELT_ORDER = ["White", "Blue", "Purple", "Brown", "Black"];

function beltIndex(belt: string) {
  const i = BELT_ORDER.indexOf(belt);
  return i === -1 ? 0 : i;
}

function StripeDots({ count }: { count: number }) {
  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className={`w-2.5 h-2.5 rounded-full border ${
            i < count
              ? "bg-white border-white/60"
              : "bg-transparent border-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export default function BeltProgressionPage() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<BeltEntry[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const form = useForm<BeltEntryForm>({
    resolver: zodResolver(beltEntrySchema),
    defaultValues: {
      belt: "White",
      stripes: 0,
      dateAchieved: new Date().toISOString().split("T")[0],
      academy: "",
      notes: "",
    },
  });

  function reload() {
    const sorted = getBeltProgression().sort(
      (a, b) => new Date(a.dateAchieved).getTime() - new Date(b.dateAchieved).getTime()
    );
    setEntries(sorted);
  }

  useEffect(() => { reload(); }, []);

  function openAdd() {
    setEditingId(null);
    form.reset({
      belt: "White",
      stripes: 0,
      dateAchieved: new Date().toISOString().split("T")[0],
      academy: "",
      notes: "",
    });
    setDialogOpen(true);
  }

  function openEdit(entry: BeltEntry) {
    setEditingId(entry.id);
    form.reset({
      belt: entry.belt,
      stripes: entry.stripes ?? 0,
      dateAchieved: entry.dateAchieved,
      academy: entry.academy || "",
      notes: entry.notes || "",
    });
    setDialogOpen(true);
  }

  function onSubmit(values: BeltEntryForm) {
    if (editingId) {
      updateBeltEntry(editingId, { ...values, stripes: values.stripes ?? 0 });
      toast({ title: "Entry updated!" });
    } else {
      addBeltEntry({ ...values, stripes: values.stripes ?? 0 });
      toast({ title: "Belt entry added!" });
    }
    setEditingId(null);
    setDialogOpen(false);
    reload();
  }

  function confirmDelete() {
    if (!deleteId) return;
    deleteBeltEntry(deleteId);
    toast({ title: "Entry removed" });
    setDeleteId(null);
    reload();
  }

  const sortedEntries = [...entries].sort(
    (a, b) => beltIndex(a.belt) - beltIndex(b.belt) || new Date(a.dateAchieved).getTime() - new Date(b.dateAchieved).getTime()
  );

  return (
    <div className="p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
            <Award className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Belt Progression</h1>
            <p className="text-sm text-muted-foreground">Your journey on the mat</p>
          </div>
        </div>
        <Button size="sm" onClick={openAdd} data-testid="button-add-belt-entry">
          <Plus className="w-4 h-4 mr-1" /> Add Entry
        </Button>
      </div>

      {sortedEntries.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Award className="w-14 h-14 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-base">No belt entries yet</p>
          <p className="text-sm mt-1">Record when you received each belt or stripe</p>
          <Button className="mt-4" onClick={openAdd} data-testid="button-add-first-belt">
            <Plus className="w-4 h-4 mr-1" /> Add First Entry
          </Button>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-border" />
          <div className="space-y-4">
            {sortedEntries.map((entry, idx) => {
              const hexColor = BELT_HEX[entry.belt] || "#ccc";
              const isLast = idx === sortedEntries.length - 1;
              const stripeCount = entry.stripes ?? 0;
              return (
                <div key={entry.id} className="relative flex gap-4" data-testid={`belt-entry-${entry.id}`}>
                  <div
                    className="relative z-10 w-14 h-14 rounded-full flex items-center justify-center shrink-0 border-2 border-background shadow"
                    style={{ backgroundColor: hexColor }}
                  >
                    {isLast && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-white text-[8px] font-bold">★</span>
                      </div>
                    )}
                    <span className="text-[10px] font-bold leading-tight text-center px-1"
                      style={{ color: entry.belt === "White" ? "#555" : "#fff" }}
                    >
                      {entry.belt.toUpperCase().slice(0, 3)}
                    </span>
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-base" data-testid={`text-belt-name-${entry.id}`}>
                              {entry.belt} Belt
                            </span>
                            <BeltBadge belt={entry.belt} stripes={stripeCount} size="sm" />
                          </div>
                          {stripeCount > 0 && (
                            <div className="flex items-center gap-2 mt-1">
                              <StripeDots count={stripeCount} />
                              <span className="text-xs text-muted-foreground">{stripeCount} stripe{stripeCount !== 1 ? "s" : ""}</span>
                            </div>
                          )}
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {format(new Date(entry.dateAchieved), "MMMM d, yyyy")}
                          </p>
                          {entry.academy && (
                            <p className="text-sm text-muted-foreground">{entry.academy}</p>
                          )}
                          {entry.notes && (
                            <p className="text-sm text-muted-foreground mt-1 italic">{entry.notes}</p>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0 -mt-1 -mr-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => openEdit(entry)}
                            data-testid={`button-edit-belt-${entry.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteId(entry.id)}
                            data-testid={`button-delete-belt-${entry.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Entry" : "Add Belt / Stripe Entry"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="belt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Belt *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-belt-entry">
                          <SelectValue placeholder="Select belt" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BELT_OPTIONS.map((b) => (
                          <SelectItem key={b} value={b}>
                            <div className="flex items-center gap-2">
                              <BeltBadge belt={b} size="sm" />
                              <span>{b}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stripes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stripes</FormLabel>
                    <div className="flex gap-2">
                      {STRIPE_OPTIONS.map((s) => {
                        const active = Number(field.value) === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            data-testid={`stripe-option-${s}`}
                            onClick={() => field.onChange(s)}
                            className={`flex-1 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background text-foreground hover:bg-muted"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">Number of stripes on this belt</p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dateAchieved"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date Received *</FormLabel>
                    <FormControl>
                      <Input type="date" data-testid="input-belt-date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="academy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Academy / Gym</FormLabel>
                    <FormControl>
                      <Input data-testid="input-belt-academy" placeholder="e.g. Gracie Barra" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        data-testid="input-belt-notes"
                        placeholder="Any memories from this promotion..."
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
                <Button type="submit" data-testid="button-save-belt-entry">
                  {editingId ? "Save Changes" : "Add Entry"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this belt entry from your progression timeline.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
