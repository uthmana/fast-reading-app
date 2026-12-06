"use client";
import { usePropState } from "../(utils)/hooks/usePropState";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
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
  const [registrations, setRegistrations] = usePropState(allRegistrations ?? []);
  const [selectedRegistration, setSelectedRegistration] =
    useState<RegistrationTypes | null>(null);
  const { canView, canDelete, userData } = authData;
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/registration",
    onDeleted: (ids) =>
      setRegistrations((prev: any) =>
        prev.filter((row: any) => !ids.includes(row.id)),
      ),
  });
  const [isShowApplicationDetailPopUp, setIsShowApplicationDetailPopUp] =
    useState(false);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(currentUser);

    if (actionType === "showApplicationDetail") {
      setSelectedRegistration(currentUser);
      setIsShowApplicationDetailPopUp(true);
    }
  };

  return (
    <div className="w-full">
      {userData?.role === "ADMIN" || canView ? (
        <TableBuilder
          exportFileName="basvurular.xlsx"
          isLoading={isDeleting}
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
