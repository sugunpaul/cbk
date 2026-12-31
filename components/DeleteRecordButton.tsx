"use client";

import { deleteRecord } from "@/app/admin/actions";

export function DeleteRecordButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteRecord}
      onSubmit={(event) => {
        if (!window.confirm(`Permanently delete the record for ${name}?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="admin-delete" aria-label={`Delete record for ${name}`}>
        Delete
      </button>
    </form>
  );
}
