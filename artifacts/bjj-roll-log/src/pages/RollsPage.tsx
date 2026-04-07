import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Activity, Plus, Trash2, X, ChevronDown, ChevronUp, Trophy, Frown, Minus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getRolls, addRoll, updateRoll, deleteRoll, getOpponents, Roll, RollResult, Opponent } from "@/lib/storage";
import { SUBMISSION_OPTIONS } from "@/lib/constants";
import { BeltBadge } from "@/components/BeltBadge";
import { format } from "date-fns";

const rollSchema = z.object({
  opponentId: z.string().min(1, "Opponent is required"),
  date: z.string().min(1, "Date is required"),
  durationMinutes: z.coerce.number().min(1, "Duration must be at least 1 minute"),
  ending: z.enum(["submission", "time_limit", "gave_up", "other"]),
  submittedBy: z.enum(["me", "opponent"]).optional(),
  submissionType: z.string().optional(),
  result: z.enum(["win", "loss", "draw"]).optional(),
  notes: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.ending === "submission" && !data.submittedBy) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please select who submitted", path: ["submittedBy"] });
  }
  if (data.ending !== "submission" && !data.result) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please select the result", path: ["result"] });
  }
});

type RollForm = z.infer<typeof rollSchema>;

function ResultBadge({ result }: { result: Roll["result"] }) {
  if (result === "win") return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-900/40 text-green-400">
      <Trophy className="w-3 h-3" /> Win
    </span>
  );
  if (result === "loss") return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-900/40 text-red-400">
      <Frown className="w-3 h-3" /> Loss
    </span>
  );
  return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
      <Minus className="w-3 h-3" /> Draw
    </span>
  );
}

function EndingLabel({ roll }: { roll: Roll }) {
  if (roll.ending === "submission") {
    const who = roll.submittedBy === "me" ? "I submitted" : "Got submitted";
    return <span className="text-xs text-muted-foreground">{who}{roll.submissionType ? ` — ${roll.submissionType}` : ""}</span>;
  }
  if (roll.ending === "time_limit") return <span className="text-xs text-muted-foreground">Time limit</span>;
  if (roll.ending === "gave_up") return <span className="text-xs text-muted-foreground">Gave up</span>;
  return <span className="text-xs text-muted-foreground">Other</span>;
}

