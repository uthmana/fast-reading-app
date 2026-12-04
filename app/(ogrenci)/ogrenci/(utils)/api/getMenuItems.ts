import { cache } from "react";
import { prisma } from "@/prisma/prisma";

/**
 * The active student menu with its active sub items. Cached per request: the
 * layout, generateMetadata and pages all ask for it.
 */
const getMenuItems = cache(async () => {
  try {
    return await prisma.menuItem.findMany({
      where: {
        isActive: true,
      },
      include: {
        subMenu: {
          where: {
            isActive: true,
          },
          orderBy: {
            order: "asc",
          },
        },
      },
      orderBy: {
        order: "asc",
      },
    });
  } catch (error) {
    console.error(error);
    return [];
  }
});

export default getMenuItems;
