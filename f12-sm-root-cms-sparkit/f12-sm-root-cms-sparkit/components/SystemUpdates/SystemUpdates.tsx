import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  LockOutlined,
  OpenInNew,
  Refresh,
  Security,
  SystemUpdateAlt,
  Visibility,
  VisibilityOff,
  WarningAmber,
} from "@mui/icons-material";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

interface StackItem {
  name: string;
  current: string;
  latest: string;
  status: "up-to-date" | "patch" | "minor" | "major" | "unknown";
  outdated: boolean;
  autoUpdatable: boolean;
  registryUrl?: string;
}

interface StackProject {
  id: string;
  name: string;
  path?: string;
  ecosystem: string;
  autoUpdatable: boolean;
  items: StackItem[];
}

interface CheckPayload {
  checkedAt: string;
  manifestSource: string;
  autoUpdateCapability: {
    supported: boolean;
    mode: string;
    label: string;
    description: string;
  };
  summary: {
    totalChecked: number;
    outdatedCount: number;
    safeUpdateCount: number;
    majorUpdateCount: number;
    upToDateCount: number;
  };
  stacks: StackProject[];
  recentLogs: Array<{
    action?: string;
    status?: string;
    mode?: string;
    targets?: string[];
    triggeredByEmail?: string;
    message?: string;
    workflowUrl?: string;
    createdAt?: string;
  }>;
}

const API_BASE = (process.env.APIURL || "").replace(/\/$/, "");

function statusChipProps(status: StackItem["status"]) {
  switch (status) {
    case "up-to-date":
      return { label: "Up to Date", color: "success" as const };
    case "patch":
      return { label: "Patch Update", color: "info" as const };
    case "minor":
      return { label: "Minor Update", color: "warning" as const };
    case "major":
      return { label: "Major Update", color: "error" as const };
    default:
      return { label: "Check Failed", color: "default" as const };
  }
}

