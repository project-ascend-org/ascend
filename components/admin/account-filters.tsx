"use client";

import Form from "next/form";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountRoles } from "@/lib/admin/accounts";
import type { ClassOption } from "@/lib/admin/queries";

export type AccountFilterValues = {
  q: string;
  school: string;
  class: string;
  role: string;
};

const all = "all";

// Filters the accounts list through the page's address, so a filtered list
// can be reloaded or shared.
export function AccountFilters({
  classes,
  values,
}: {
  classes: ClassOption[];
  values: AccountFilterValues;
}) {
  const t = useTranslations("Admin.accounts");
  const tRoles = useTranslations("Admin.roles");
  const [school, setSchool] = useState(values.school || all);
  const [classId, setClassId] = useState(values.class || all);
  const [role, setRole] = useState(values.role || all);
  const schools = [
    ...new Map(classes.map((c) => [c.schoolId, c.schoolName])).entries(),
  ];
  const schoolClasses = classes.filter(
    (c) => school === all || c.schoolId === school,
  );

  return (
    <Form action="/admin/accounts" className="flex flex-wrap items-end gap-2">
      <Input
        name="q"
        defaultValue={values.q}
        placeholder={t("search")}
        aria-label={t("search")}
        className="w-56"
      />

      <Select
        value={school}
        onValueChange={(value) => {
          setSchool(value);
          setClassId(all);
        }}
      >
        <SelectTrigger aria-label={t("school")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={all}>{t("allSchools")}</SelectItem>
          {schools.map(([id, name]) => (
            <SelectItem key={id} value={id}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={classId} onValueChange={setClassId}>
        <SelectTrigger aria-label={t("class")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={all}>{t("allClasses")}</SelectItem>
          {schoolClasses.map((option) => (
            <SelectItem key={option.classId} value={option.classId}>
              {school === all
                ? `${option.schoolName} · ${option.className}`
                : option.className}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={role} onValueChange={setRole}>
        <SelectTrigger aria-label={t("role")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={all}>{t("allRoles")}</SelectItem>
          {accountRoles.map((value) => (
            <SelectItem key={value} value={value}>
              {tRoles(value)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* "All" leaves the filter out of the address. */}
      <input
        type="hidden"
        name="school"
        value={school}
        disabled={school === all}
      />
      <input
        type="hidden"
        name="class"
        value={classId}
        disabled={classId === all}
      />
      <input type="hidden" name="role" value={role} disabled={role === all} />

      <Button type="submit" variant="outline">
        {t("filter")}
      </Button>
    </Form>
  );
}