export default function RollsPage() {
  const { toast } = useToast();
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [opponents, setOpponents] = useState<Opponent[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const form = useForm<RollForm>({
    resolver: zodResolver(rollSchema),
    defaultValues: {
      opponentId: "",
      date: new Date().toISOString().split("T")[0],
      durationMinutes: 6,
      ending: undefined,
      submittedBy: undefined,
      submissionType: "",
      result: undefined,
      notes: "",
    },
  });

  const ending = form.watch("ending");

  function reload() {
    setRolls(getRolls().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setOpponents(getOpponents());
  }

  useEffect(() => { reload(); }, []);

  function openAdd() {
    setEditingId(null);
    form.reset({
      opponentId: "",
      date: new Date().toISOString().split("T")[0],
      durationMinutes: 6,
      ending: undefined,
      submittedBy: undefined,
      submissionType: "",
      result: undefined,
      notes: "",
    });
    setDialogOpen(true);
  }

  function openEdit(roll: Roll) {
    setEditingId(roll.id);
    form.reset({
      opponentId: roll.opponentId,
      date: roll.date,
      durationMinutes: roll.durationMinutes,
      ending: roll.ending,
      submittedBy: roll.submittedBy,
      submissionType: roll.submissionType || "",
      result: roll.ending !== "submission" ? roll.result : undefined,
      notes: roll.notes || "",
    });
    setDialogOpen(true);
  }

  function onSubmit(values: RollForm) {
    const opponent = opponents.find((o) => o.id === values.opponentId);

    let result: RollResult;
    if (values.ending === "submission") {
      result = values.submittedBy === "me" ? "win" : "loss";
    } else {
      result = values.result!;
    }

    const rollData = {
      opponentId: values.opponentId,
      opponentName: opponent?.name || "Unknown",
      date: values.date,
      durationMinutes: values.durationMinutes,
      ending: values.ending,
      result,
      submissionType: values.ending === "submission" ? values.submissionType || undefined : undefined,
      submittedBy: values.ending === "submission" ? values.submittedBy : undefined,
      notes: values.notes || undefined,
    };

    if (editingId) {
      updateRoll(editingId, rollData);
      toast({ title: "Roll updated!" });
    } else {
      addRoll(rollData);
      toast({ title: "Roll logged!" });
    }
    setEditingId(null);
    setDialogOpen(false);
    reload();
  }

  function confirmDelete() {
    if (!deleteId) return;
    deleteRoll(deleteId);
    toast({ title: "Roll removed" });
    setDeleteId(null);
    reload();
  }

  const opponentMap = Object.fromEntries(opponents.map((o) => [o.id, o]));

  return (
    <div className="p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
            <Activity className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Roll Log</h1>
            <p className="text-sm text-muted-foreground">{rolls.length} roll{rolls.length !== 1 ? "s" : ""} recorded</p>
          </div>
        </div>
        <Button size="sm" onClick={openAdd} data-testid="button-add-roll">
          <Plus className="w-4 h-4 mr-1" /> Log Roll
        </Button>
      </div>

      {rolls.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Activity className="w-14 h-14 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-base">No rolls logged yet</p>
          <p className="text-sm mt-1">Start tracking your training sessions</p>
          <Button className="mt-4" onClick={openAdd} data-testid="button-log-first-roll">
            <Plus className="w-4 h-4 mr-1" /> Log Your First Roll
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {rolls.map((roll) => {
            const opp = opponentMap[roll.opponentId];
            const expanded = expandedId === roll.id;
            return (
              <Card key={roll.id} data-testid={`card-roll-${roll.id}`}>
                <CardContent className="p-0">
                  <button
                    className="w-full text-left p-4 flex items-center gap-3"
                    onClick={() => setExpandedId(expanded ? null : roll.id)}
                    data-testid={`button-expand-roll-${roll.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-base truncate" data-testid={`text-roll-opponent-${roll.id}`}>
                          {roll.opponentName}
                        </span>
                        {opp && (
                          <span className="flex items-center gap-1">
                            <BeltBadge belt={opp.belt} size="sm" />
                            <span className="text-xs text-muted-foreground">{opp.belt}</span>
                          </span>
                        )}
                        <ResultBadge result={roll.result} />
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-xs text-muted-foreground">{format(new Date(roll.date), "MMM d, yyyy")}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">{roll.durationMinutes} min</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <EndingLabel roll={roll} />
                      </div>
                    </div>
                    {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" /> : <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />}
                  </button>
                  {expanded && (
                    <div className="px-4 pb-4 border-t border-border pt-3">
                      {roll.notes && <p className="text-sm text-muted-foreground mb-3">{roll.notes}</p>}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(roll)}
                          data-testid={`button-edit-roll-${roll.id}`}
                        >
                          <Pencil className="w-4 h-4 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteId(roll.id)}
                          data-testid={`button-delete-roll-${roll.id}`}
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
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Roll" : "Log a Roll"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

              <FormField
                control={form.control}
                name="opponentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Opponent *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-roll-opponent">
                          <SelectValue placeholder="Select opponent" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {opponents.length === 0 ? (
                          <SelectItem value="_none" disabled>No opponents — add one first</SelectItem>
                        ) : (
                          opponents.map((o) => (
                            <SelectItem key={o.id} value={o.id}>
                              <div className="flex items-center gap-2">
                                <BeltBadge belt={o.belt} size="sm" />
                                <span>{o.name}</span>
                                <span className="text-muted-foreground text-xs">{o.belt}</span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date *</FormLabel>
                      <FormControl>
                        <Input type="date" data-testid="input-roll-date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="durationMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (min) *</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} data-testid="input-roll-duration" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="ending"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How did it end? *</FormLabel>
                    <div className="flex flex-col gap-2">
                      {(["submission", "time_limit", "gave_up", "other"] as const).map((opt) => {
                        const labels: Record<string, string> = {
                          submission: "Submission",
                          time_limit: "Time Limit",
                          gave_up: "Gave Up",
                          other: "Other",
                        };
                        const active = field.value === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            data-testid={`ending-option-${opt}`}
                            onClick={() => {
                              field.onChange(opt);
                              form.setValue("submittedBy", undefined);
                              form.setValue("result", undefined);
                            }}
                            className={`w-full px-4 py-3 rounded-lg border text-sm font-medium transition-colors text-left ${
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background text-foreground hover:bg-muted"
                            }`}
                          >
                            {labels[opt]}
                          </button>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {ending === "submission" && (
                <>
                  <FormField
                    control={form.control}
                    name="submittedBy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Who submitted? *</FormLabel>
                        <div className="flex flex-col gap-2">
                          {(["me", "opponent"] as const).map((opt) => {
                            const label = opt === "me" ? "I submitted them" : "They submitted me";
                            const active = field.value === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                data-testid={`submit-by-${opt}`}
                                onClick={() => field.onChange(opt)}
                                className={`w-full px-4 py-3 rounded-lg border text-sm font-medium transition-colors text-left ${
                                  active
                                    ? opt === "me"
                                      ? "border-green-500 bg-green-900/20 text-green-400"
                                      : "border-red-400 bg-red-900/20 text-red-400"
                                    : "border-border bg-background text-foreground hover:bg-muted"
                                }`}
                              >
                                {label}
                                {active && (
                                  <span className="block text-xs mt-0.5 opacity-75">
                                    {opt === "me" ? "→ Win" : "→ Loss"}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="submissionType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Submission type <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-submission-type">
                              <SelectValue placeholder="Select submission" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-60 overflow-y-auto">
                            {SUBMISSION_OPTIONS.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {ending && ending !== "submission" && (
                <FormField
                  control={form.control}
                  name="result"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Result *</FormLabel>
                      <div className="grid grid-cols-3 gap-2">
                        {(["win", "loss", "draw"] as const).map((opt) => {
                          const active = field.value === opt;
                          const colorsActive: Record<string, string> = {
                            win: "border-green-500 bg-green-900/20 text-green-400",
                            loss: "border-red-400 bg-red-900/20 text-red-400",
                            draw: "border-border bg-muted text-muted-foreground",
                          };
                          return (
                            <button
                              key={opt}
                              type="button"
                              data-testid={`result-option-${opt}`}
                              onClick={() => field.onChange(opt)}
                              className={`px-3 py-3 rounded-lg border text-sm font-medium capitalize transition-colors ${
                                active
                                  ? colorsActive[opt]
                                  : "border-border bg-background text-foreground hover:bg-muted"
                              }`}
                            >
                              {opt.charAt(0).toUpperCase() + opt.slice(1)}
                            </button>
                          );
                        })}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                    <FormControl>
                      <Textarea
                        data-testid="input-roll-notes"
                        placeholder="What went well? What to improve?"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
                <Button type="submit" data-testid="button-save-roll">
                  {editingId ? "Save Changes" : "Log Roll"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this roll?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this roll from your log.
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
