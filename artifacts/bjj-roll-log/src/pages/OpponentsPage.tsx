import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Users, Plus, Pencil, Trash2, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getOpponents, addOpponent, updateOpponent, deleteOpponent, getRolls, Opponent } from "@/lib/storage";
import { BELT_OPTIONS } from "@/lib/constants";
import { BeltBadge } from "@/components/BeltBadge";

const opponentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  belt: z.string().min(1, "Belt is required"),
  notes: z.string().optional(),
});

type OpponentForm = z.infer<typeof opponentSchema>;

export default function OpponentsPage() {
  const { toast } = useToast();
  const [opponents, setOpponents] = useState<Opponent[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const form = useForm<OpponentForm>({
    resolver: zodResolver(opponentSchema),
    defaultValues: { name: "", belt: "White", notes: "" },
  });

  function reload() {
    setOpponents(getOpponents().sort((a, b) => a.name.localeCompare(b.name)));
  }

  useEffect(() => { reload(); }, []);

  function openAdd() {
    setEditingId(null);
    form.reset({ name: "", belt: "White", notes: "" });
    setDialogOpen(true);
  }

  function openEdit(o: Opponent) {
    setEditingId(o.id);
    form.reset({ name: o.name, belt: o.belt, notes: o.notes || "" });
    setDialogOpen(true);
  }

  function onSubmit(values: OpponentForm) {
    if (editingId) {
      updateOpponent(editingId, values);
      toast({ title: "Opponent updated" });
    } else {
      addOpponent(values);
      toast({ title: "Opponent added" });
    }
    setDialogOpen(false);
    reload();
  }

  function confirmDelete() {
    if (!deleteId) return;
    deleteOpponent(deleteId);
    toast({ title: "Opponent removed" });
    setDeleteId(null);
    reload();
  }

  function getRollCount(opponentId: string) {
    return getRolls().filter((r) => r.opponentId === opponentId).length;
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Opponents</h1>
            <p className="text-sm text-muted-foreground">{opponents.length} training partner{opponents.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
        <Button size="sm" onClick={openAdd} data-testid="button-add-opponent">
          <Plus className="w-4 h-4 mr-1" /> Add
        </Button>
      </div>

      {opponents.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-14 h-14 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-base">No opponents yet</p>
          <p className="text-sm mt-1">Add your training partners to get started</p>
          <Button className="mt-4" onClick={openAdd} data-testid="button-add-first-opponent">
            <Plus className="w-4 h-4 mr-1" /> Add Opponent
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {opponents.map((o) => {
            const rollCount = getRollCount(o.id);
            const expanded = expandedId === o.id;
            return (
              <Card key={o.id} data-testid={`card-opponent-${o.id}`} className="overflow-hidden">
                <CardContent className="p-0">
                  <button
                    className="w-full text-left p-4 flex items-center gap-3"
                    onClick={() => setExpandedId(expanded ? null : o.id)}
                    data-testid={`button-expand-opponent-${o.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-base truncate" data-testid={`text-opponent-name-${o.id}`}>{o.name}</span>
                        <BeltBadge belt={o.belt} size="sm" />
                        <span className="text-sm text-muted-foreground">{o.belt}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {rollCount} roll{rollCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                    {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                  </button>
                  {expanded && (
                    <div className="px-4 pb-4 border-t border-border pt-3">
                      {o.notes && <p className="text-sm text-muted-foreground mb-3">{o.notes}</p>}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(o)}
                          data-testid={`button-edit-opponent-${o.id}`}
                        >
                          <Pencil className="w-4 h-4 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteId(o.id)}
                          data-testid={`button-delete-opponent-${o.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Opponent" : "Add Opponent"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input data-testid="input-opponent-name" placeholder="Training partner's name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="belt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Belt *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-opponent-belt">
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
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        data-testid="input-opponent-notes"
                        placeholder="Any notes about this training partner..."
                        rows={3}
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
                <Button type="submit" data-testid="button-save-opponent">
                  {editingId ? "Save Changes" : "Add Opponent"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete opponent?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the opponent. Their rolls will remain in your log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
