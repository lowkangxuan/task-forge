import { ArrowUpDown, EllipsisVertical, ListFilter } from "lucide-react";
import { useNavigate, useRouteContext, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PROJECT_HEADER_ACTIONS } from "../project-actions";
import { useDeleteProject, useDuplicateProject } from "../api/project-mutations";
import { SortBySchema } from "../view-search-schema";
import type { z } from "zod";
import type { ProjectHeaderActions } from "../project-actions";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { priorityEnum } from "@/db/schema";
import { labelsQueryOptions } from "@/features/todo/api/todo-queries";

function FilterAction() {
    const navigate = useNavigate();
    const { labels: selectedLabels = [], priorities = [] } = useSearch({
        from: "/_appLayout/_todoEditorLayout",
    });
    const { id } = useRouteContext({ from: "/_appLayout" }).session!.user;
    const priorityOptions = priorityEnum.enumValues.map((priority) => ({
        label: priority.charAt(0).toUpperCase() + priority.slice(1),
        value: priority,
    }));

    const { data: labels } = useSuspenseQuery(labelsQueryOptions(id));

    return (
        <Tooltip>
            <DropdownMenu>
                <TooltipTrigger
                    render={
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="icon-xs">
                                    <ListFilter />
                                </Button>
                            }
                        />
                    }
                />
                <TooltipContent>
                    <span>Filter</span>
                </TooltipContent>
                <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Filter</DropdownMenuLabel>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Priorities</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                {priorityOptions.map((priority) => (
                                    <DropdownMenuCheckboxItem
                                        key={priority.label}
                                        checked={priorities.includes(priority.value)}
                                        onCheckedChange={(checked) => {
                                            navigate({
                                                to: ".",
                                                search: (prev) => ({
                                                    ...prev,
                                                    priorities: checked
                                                        ? Array.from(new Set([
                                                            ...(prev.priorities ?? []),
                                                            priority.value,
                                                        ]))
                                                        : prev.priorities?.filter(
                                                            (value) => value !== priority.value,
                                                        ),
                                                })
                                            });
                                        }}
                                    >
                                        {priority.label}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                {labels.map((label) => (
                                    <DropdownMenuCheckboxItem
                                        key={label.id}
                                        checked={selectedLabels.includes(label.id)}
                                        onCheckedChange={(checked) => {
                                            navigate({
                                                to: ".",
                                                search: (prev) => ({
                                                    ...prev,
                                                    labels: checked
                                                        ? Array.from(new Set([
                                                            ...(prev.labels ?? []),
                                                            label.id,
                                                        ]))
                                                        : prev.labels?.filter(
                                                            (value) => value !== label.id,
                                                        ),
                                                }),
                                            });
                                        }}
                                    >
                                        {label.name}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </Tooltip>
    )
}

function SortAction() {
    const navigate = useNavigate();
    const { sortBy } = useSearch({
        from: "/_appLayout/_todoEditorLayout",
    });
    const sortOptions: Array<{
        label: string;
        value: z.infer<typeof SortBySchema>;
    }> = [
        {
            label: "Created At",
            value: "createdAt",
        },
        {
            label: "Updated At",
            value: "updatedAt",
        },
        {
            label: "Due Date",
            value: "dueDate",
        },
        {
            label: "Priority",
            value: "priority",
        },
    ];

    return (
        <Tooltip>
            <DropdownMenu>
                <TooltipTrigger
                    render={
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="icon-xs">
                                    <ArrowUpDown />
                                </Button>
                            }
                        />
                    }
                />
                <TooltipContent>
                    <span>Sort By</span>
                </TooltipContent>
                <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={sortBy}
                            onValueChange={(value) => {
                                navigate({
                                    to: ".",
                                    search: (prev) => ({
                                        ...prev,
                                        sortBy: SortBySchema.parse(value),
                                    }),
                                });
                            }}
                        >
                            {sortOptions.map((option) => (
                                <DropdownMenuRadioItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </Tooltip>
    )
}


function MoreAction({ projectId }: { projectId: string }) {
    const duplicateProjectMutation = useDuplicateProject();
    const deleteProjectMutation = useDeleteProject();
    const navigate = useNavigate();

    async function handleActions(action: ProjectHeaderActions) {
        switch (action) {
            case "duplicate":
                duplicateProjectMutation.mutate(projectId);
                break;

            case "delete":
                deleteProjectMutation.mutate(projectId);
                navigate({ to: "/today" });
                break;

            default:
                break;
        }

    }

    return (
        <Tooltip>
            <DropdownMenu>
                <TooltipTrigger
                    render={
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="icon-xs">
                                    <EllipsisVertical />
                                </Button>
                            }
                        />
                    }
                />
                <TooltipContent>
                    <span>More Actions</span>
                </TooltipContent>
                <DropdownMenuContent align="start">
                    {PROJECT_HEADER_ACTIONS.map((section, index) => (
                        <DropdownMenuGroup key={index}>
                            {section.map((item, index) => (
                                <>
                                    {item.action == "delete" && <DropdownMenuSeparator />}
                                    <DropdownMenuItem
                                        key={index}
                                        variant={item.action == "delete" ? "destructive" : "default"}
                                        className="justify-start text-sm font-normal gap-2"
                                        onClick={() => {
                                            handleActions(item.action);
                                        }}
                                    >
                                        <item.icon /> <span>{item.label}</span>
                                    </DropdownMenuItem>
                                </>
                            ))}
                        </DropdownMenuGroup>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </Tooltip>
    )
}

export function ProjectActionBar({ projectId }: { projectId: string }) {
    return (
        <div className="flex">
            <FilterAction />
            <SortAction />
            <MoreAction projectId={projectId} />
        </div>
    )
}
