import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
} from "@mui/material";

import { useState } from "react";

import toast from "react-hot-toast";

import { reportService } from "../../../services/reportService";

interface Props {
  open: boolean;
  onClose: () => void;

  targetType: "POST" | "COMMENT";

  targetId: string;

  reportedUserId: string;
}

export default function ReportDialog({
  open,
  onClose,
  targetType,
  targetId,
  reportedUserId,
}: Props) {
  const [violation, setViolation] = useState("SPAM");

  const [details, setDetails] = useState("");

  const submit = async () => {
    try {
      await reportService.createReport({
        target_type: targetType,
        target_id: targetId,
        reported_user_id: reportedUserId,
        violation_type: violation as any,
        details,
      });

      toast.success("Report submitted");

      onClose();
    } catch {
      toast.error("Failed to report");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Report Content</DialogTitle>

      <DialogContent>
        <TextField
          select
          fullWidth
          margin="normal"
          label="Violation"
          value={violation}
          onChange={(e) => setViolation(e.target.value)}
        >
          <MenuItem value="SPAM">Spam</MenuItem>

          <MenuItem value="ABUSIVE_LANGUAGE">Abusive Language</MenuItem>

          <MenuItem value="HATE_SPEECH">Hate Speech</MenuItem>

          <MenuItem value="ADULT_CONTENT">Adult Content</MenuItem>

          <MenuItem value="MULTIPLE_VIOLATIONS">Multiple Violations</MenuItem>

          <MenuItem value="OTHER">Other</MenuItem>
        </TextField>

        <TextField
          fullWidth
          multiline
          rows={4}
          margin="normal"
          label="Details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>

        <Button variant="contained" onClick={submit}>
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}