export default function SystemUpdates() {
  const { data: session }: any = useSession();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CheckPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [onlyOutdated, setOnlyOutdated] = useState(false);
  const [search, setSearch] = useState("");

  // Auto-update configuration & password confirmation modal state
  const [updateMode, setUpdateMode] = useState<"safe" | "all">("safe");
  const [selectedTargets, setSelectedTargets] = useState<string[]>([
    "backend",
    "rootCms",
    "userCms",
    "utlCms",
    "mobile",
  ]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [modalError, setModalError] = useState("");
  const [applying, setApplying] = useState(false);
  const [githubRuns, setGithubRuns] = useState<any[]>([]);
  const [liveTracking, setLiveTracking] = useState(false);
  const lastHandledCompletedRunRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const accessToken = session?.accessToken as string | undefined;

  const fetchStackSnapshot = async (token: string) => {
    const res = await fetch(`${API_BASE}/user/cms/system-updates/check`, {
      headers: {
        "Content-Type": "application/json",
        authorization: token,
      },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      throw new Error(json?.meta?.message || `Request failed (${res.status})`);
    }
    const statusRes = await fetch(`${API_BASE}/user/cms/system-updates/status`, {
      headers: {
        "Content-Type": "application/json",
        authorization: token,
      },
    });
    const statusJson = await statusRes.json().catch(() => ({}));
    const runs =
      statusRes.ok && statusJson?.success
        ? statusJson.data?.githubRuns || []
        : [];
    return { checkData: json.data as CheckPayload, runs };
  };

  const refreshStatus = async () => {
    if (!accessToken) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const { checkData, runs } = await fetchStackSnapshot(accessToken);
      setData(checkData);
      setGithubRuns(runs);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not load stack update status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    fetch(`${API_BASE}/user/cms/system-updates/check`, {
      headers: {
        "Content-Type": "application/json",
        authorization: accessToken,
      },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, status: res.status, json })))
      .then(async ({ ok, status, json }) => {
        if (!active) return;
        if (!ok || !json?.success) {
          throw new Error(json?.meta?.message || `Request failed (${status})`);
        }
        setData(json.data);
        setErrorMsg("");
        try {
          const statusRes = await fetch(`${API_BASE}/user/cms/system-updates/status`, {
            headers: {
              "Content-Type": "application/json",
              authorization: accessToken,
            },
          });
          const statusJson = await statusRes.json().catch(() => ({}));
          if (active && statusRes.ok && statusJson?.success) {
            setGithubRuns(statusJson.data?.githubRuns || []);
          }
        } catch (_) {}
      })
      .catch((err: any) => {
        if (active) {
          setErrorMsg(err?.message || "Could not load stack update status.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  const toggleTarget = (id: string) => {
    setSelectedTargets((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenConfirm = () => {
    if (selectedTargets.length === 0) {
      toast.warning("Select at least one website application to update.");
      return;
    }
    setPassword("");
    setShowPassword(false);
    setModalError("");
    setConfirmOpen(true);
  };

  const handleApplyUpdates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setModalError("Please enter your Super Admin password.");
      return;
    }
    setApplying(true);
    setModalError("");
    try {
      const res = await fetch(`${API_BASE}/user/cms/system-updates/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: session?.accessToken || "",
        },
        body: JSON.stringify({
          password,
          mode: updateMode,
          targets: selectedTargets,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setModalError(
          json?.meta?.message || `Update rejected (HTTP ${res.status}).`
        );
        await refreshStatus();
        return;
      }
      setConfirmOpen(false);
      setPassword("");
      setLiveTracking(true);
      toast.success(
        json?.data?.message ||
          "Super Admin password verified. Website stack update started."
      );
      await refreshStatus();
    } catch (err: any) {
      setModalError(err?.message || "Failed to trigger website auto-update.");
    } finally {
      setApplying(false);
    }
  };

  const activeRun = githubRuns.find(
    (run) => run.status === "queued" || run.status === "in_progress" || run.status === "waiting"
  );
  const activeRunId = activeRun?.id ?? null;
  const shouldPoll = liveTracking || activeRunId !== null;

  useEffect(() => {
    if (!shouldPoll || !accessToken) return;
    let sawInFlight = activeRunId !== null;

    const pollTimer = setInterval(async () => {
      try {
        const statusRes = await fetch(`${API_BASE}/user/cms/system-updates/status`, {
          headers: {
            "Content-Type": "application/json",
            authorization: accessToken,
          },
        });
        const statusJson = await statusRes.json().catch(() => ({}));
        if (!mountedRef.current || !statusRes.ok || !statusJson?.success) return;

        const runs: any[] = statusJson.data?.githubRuns || [];
        const latest = runs[0];
        if (!latest) return;

        if (latest.status === "queued" || latest.status === "in_progress" || latest.status === "waiting") {
          sawInFlight = true;
          setGithubRuns(runs);
          return;
        }

        if (
          latest.status === "completed" &&
          sawInFlight &&
          lastHandledCompletedRunRef.current !== latest.id
        ) {
          lastHandledCompletedRunRef.current = latest.id;
          // Fetch fresh stack counts BEFORE stopping liveTracking so cleanup does not abort refresh
          const checkRes = await fetch(`${API_BASE}/user/cms/system-updates/check`, {
            headers: {
              "Content-Type": "application/json",
              authorization: accessToken,
            },
          });
          const checkJson = await checkRes.json().catch(() => ({}));
          if (!mountedRef.current) return;
          if (checkRes.ok && checkJson?.success) {
            setData(checkJson.data);
          }
          setGithubRuns(runs);
          setLiveTracking(false);
          if (latest.conclusion === "success") {
            toast.success("Auto-update & builds completed! Live counts refreshed.");
          } else {
            toast.error(`Auto-update finished with status: ${latest.conclusion || "failed"}. Check build log.`);
          }
        } else {
          setGithubRuns(runs);
        }
      } catch (_) {}
    }, 5000);

    return () => {
      clearInterval(pollTimer);
    };
  }, [shouldPoll, accessToken, activeRunId]);

  const term = search.trim().toLowerCase();
  const filteredStacks = (data?.stacks || [])
    .map((proj) => ({
      ...proj,
      items: proj.items.filter((item) => {
        if (onlyOutdated && !item.outdated) return false;
        if (term && !item.name.toLowerCase().includes(term) && !proj.name.toLowerCase().includes(term)) {
          return false;
        }
        return true;
      }),
    }))
    .filter((proj) => proj.items.length > 0);

  return (
    <Box sx={{ pb: 4 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#1F2937" }}>
            Platform Stack Monitor & Auto-Updater
          </Typography>
            <Typography variant="body2" color="text.secondary">
            Super Admin security console to inspect outdated technologies across
            Backend, Web CMS modules, and Mobile App (Android APK & iOS), and authorize verified full-system updates.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={loading ? <CircularProgress size={16} /> : <Refresh />}
            onClick={refreshStatus}
            disabled={loading}
            sx={{ borderColor: "#039C7F", color: "#039C7F" }}
          >
            Re-Scan Stacks
          </Button>
          <Button
            variant="contained"
            startIcon={<SystemUpdateAlt />}
            onClick={handleOpenConfirm}
            disabled={loading || !data}
            sx={{
              backgroundColor: "#039C7F",
              "&:hover": { backgroundColor: "#027d66" },
            }}
          >
            Auto-Update Entire Website & App
          </Button>
        </Stack>
      </Stack>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {loading && !data ? (
        <Card sx={{ p: 6, textAlign: "center" }}>
          <CircularProgress sx={{ color: "#039C7F", mb: 2 }} />
          <Typography variant="body1">
            Checking live npm, pub.dev, and Node.js LTS registries across all stacks...
          </Typography>
        </Card>
      ) : (
        data && (
          <>
            {(liveTracking || activeRun) && (
              <Card sx={{ mb: 2.5, border: "1px solid #039C7F", backgroundColor: "#F0FDFA" }}>
                <CardContent>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1.5}
                    sx={{ mb: 1 }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#065F46" }}>
                        Real-Time Cloud Auto-Update Running...
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {activeRun
                          ? `GitHub Actions Run #${activeRun.id} (${activeRun.status}) — upgrading packages, building Web & Mobile APK/iOS, and redeploying Vercel. Auto-refreshing every 5s.`
                          : "Dispatching workflow to GitHub Actions... Auto-refreshing every 5s."}
                      </Typography>
                    </Box>
                    {activeRun?.url && (
                      <Button
                        size="small"
                        variant="outlined"
                        href={activeRun.url}
                        target="_blank"
                        rel="noreferrer"
                        endIcon={<OpenInNew fontSize="small" />}
                        sx={{ borderColor: "#039C7F", color: "#039C7F" }}
                      >
                        Live Build Log
                      </Button>
                    )}
                  </Stack>
                  <LinearProgress sx={{ borderRadius: 2, "& .MuiLinearProgress-bar": { backgroundColor: "#039C7F" } }} />
                </CardContent>
              </Card>
            )}
            {data.summary.outdatedCount > 0 ? (
              <Alert
                severity="warning"
                icon={<WarningAmber />}
                sx={{ mb: 2.5, alignItems: "center" }}
              >
                <strong>
                  {data.summary.outdatedCount} outdated package(s) detected
                </strong>{" "}
                across your platform ({data.summary.safeUpdateCount} safe
                patch/minor updates, {data.summary.majorUpdateCount} major
                releases requiring review).
              </Alert>
            ) : (
              <Alert
                severity="success"
                icon={<CheckCircleOutline />}
                sx={{ mb: 2.5 }}
              >
                All tracked platform stacks are currently up to date!
              </Alert>
            )}

            {/* Summary KPI Cards */}
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={6} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="caption" color="text.secondary">
                      Outdated Packages
                    </Typography>
                    <Typography
                      variant="h4"
                      sx={{ fontWeight: 700, color: data.summary.outdatedCount > 0 ? "#D97706" : "#039C7F" }}
                    >
                      {data.summary.outdatedCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      out of {data.summary.totalChecked} tracked
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="caption" color="text.secondary">
                      Safe Auto-Updates
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: "#0284C7" }}>
                      {data.summary.safeUpdateCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Patch & minor releases
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="caption" color="text.secondary">
                      Major Upgrades
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: "#DC2626" }}>
                      {data.summary.majorUpdateCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      May contain breaking changes
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="caption" color="text.secondary">
                      Up to Date
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: "#039C7F" }}>
                      {data.summary.upToDateCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Checked {new Date(data.checkedAt).toLocaleTimeString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Auto-Update Controls */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", md: "center" }}
                  spacing={2}
                >
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                      <Security sx={{ color: "#039C7F", fontSize: 20 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Website & Mobile Auto-Update Configuration
                      </Typography>
                      <Chip
                        size="small"
                        label={data.autoUpdateCapability.label}
                        color={data.autoUpdateCapability.supported ? "success" : "warning"}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {data.autoUpdateCapability.description}
                    </Typography>

                    <RadioGroup
                      row
                      value={updateMode}
                      onChange={(e) => setUpdateMode(e.target.value as "safe" | "all")}
                    >
                      <FormControlLabel
                        value="safe"
                        control={<Radio size="small" />}
                        label="Safe Updates Only (Patch & Minor — Recommended)"
                      />
                      <FormControlLabel
                        value="all"
                        control={<Radio size="small" />}
                        label="Full Upgrade (Includes Major Versions)"
                      />
                    </RadioGroup>

                    <Stack direction="row" flexWrap="wrap" gap={1.5} sx={{ mt: 0.5 }}>
                      {[
                        { id: "backend", label: "Backend API (f12-sm)" },
                        { id: "rootCms", label: "Main CMS Host" },
                        { id: "userCms", label: "User CMS Remote" },
                        { id: "utlCms", label: "Utilities CMS Remote" },
                        { id: "mobile", label: "Mobile App (Android APK & iOS IPA)" },
                      ].map((target) => (
                        <FormControlLabel
                          key={target.id}
                          control={
                            <Checkbox
                              size="small"
                              checked={selectedTargets.includes(target.id)}
                              onChange={() => toggleTarget(target.id)}
                            />
                          }
                          label={target.label}
                        />
                      ))}
                    </Stack>
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<LockOutlined />}
                    onClick={handleOpenConfirm}
                    sx={{
                      backgroundColor: "#039C7F",
                      "&:hover": { backgroundColor: "#027d66" },
                      whiteSpace: "nowrap",
                    }}
                  >
                    Password & Update System
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Filters */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ mb: 2 }}
            >
              <TextField
                size="small"
                placeholder="Filter package or project..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: 260, backgroundColor: "#fff" }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={onlyOutdated}
                    onChange={(e) => setOnlyOutdated(e.target.checked)}
                  />
                }
                label="Show outdated packages only"
              />
            </Stack>

            {/* Grouped Stacks */}
            <Stack spacing={2.5} sx={{ mb: 3 }}>
              {filteredStacks.length === 0 ? (
                <Card sx={{ p: 3, textAlign: "center" }}>
                  <Typography color="text.secondary">
                    No packages match the current filter.
                  </Typography>
                </Card>
              ) : (
                filteredStacks.map((proj) => {
                  const outdatedInProj = proj.items.filter((i) => i.outdated).length;
                  return (
                    <Card key={proj.id}>
                      <CardContent>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1.5 }}
                        >
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                              {proj.name}
                            </Typography>
                            {proj.path && (
                              <Typography variant="caption" color="text.secondary">
                                {proj.path} ({proj.ecosystem})
                              </Typography>
                            )}
                          </Box>
                          <Stack direction="row" spacing={1}>
                            <Chip
                              size="small"
                              label={
                                outdatedInProj > 0
                                  ? `${outdatedInProj} Outdated`
                                  : "All Up to Date"
                              }
                              color={outdatedInProj > 0 ? "warning" : "success"}
                            />
                            {proj.id === "mobile" ? (
                              <Chip size="small" color="info" variant="outlined" label="APK & iOS Cloud Build" />
                            ) : !proj.autoUpdatable ? (
                              <Chip size="small" variant="outlined" label="Manual SDK Update" />
                            ) : null}
                          </Stack>
                        </Stack>

                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                                <TableCell sx={{ fontWeight: 700 }}>Stack / Package</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Current Version</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Latest Stable</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>
                                  Registry
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {proj.items.map((item) => {
                                const chip = statusChipProps(item.status);
                                return (
                                  <TableRow key={`${proj.id}-${item.name}`}>
                                    <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                                      {item.name}
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: "monospace" }}>
                                      {item.current}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontFamily: "monospace",
                                        fontWeight: item.outdated ? 700 : 400,
                                        color: item.outdated ? "#B45309" : "inherit",
                                      }}
                                    >
                                      {item.latest}
                                    </TableCell>
                                    <TableCell>
                                      <Chip size="small" label={chip.label} color={chip.color} />
                                    </TableCell>
                                    <TableCell align="right">
                                      {item.registryUrl && (
                                        <IconButton
                                          size="small"
                                          href={item.registryUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          <OpenInNew fontSize="inherit" />
                                        </IconButton>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </Stack>

            {/* GitHub Workflow Runs (if linked) & Audit Logs */}
            {githubRuns.length > 0 && (
              <Card sx={{ mb: 2.5 }}>
                <CardContent>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Recent Cloud Auto-Update Workflow Runs
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Run ID</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Conclusion</TableCell>
                        <TableCell>APK / iOS Builds</TableCell>
                        <TableCell>Started</TableCell>
                        <TableCell align="right">Build Log</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {githubRuns.map((run) => (
                        <TableRow key={run.id}>
                          <TableCell>{run.id}</TableCell>
                          <TableCell>{run.status}</TableCell>
                          <TableCell
                            sx={{
                              fontWeight: 600,
                              color:
                                run.conclusion === "success"
                                  ? "#15803D"
                                  : run.conclusion === "failure"
                                    ? "#B91C1C"
                                    : "inherit",
                            }}
                          >
                            {run.conclusion || "in progress"}
                          </TableCell>
                          <TableCell>
                            {Array.isArray(run.artifacts) && run.artifacts.length > 0 ? (
                              <Stack direction="row" spacing={0.5} flexWrap="wrap">
                                {run.artifacts.map((art: any) => (
                                  <Chip
                                    key={art.id || art.name}
                                    size="small"
                                    color="success"
                                    label={`${art.name}${art.sizeInBytes ? ` (${(art.sizeInBytes / (1024 * 1024)).toFixed(1)} MB)` : ""}`}
                                    component="a"
                                    href={`${run.url}#artifacts`}
                                    target="_blank"
                                    rel="noreferrer"
                                    clickable
                                  />
                                ))}
                              </Stack>
                            ) : (
                              <Typography variant="caption" color="text.secondary">
                                {run.status === "completed"
                                  ? run.conclusion === "failure"
                                    ? "Build failed (see View Run)"
                                    : "Web/Backend only"
                                  : "Building..."}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>{new Date(run.createdAt).toLocaleString()}</TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              href={run.url}
                              target="_blank"
                              rel="noreferrer"
                              endIcon={<OpenInNew fontSize="small" />}
                            >
                              View Run
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  Super Admin Update Audit Trail
                </Typography>
                {data.recentLogs.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No update attempts recorded yet.
                  </Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Mode</TableCell>
                        <TableCell>Authorized By</TableCell>
                        <TableCell>Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.recentLogs.map((log, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={log.status || "LOG"}
                              color={
                                log.status === "DISPATCHED" || log.status === "COMPLETED"
                                  ? "success"
                                  : log.status?.includes("REJECTED") || log.status?.includes("FAILED")
                                  ? "error"
                                  : "warning"
                              }
                            />
                          </TableCell>
                          <TableCell>{log.mode || "-"}</TableCell>
                          <TableCell>{log.triggeredByEmail || "-"}</TableCell>
                          <TableCell>{log.message || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </>
        )
      )}

      {/* Super Admin Password Verification Modal */}
      <Dialog
        open={confirmOpen}
        onClose={() => !applying && setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleApplyUpdates}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Authorize Full System Auto-Update
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              This will run a <strong>{updateMode === "all" ? "Full Upgrade (including Major)" : "Safe Patch & Minor"}</strong> update
              for: <strong>{selectedTargets.join(", ")}</strong>, verify builds (plus rebuild Android APK & iOS IPA if Mobile is selected), and deploy live services.
            </Alert>
            <Typography variant="body2" sx={{ mb: 2 }}>
              For security, enter your <strong>Super Admin password</strong> to
              confirm and trigger this update:
            </Typography>
            <TextField
              fullWidth
              autoFocus
              required
              type={showPassword ? "text" : "password"}
              label="Super Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={applying}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {modalError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {modalError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setConfirmOpen(false)} disabled={applying}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={applying}
              startIcon={applying ? <CircularProgress size={16} color="inherit" /> : <LockOutlined />}
              sx={{
                backgroundColor: "#039C7F",
                "&:hover": { backgroundColor: "#027d66" },
              }}
            >
              {applying ? "Verifying & Updating..." : "Verify Password & Start Update"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
