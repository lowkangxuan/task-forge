import { createFileRoute, notFound } from '@tanstack/react-router'
import { useEffect, useState } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import type { Priority, ProjectWithTodo } from '@/db/schema';
import { CustomInput } from '@/components/ui/custom-input';
import { Button } from '@/components/ui/button';
import { useDebounceProjectName } from '@/server/debounce-fn';
import { TodoRow } from '@/features/todo/components/todo-row';
import { projectKeys, projectQueryOptions } from '@/features/project/api/project-queries';
import { useCreateTodo } from '@/features/todo/api/todo-mutations';
import { Separator } from '@/components/ui/separator';
import { ProjectActionBar } from '@/features/project/components/project-action-bar';

const priorityOrder: Record<Priority, number> = {
    high: 0,
    medium: 1,
    low: 2,
    none: 3,
};

export const Route = createFileRoute('/_appLayout/_todoEditorLayout/projects/$projectId')({
    loader: async ({ context, params }) => {
        const project = await context.queryClient.ensureQueryData(
            projectQueryOptions(params.projectId),
        )

        if (!project) {
            throw notFound();
        }

        return project;
    },
    component: RouteComponent,
})

function ProjectViewComponent() {
    const search = Route.useSearch();
    const queryClient = useQueryClient();
    const createTodoMutation = useCreateTodo();
    const { projectId } = Route.useParams();
    const { data: project } = useSuspenseQuery(projectQueryOptions(projectId));
    const [title, setTitle] = useState(project!.name);
    const debounceProjectName = useDebounceProjectName();
    const filteredTodos = project!.todos
        .filter((todo) => {
            const matchesPriority =
                !search.priorities?.length || search.priorities.includes(todo.priority);
            const matchesLabel =
                !search.labels?.length ||
                search.labels.some((labelId) =>
                    todo.todoLabels.some(({ label }) => label.id === labelId),
                );

            return matchesPriority && matchesLabel;
        })
        .sort((firstTodo, secondTodo) => {
            if (search.sortBy === "priority") {
                return priorityOrder[firstTodo.priority] - priorityOrder[secondTodo.priority];
            }

            const firstDate = firstTodo[search.sortBy];
            const secondDate = secondTodo[search.sortBy];

            if (!firstDate && !secondDate) return 0;
            if (!firstDate) return 1;
            if (!secondDate) return -1;

            return new Date(firstDate).getTime() - new Date(secondDate).getTime();
        });

    useEffect(() => {
        setTitle(project!.name);
    }, [project!.id]);

    async function handleTaskCreation({ projectId, name = "", description, isCompleted, dueDate }: {
        projectId: string,
        name?: string,
        description?: string,
        isCompleted?: boolean,
        dueDate?: Date,
    }) {
        createTodoMutation.mutate({
            projectId,
            name,
            description,
            isCompleted,
            dueDate,
        });
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex gap-2">
                <CustomInput
                    key={project?.id}
                    placeholder="Project Name"
                    value={title}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        queryClient.setQueryData<Array<ProjectWithTodo>>(
                            projectKeys.list(),
                            (projects) =>
                                projects?.map((project) =>
                                    project.id === projectId
                                        ? { ...project, name: e.target.value }
                                        : project,
                                ),

                        );
                        debounceProjectName(project?.id, e.target.value);
                    }}
                    variant="ghost"
                    size="3xl"
                />
            </div>
            <div className="flex flex-col gap-1">
                <div className="flex flex-row gap-2 items-center">
                    <Button size="sm" onClick={() => handleTaskCreation({ projectId: project!.id })}>
                        Add new task
                    </Button>
                    <Separator orientation="vertical" className="h-4! self-center!" />
                    <ProjectActionBar projectId={projectId} />
                </div>
                <div className="flex flex-col gap-1 flex-1 min-h-0">
                    {filteredTodos.map((todo) => {
                        return (
                            <TodoRow key={todo.id} todo={todo} path={Route.fullPath} />
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

function RouteComponent() {
    return <ProjectViewComponent />
}
