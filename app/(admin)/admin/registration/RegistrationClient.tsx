"use client";
import { usePropState } from "../(utils)/hooks/usePropState";
import { bulkDelete } from "../(utils)/lib/fetchData/fetchData";

import React, { useState } from "react";
import { AuthDataTypes, RegistrationTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import Popup from "../(utils)/components/popup/popup";
import ApplicationDetail from "./ApplicationDetail";

type Props = {
  authData: AuthDataTypes;
  registrations: RegistrationTypes[];
};

export default function RegistrationClient({
  registrations: allRegistrations,
  authData,
}: Props) {
  const [isLoading, setIsloading] = useState(false);
  const [registrations, setRegistrations] = usePropState(allRegistrations ?? []);
  const [selectedRegistration, setSelectedRegistration] =
    useState<RegistrationTypes | null>(null);
  const { canView, canDelete, userData } = authData;
  const [isShowApplicationDetailPopUp, setIsShowApplicationDetailPopUp] =
    useState(false);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;

    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`))
        return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/registration", ids);
      setRegistrations((prev: any) =>
        prev.filter((val: any) => !deleted.includes(val.id)),
      );
      setIsloading(false);
      if (failed.length) alert(`${failed.length} kayıt silinemedi.`);
      return;
    }
    if (actionType === "delete") {
      if (confirm("Silmek istediğini emin misin ?")) {
        try {
          setIsloading(true);
          const res = await fetch("/api/registration", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: currentUser.id }),
          });

          if (res.ok) {
            await res.json();
            setRegistrations(
              [...registrations].filter(
                (val: any) => val.id !== currentUser.id,
              ),
            );
            setIsloading(false);
          }
        } catch (error) {
          setIsloading(false);
          console.error(error);
          return;
        }
      }
    }

    if (actionType === "showApplicationDetail") {
      setSelectedRegistration(currentUser);
      setIsShowApplicationDetailPopUp(true);
    }
  };

  return (
    <div className="w-full">
      {userData?.role === "ADMIN" || canView ? (
        <TableBuilder
          isLoading={isLoading}
          tableData={registrations}
          showAddButton={false}
          columnKey="registrationColumn"
          onAction={handleAction}
          additionalActions={[
            {
              action: "showApplicationDetail",
              actionName: "Başvuru Detayı",
              icon: "eye",
            },
          ]}
          showEditRow={false}
          enableBulkDelete={canDelete}
          showDeleteRow={canDelete}
        />
      ) : null}

      <Popup
        show={isShowApplicationDetailPopUp && Boolean(selectedRegistration)}
        onClose={() => setIsShowApplicationDetailPopUp(false)}
        title={selectedRegistration?.name}
        subtitle="Başvuru Detayı"
        size="lg"
      >
        {selectedRegistration ? (
          <ApplicationDetail registration={selectedRegistration} />
        ) : null}
      </Popup>
    </div>
  );
}
