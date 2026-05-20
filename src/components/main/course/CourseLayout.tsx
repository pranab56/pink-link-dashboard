"use client"

import { useState } from "react"
import SmallPageInfo from "@/components/common/smallPageInfo/smallPageInfo"
import CourseStats from "./CourseStats"
import TopRatedCourses from "./TopRatedCourses"
import CourseTable from "./CourseTable"
import AddEditCourseModal, {
  type CourseFormValues,
  type CourseModalInitialData,
} from "./AddEditCourseModal"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

import { 
  useGetCoursesQuery, 
  useCreateCourseMutation, 
  useEditCourseMutation, 
  useDeleteCourseMutation 
} from "@/features/course/courseApi"
import { toast } from "react-hot-toast"
import { Skeleton } from "@/components/ui/skeleton"

export default function CourseLayout() {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<"add" | "edit">("add")
  const [selectedCourse, setSelectedCourse] = useState<CourseModalInitialData | null>(null)

  const { data: coursesResponse, isLoading, isError } = useGetCoursesQuery(undefined)
  const [createCourse] = useCreateCourseMutation()
  const [editCourse] = useEditCourseMutation()
  const [deleteCourse] = useDeleteCourseMutation()

  const handleAddCourse = () => {
    setModalMode("add")
    setSelectedCourse(null)
    setModalOpen(true)
  }

  const handleEditCourse = (course: any) => {
    setModalMode("edit")
    setSelectedCourse({
      id: course._id,
      name: course.name,
      location: course.locationName || course.location || "",
      latitude: course.latitude,
      longitude: course.longitude,
      pinLinks5: course.isPinkLink5,
      mediaUrl: course.image,
    })
    setModalOpen(true)
  }

  const handleDeleteCourse = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await deleteCourse(id).unwrap()
        toast.success("Course deleted successfully")
      } catch (error: any) {
        toast.error(error?.data?.message || "Failed to delete course")
      }
    }
  }

  const handleModalSubmit = async (data: CourseFormValues) => {
    const formData = new FormData()
    formData.append("name", data.courseName)
    formData.append("locationName", data.location)
    
    if (data.latitude) formData.append("latitude", data.latitude.toString())
    if (data.longitude) formData.append("longitude", data.longitude.toString())
    
    if (data.media && data.media.length > 0) {
      formData.append("image", data.media[0])
    }
    
    if (data.pinLinks5 !== undefined) {
      formData.append("isPinkLink5", data.pinLinks5.toString())
    }

    try {
      if (modalMode === "add") {
        await createCourse(formData).unwrap()
        toast.success("Course created successfully")
      } else if (selectedCourse?.id) {
        await editCourse({ id: selectedCourse.id, data: formData }).unwrap()
        toast.success("Course updated successfully")
      }
      setModalOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save course")
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-48 bg-emerald-900/10" />
          <Skeleton className="h-10 w-32 bg-emerald-900/10" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-1/2">
          <Skeleton className="h-24 bg-emerald-900/10" />
          <Skeleton className="h-24 bg-emerald-900/10" />
          <Skeleton className="h-24 bg-emerald-900/10" />
        </div>
        <Skeleton className="h-[280px] bg-emerald-900/10" />
        <Skeleton className="h-64 bg-emerald-900/10" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50 rounded-3xl">
        Failed to load courses. Please try again later.
      </div>
    )
  }

  const result = coursesResponse?.data?.result || []
  const topCourses = coursesResponse?.data?.topCourses || []
  const totalCourse = coursesResponse?.data?.totalCourse || 0
  const totalPinklinkCourse = coursesResponse?.data?.totalPinklinkCourse || 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <SmallPageInfo
          title="Course Management"
          description="Manage golf courses and ratings"
        />
        <Button
          variant="outline"
          className="bg-[#1b4d3c] text-white hover:bg-[#1b4d3c]/90 hover:text-white gap-2"
          onClick={handleAddCourse}
        >
          <Plus /> Add Course
        </Button>
      </div>
      <CourseStats 
        totalCourse={totalCourse} 
        totalPinklinkCourse={totalPinklinkCourse} 
      />
      <TopRatedCourses topCourses={topCourses} courses={result} />
      <CourseTable 
        courses={result} 
        meta={coursesResponse?.meta} 
        onEditCourse={handleEditCourse} 
        onDeleteCourse={handleDeleteCourse}
      />
      <AddEditCourseModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={modalMode}
        initialData={selectedCourse}
        onSubmit={handleModalSubmit}
      />
    </div>
  )
}
