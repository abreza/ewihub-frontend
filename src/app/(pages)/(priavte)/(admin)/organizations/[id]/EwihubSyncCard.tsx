"use client";

import { useState, type FormEvent } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent,
  DialogTitle, LinearProgress, Skeleton, Stack, TextField, Typography,
} from "@mui/material";
import SyncRoundedIcon from "@mui/icons-material/SyncRounded";
import {
  api,
  type SyncJobRo,
  useOrganizationControllerGetLatestEwihubSyncQuery,
  useOrganizationControllerSyncFromEwihubMutation,
} from "@/lib/redux/api/generatedApi";
import { useAppDispatch } from "@/lib/redux/hooks";

const syncById = api.endpoints.organizationControllerGetEwihubSync;
const POLLING_INTERVAL_MS = 3000;

function isActiveSync(job?: SyncJobRo) {
  return job?.status === "queued" || job?.status === "running";
}

function SyncStatus({ job }: { job: SyncJobRo }) {
  if (isActiveSync(job)) {
    const total = job.totalProfiles ?? 0;
    const processed = job.processedProfiles ?? 0;
    const progress = total > 0 ? Math.min((processed / total) * 100, 100) : undefined;
    const message = job.status === "queued"
      ? "Sync is queued"
      : total > 0 ? `${processed} of ${total} profiles checked` : "Preparing to import profiles";

    return (
      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="body2" role="status">{message}</Typography>
        <LinearProgress
          aria-label="Sync progress"
          variant={progress === undefined ? "indeterminate" : "determinate"}
          value={progress}
        />
        <Typography variant="body2" color="text.secondary">
          You can leave this page and return for the result.
        </Typography>
      </Stack>
    );
  }

  const { result } = job;
  const failed = job.status === "failed" || result?.success === false;

  return (
    <Alert severity={failed ? "error" : result?.errors.length ? "warning" : "success"} sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {job.error ?? result?.message ?? (failed ? "Sync failed. Start a new sync to try again." : "Sync complete")}
      </Typography>
      {result && (
        <Typography variant="body2">
          {result.totalScraped} scraped · {result.created} created · {result.updated} updated
          {result.errors.length > 0 && ` · ${result.errors.length} errors`}
        </Typography>
      )}
      {job.finishedAt && (
        <Typography variant="caption" component="p" color="text.secondary">
          {new Date(job.finishedAt).toLocaleString()}
        </Typography>
      )}
    </Alert>
  );
}

export default function EwihubSyncCard({ orgId }: { orgId: string }) {
  const dispatch = useAppDispatch();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedJob, setAcceptedJob] = useState<SyncJobRo>();
  const [startSync, { isLoading: isStarting, isError: startFailed, reset }] =
    useOrganizationControllerSyncFromEwihubMutation();

  const latest = useOrganizationControllerGetLatestEwihubSyncQuery(
    { id: orgId },
    { refetchOnMountOrArgChange: true },
  );
  const selectedJob = acceptedJob && acceptedJob.id !== latest.currentData?.id
    ? acceptedJob
    : latest.currentData;
  const trackedJob = isActiveSync(selectedJob) ? selectedJob : undefined;
  const jobArgs = trackedJob ? { id: orgId, jobId: trackedJob.id } : skipToken;
  const status = syncById.useQueryState(jobArgs);
  const job = status.currentData ?? selectedJob;
  const isActive = isActiveSync(job);
  const statusFailed = trackedJob
    ? !!status.error
    : !job && !!latest.error && (!("status" in latest.error) || latest.error.status !== 404);
  const isChecking = !job && latest.isLoading;
  const { refetch: refetchStatus } = syncById.useQuerySubscription(jobArgs, {
    pollingInterval: isActive ? POLLING_INTERVAL_MS : 0,
    refetchOnMountOrArgChange: true,
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEmail("");
    setPassword("");
    reset();
  };

  const handleSync = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isActive || isStarting || !email.trim() || !password.trim()) return;

    try {
      const nextJob = await startSync({
        id: orgId,
        syncEwihubDto: { email: email.trim(), password },
      }).unwrap();
      setAcceptedJob(nextJob);
      closeDialog();
    } catch {
      setAcceptedJob(undefined);
      setPassword("");
    } finally {
      void dispatch(api.endpoints.organizationControllerGetLatestEwihubSync.initiate(
        { id: orgId },
        { forceRefetch: true, subscribe: false },
      ));
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>EWI Hub sync</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Import employee data from ewihub.com using organization credentials.
        </Typography>
        {isChecking && <Skeleton variant="text" aria-label="Checking sync status" sx={{ mb: 2 }} />}
        {job && <SyncStatus job={job} />}
        {statusFailed && (
          <Alert
            severity="warning"
            action={(
              <Button
                color="inherit"
                size="small"
                onClick={() => void (trackedJob ? refetchStatus() : latest.refetch())}
                disabled={trackedJob ? status.isFetching : latest.isFetching}
              >
                Retry
              </Button>
            )}
            sx={{ mb: 2 }}
          >
            Could not refresh sync status.
          </Alert>
        )}
        <Button
          variant="outlined"
          size="small"
          startIcon={<SyncRoundedIcon />}
          onClick={() => setDialogOpen(true)}
          disabled={isActive || isStarting || isChecking}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          Sync from EWI Hub
        </Button>
      </CardContent>

      <Dialog
        open={dialogOpen}
        onClose={() => { if (!isStarting) closeDialog(); }}
        maxWidth="sm"
        fullWidth
      >
        <Box component="form" onSubmit={handleSync}>
          <DialogTitle sx={{ fontWeight: 700 }}>Sync from EWI Hub</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              {startFailed && !isActive && (
                <Alert severity="error">
                  Could not confirm the sync started. Check its status before trying again.
                </Alert>
              )}
              {isActive && <Alert severity="info">A sync is already in progress for this organization.</Alert>}
              <TextField
                label="EWI Hub email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                fullWidth
                required
                size="small"
                disabled={isActive || isStarting}
              />
              <TextField
                label="EWI Hub password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                fullWidth
                required
                size="small"
                disabled={isActive || isStarting}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={closeDialog} disabled={isStarting} sx={{ textTransform: "none" }}>
              {isActive ? "Close" : "Cancel"}
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isActive || isStarting || !email.trim() || !password.trim()}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {isStarting ? "Starting sync…" : "Start sync"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Card>
  );
}
