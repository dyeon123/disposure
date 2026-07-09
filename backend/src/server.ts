import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 4000;

const dashboardReportItems = [
  {
    id: 1,
    code: "RPT-01",
    title: "회사의 개요",
    department: "재정팀",
    dueDate: "2026-07-25",
    writeStatus: "작성중",
    reviewStatus: "대기",
    attachmentCount: 0,
    lastUpdatedAt: "2026-07-09 14:32",
  },
  {
    id: 2,
    code: "RPT-02",
    title: "회사의 연혁",
    department: "브랜드커뮤니케이션팀",
    dueDate: "2026-07-25",
    writeStatus: "제출완료",
    reviewStatus: "검토완료",
    attachmentCount: 2,
    lastUpdatedAt: "2026-07-09 10:15",
  },
  {
    id: 3,
    code: "RPT-03",
    title: "자본금 변동사항",
    department: "재정팀",
    dueDate: "2026-07-25",
    writeStatus: "미제출",
    reviewStatus: "대기",
    attachmentCount: 0,
    lastUpdatedAt: "-",
  },
];

const assigneeTasks = [
  {
    id: 1,
    code: "RPT-02",
    title: "회사의 연혁",
    reportName: "2026년 반기보고서",
    department: "브랜드커뮤니케이션팀",
    assignee: "박지연",
    dueDate: "2026-07-25",
    status: "수정요청",
    value: "5",
    unit: "건",
    description: "주요 연혁 변경사항 5건을 제출합니다.",
    sourceLink: "https://example.com/history",
    fileName: "연혁_변경사항.xlsx",
    revisionReason: "2026년 5월 조직개편 내역이 누락되었습니다.",
  },
  {
    id: 2,
    code: "RPT-06",
    title: "사업의 내용",
    reportName: "2026년 반기보고서",
    department: "브랜드커뮤니케이션팀",
    assignee: "박지연",
    dueDate: "2026-07-25",
    status: "작성중",
    value: "",
    unit: "",
    description: "",
    sourceLink: "",
    fileName: "",
    revisionReason: "",
  },
];

const templates = [
  {
    id: 1,
    code: "RPT-01",
    title: "회사의 개요",
    department: "재정팀",
    assignee: "김민수",
    dueDate: "2026-07-25",
    guide: "회사 기본 현황, 자본금, 설립일 등 주요 정보를 입력하세요.",
    fields: [
      {
        id: 1,
        label: "자본금",
        fieldType: "AMOUNT",
        unit: "원",
        required: true,
      },
      {
        id: 2,
        label: "설립일",
        fieldType: "DATE",
        unit: "",
        required: true,
      },
    ],
  },
  {
    id: 2,
    code: "RPT-02",
    title: "회사의 연혁",
    department: "브랜드커뮤니케이션팀",
    assignee: "박지연",
    dueDate: "2026-07-25",
    guide: "보고기간 중 주요 연혁 변경사항을 입력하세요.",
    fields: [
      {
        id: 3,
        label: "주요 변경 건수",
        fieldType: "NUMBER",
        unit: "건",
        required: true,
      },
      {
        id: 4,
        label: "변경 내용 설명",
        fieldType: "TEXTAREA",
        unit: "",
        required: true,
      },
    ],
  },
];

app.get("/", (_req, res) => {
  res.send("Disclosure workflow backend is running.");
});

app.get("/api/v1/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend server is running",
  });
});

app.get("/api/v1/dashboard/reports/:reportId", (req, res) => {
  const submittedCount = dashboardReportItems.filter(
    (item) => item.writeStatus === "제출완료"
  ).length;

  const progress = Math.round(
    (submittedCount / dashboardReportItems.length) * 100
  );

  res.json({
    reportId: req.params.reportId,
    reportName: "2026년 반기보고서",
    targetYear: 2026,
    period: "반기",
    ownerDepartment: "재정팀",
    manager: "김민수",
    dueDate: "2026-08-14",
    progress,
    items: dashboardReportItems,
    validationSummary: {
      numberError: 0,
      unitError: 1,
      missingValue: 1,
      previousData: 1,
    },
    approvalStatus: [
      {
        step: "담당자 검토",
        status: "완료",
        approver: "김민수",
        approvedAt: "2026-07-09 10:12",
      },
      {
        step: "팀장 승인",
        status: "완료",
        approver: "이정훈",
        approvedAt: "2026-07-09 10:45",
      },
      {
        step: "임원 승인",
        status: "대기",
        approver: "-",
        approvedAt: "-",
      },
    ],
  });
});

app.get("/api/v1/assignee/tasks", (_req, res) => {
  res.json({
    assignee: "박지연",
    department: "브랜드커뮤니케이션팀",
    tasks: assigneeTasks,
  });
});

app.get("/api/v1/templates", (_req, res) => {
  res.json({
    reportName: "2026년 반기보고서",
    templates,
  });
});

app.listen(PORT, () => {
  console.log("NEW BACKEND SERVER IS RUNNING");
  console.log(`Backend server running on http://localhost:${PORT}`);
});