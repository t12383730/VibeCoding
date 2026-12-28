const expenseForm = document.getElementById("expense-form");
const itemInput = document.getElementById("expense-item");
const categoryInput = document.getElementById("expense-category");
const amountInput = document.getElementById("expense-amount");
const totalAmount = document.getElementById("total-amount");
const recordCount = document.getElementById("record-count");
const expenseList = document.getElementById("expense-list");
const dataJson = document.getElementById("data-json");
const formFeedback = document.getElementById("form-feedback");

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function setFieldError(input, messageId, message) {
  const error = document.getElementById(messageId);
  error.textContent = message;

  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function renderExpenses() {
  const today = getLocalDate();
  const todayTotal = expenseData
    .filter(expense => expense.date === today)
    .reduce((sum, expense) => sum + expense.amount, 0);

  totalAmount.textContent = todayTotal.toLocaleString("zh-TW");
  recordCount.textContent = expenseData.length
    ? "共 " + expenseData.length + " 筆"
    : "尚無支出";
  expenseList.replaceChildren();

  if (expenseData.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "尚無支出";
    expenseList.append(emptyState);
  } else {
    for (const expense of expenseData) {
      const row = document.createElement("article");
      row.className = "expense-row";

      const info = document.createElement("div");
      info.className = "expense-info";

      const name = document.createElement("h3");
      name.className = "expense-name";
      name.textContent = expense.item;

      const meta = document.createElement("div");
      meta.className = "expense-meta";

      const category = document.createElement("span");
      category.className = "category-badge";
      category.textContent = expense.category;

      const date = document.createElement("time");
      date.className = "expense-date";
      date.dateTime = expense.date;
      date.textContent = expense.date;

      meta.append(category, date);
      info.append(name, meta);

      const amount = document.createElement("p");
      amount.className = "expense-value";
      amount.textContent = expense.amount.toLocaleString("zh-TW") + " 元";

      row.append(info, amount);
      expenseList.append(row);
    }
  }

  dataJson.textContent = JSON.stringify(expenseData, null, 2);
}

function clearFieldError(input, messageId) {
  setFieldError(input, messageId, "");
  formFeedback.textContent = "";
}

itemInput.addEventListener("input", () => {
  clearFieldError(itemInput, "expense-item-error");
});

categoryInput.addEventListener("change", () => {
  clearFieldError(categoryInput, "expense-category-error");
});

amountInput.addEventListener("input", () => {
  clearFieldError(amountInput, "expense-amount-error");
});

expenseForm.addEventListener("submit", event => {
  event.preventDefault();

  const item = itemInput.value.trim();
  const category = categoryInput.value;
  const amount = amountInput.valueAsNumber;

  setFieldError(
    itemInput,
    "expense-item-error",
    item ? "" : "請輸入支出項目。"
  );
  setFieldError(
    categoryInput,
    "expense-category-error",
    category ? "" : "請選擇分類。"
  );
  setFieldError(
    amountInput,
    "expense-amount-error",
    Number.isSafeInteger(amount) && amount > 0
      ? ""
      : "請輸入大於 0 的整數金額。"
  );

  if (
    !item ||
    !category ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    formFeedback.textContent = "請修正欄位中的錯誤，資料尚未新增。";
    if (!item) {
      itemInput.focus();
    } else if (!category) {
      categoryInput.focus();
    } else {
      amountInput.focus();
    }
    return;
  }

  expenseData.push({
    id: nextExpenseId,
    date: getLocalDate(),
    item,
    category,
    amount
  });
  nextExpenseId++;

  setFieldError(itemInput, "expense-item-error", "");
  setFieldError(categoryInput, "expense-category-error", "");
  setFieldError(amountInput, "expense-amount-error", "");
  itemInput.value = "";
  amountInput.value = "";
  formFeedback.textContent = "已新增一筆支出。";
  renderExpenses();
  itemInput.focus();
});

renderExpenses();
