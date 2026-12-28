"use client";
import { useContext, useEffect } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { CategoriesContext } from "@/contexts/categories";
import { ClientOnly } from "@/components/ClientOnly";
import { CategoryForm } from "./CategoryForm";
import { EntityContextProvider, useEntity, useEntityDispatch } from "./context";
import { Category } from "@/components/Category";
import pick from "lodash/pick";
import omit from "lodash/omit";
import EntityRouteSimple from "@/lib/client/createEntity/EntityRouteSimple";
import { Cat } from "@/lib/types/Category";

function Categories() {
  return (
    <ClientOnly>
      <EntityContextProvider>
        <Content></Content>
      </EntityContextProvider>
    </ClientOnly>
  );
}

function getList(list): any[] {
  return list.map((e) => {
    const obj = {
      ...pick(e, ["id", "name", "description"]),
      // 确保这两个显示出来
      description: e.meta?.description || "",
      sortIndex: e.meta?.sortIndex || 0,
      ...omit((e as any).meta, ["description", "sortIndex"]),
    };
    return obj;
  });
}

function Content() {
  const basename = "/admin/categories";
  const state = useEntity();
  const dispatch = useEntityDispatch();
  const renderEntityModalTitle = (e: Cat) => e.id;
  const renderEntity = (cat: Cat) => (
    <Category
      href={`/categories/${cat.id}`}
      name={cat.name as string}
      key={cat.id}
      iconName={(cat.meta as { icon: string }).icon}
    />
  );

  const cats = useContext(CategoriesContext);
  // todo: 这个没有默认 list

  useEffect(() => {
    dispatch({
      type: "SET_ENTITY_LIST",
      payload: cats as Cat[],
    });
  }, [dispatch, cats]);

  return (
    <VStack gap={5} width="100%" maxWidth={1200}>
      <VStack gap={1} hAlign="start">
        <Heading level={1}>分类管理</Heading>
        <Text type="supporting" color="secondary">
          管理博客与知识库分类的名称、图标、排序与描述
        </Text>
      </VStack>
      <Card padding={4}>
        <EntityRouteSimple
          key="categories"
          renderEntityModalTitle={renderEntityModalTitle}
          renderEntity={renderEntity}
          state={state}
          dispatch={dispatch}
          layout="table"
          getList={getList}
          basename={basename}
          createForm={CategoryForm}
          updateForm={CategoryForm}
        ></EntityRouteSimple>
      </Card>
    </VStack>
  );
}

export default Categories;
