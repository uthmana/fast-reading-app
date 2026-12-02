import { IconType } from "react-icons";
import {
  MdAssessment,
  MdAssignment,
  MdBusiness,
  MdCategory,
  MdClass,
  MdFitnessCenter,
  MdList,
  MdMenu,
  MdMenuBook,
  MdOutlineArticle,
  MdPeople,
  MdPersonAdd,
  MdSchool,
  MdTranslate,
} from "react-icons/md";
import { DataType } from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";

export const TYPE_ICONS: Record<DataType, IconType> = {
  categories: MdCategory,
  articles: MdOutlineArticle,
  exercises: MdFitnessCenter,
  words: MdTranslate,
  classes: MdClass,
  teachers: MdSchool,
  students: MdPeople,
  lessons: MdMenuBook,
  lessonExercises: MdAssignment,
  menuItems: MdMenu,
  menuSubItems: MdList,
  registrations: MdPersonAdd,
  subscribers: MdBusiness,
  attempts: MdAssessment,
};
